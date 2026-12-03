-- 3K hằng ngày (bản đơn giản): mỗi ngày là danh sách KR lẻ, không có tầng Mục tiêu.
-- Đo lường giống OKR; ưu tiên Trọng tâm (tối đa 1/ngày) > Cao > Vừa > Thấp.
-- Lập trước mốc plan_by (8h30) = đúng hạn; việc thêm sau mốc được gắn "Lập sau 8h30".
-- Chốt trước 24h = tổng kết đúng hạn; sau 24h vẫn chốt được nhưng tính muộn.
-- Dữ liệu 3K cũ (k3_goals/k3_actions/...) giữ nguyên, không bị đụng tới.
BEGIN;

CREATE TABLE IF NOT EXISTS public.k3d_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  work_date date NOT NULL,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 300),
  kind text NOT NULL DEFAULT 'done' CHECK (kind IN ('increase','decrease','percent','money','done')),
  start_value numeric NOT NULL DEFAULT 0,
  target numeric NOT NULL DEFAULT 1,
  current numeric NOT NULL DEFAULT 0,
  unit text CHECK (unit IS NULL OR char_length(unit) <= 40),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('focus','high','medium','low')),
  note text CHECK (note IS NULL OR char_length(note) <= 2000),
  carried_from uuid REFERENCES public.k3d_items(id) ON DELETE SET NULL,
  carried_to date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT k3d_items_shape CHECK (
    (kind = 'done' AND start_value = 0 AND target = 1 AND current IN (0,1))
    OR (kind IN ('increase','money') AND target > 0)
    OR (kind IN ('decrease','percent') AND target <> start_value))
);
CREATE INDEX IF NOT EXISTS k3d_items_user_date ON public.k3d_items(user_id, work_date);
CREATE UNIQUE INDEX IF NOT EXISTS k3d_items_one_focus ON public.k3d_items(user_id, work_date) WHERE priority = 'focus';

CREATE TABLE IF NOT EXISTS public.k3d_days (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  work_date date NOT NULL,
  first_planned_at timestamptz,
  closed_at timestamptz,
  note text CHECK (note IS NULL OR char_length(note) <= 2000),
  PRIMARY KEY (user_id, work_date)
);

ALTER TABLE public.k3d_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.k3d_days ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS k3d_items_own ON public.k3d_items;
CREATE POLICY k3d_items_own ON public.k3d_items FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS k3d_days_own ON public.k3d_days;
CREATE POLICY k3d_days_own ON public.k3d_days FOR SELECT TO authenticated USING (user_id = auth.uid());
REVOKE ALL ON public.k3d_items, public.k3d_days FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.k3d_items, public.k3d_days FROM authenticated;
GRANT SELECT ON public.k3d_items, public.k3d_days TO authenticated;

-- Mốc lập 3K: 8h30 (dùng chung cấu hình 3K hiện hành).
UPDATE public.k3_settings SET plan_by = '08:30', updated_at = now() WHERE id AND plan_by IS DISTINCT FROM '08:30';

CREATE OR REPLACE FUNCTION private.k3d_today() RETURNS date LANGUAGE sql STABLE AS $$
  SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
$$;
CREATE OR REPLACE FUNCTION private.k3d_plan_due(_d date) RETURNS timestamptz LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT (_d + coalesce((SELECT plan_by FROM public.k3_settings WHERE id LIMIT 1), '08:30'::time)) AT TIME ZONE 'Asia/Ho_Chi_Minh'
$$;
CREATE OR REPLACE FUNCTION private.k3d_close_due(_d date) RETURNS timestamptz LANGUAGE sql IMMUTABLE AS $$
  SELECT ((_d + 1)::timestamp) AT TIME ZONE 'Asia/Ho_Chi_Minh'
$$;
CREATE OR REPLACE FUNCTION private.k3d_pct(i public.k3d_items) RETURNS numeric LANGUAGE sql IMMUTABLE AS $$
  SELECT round(greatest(0, least(100,
    CASE WHEN i.kind = 'done' THEN least(i.current, 1) * 100
         WHEN i.target = i.start_value THEN 0
         ELSE (i.current - i.start_value) / (i.target - i.start_value) * 100 END)), 1)
