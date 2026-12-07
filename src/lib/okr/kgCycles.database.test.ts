import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { addDays, vnToday } from './logic';

// Mục tiêu KG theo chu kỳ (0499): chạy migrations thật của OKR/KG + 3K hằng ngày trên PGlite với các hàm phụ thuộc giả lập.
const db = new PGlite();
const staff = '20000000-0000-0000-0000-000000000001';
const lead = '20000000-0000-0000-0000-000000000002';
const today = vnToday();
const monthStart = `${today.slice(0, 7)}-01`;

type Row = Record<string, unknown>;
const as = (uid: string) => db.exec(`SET test.uid='${uid}'`);
async function one<T>(sql: string, params: unknown[] = []) { return (await db.query<{ v: T }>(sql, params)).rows[0]?.v as T; }
const fails = async (sql: string, params: unknown[] = []) => {
  try { await db.query(sql, params); } catch (e) { return (e as Error).message; }
  throw new Error(`Expected failure: ${sql}`);
};
const kf = (o: Record<string, unknown>) => JSON.stringify([{ title: 'Gọi khách', kind: 'increase', target: 100, unit: 'cuộc', ...o }]);

beforeAll(async () => {
  await db.exec(`
  SET check_function_bodies = off;
  CREATE SCHEMA auth; CREATE SCHEMA private; CREATE SCHEMA cron; CREATE SCHEMA net;
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$SELECT nullif(current_setting('test.uid',true),'')::uuid$$;
  CREATE TABLE public.profiles(id uuid PRIMARY KEY, full_name text, status text);
  INSERT INTO profiles VALUES ('${staff}','Lan','Đang hoạt động'),('${lead}','Sếp','Đang hoạt động');
  CREATE TABLE public.base_permission_catalog(key text PRIMARY KEY, label text, module text, dependencies text[]);
  CREATE TABLE public.k3_settings(id boolean, plan_by time, updated_at timestamptz);
  CREATE TABLE public.leave_requests(owner_id uuid, type text, status text, payload jsonb);
  CREATE TABLE public.notifications(id bigint GENERATED ALWAYS AS IDENTITY, recipient_id uuid, kind text, dedup_key text UNIQUE,
    zalo_status text, push_status text, payload jsonb, created_at timestamptz DEFAULT now());
  CREATE TABLE public.push_config(id int PRIMARY KEY, token text);
  CREATE TABLE public.org_units(id text PRIMARY KEY, name text, kind text, active boolean);
  CREATE TABLE public.org_titles(id text PRIMARY KEY, name text, kind text, active boolean);
  CREATE TABLE public.org_assignments(user_id uuid, unit_id text, title_id text, status text, starts_at timestamptz, ends_at timestamptz);
  CREATE FUNCTION private.sig_can(_uid uuid, _perm text) RETURNS boolean LANGUAGE sql AS $$
    SELECT (_uid='${staff}'::uuid AND _perm='okr.use') OR (_uid='${lead}'::uuid AND _perm IN ('okr.view_team','okr.confirm'))$$;
  CREATE FUNCTION private.is_active(uuid) RETURNS boolean LANGUAGE sql AS $$SELECT true$$;
  CREATE FUNCTION public.k3_can(uuid, text) RETURNS boolean LANGUAGE sql AS $$SELECT true$$;
  CREATE FUNCTION private.k3hub_path(text) RETURNS TABLE(id text, depth int) LANGUAGE sql AS $$SELECT NULL::text, 0 WHERE false$$;
  CREATE FUNCTION private.k3hub_policy_at(date) RETURNS text[] LANGUAGE sql AS $$SELECT '{}'::text[]$$;
  CREATE FUNCTION private.k3_personal_unit(uuid, date) RETURNS text LANGUAGE sql AS $$SELECT NULL::text$$;
  CREATE FUNCTION private.k3hub_can_view(uuid, uuid, text, date) RETURNS boolean LANGUAGE sql AS $$SELECT false$$;
  CREATE FUNCTION private.k3hub_exec(uuid) RETURNS boolean LANGUAGE sql AS $$SELECT false$$;
  CREATE FUNCTION private.org_contains(text, text) RETURNS boolean LANGUAGE sql AS $$SELECT false$$;
  CREATE FUNCTION private.is_super_admin(uuid) RETURNS boolean LANGUAGE sql AS $$SELECT false$$;
  CREATE FUNCTION private.has_permission(uuid, text) RETURNS boolean LANGUAGE sql AS $$SELECT false$$;
  CREATE TABLE cron.job(jobname text PRIMARY KEY, schedule text, command text);
  CREATE FUNCTION cron.schedule(text,text,text) RETURNS bigint LANGUAGE sql AS $$INSERT INTO cron.job VALUES($1,$2,$3) ON CONFLICT (jobname) DO UPDATE SET schedule=$2 RETURNING 1::bigint$$;
  CREATE FUNCTION cron.unschedule(text) RETURNS boolean LANGUAGE sql AS $$SELECT true$$;
  CREATE FUNCTION net.http_post(url text, headers jsonb, body jsonb) RETURNS bigint LANGUAGE sql AS $$SELECT 1::bigint$$;
  `);
  for (const f of ['0487_marketing_okr', '0488_okr_kr_kinds', '0489_okr_kr_focus', '0491_k3_daily', '0492_k3_daily_kinds',
    '0493_k3_daily_rules', '0494_k3_daily_without_marketing', '0495_kg_kf_link', '0496_unified_measures']) {
    await db.exec(readFileSync(`drizzle/migrations/${f}.sql`, 'utf8'));
  }
  // Dữ liệu cũ trước 0499: một KG tháng này (đã chốt tháng) để kiểm tra chuyển đổi.
  await db.exec(`
    INSERT INTO okr_objectives(id,user_id,month,title) VALUES ('30000000-0000-0000-0000-000000000001','${staff}','${monthStart}','KG cũ');
    INSERT INTO okr_key_results(objective_id,title,target,unit) VALUES ('30000000-0000-0000-0000-000000000001','KF cũ',10,'bài');
    INSERT INTO okr_months(user_id,month,status,lesson,closed_at) VALUES ('${staff}','${monthStart}','closed','bài học cũ',now());`);
  await db.exec(readFileSync('drizzle/migrations/0499_kg_cycles.sql', 'utf8'));
  await db.exec(readFileSync('drizzle/migrations/0499_kg_cycles.sql', 'utf8')); // chạy lại không lỗi
  await db.exec(readFileSync('drizzle/migrations/0507_k3d_classification_axes.sql', 'utf8'));
}, 60000);
afterAll(() => db.close());

