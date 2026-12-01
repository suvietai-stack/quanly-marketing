import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
const uuid = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
const admin=uuid(1), b2bDirector=uuid(2), b2bHead=uuid(3), b2bLead=uuid(4),
  b2bStaff=uuid(5), otherB2bStaff=uuid(6), distDirector=uuid(7),
  distStaff=uuid(8), btcDirector=uuid(9), storeManager=uuid(10), storeStaff=uuid(11);
const b2bRoot='624e6e56-eeab-42d5-85af-6af284e72f34';
const distRoot='3df93c75-8a46-4c2f-bc09-7583aa672b52';
const showroomRoot='showroom-block';
const migration = readFileSync('drizzle/migrations/0482_center_plan_distribution_showroom.sql','utf8')
  + '\n' + readFileSync('drizzle/migrations/0484_center_plan_deadline_only.sql','utf8');

async function actor(id:string){await db.query('SELECT set_config($1,$2,false)', ['test.uid',id]);}
async function value<T=any>(sql:string,params:unknown[]=[]):Promise<T>{
  const out=await db.query<{v:T}>(sql,params);return out.rows[0].v;
}
const canonical: Array<[string,string,string,string]> = [
  [b2bDirector,b2bRoot,'b2b-director','role-v2-b2b-director'],
  [b2bHead,'b2b-dept','b2b-head','role-v2-b2b-head'],
  [b2bLead,'b2b-team','b2b-team','role-v2-b2b-team'],
  [b2bStaff,'b2b-team','b2b-staff','role-v2-b2b-staff'],
  [otherB2bStaff,'b2b-dept2','b2b-staff2','role-v2-b2b-staff'],
  [distDirector,distRoot,'dist-director','role-v2-distribution-director'],
  [distStaff,'dist-dept','dist-staff','role-v2-distribution-staff'],
  [btcDirector,'retail-system','btc-director','role-v2-btc-director'],
  [storeManager,'store-dept','store-manager','role-v2-showroom-manager'],
  [storeStaff,'store-dept','store-staff','role-v2-showroom-staff'],
];