$$;
CREATE OR REPLACE FUNCTION private.k3d_require_user(_uid uuid) RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF _uid IS NULL OR NOT private.is_active(_uid) THEN RAISE EXCEPTION 'Cần đăng nhập.' USING ERRCODE='42501'; END IF;
  IF NOT public.k3_can(_uid,'k3.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền dùng 3K.' USING ERRCODE='42501'; END IF;
END $$;
CREATE OR REPLACE FUNCTION private.k3d_assert_open(_uid uuid, _d date) RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.k3d_days WHERE user_id=_uid AND work_date=_d AND closed_at IS NOT NULL) THEN
    RAISE EXCEPTION 'Ngày này đã chốt, không sửa được nữa.'; END IF;
END $$;

CREATE OR REPLACE FUNCTION private.k3d_item_json(i public.k3d_items) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object('id',i.id,'work_date',i.work_date,'title',i.title,'kind',i.kind,
    'start_value',i.start_value,'target',i.target,'current',i.current,'unit',i.unit,'priority',i.priority,
    'note',i.note,'carried_from',i.carried_from,'carried_to',i.carried_to,'created_at',i.created_at,
    'late_added', i.created_at > private.k3d_plan_due(i.work_date),'pct',private.k3d_pct(i))
$$;

-- Đọc 1 ngày: của chính mình, hoặc của nhân viên trong phạm vi quản lý (_unit bắt buộc khi xem người khác).
CREATE OR REPLACE FUNCTION public.k3d_day_read(_user uuid, _date date, _unit text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); target uuid := coalesce(_user, auth.uid()); dd public.k3d_days; t date := private.k3d_today();
BEGIN
  IF uid IS NULL OR NOT private.is_active(uid) THEN RAISE EXCEPTION 'Cần đăng nhập.' USING ERRCODE='42501'; END IF;
  IF _date IS NULL OR _date < DATE '2026-01-01' OR _date > t + 31 THEN RAISE EXCEPTION 'Ngày không hợp lệ.'; END IF;
  IF target = uid THEN PERFORM private.k3d_require_user(uid);
  ELSIF _unit IS NULL OR NOT private.k3hub_can_view(uid, target, _unit, _date) THEN
    RAISE EXCEPTION 'Bạn không có quyền xem 3K của người này.' USING ERRCODE='42501'; END IF;
  SELECT * INTO dd FROM public.k3d_days WHERE user_id=target AND work_date=_date;
  RETURN jsonb_build_object(
    'user_id',target,'date',_date,'today',t,'server_now',now(),'own',target=uid,
    'full_name',(SELECT full_name FROM public.profiles WHERE id=target),
    'plan_due',private.k3d_plan_due(_date),'close_due',private.k3d_close_due(_date),
    'first_planned_at',dd.first_planned_at,'closed_at',dd.closed_at,'note',dd.note,
    'items',coalesce((SELECT jsonb_agg(private.k3d_item_json(i) ORDER BY
        array_position(ARRAY['focus','high','medium','low'],i.priority), i.created_at)
      FROM public.k3d_items i WHERE i.user_id=target AND i.work_date=_date),'[]'::jsonb),
    'carry',CASE WHEN target=uid AND _date=t THEN coalesce((SELECT jsonb_agg(private.k3d_item_json(i) ORDER BY i.work_date DESC, i.created_at)
      FROM public.k3d_items i WHERE i.user_id=uid AND i.work_date < t AND i.work_date >= t - 7
        AND i.carried_to IS NULL AND private.k3d_pct(i) < 100),'[]'::jsonb) ELSE '[]'::jsonb END);
END $$;

CREATE OR REPLACE FUNCTION public.k3d_item_save(_id uuid, _date date, _title text, _kind text, _start numeric,
  _target numeric, _unit text, _priority text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); t date := private.k3d_today(); old public.k3d_items; d date; nid uuid;
  k text := coalesce(_kind,'done'); st numeric := coalesce(_start,0); tg numeric := _target;
  pr text := coalesce(_priority,'medium');
