import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
const db=new PGlite();
const staff='00000000-0000-0000-0000-000000000101';
const manager='00000000-0000-0000-0000-000000000102';
const other='00000000-0000-0000-0000-000000000103';
const item1='00000000-0000-0000-0000-000000000201';
const item2='00000000-0000-0000-0000-000000000202';
const yesterday=new Date(Date.now()-86400_000).toLocaleDateString('en-CA',{timeZone:'Asia/Ho_Chi_Minh'});
const as=async(id:string)=>db.query('SELECT set_config($1,$2,false)',['test.uid',id]);
const one=async<T=unknown>(sql:string,args:unknown[]=[])=> (await db.query<{v:T}>(sql,args)).rows[0]?.v;
async function fails(sql:string,args:unknown[]=[]){try{await db.query(sql,args);}catch(e){return (e as Error).message;}throw new Error('Expected rejection');}
beforeAll(async()=>{
 await db.exec(`
  SET check_function_bodies=off;
  CREATE SCHEMA auth;CREATE SCHEMA private;CREATE SCHEMA cron;
  CREATE ROLE anon;CREATE ROLE authenticated;CREATE ROLE service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
    SELECT nullif(current_setting('test.uid',true),'')::uuid $$;
  CREATE TABLE profiles(id uuid PRIMARY KEY,full_name text,status text);
  INSERT INTO profiles VALUES
    ('00000000-0000-0000-0000-000000000101','Staff','Đang hoạt động'),
    ('00000000-0000-0000-0000-000000000102','Lead','Đang hoạt động'),
    ('00000000-0000-0000-0000-000000000103','Other','Đang hoạt động');
  CREATE TABLE org_titles(id text PRIMARY KEY,kind text,active boolean);
  CREATE TABLE org_assignments(id text PRIMARY KEY,user_id uuid,unit_id text,title_id text,
    source text,status text,starts_at timestamptz,ends_at timestamptz);
  CREATE TABLE org_position_roles(unit_id text,title_id text,role_id text);
  INSERT INTO org_titles VALUES('staff','staff',true),('manager','manager',true);
  INSERT INTO org_position_roles VALUES('team','staff','staff-role'),('team','manager','manager-role');
  INSERT INTO org_assignments VALUES
    ('s','00000000-0000-0000-0000-000000000101','team','staff','canonical','active',now()-interval '1 month',NULL),
    ('m','00000000-0000-0000-0000-000000000102','team','manager','canonical','active',now()-interval '1 month',NULL);
  CREATE TABLE k3d_days(user_id uuid REFERENCES profiles(id),work_date date,
    closed_at timestamptz,note text,close_due timestamptz,PRIMARY KEY(user_id,work_date));
  CREATE TABLE k3d_items(id uuid PRIMARY KEY,user_id uuid REFERENCES profiles(id),work_date date,
    title text,kind text,target numeric,start_value numeric,current numeric,steps jsonb,
    result_at timestamptz,note text,created_at timestamptz DEFAULT now(),updated_at timestamptz DEFAULT now());
  CREATE TABLE k3d_config(unit_id text,close_by time);
  INSERT INTO k3d_config VALUES('default','18:00');
  CREATE FUNCTION private.k3d_today() RETURNS date LANGUAGE sql STABLE AS $$
    SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date $$;
  CREATE FUNCTION private.k3d_pct(i k3d_items) RETURNS numeric LANGUAGE sql AS $$
    SELECT CASE WHEN i.result_at IS NULL THEN 0 ELSE least(round(100 * i.current / nullif(i.target,0),1),100) END $$;
  CREATE FUNCTION private.k3d_require_user(uid uuid) RETURNS void LANGUAGE plpgsql AS $$
    BEGIN IF uid IS NULL THEN RAISE EXCEPTION 'Sign in'; END IF; END $$;
  CREATE FUNCTION private.is_active(uid uuid) RETURNS boolean LANGUAGE sql STABLE AS $$
    SELECT EXISTS(SELECT 1 FROM profiles WHERE id=uid AND status='Đang hoạt động') $$;
  CREATE FUNCTION private.is_super_admin(uid uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
  CREATE FUNCTION private.k3hub_path(unit text) RETURNS TABLE(id text,depth integer) LANGUAGE sql STABLE AS $$
    SELECT 'team'::text,0 WHERE unit='team' UNION ALL
    SELECT 'department'::text,1 WHERE unit='team' $$;
  CREATE FUNCTION private.k3hub_can_view(actor uuid,target uuid,unit text,day date)
    RETURNS boolean LANGUAGE sql STABLE AS $$
    SELECT actor='00000000-0000-0000-0000-000000000102'::uuid
      AND target='00000000-0000-0000-0000-000000000101'::uuid AND unit='team' $$;
  CREATE FUNCTION public.k3d_day_close(date,text,jsonb) RETURNS void LANGUAGE plpgsql AS $$ BEGIN END $$;
  CREATE FUNCTION public.k3d_day_reopen(date) RETURNS void LANGUAGE plpgsql AS $$ BEGIN END $$;
  CREATE TABLE cron.job(jobname text PRIMARY KEY,schedule text,command text);
  CREATE FUNCTION cron.schedule(text,text,text) RETURNS bigint LANGUAGE sql AS $$
    INSERT INTO cron.job VALUES($1,$2,$3) ON CONFLICT(jobname)
    DO UPDATE SET schedule=excluded.schedule,command=excluded.command RETURNING 1::bigint $$;
 `);
 await db.query('INSERT INTO k3d_days(user_id,work_date) VALUES($1,$2)',[staff,yesterday]);
 await db.query('INSERT INTO k3d_items(id,user_id,work_date,title,kind,target,start_value,current,steps,result_at) VALUES($1,$2,$3,$4,$5,30,0,0,NULL,NULL)',
  [item1,staff,yesterday,'Unreported','increase']);
 await db.query("INSERT INTO k3d_items(id,user_id,work_date,title,kind,target,start_value,current,steps,result_at) VALUES($1,$2,$3,'Partial','increase',30,0,20,NULL,now()-interval '1 day')",[item2,staff,yesterday]);
 // Activate the code in this isolated test DB before the real rollout date.
 const migration=readFileSync('drizzle/migrations/0500_k3d_auto_close_and_late_lead_review.sql','utf8')
  .replaceAll("DATE '2026-12-04'","DATE '2026-01-01'");
 await db.exec(migration);
},60000);
afterAll(()=>db.close());
describe('3K midnight and late approval',()=>{
 it('forces 24h closure and registers midnight job',async()=>{
   expect(await one<string>("SELECT close_by::text v FROM k3d_config WHERE unit_id='default'")).toBe('24:00:00');
   expect(await one<string>("SELECT schedule v FROM cron.job WHERE jobname='k3d-auto-close-midnight'")).toBe('0 17 * * *');
 });
 it('closes only once and preserves original missing/partial measurements',async()=>{
   expect((await one<{processed:number}>('SELECT k3d_auto_close_tick() v')).processed).toBe(1);
   expect((await one<{processed:number}>('SELECT k3d_auto_close_tick() v')).processed).toBe(0);
   const original=await one<Array<{id:string,status:string,pct:number}>>('SELECT original_items v FROM k3d_close_snapshots WHERE user_id=$1 AND work_date=$2',[staff,yesterday]);
   expect(original.find(r=>r.id===item1)).toMatchObject({status:'not_updated',pct:0});
   expect(original.find(r=>r.id===item2)).toMatchObject({status:'partial',pct:66.7});
 });
 it('blocks normal updates, requests without changing official data, and refuses unauthorized approvals',async()=>{
   await as(staff);
   expect(await fails('SELECT private.k3d_assert_open($1,$2)',[staff,yesterday])).toMatch(/đã chốt/);
   const rid=await one<string>('SELECT k3d_late_request($1,25,NULL,$2,$3) v',[item1,'Kết quả bổ sung','Bỏ sót cập nhật cuối ngày']);
   expect(Number(await one('SELECT current v FROM k3d_items WHERE id=$1',[item1]))).toBe(0);
   expect(await fails('SELECT k3d_late_decide($1,true,NULL)',[rid])).toMatch(/Chỉ Lead/);
   await as(other);
   expect(await fails('SELECT k3d_late_decide($1,true,NULL)',[rid])).toMatch(/Chỉ Lead/);
   await as(manager);
   const inbox=await one<Array<{id:string,can_decide:boolean}>>('SELECT k3d_late_read($1) v',[yesterday]);
   expect(inbox.find(x=>x.id===rid)?.can_decide).toBe(true);
   await db.query('SELECT k3d_late_decide($1,true,$2)',[rid,'Đã đối chiếu']);
   expect(Number(await one('SELECT current v FROM k3d_items WHERE id=$1',[item1]))).toBe(25);
   const original=await one<Array<{id:string,pct:number}>>('SELECT original_items v FROM k3d_close_snapshots WHERE user_id=$1 AND work_date=$2',[staff,yesterday]);
   expect(original.find(x=>x.id===item1)?.pct).toBe(0);
   expect(await fails('SELECT k3d_late_decide($1,true,NULL)',[rid])).toMatch(/đã xử lý/);
 });
 it('rejecting a late request never changes the official value',async()=>{
   await as(staff);
   const rid=await one<string>('SELECT k3d_late_request($1,27,NULL,$2,$3) v',[item2,'Kết quả khác','Cần đính chính kết quả']);
   await as(manager);
   await db.query('SELECT k3d_late_decide($1,false,$2)',[rid,'Không đủ bằng chứng']);
   expect(Number(await one('SELECT current v FROM k3d_items WHERE id=$1',[item2]))).toBe(20);
 });
});