beforeAll(async()=>{
  console.log('CENTER_PLAN_STAGE: fixture DDL');
  await db.exec(`
    CREATE SCHEMA auth; CREATE SCHEMA private;
    CREATE ROLE anon; CREATE ROLE authenticated;
    CREATE TABLE profiles(id uuid PRIMARY KEY,full_name text,username text,status text,is_super boolean DEFAULT false);
    CREATE TABLE org_units(id text PRIMARY KEY,parent_id text,name text,kind text,active boolean DEFAULT true);
    CREATE TABLE app_roles(id text PRIMARY KEY,catalog_generation integer,catalog_state text);
    CREATE TABLE org_position_roles(unit_id text,title_id text,role_id text);
    CREATE TABLE org_assignments(id text PRIMARY KEY,user_id uuid,unit_id text,title_id text,
      source text,status text,starts_at timestamptz,ends_at timestamptz);
    CREATE TABLE biz_deadline_config(id boolean PRIMARY KEY,data jsonb);
    INSERT INTO biz_deadline_config VALUES(true,'{}');
    CREATE TABLE biz_documents(id uuid,user_id uuid,period_kind text,year integer,period integer,
      kind text,created_at timestamptz,first_submitted_at timestamptz,last_submitted_at timestamptz);
    CREATE TABLE biz_document_versions(id uuid,document_id uuid,version integer,url text,notes text,
      status text,submitted_at timestamptz,review_comment text);
    CREATE TABLE biz_late_requests(id uuid,user_id uuid,kind text,period_kind text,
      year integer,period integer,status text,created_at timestamptz,used_at timestamptz);
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
      SELECT nullif(current_setting('test.uid',true),'')::uuid $$;
    CREATE FUNCTION public.is_super_admin(_user uuid) RETURNS boolean LANGUAGE sql STABLE AS $$
      SELECT EXISTS(SELECT 1 FROM profiles WHERE id=_user AND is_super) $$;
    CREATE FUNCTION private.org_contains(_parent text,_child text) RETURNS boolean
      LANGUAGE sql STABLE AS $$
      WITH RECURSIVE ancestors AS (
        SELECT id,parent_id FROM org_units WHERE id=_child
        UNION ALL
        SELECT u.id,u.parent_id FROM org_units u JOIN ancestors a ON u.id=a.parent_id
      ) SELECT EXISTS(SELECT 1 FROM ancestors WHERE id=_parent)
      $$;
    CREATE FUNCTION public.biz_docs_url_ok(_url text) RETURNS boolean
      LANGUAGE sql IMMUTABLE AS $$
      SELECT coalesce(_url ~ '^https://docs[.]google[.]com/document/d/[A-Za-z0-9_-]+(/edit)?$',false)
      $$;

  `);
  // Exercise the exact deployed milestone calculator, not a permissive stub.
  const milestones = readFileSync('drizzle/migrations/0127_biz_deadline_milestones.sql','utf8');
  const at = milestones.indexOf('CREATE OR REPLACE FUNCTION public.biz_milestone_at(');
  if (at < 0) throw new Error('Missing milestone calculator in the migration');
  const terminator = 'END ' + String.fromCharCode(36,36) + ';';
  const until = milestones.indexOf(terminator,at);
  if (until < 0) throw new Error('Incomplete milestone calculator');
  console.log('CENTER_PLAN_STAGE: milestone');
  await db.exec(milestones.slice(at,until+terminator.length));
  for (const [id,parent,name,kind] of [
    [b2bRoot,null,'B2B','system'],
    ['b2b-dept',b2bRoot,'Phòng B2B 1','department'],
    ['b2b-team','b2b-dept','Nhóm B2B 1','team'],
    ['b2b-dept2',b2bRoot,'Phòng B2B 2','department'],
    [distRoot,null,'Phân Phối','block'],
    ['dist-dept',distRoot,'Phòng Phân Phối','department'],
    [showroomRoot,null,'Showroom','block'],
    ['retail-system',showroomRoot,'BTC','system'],
    ['store-dept','retail-system','Showroom Hà Nội','department'],
  ] as Array<[string,string|null,string,string]>)
    await db.query('INSERT INTO org_units(id,parent_id,name,kind) VALUES($1,$2,$3,$4)',[id,parent,name,kind]);
  console.log('CENTER_PLAN_STAGE: staff');
  for(const [user,unit,title,role] of canonical){
    await db.query('INSERT INTO profiles(id,full_name,username,status) VALUES($1,$2,$3,$4)',
      [user,`Người ${user.slice(-2)}`,user,'Đang hoạt động']);
    await db.query('INSERT INTO app_roles(id,catalog_generation,catalog_state) VALUES($1,2,$2) ON CONFLICT DO NOTHING',
      [role,'standard']);
    await db.query('INSERT INTO org_position_roles(unit_id,title_id,role_id) VALUES($1,$2,$3)',[unit,title,role]);
    await db.query('INSERT INTO org_assignments(id,user_id,unit_id,title_id,source,status,starts_at) VALUES($1,$2,$3,$4,$5,$6,now()-interval \'1 month\')',
      [title,user,unit,title,'canonical','active']);
  }
  await db.query('INSERT INTO profiles(id,full_name,username,status,is_super) VALUES($1,$2,$3,$4,true)',
    [admin,'Admin','Admin','Đang hoạt động']);
  console.log('CENTER_PLAN_STAGE: migration');
  // Apply top-level SQL statements separately to identify any failing migration
  // statement in CI; PL/pgSQL statements inside dollar quotes are indented.
  const blocks = migration.split(/(?=^(?:BEGIN;|COMMIT;|SET LOCAL|CREATE TABLE|CREATE INDEX|CREATE OR REPLACE FUNCTION|ALTER TABLE|REVOKE ALL|GRANT EXECUTE|INSERT INTO public))/gm);
  for (const block of blocks) {
    if (!block.trim()) continue;
    try { await db.exec(block); }
    catch (e) { console.error('CENTER_PLAN_FAILED_SQL:', block.trim().slice(0, 140), 'BLOCK_LENGTH:',block.length, 'BLOCK_END:',block.trim().slice(-300), 'PG_ERROR:', JSON.stringify(e, Object.getOwnPropertyNames(e as object))); throw e; }
  }
  console.log('CENTER_PLAN_STAGE: migration passed');
},60000);
afterAll(()=>db.close());