BEGIN
  PERFORM private.k3d_require_user(uid);
  IF nullif(btrim(coalesce(_title,'')),'') IS NULL THEN RAISE EXCEPTION 'Nhập tên việc.'; END IF;
  IF k NOT IN ('increase','decrease','percent','money','done') THEN RAISE EXCEPTION 'Kiểu đo lường không hợp lệ.'; END IF;
  IF pr NOT IN ('focus','high','medium','low') THEN RAISE EXCEPTION 'Mức ưu tiên không hợp lệ.'; END IF;
  IF k = 'done' THEN st := 0; tg := 1;
  ELSIF k IN ('increase','money') THEN st := 0;
    IF tg IS NULL OR tg <= 0 THEN RAISE EXCEPTION 'Chỉ tiêu phải lớn hơn 0.'; END IF;
  ELSIF tg IS NULL OR tg = st THEN RAISE EXCEPTION 'Mục tiêu phải khác điểm bắt đầu.'; END IF;
  IF _id IS NULL THEN
    d := coalesce(_date, t);
    IF d < t OR d > t + 1 THEN RAISE EXCEPTION 'Chỉ lập việc cho hôm nay hoặc ngày mai.'; END IF;
  ELSE
    SELECT * INTO old FROM public.k3d_items WHERE id=_id AND user_id=uid FOR UPDATE;
    IF old.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy việc.'; END IF;
    d := old.work_date;
  END IF;
  PERFORM private.k3d_assert_open(uid, d);
  IF pr = 'focus' THEN
    UPDATE public.k3d_items SET priority='high', updated_at=now()
     WHERE user_id=uid AND work_date=d AND priority='focus' AND id IS DISTINCT FROM _id;
  END IF;
  IF _id IS NULL THEN
    IF (SELECT count(*) FROM public.k3d_items WHERE user_id=uid AND work_date=d) >= 30 THEN
      RAISE EXCEPTION 'Mỗi ngày tối đa 30 việc.'; END IF;
    INSERT INTO public.k3d_items(user_id,work_date,title,kind,start_value,target,current,unit,priority)
    VALUES (uid,d,btrim(_title),k,st,tg,st,CASE WHEN k IN ('increase','decrease') THEN nullif(btrim(coalesce(_unit,'')),'') END,pr)
    RETURNING id INTO nid;
    INSERT INTO public.k3d_days(user_id,work_date,first_planned_at) VALUES (uid,d,now())
      ON CONFLICT (user_id,work_date) DO UPDATE SET first_planned_at=coalesce(k3d_days.first_planned_at, excluded.first_planned_at);
    RETURN nid;
  END IF;
  UPDATE public.k3d_items SET title=btrim(_title), kind=k, start_value=st, target=tg,
    current=CASE WHEN old.kind=k AND old.start_value=st THEN
      CASE WHEN k='done' THEN least(greatest(old.current,0),1) ELSE old.current END ELSE st END,
    unit=CASE WHEN k IN ('increase','decrease') THEN nullif(btrim(coalesce(_unit,'')),'') END,
    priority=pr, updated_at=now() WHERE id=_id;
  RETURN _id;
END $$;

CREATE OR REPLACE FUNCTION public.k3d_item_update(_id uuid, _current numeric, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); i public.k3d_items;
BEGIN
  PERFORM private.k3d_require_user(uid);
  SELECT * INTO i FROM public.k3d_items WHERE id=_id AND user_id=uid FOR UPDATE;
  IF i.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy việc.'; END IF;
  PERFORM private.k3d_assert_open(uid, i.work_date);
  IF i.work_date > private.k3d_today() THEN RAISE EXCEPTION 'Chưa tới ngày làm việc này.'; END IF;
  IF _current IS NULL THEN RAISE EXCEPTION 'Nhập kết quả.'; END IF;
  IF i.kind = 'done' AND _current NOT IN (0,1) THEN RAISE EXCEPTION 'Kết quả không hợp lệ.'; END IF;
  IF i.kind IN ('increase','money') AND _current < 0 THEN RAISE EXCEPTION 'Kết quả không được âm.'; END IF;
  UPDATE public.k3d_items SET current=_current, note=nullif(btrim(coalesce(_note,'')),''), updated_at=now() WHERE id=_id;
END $$;

CREATE OR REPLACE FUNCTION public.k3d_item_delete(_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); i public.k3d_items;
BEGIN
  PERFORM private.k3d_require_user(uid);
  SELECT * INTO i FROM public.k3d_items WHERE id=_id AND user_id=uid FOR UPDATE;
  IF i.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy việc.'; END IF;
  PERFORM private.k3d_assert_open(uid, i.work_date);
  UPDATE public.k3d_items SET carried_to=NULL WHERE id=i.carried_from AND user_id=uid;
  DELETE FROM public.k3d_items WHERE id=_id;
END $$;

-- Chuyển việc chưa xong của các ngày trước sang hôm nay (bản sao giữ nguyên kết quả đang có).
CREATE OR REPLACE FUNCTION public.k3d_item_carry(_ids uuid[])
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); t date := private.k3d_today(); i public.k3d_items; n int := 0;
  has_focus boolean;