describe('KG theo chu kỳ', () => {
  it('KG cũ thành cả tháng và mang trạng thái chốt tháng', async () => {
    const o = (await db.query<Row>(`SELECT start_date::text s, end_date::text e, status, lesson FROM okr_objectives WHERE title='KG cũ'`)).rows[0];
    expect(o.s).toBe(monthStart);
    expect(String(o.e).slice(0, 7)).toBe(monthStart.slice(0, 7));
    expect(o).toMatchObject({ status: 'closed', lesson: 'bài học cũ' });
  });

  it('KG vắt qua tháng, KF có hạn nằm trong khoảng KG', async () => {
    await as(staff);
    const start = addDays(today, -5), end = addDays(today, 40);
    const id = await one<string>(`SELECT okr_kg_save(NULL,$1,$2,'Ra mắt men lam','',$3::jsonb) v`, [start, end, kf({ due: addDays(today, 2) })]);
    const row = (await db.query<Row>(`SELECT o.month::text m, k.due_date::text due FROM okr_objectives o JOIN okr_key_results k ON k.objective_id=o.id WHERE o.id=$1`, [id])).rows[0];
    expect(row).toEqual({ m: `${start.slice(0, 7)}-01`, due: addDays(today, 2) });
    expect(await fails(`SELECT okr_kg_save(NULL,$1,$2,'X','',$3::jsonb)`, [start, end, kf({ due: addDays(end, 1) })])).toMatch(/Hạn của KF 1/);
    expect(await fails(`SELECT okr_kg_save(NULL,$1,$2,'X','',$3::jsonb)`, [end, start, kf({})])).toMatch(/Ngày kết thúc/);
    // Sửa KG mà không gửi "due" → giữ hạn cũ.
    const kfId = await one<string>(`SELECT id v FROM okr_key_results WHERE objective_id=$1`, [id]);
    await db.query(`SELECT okr_kg_save($1,$2,$3,'Ra mắt men lam','',$4::jsonb)`, [id, start, end, JSON.stringify([{ id: kfId, title: 'Gọi khách', kind: 'increase', target: 100 }])]);
    expect(await one(`SELECT due_date::text v FROM okr_key_results WHERE id=$1`, [kfId])).toBe(addDays(today, 2));
  });

  it('3K chỉ thấy KF của KG đang chạy hôm nay, kèm hạn và %', async () => {
    await as(staff);
    await db.query(`SELECT okr_kg_save(NULL,$1,$2,'KG tương lai','',$3::jsonb)`, [addDays(today, 10), addDays(today, 20), kf({ title: 'Sau này' })]);
    const krs = await one<Row[]>(`SELECT k3d_day_read(NULL,$1)->'krs' v`, [today]);
    const titles = krs.map((k) => k.objective);
    expect(titles).toContain('Ra mắt men lam');
    expect(titles).not.toContain('KG tương lai');
    expect(titles).not.toContain('KG cũ'); // đã chốt
    expect(krs.find((k) => k.objective === 'Ra mắt men lam')).toMatchObject({ due_date: addDays(today, 2), pct: 0 });
  });

  it('việc 3K gắn KF tự cộng dồn; không gắn được KF của KG chưa chạy', async () => {
    await as(staff);
    const kfId = await one<string>(`SELECT k.id v FROM okr_key_results k JOIN okr_objectives o ON o.id=k.objective_id WHERE o.title='Ra mắt men lam'`);
    const item = await one<string>(`SELECT k3d_item_save(NULL,$1,'Gọi 30 khách','increase',0,30,'cuộc','high',NULL,$2) v`, [today, kfId]);
    await db.query(`SELECT k3d_item_update($1, 34, '')`, [item]);
    expect(Number(await one(`SELECT current v FROM okr_key_results WHERE id=$1`, [kfId]))).toBe(34);
    const future = await one<string>(`SELECT k.id v FROM okr_key_results k JOIN okr_objectives o ON o.id=k.objective_id WHERE o.title='KG tương lai'`);
    expect(await fails(`SELECT k3d_item_save(NULL,$1,'X','done',0,1,'','low',NULL,$2)`, [today, future])).toMatch(/KG đang chạy/);
  });

  it('chốt theo từng KG, quản lý xác nhận hoặc trả lại', async () => {
    await as(staff);
    const id = await one<string>(`SELECT id v FROM okr_objectives WHERE title='KG tương lai'`);
    await db.query(`SELECT okr_kg_close($1,'ok')`, [id]);
    expect(await one(`SELECT status v FROM okr_objectives WHERE id=$1`, [id])).toBe('closed');
    expect(await fails(`SELECT okr_objective_set_focus($1,true)`, [id])).toMatch(/đã chốt/);
    expect(await one(`SELECT status v FROM okr_objectives WHERE title='Ra mắt men lam'`)).toBe('open'); // KG khác không bị ảnh hưởng
    await as(lead);
    await db.query(`SELECT okr_kg_review($1,false,'Sửa lại chỉ tiêu')`, [id]);
    expect((await db.query<Row>(`SELECT status, review_note FROM okr_objectives WHERE id=$1`, [id])).rows[0]).toEqual({ status: 'open', review_note: 'Sửa lại chỉ tiêu' });
    await as(staff);
    await db.query(`SELECT okr_kg_close($1,'')`, [id]);
    await as(lead);
    await db.query(`SELECT okr_kg_review($1,true,'')`, [id]);
    expect(await one(`SELECT status v FROM okr_objectives WHERE id=$1`, [id])).toBe('confirmed');
  });

  it('hàm cũ vẫn chạy: KG mới = cả tháng', async () => {
    await as(staff);
    const id = await one<string>(`SELECT okr_objective_save(NULL,$1,'KG kiểu cũ','',$2::jsonb) v`, [monthStart, kf({})]);
    const o = (await db.query<Row>(`SELECT start_date::text s, end_date::text e FROM okr_objectives WHERE id=$1`, [id])).rows[0];
    expect(o.s).toBe(monthStart);
    expect(o.e).toBe(addDays(`${addDays(monthStart, 40).slice(0, 7)}-01`, -1));
  });

  it('check-in tuần chỉ cho tuần nằm trong thời gian KG', async () => {
    await as(staff);
    const id = await one<string>(`SELECT id v FROM okr_objectives WHERE title='Ra mắt men lam'`);
    const week = await one<string>(`SELECT date_trunc('week',$1::date)::date::text v`, [today]);
    await db.query(`SELECT okr_review_save($1,$2,'on_track','ổn','','')`, [id, week]);
    expect(Number(await one(`SELECT count(*) v FROM okr_reviews WHERE objective_id=$1`, [id]))).toBe(1);
  });

  it('nhắc việc chạy được (ngoài khung 8h không gửi nhắc hạn trùng)', async () => {
    const n1 = await one<number>(`SELECT k3d_reminder_tick() v`);
    const n2 = await one<number>(`SELECT k3d_reminder_tick() v`);
    expect(n1).toBeGreaterThanOrEqual(0);
    expect(n2).toBe(0);
  });
});