describe('One organization tree: B2B / Distribution / Showroom plans',()=>{
  it('admin gets full access across all three centers, ordinary staff only their center',async()=>{
    await actor(admin);
    expect(await value('SELECT center_plan_access() v')).toEqual({b2b:true,distribution:true,showroom:true});
    for(const area of ['b2b','distribution','showroom']){
      const result=await value<{rows:any[],phase:string}>('SELECT center_plan_read($1,$2,2026,12) v',[area,'month']);
      expect(result.rows.length).toBeGreaterThan(1);
      expect(result.phase).toBe('none');
    }
    await actor(storeStaff);
    expect(await value('SELECT center_plan_access() v')).toEqual({b2b:false,distribution:false,showroom:true});
    await expect(db.query("SELECT center_plan_read('distribution','month',2026,12)"))
      .rejects.toThrow('Không có quyền');
  });

  it('director sees own center; department head and team lead only see their subtree',async()=>{
    await actor(b2bDirector);
    const all=await value<{rows:any[]}>("SELECT center_plan_read('b2b','month',2026,12) v");
    expect(all.rows.map(r=>r.user_id)).toContain(otherB2bStaff);
    await expect(db.query("SELECT center_plan_read('distribution','month',2026,12)"))
      .rejects.toThrow('Không có quyền');
    await actor(b2bHead);
    const dept=await value<{rows:any[]}>("SELECT center_plan_read('b2b','month',2026,12) v");
    expect(dept.rows.map(r=>r.user_id)).toContain(b2bStaff);
    expect(dept.rows.map(r=>r.user_id)).not.toContain(otherB2bStaff);
    await actor(b2bLead);
    const team=await value<{rows:any[]}>("SELECT center_plan_read('b2b','month',2026,12) v");
    expect(team.rows.map(r=>r.user_id)).toContain(b2bStaff);
    expect(team.rows.map(r=>r.user_id)).not.toContain(b2bHead);
  });

  it('showroom staff can save, submit and revise after its manager requests changes',async()=>{
    await actor(storeStaff);
    const args=['showroom','month',2026,12,'https://docs.google.com/document/d/test123/edit','Ghi chú',false,0];
    await db.query('SELECT center_plan_save($1,$2,$3,$4,$5,$6,$7,$8)',args);
    await expect(db.query('SELECT center_plan_save($1,$2,$3,$4,$5,$6,$7,$8)',args))
      .rejects.toThrow('đã thay đổi');
    await db.query('SELECT center_plan_save($1,$2,$3,$4,$5,$6,$7,$8)',
      ['showroom','month',2026,12,args[4],'Ghi chú',true,1]);
    const own=await value<{rows:any[]}>("SELECT center_plan_read('showroom','month',2026,12) v");
    const submitted=own.rows.find(r=>r.user_id===storeStaff);
    expect(submitted.status).toBe('submitted');
    await actor(storeManager);
    await db.query('SELECT center_plan_request_revision($1,$2,$3)',
      [submitted.id,'Cần làm rõ chỉ tiêu',submitted.revision]);
    await actor(storeStaff);
    await db.query('SELECT center_plan_save($1,$2,$3,$4,$5,$6,$7,$8)',
      ['showroom','month',2026,12,args[4],'Đã sửa',true,submitted.revision+1]);
    const latest=await value<{rows:any[]}>("SELECT center_plan_read('showroom','month',2026,12) v");
    expect(latest.rows.find(r=>r.user_id===storeStaff).status).toBe('resubmitted');
  });

  it('distribution staff can submit but cannot review or tamper with another employee',async()=>{
    await actor(distStaff);
    await db.query('SELECT center_plan_save($1,$2,$3,$4,$5,$6,$7,$8)',
      ['distribution','month',2026,12,'https://docs.google.com/document/d/test456/edit','',true,0]);
    const all=await value<{rows:any[]}>("SELECT center_plan_read('distribution','month',2026,12) v");
    expect(all.rows).toHaveLength(1);
    expect(all.rows[0].status).toBe('submitted');
    await expect(db.query('SELECT center_plan_request_revision($1,$2,$3)',
      [all.rows[0].id,'Không có quyền',all.rows[0].revision])).rejects.toThrow('Không có quyền');
    await actor(distDirector);
    const managed=await value<{rows:any[]}>("SELECT center_plan_read('distribution','month',2026,12) v");
    expect(managed.rows.find(r=>r.user_id===distStaff)?.can_review).toBe(true);
  });

  it('deadline-only plans: submission is never blocked by opening or closing windows',async()=>{
    await db.query(`UPDATE biz_deadline_config SET data=jsonb_build_object('plan_month',
      jsonb_build_object('open',jsonb_build_object('phase','during','day',15,'hour',17),
      'due',jsonb_build_object('phase','during','day',20,'hour',17),
      'late_close',jsonb_build_object('phase','during','day',28,'hour',17)))`);
    await actor(otherB2bStaff);
    // A January period next year is before any opening time, yet staff may submit.
    const nextYear = new Date().getUTCFullYear()+1;
    const saved = await value<{status:string}>('SELECT center_plan_save($1,$2,$3,$4,$5,$6,$7,$8) v',
      ['b2b','month',nextYear,1,'https://docs.google.com/document/d/test789/edit','',true,0]);
    expect(saved.status).toBe('submitted');
  });
});