BEGIN
  PERFORM private.k3d_require_user(uid);
  PERFORM private.k3d_assert_open(uid, t);
  FOR i IN SELECT * FROM public.k3d_items WHERE id = ANY(coalesce(_ids,'{}')) AND user_id=uid
      AND work_date < t AND carried_to IS NULL ORDER BY work_date, created_at FOR UPDATE LOOP
    IF private.k3d_pct(i) >= 100 THEN CONTINUE; END IF;
    has_focus := EXISTS(SELECT 1 FROM public.k3d_items WHERE user_id=uid AND work_date=t AND priority='focus');
    INSERT INTO public.k3d_items(user_id,work_date,title,kind,start_value,target,current,unit,priority,carried_from)
    VALUES (uid,t,i.title,i.kind,i.start_value,i.target,i.current,i.unit,
      CASE WHEN i.priority='focus' AND has_focus THEN 'high' ELSE i.priority END,i.id);
    UPDATE public.k3d_items SET carried_to=t WHERE id=i.id;
    n := n + 1;
  END LOOP;
  IF n > 0 THEN
    INSERT INTO public.k3d_days(user_id,work_date,first_planned_at) VALUES (uid,t,now())
      ON CONFLICT (user_id,work_date) DO UPDATE SET first_planned_at=coalesce(k3d_days.first_planned_at, excluded.first_planned_at);
  END IF;
  RETURN n;
END $$;

CREATE OR REPLACE FUNCTION public.k3d_day_close(_date date, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  PERFORM private.k3d_require_user(uid);
  IF _date IS NULL OR _date > private.k3d_today() THEN RAISE EXCEPTION 'Chưa tới ngày này.'; END IF;
  IF _date < private.k3d_today() - 7 THEN RAISE EXCEPTION 'Ngày này đã quá lâu để chốt.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.k3d_items WHERE user_id=uid AND work_date=_date) THEN
    RAISE EXCEPTION 'Ngày này chưa có việc nào để chốt.'; END IF;
  PERFORM private.k3d_assert_open(uid, _date);
  UPDATE public.k3d_days SET closed_at=now(), note=nullif(btrim(coalesce(_note,'')),'') WHERE user_id=uid AND work_date=_date;
END $$;

-- Mở lại chỉ được trước 24h của ngày đó; sau 24h kết quả chốt là cố định.
CREATE OR REPLACE FUNCTION public.k3d_day_reopen(_date date)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  PERFORM private.k3d_require_user(uid);
  IF now() > private.k3d_close_due(_date) THEN RAISE EXCEPTION 'Đã qua 24h, không mở lại được.'; END IF;
  UPDATE public.k3d_days SET closed_at=NULL WHERE user_id=uid AND work_date=_date;
END $$;

-- Theo dõi nhân viên theo đơn vị (cùng phạm vi/quyền với Trung tâm 3K).
CREATE OR REPLACE FUNCTION public.k3d_team_read(_date date, _unit text DEFAULT 'org-company')
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); response jsonb;
BEGIN
  IF uid IS NULL OR NOT private.is_active(uid) THEN RAISE EXCEPTION 'Cần đăng nhập.' USING ERRCODE='42501'; END IF;
  IF _date IS NULL OR _date < DATE '2026-01-01' OR _date > private.k3d_today() + 31 THEN RAISE EXCEPTION 'Ngày xem không hợp lệ.'; END IF;
  IF _unit <> 'org-company' AND NOT EXISTS(SELECT 1 FROM public.org_units WHERE id=_unit AND active) THEN
    RAISE EXCEPTION 'Không tìm thấy đơn vị.'; END IF;
  IF _unit = 'org-company' AND NOT private.k3hub_exec(uid) THEN
    RAISE EXCEPTION 'Toàn công ty chỉ dành cho điều hành.' USING ERRCODE='42501'; END IF;
  SELECT jsonb_build_object('date',_date,'unit_id',_unit,'server_now',now(),
    'plan_due',private.k3d_plan_due(_date),'close_due',private.k3d_close_due(_date),
    'people',coalesce((SELECT jsonb_agg(to_jsonb(v) ORDER BY v.block_name, v.unit_name, v.full_name) FROM (
      SELECT DISTINCT ON (a.user_id) a.user_id::text user_id, p.full_name, a.unit_id, u.name unit_name,
        b.name block_name, t.name position,
        s.items, s.done, s.avg_pct, s.late_added, d.first_planned_at, d.closed_at,
        CASE WHEN d.first_planned_at IS NULL THEN 'none'
             WHEN d.first_planned_at <= private.k3d_plan_due(_date) THEN 'on_time' ELSE 'late' END plan_status,
        CASE WHEN d.closed_at IS NULL THEN 'none'
             WHEN d.closed_at <= private.k3d_close_due(_date) THEN 'on_time' ELSE 'late' END close_status,
        (SELECT jsonb_build_object('title',f.title,'pct',private.k3d_pct(f)) FROM public.k3d_items f
          WHERE f.user_id=a.user_id AND f.work_date=_date AND f.priority='focus' LIMIT 1) focus
      FROM public.org_assignments a
      JOIN public.profiles p ON p.id=a.user_id AND p.status='Đang hoạt động'
      JOIN public.org_units u ON u.id=a.unit_id AND u.active
      JOIN public.org_titles t ON t.id=a.title_id AND t.active
      JOIN LATERAL (SELECT root.name FROM private.k3hub_path(a.unit_id) pp
        JOIN public.org_units root ON root.id=pp.id AND root.kind='block'
        WHERE pp.id=ANY(private.k3hub_policy_at(_date)) ORDER BY pp.depth LIMIT 1) b ON true
      LEFT JOIN public.k3d_days d ON d.user_id=a.user_id AND d.work_date=_date
      LEFT JOIN LATERAL (SELECT count(*)::int items,
          count(*) FILTER (WHERE private.k3d_pct(i) >= 100)::int done,
          coalesce(round(avg(private.k3d_pct(i))),0)::int avg_pct,
          count(*) FILTER (WHERE i.created_at > private.k3d_plan_due(_date))::int late_added
        FROM public.k3d_items i WHERE i.user_id=a.user_id AND i.work_date=_date) s ON true
      WHERE a.status='active' AND a.starts_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now())
        AND (_unit='org-company' OR EXISTS(SELECT 1 FROM private.k3hub_path(a.unit_id) pp WHERE pp.id=_unit))
        AND a.user_id <> uid
        AND private.k3hub_can_view(uid,a.user_id,a.unit_id,_date)
      ORDER BY a.user_id, t.kind DESC, t.name) v),'[]'::jsonb)) INTO response;
  RETURN response;