describe('3K classification', () => {
  it('preserves results and ownership while changing both axes, with focus limit', async () => {
    await as(staff);
    const create = (priority:string, urgency:string) => one<string>("SELECT k3d_item_save_classified(NULL,$1,'Phân loại','done',0,NULL,'',$2,NULL,NULL,$3) v",[today,priority,urgency]);
    const id=await create('focus','low');
    await db.query("SELECT k3d_item_update($1,1,'done')",[id]);
    await db.query("SELECT k3d_item_classify($1,'focus','high')",[id]);
    expect(await one("SELECT private.k3d_item_json(i) v FROM k3d_items i WHERE id=$1",[id])).toMatchObject({priority:'focus',urgency:'high',pct:100,note:'done'});
    await create('focus','medium'); await create('focus','low');
    const normal=await create('low','low');
    expect(await fails("SELECT k3d_item_classify($1,'focus','high')",[normal])).toMatch(/tối đa 3/);
    await as(lead);
    expect(await fails("SELECT k3d_item_classify($1,'normal','low')",[id])).toMatch(/Không tìm thấy việc/);
    await as(staff);
    await db.query("SELECT k3d_item_classify($1,'normal','medium')",[id]);
    expect(await one("SELECT private.k3d_item_json(i) v FROM k3d_items i WHERE id=$1",[id])).toMatchObject({priority:'medium',urgency:'medium',pct:100});
    const old=await one<string>("SELECT k3d_item_save(NULL,$1,'Cũ','done',0,NULL,'','focus',NULL,NULL) v",[today]);
    expect(await one("SELECT private.k3d_item_json(i) v FROM k3d_items i WHERE id=$1",[old])).toMatchObject({priority:'focus',urgency:'medium'});
    await db.query("UPDATE k3d_days SET closed_at=now() WHERE user_id=$1 AND work_date=$2",[staff,today]);
    expect(await fails("SELECT k3d_item_classify($1,'normal','low')",[old])).toMatch(/chốt/);
  });
});