END $$;

REVOKE ALL ON FUNCTION public.k3d_day_read(uuid,date,text), public.k3d_item_save(uuid,date,text,text,numeric,numeric,text,text),
  public.k3d_item_update(uuid,numeric,text), public.k3d_item_delete(uuid), public.k3d_item_carry(uuid[]),
  public.k3d_day_close(date,text), public.k3d_day_reopen(date), public.k3d_team_read(date,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.k3d_day_read(uuid,date,text), public.k3d_item_save(uuid,date,text,text,numeric,numeric,text,text),
  public.k3d_item_update(uuid,numeric,text), public.k3d_item_delete(uuid), public.k3d_item_carry(uuid[]),
  public.k3d_day_close(date,text), public.k3d_day_reopen(date), public.k3d_team_read(date,text) TO authenticated;
DO $$ DECLARE a uuid; b uuid; r jsonb; t jsonb; mk text; u uuid := '4a03d311-1e80-4c9f-8ec9-e8fad8f710e8';
BEGIN
 PERFORM set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
 a := public.k3d_item_save(NULL,NULL,'Gọi 10 khách','increase',0,10,'khách','focus');
 b := public.k3d_item_save(NULL,NULL,'Gửi báo giá','done',0,NULL,NULL,'focus');
 PERFORM public.k3d_item_update(a, 4, 'ok');
 PERFORM public.k3d_item_update(b, 1, null);
 r := public.k3d_day_read(NULL, private.k3d_today());
 PERFORM public.k3d_day_close(private.k3d_today(), 'xong');
 PERFORM set_config('request.jwt.claims', json_build_object('sub','513712ca-d679-41aa-9c68-97c3bb6cd9df','role','authenticated')::text, true);
 t := public.k3d_team_read(private.k3d_today(),'org-company');
 SELECT string_agg(p.full_name||'='||public.k3_can(p.id,'k3.use'),' | ') INTO mk FROM profiles p WHERE p.status='Đang hoạt động'
   AND EXISTS(SELECT 1 FROM org_assignments x WHERE x.user_id=p.id AND x.status='active' AND private.org_contains('b5e00000-0000-4000-8000-000000000001',x.unit_id));
 RAISE EXCEPTION 'DRYRUN_RESULT %', jsonb_build_object('items',(SELECT jsonb_agg(jsonb_build_object('t',x->>'title','p',x->>'priority','pct',x->>'pct','late',x->>'late_added')) FROM jsonb_array_elements(r->'items') x),
   'team_n',jsonb_array_length(t->'people'),'me',(SELECT x FROM jsonb_array_elements(t->'people') x WHERE x->>'user_id'=u::text),'mkt',mk)::text;
END $$;
