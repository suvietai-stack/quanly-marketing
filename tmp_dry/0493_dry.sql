-- 3K hằng ngày — bộ quy tắc thống nhất 03/12/2026:
--  * Giờ 3K cài theo phòng ban (k3d_config, kế thừa theo cây tổ chức, mặc định 'default'):
--    hạn lập (8h30), hạn chốt (24h), ngày làm việc (T2–T7), giờ nhắc lập (8h15) và nhắc chốt (17h30, 23h).
--    Hạn của từng ngày được chụp vào k3d_days khi lập việc đầu tiên để đổi cấu hình không làm sai lịch sử.
--  * Ngày nghỉ (ngoài work_days) và ngày nghỉ phép đã duyệt: không tính lỗi, không nhắc.
--  * Tối đa 3 việc Trọng tâm/ngày. Ghi nhận vượt chỉ tiêu (% không cắt ở 100, tối đa 999).
--  * Chốt sổ: việc chưa đạt 100% bắt buộc có VN (vấn đề–nguyên nhân) và GB (giải pháp).
--  * Thống kê tháng + Điểm kỷ luật 3K = (ngày lập KH + ngày tổng kết đúng hạn + ½ ngày tổng kết muộn)
--    / (ngày phải lập + ngày phải tổng kết) × 100.
BEGIN;

CREATE TABLE IF NOT EXISTS public.k3d_config (
  unit_id text PRIMARY KEY,
  plan_by time NOT NULL DEFAULT '08:30',
  close_by time NOT NULL DEFAULT '24:00',
  work_days smallint[] NOT NULL DEFAULT '{1,2,3,4,5,6}',
  remind_plan time DEFAULT '08:15',
  remind_close time[] NOT NULL DEFAULT '{17:30,23:00}',
  start_from date NOT NULL DEFAULT '2026-12-04',
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  CONSTRAINT k3d_config_days CHECK (work_days <@ '{1,2,3,4,5,6,7}'::smallint[] AND cardinality(work_days) BETWEEN 1 AND 7),
  CONSTRAINT k3d_config_times CHECK (plan_by > '00:00' AND plan_by < '24:00' AND close_by > plan_by
    AND (remind_plan IS NULL OR remind_plan < plan_by) AND cardinality(remind_close) <= 3)
);
INSERT INTO public.k3d_config(unit_id) VALUES ('default') ON CONFLICT DO NOTHING;
ALTER TABLE public.k3d_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS k3d_config_read ON public.k3d_config;
CREATE POLICY k3d_config_read ON public.k3d_config FOR SELECT TO authenticated USING (true);
REVOKE ALL ON public.k3d_config FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.k3d_config FROM authenticated;
GRANT SELECT ON public.k3d_config TO authenticated;

ALTER TABLE public.k3d_days ADD COLUMN IF NOT EXISTS plan_due timestamptz;
ALTER TABLE public.k3d_days ADD COLUMN IF NOT EXISTS close_due timestamptz;
ALTER TABLE public.k3d_items ADD COLUMN IF NOT EXISTS vn text CHECK (vn IS NULL OR char_length(vn) <= 1000);
ALTER TABLE public.k3d_items ADD COLUMN IF NOT EXISTS gb text CHECK (gb IS NULL OR char_length(gb) <= 1000);
DROP INDEX IF EXISTS public.k3d_items_one_focus;
CREATE INDEX IF NOT EXISTS k3d_items_focus ON public.k3d_items(user_id, work_date) WHERE priority = 'focus';

-- Đơn vị dùng để tra cấu hình: đơn vị duy nhất của người đó, nhiều vị trí thì lấy vị trí bắt đầu sớm nhất.
CREATE OR REPLACE FUNCTION private.k3d_unit(_u uuid, _d date) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce(private.k3_personal_unit(_u,_d), (SELECT a.unit_id FROM public.org_assignments a
    JOIN public.org_units ou ON ou.id=a.unit_id AND ou.active
    WHERE a.user_id=_u AND a.status='active' AND (a.ends_at IS NULL OR a.ends_at>now()) ORDER BY a.starts_at, a.unit_id LIMIT 1))
$$;

CREATE OR REPLACE FUNCTION private.k3d_cfg(_u uuid, _d date) RETURNS public.k3d_config LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c public.k3d_config; un text := private.k3d_unit(_u,_d);
BEGIN
  IF un IS NOT NULL THEN
    SELECT k.* INTO c FROM private.k3hub_path(un) p JOIN public.k3d_config k ON k.unit_id=p.id ORDER BY p.depth LIMIT 1;
    IF FOUND THEN RETURN c; END IF;
  END IF;
  SELECT * INTO c FROM public.k3d_config WHERE unit_id='default';
  IF NOT FOUND THEN
    c.unit_id:='default'; c.plan_by:='08:30'; c.close_by:='24:00'; c.work_days:='{1,2,3,4,5,6}';
    c.remind_plan:='08:15'; c.remind_close:='{17:30,23:00}'; c.start_from:='2026-12-04';
  END IF;
  RETURN c;
END $$;

CREATE OR REPLACE FUNCTION private.k3d_plan_due(_u uuid, _d date) RETURNS timestamptz LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce((SELECT plan_due FROM public.k3d_days WHERE user_id=_u AND work_date=_d),
    (_d + (private.k3d_cfg(_u,_d)).plan_by) AT TIME ZONE 'Asia/Ho_Chi_Minh')
$$;
CREATE OR REPLACE FUNCTION private.k3d_close_due(_u uuid, _d date) RETURNS timestamptz LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce((SELECT close_due FROM public.k3d_days WHERE user_id=_u AND work_date=_d),
    (_d + (private.k3d_cfg(_u,_d)).close_by) AT TIME ZONE 'Asia/Ho_Chi_Minh')
$$;
CREATE OR REPLACE FUNCTION private.k3d_on_leave(_u uuid, _d date) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (SELECT 1 FROM public.leave_requests l WHERE l.owner_id=_u AND l.type='leave' AND l.status='approved'
    AND _d BETWEEN (l.payload->>'start_date')::date AND (l.payload->>'end_date')::date)
$$;
CREATE OR REPLACE FUNCTION private.k3d_obligated(_u uuid, _d date) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT _d >= c.start_from AND extract(isodow FROM _d)::smallint = ANY(c.work_days) AND NOT private.k3d_on_leave(_u,_d)
  FROM (SELECT (private.k3d_cfg(_u,_d)).*) c
$$;

-- Tạo/ghi nhận ngày: chụp hạn lập/hạn chốt tại thời điểm lập việc đầu tiên.
CREATE OR REPLACE FUNCTION private.k3d_touch_day(_u uuid, _d date) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c public.k3d_config := private.k3d_cfg(_u,_d);
BEGIN
  INSERT INTO public.k3d_days(user_id,work_date,first_planned_at,plan_due,close_due)
  VALUES (_u,_d,now(),(_d + c.plan_by) AT TIME ZONE 'Asia/Ho_Chi_Minh',(_d + c.close_by) AT TIME ZONE 'Asia/Ho_Chi_Minh')
  ON CONFLICT (user_id,work_date) DO UPDATE SET
    first_planned_at=coalesce(k3d_days.first_planned_at, excluded.first_planned_at),
    plan_due=coalesce(k3d_days.plan_due, excluded.plan_due),
    close_due=coalesce(k3d_days.close_due, excluded.close_due);
END $$;
UPDATE public.k3d_days d SET plan_due=coalesce(d.plan_due,(d.work_date + (private.k3d_cfg(d.user_id,d.work_date)).plan_by) AT TIME ZONE 'Asia/Ho_Chi_Minh'),
  close_due=coalesce(d.close_due,(d.work_date + (private.k3d_cfg(d.user_id,d.work_date)).close_by) AT TIME ZONE 'Asia/Ho_Chi_Minh')
  WHERE d.plan_due IS NULL OR d.close_due IS NULL;

-- % thực đạt (ghi nhận vượt, tối đa 999). "Xong/Chưa" và "Không vượt quá" tối đa 100.
CREATE OR REPLACE FUNCTION private.k3d_pct(i public.k3d_items) RETURNS numeric LANGUAGE sql IMMUTABLE AS $$
  SELECT round(greatest(0, least(999,
    CASE WHEN i.kind = 'done' THEN least(i.current, 1) * 100
         WHEN i.kind = 'max' THEN CASE WHEN i.result_at IS NULL THEN 0
                                       WHEN i.current <= i.target THEN 100
                                       ELSE i.target / i.current * 100 END
         WHEN i.target = i.start_value THEN 0
         ELSE (i.current - i.start_value) / (i.target - i.start_value) * 100 END)), 1)
$$;

CREATE OR REPLACE FUNCTION private.k3d_item_json(i public.k3d_items) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object('id',i.id,'work_date',i.work_date,'title',i.title,'kind',i.kind,
    'start_value',i.start_value,'target',i.target,'current',i.current,'unit',i.unit,'priority',i.priority,
    'note',i.note,'vn',i.vn,'gb',i.gb,'steps',coalesce(i.steps,'[]'::jsonb),'result_at',i.result_at,
    'carried_from',i.carried_from,'carried_to',i.carried_to,'created_at',i.created_at,
    'late_added', i.created_at > private.k3d_plan_due(i.user_id,i.work_date),'pct',private.k3d_pct(i))
$$;

CREATE OR REPLACE FUNCTION public.k3d_day_read(_user uuid, _date date, _unit text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); who uuid := coalesce(_user, auth.uid()); dd public.k3d_days; t date := private.k3d_today();
  c public.k3d_config;
BEGIN
  IF uid IS NULL OR NOT private.is_active(uid) THEN RAISE EXCEPTION 'Cần đăng nhập.' USING ERRCODE='42501'; END IF;
  IF _date IS NULL OR _date < DATE '2026-01-01' OR _date > t + 31 THEN RAISE EXCEPTION 'Ngày không hợp lệ.'; END IF;
  IF who = uid THEN PERFORM private.k3d_require_user(uid);
  ELSIF _unit IS NULL OR NOT private.k3hub_can_view(uid, who, _unit, _date) THEN
    RAISE EXCEPTION 'Bạn không có quyền xem 3K của người này.' USING ERRCODE='42501'; END IF;
  SELECT * INTO dd FROM public.k3d_days WHERE user_id=who AND work_date=_date;
  c := private.k3d_cfg(who,_date);
  RETURN jsonb_build_object(
    'user_id',who,'date',_date,'today',t,'server_now',now(),'own',who=uid,
    'full_name',(SELECT full_name FROM public.profiles WHERE id=who),
    'plan_due',private.k3d_plan_due(who,_date),'close_due',private.k3d_close_due(who,_date),
    'obligated',private.k3d_obligated(who,_date),'focus_max',3,
    'config',jsonb_build_object('plan_by',to_char(c.plan_by,'HH24:MI'),'close_by',CASE WHEN c.close_by='24:00' THEN '24:00' ELSE to_char(c.close_by,'HH24:MI') END,'work_days',c.work_days),
    'first_planned_at',dd.first_planned_at,'closed_at',dd.closed_at,'note',dd.note,
    'items',coalesce((SELECT jsonb_agg(private.k3d_item_json(i) ORDER BY
        array_position(ARRAY['focus','high','medium','low'],i.priority), i.created_at)
      FROM public.k3d_items i WHERE i.user_id=who AND i.work_date=_date),'[]'::jsonb),
    'carry',CASE WHEN who=uid AND _date=t THEN coalesce((SELECT jsonb_agg(private.k3d_item_json(i) ORDER BY i.work_date DESC, i.created_at)
      FROM public.k3d_items i WHERE i.user_id=uid AND i.work_date < t AND i.work_date >= t - 7
        AND i.carried_to IS NULL AND private.k3d_pct(i) < 100),'[]'::jsonb) ELSE '[]'::jsonb END);
END $$;

CREATE OR REPLACE FUNCTION public.k3d_item_save(_id uuid, _date date, _title text, _kind text, _start numeric,
  _target numeric, _unit text, _priority text, _steps jsonb DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); t date := private.k3d_today(); prev public.k3d_items; d date; nid uuid;
  k text := coalesce(_kind,'done'); st numeric := coalesce(_start,0); tg numeric := _target;
  pr text := coalesce(_priority,'medium'); stp jsonb; cur numeric; keep_unit boolean;
BEGIN
  PERFORM private.k3d_require_user(uid);
  IF nullif(btrim(coalesce(_title,'')),'') IS NULL THEN RAISE EXCEPTION 'Nhập tên việc.'; END IF;
  IF k NOT IN ('done','checklist','increase','money','percent','max','decrease') THEN RAISE EXCEPTION 'Kiểu đo lường không hợp lệ.'; END IF;
  IF pr NOT IN ('focus','high','medium','low') THEN RAISE EXCEPTION 'Mức ưu tiên không hợp lệ.'; END IF;
  IF _id IS NOT NULL THEN
    SELECT * INTO prev FROM public.k3d_items WHERE id=_id AND user_id=uid FOR UPDATE;
    IF prev.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy việc.'; END IF;
  END IF;
  IF k = 'done' THEN st := 0; tg := 1;
  ELSIF k = 'checklist' THEN
    st := 0;
    SELECT jsonb_agg(jsonb_build_object('t', s.t, 'd', coalesce((SELECT (o->>'d')::boolean FROM jsonb_array_elements(coalesce(prev.steps,'[]')) o
        WHERE o->>'t' = s.t LIMIT 1), false)) ORDER BY s.n)
      INTO stp FROM (SELECT btrim(x) t, n FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(_steps)='array' THEN _steps ELSE '[]' END)
        WITH ORDINALITY AS e(x,n) WHERE btrim(x) <> '') s;
    IF stp IS NULL OR jsonb_array_length(stp) < 1 THEN RAISE EXCEPTION 'Checklist cần ít nhất 1 bước.'; END IF;
    IF jsonb_array_length(stp) > 20 THEN RAISE EXCEPTION 'Checklist tối đa 20 bước.'; END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(stp) e WHERE char_length(e->>'t') > 200) THEN RAISE EXCEPTION 'Tên bước tối đa 200 ký tự.'; END IF;
    tg := jsonb_array_length(stp);
  ELSIF k IN ('increase','money','percent') THEN st := 0;
    IF tg IS NULL OR tg <= 0 THEN RAISE EXCEPTION 'Chỉ tiêu phải lớn hơn 0.'; END IF;
  ELSIF k = 'max' THEN st := 0;
    IF tg IS NULL OR tg < 0 THEN RAISE EXCEPTION 'Nhập mức tối đa (từ 0 trở lên).'; END IF;
  ELSIF tg IS NULL OR tg = st THEN RAISE EXCEPTION 'Mục tiêu phải khác điểm bắt đầu.'; END IF;
  keep_unit := k IN ('increase','max','decrease');
  IF _id IS NULL THEN
    d := coalesce(_date, t);
    IF d < t OR d > t + 1 THEN RAISE EXCEPTION 'Chỉ lập việc cho hôm nay hoặc ngày mai.'; END IF;
  ELSE
    d := prev.work_date;
  END IF;
  PERFORM private.k3d_assert_open(uid, d);
  IF pr = 'focus' AND (SELECT count(*) FROM public.k3d_items WHERE user_id=uid AND work_date=d AND priority='focus'
      AND id IS DISTINCT FROM _id) >= 3 THEN
    RAISE EXCEPTION 'Mỗi ngày tối đa 3 việc Trọng tâm — hãy chuyển bớt một việc về mức Cao.'; END IF;
  cur := CASE WHEN k='checklist' THEN (SELECT count(*) FROM jsonb_array_elements(stp) e WHERE (e->>'d')::boolean) ELSE st END;
  IF _id IS NULL THEN
    IF (SELECT count(*) FROM public.k3d_items WHERE user_id=uid AND work_date=d) >= 30 THEN
      RAISE EXCEPTION 'Mỗi ngày tối đa 30 việc.'; END IF;
    PERFORM private.k3d_touch_day(uid, d);
    INSERT INTO public.k3d_items(user_id,work_date,title,kind,start_value,target,current,unit,priority,steps)
    VALUES (uid,d,btrim(_title),k,st,tg,cur,CASE WHEN keep_unit THEN nullif(btrim(coalesce(_unit,'')),'') END,pr,stp)
    RETURNING id INTO nid;
    RETURN nid;
  END IF;
  UPDATE public.k3d_items SET title=btrim(_title), kind=k, start_value=st, target=tg, steps=stp,
    current=CASE WHEN k='checklist' THEN cur
      WHEN prev.kind=k AND prev.start_value=st THEN CASE WHEN k='done' THEN least(greatest(prev.current,0),1) ELSE prev.current END
      ELSE st END,
    result_at=CASE WHEN prev.kind=k THEN prev.result_at END,
    unit=CASE WHEN keep_unit THEN nullif(btrim(coalesce(_unit,'')),'') END,
    priority=pr, updated_at=now() WHERE id=_id;
  RETURN _id;
END $$;

CREATE OR REPLACE FUNCTION public.k3d_item_carry(_ids uuid[])
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); t date := private.k3d_today(); i public.k3d_items; n int := 0;
BEGIN
  PERFORM private.k3d_require_user(uid);
  PERFORM private.k3d_assert_open(uid, t);
  FOR i IN SELECT * FROM public.k3d_items WHERE id = ANY(coalesce(_ids,'{}')) AND user_id=uid
      AND work_date < t AND carried_to IS NULL ORDER BY work_date, created_at FOR UPDATE LOOP
    IF private.k3d_pct(i) >= 100 THEN CONTINUE; END IF;
    IF n = 0 THEN PERFORM private.k3d_touch_day(uid, t); END IF;
    INSERT INTO public.k3d_items(user_id,work_date,title,kind,start_value,target,current,unit,priority,steps,carried_from)
    VALUES (uid,t,i.title,i.kind,i.start_value,i.target,
      CASE WHEN i.kind='max' THEN 0 ELSE i.current END,i.unit,
      CASE WHEN i.priority='focus' AND (SELECT count(*) FROM public.k3d_items x WHERE x.user_id=uid AND x.work_date=t AND x.priority='focus') >= 3
        THEN 'high' ELSE i.priority END,i.steps,i.id);
    UPDATE public.k3d_items SET carried_to=t WHERE id=i.id;
    n := n + 1;
  END LOOP;
  RETURN n;
END $$;

-- Chốt sổ kèm VNGB cho việc chưa đạt 100%: _vngb = [{"id":..., "vn":"...", "gb":"..."}].
DROP FUNCTION IF EXISTS public.k3d_day_close(date,text);
CREATE OR REPLACE FUNCTION public.k3d_day_close(_date date, _note text, _vngb jsonb DEFAULT '[]')
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); bad text;
BEGIN
  PERFORM private.k3d_require_user(uid);
  IF _date IS NULL OR _date > private.k3d_today() THEN RAISE EXCEPTION 'Chưa tới ngày này.'; END IF;
  IF _date < private.k3d_today() - 7 THEN RAISE EXCEPTION 'Ngày này đã quá 7 ngày, không chốt được nữa.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.k3d_items WHERE user_id=uid AND work_date=_date) THEN
    RAISE EXCEPTION 'Ngày này chưa có việc nào để chốt.'; END IF;
  PERFORM private.k3d_assert_open(uid, _date);
  UPDATE public.k3d_items i SET vn=nullif(btrim(coalesce(v->>'vn','')),''), gb=nullif(btrim(coalesce(v->>'gb','')),''), updated_at=now()
    FROM jsonb_array_elements(CASE WHEN jsonb_typeof(_vngb)='array' THEN _vngb ELSE '[]' END) v
    WHERE i.id=(v->>'id')::uuid AND i.user_id=uid AND i.work_date=_date;
  SELECT i.title INTO bad FROM public.k3d_items i WHERE i.user_id=uid AND i.work_date=_date AND private.k3d_pct(i) < 100
    AND (i.vn IS NULL OR i.gb IS NULL) ORDER BY i.created_at LIMIT 1;
  IF bad IS NOT NULL THEN RAISE EXCEPTION 'Việc "%" chưa đạt 100%% — cần ghi Vấn đề–Nguyên nhân và Giải pháp.', bad; END IF;
  PERFORM private.k3d_touch_day(uid, _date);
  UPDATE public.k3d_days SET closed_at=now(), note=nullif(btrim(coalesce(_note,'')),'') WHERE user_id=uid AND work_date=_date;
END $$;

CREATE OR REPLACE FUNCTION public.k3d_day_reopen(_date date)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  PERFORM private.k3d_require_user(uid);
  IF now() > private.k3d_close_due(uid,_date) THEN RAISE EXCEPTION 'Đã qua hạn chốt, không mở lại được.'; END IF;
  UPDATE public.k3d_days SET closed_at=NULL WHERE user_id=uid AND work_date=_date;
END $$;

-- Danh sách người trong phạm vi xem (dùng chung cho ngày/tháng).
CREATE OR REPLACE FUNCTION private.k3d_scope_people(_actor uuid, _date date, _unit text)
RETURNS TABLE(user_id uuid, full_name text, unit_id text, unit_name text, block_name text, title_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT DISTINCT ON (a.user_id) a.user_id, p.full_name, a.unit_id, u.name, b.name, t.name
  FROM public.org_assignments a
  JOIN public.profiles p ON p.id=a.user_id AND p.status='Đang hoạt động'
  JOIN public.org_units u ON u.id=a.unit_id AND u.active
  JOIN public.org_titles t ON t.id=a.title_id AND t.active
  JOIN LATERAL (SELECT root.name FROM private.k3hub_path(a.unit_id) pp
    JOIN public.org_units root ON root.id=pp.id AND root.kind='block'
    WHERE pp.id=ANY(private.k3hub_policy_at(_date)) ORDER BY pp.depth LIMIT 1) b ON true
  WHERE a.status='active' AND a.starts_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now())
    AND (_unit='org-company' OR EXISTS(SELECT 1 FROM private.k3hub_path(a.unit_id) pp WHERE pp.id=_unit))
    AND a.user_id <> _actor
    AND private.k3hub_can_view(_actor,a.user_id,a.unit_id,_date)
  ORDER BY a.user_id, t.kind DESC, t.name
$$;

CREATE OR REPLACE FUNCTION private.k3d_scope_guard(_uid uuid, _date date, _unit text) RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF _uid IS NULL OR NOT private.is_active(_uid) THEN RAISE EXCEPTION 'Cần đăng nhập.' USING ERRCODE='42501'; END IF;
  IF _date IS NULL OR _date < DATE '2026-01-01' OR _date > private.k3d_today() + 31 THEN RAISE EXCEPTION 'Ngày xem không hợp lệ.'; END IF;
  IF _unit <> 'org-company' AND NOT EXISTS(SELECT 1 FROM public.org_units WHERE id=_unit AND active) THEN
    RAISE EXCEPTION 'Không tìm thấy đơn vị.'; END IF;
  IF _unit = 'org-company' AND NOT private.k3hub_exec(_uid) THEN
    RAISE EXCEPTION 'Toàn công ty chỉ dành cho điều hành.' USING ERRCODE='42501'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.k3d_team_read(_date date, _unit text DEFAULT 'org-company')
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); response jsonb;
BEGIN
  PERFORM private.k3d_scope_guard(uid, _date, _unit);
  SELECT jsonb_build_object('date',_date,'unit_id',_unit,'server_now',now(),
    'can_config',private.is_super_admin(uid) OR private.has_permission(uid,'k3hub.config'),
    'people',coalesce((SELECT jsonb_agg(to_jsonb(v) - 'pdue' - 'cdue' - 'obl' || jsonb_build_object(
        'obligated',v.obl,'plan_due',v.pdue,'close_due',v.cdue,
        'plan_state',CASE WHEN v.first_planned_at<=v.pdue THEN 'planned' WHEN NOT v.obl THEN 'off' WHEN now()>v.pdue THEN 'missed' ELSE 'pending' END,
        'close_state',CASE WHEN v.closed_at IS NOT NULL AND v.closed_at<=v.cdue THEN 'on_time' WHEN v.closed_at IS NOT NULL THEN 'late'
          WHEN NOT v.obl THEN 'off' WHEN now()>v.cdue THEN 'missing' ELSE 'pending' END)
      ORDER BY v.block_name, v.unit_name, v.full_name) FROM (
      SELECT sp.user_id::text user_id, sp.full_name, sp.unit_id, sp.unit_name, sp.block_name, sp.title_name AS position,
        s.items, s.done, s.avg_pct, s.late_added, s.vngb, d.first_planned_at, d.closed_at,
        private.k3d_obligated(sp.user_id,_date) obl, private.k3d_plan_due(sp.user_id,_date) pdue, private.k3d_close_due(sp.user_id,_date) cdue,
        (SELECT jsonb_agg(jsonb_build_object('title',f.title,'pct',private.k3d_pct(f)) ORDER BY f.created_at) FROM public.k3d_items f
          WHERE f.user_id=sp.user_id AND f.work_date=_date AND f.priority='focus') focus
      FROM private.k3d_scope_people(uid,_date,_unit) sp
      LEFT JOIN public.k3d_days d ON d.user_id=sp.user_id AND d.work_date=_date
      LEFT JOIN LATERAL (SELECT count(*)::int items,
          count(*) FILTER (WHERE private.k3d_pct(i) >= 100)::int done,
          coalesce(round(avg(least(private.k3d_pct(i),100))),0)::int avg_pct,
          count(*) FILTER (WHERE i.created_at > coalesce(d.plan_due, private.k3d_plan_due(sp.user_id,_date)))::int late_added,
          count(*) FILTER (WHERE i.vn IS NOT NULL)::int vngb
        FROM public.k3d_items i WHERE i.user_id=sp.user_id AND i.work_date=_date) s ON true) v),'[]'::jsonb)) INTO response;
  RETURN response;
END $$;

-- Thống kê tháng: _unit NULL = của chính mình; có _unit = nhân viên trong phạm vi quản lý.
CREATE OR REPLACE FUNCTION public.k3d_month_stats(_month date, _unit text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE me uuid := auth.uid(); t date := private.k3d_today(); m0 date := date_trunc('month',_month)::date;
  m1 date := (date_trunc('month',_month) + interval '1 month - 1 day')::date; lastd date; response jsonb;
BEGIN
  IF _month IS NULL OR m0 > t OR m0 < DATE '2026-01-01' THEN RAISE EXCEPTION 'Tháng không hợp lệ.'; END IF;
  lastd := least(m1, t);
  IF _unit IS NULL THEN PERFORM private.k3d_require_user(me);
  ELSE PERFORM private.k3d_scope_guard(me, lastd, _unit); END IF;
  WITH ppl AS (
    SELECT sp.user_id uid, sp.full_name, sp.unit_id, sp.unit_name, sp.block_name, sp.title_name AS position
      FROM private.k3d_scope_people(me,lastd,_unit) sp WHERE _unit IS NOT NULL
    UNION ALL
    SELECT me, (SELECT full_name FROM public.profiles WHERE id=me), private.k3d_unit(me,lastd), NULL::text, NULL::text, NULL::text WHERE _unit IS NULL
  ), cf AS (SELECT p.*, private.k3d_cfg(p.uid, lastd) c FROM ppl p),
  days AS (SELECT cf.*, g::date dd FROM cf CROSS JOIN generate_series(m0::timestamp, lastd::timestamp, interval '1 day') g),
  calc AS (
    SELECT x.uid, x.dd,
      (x.dd >= (x.c).start_from AND extract(isodow FROM x.dd)::smallint = ANY((x.c).work_days) AND NOT private.k3d_on_leave(x.uid,x.dd)) obl,
      coalesce(k.plan_due, (x.dd + (x.c).plan_by) AT TIME ZONE 'Asia/Ho_Chi_Minh') pdue,
      coalesce(k.close_due, (x.dd + (x.c).close_by) AT TIME ZONE 'Asia/Ho_Chi_Minh') cdue,
      k.first_planned_at fp, k.closed_at ca, s.n, s.extra, s.avgp
    FROM days x LEFT JOIN public.k3d_days k ON k.user_id=x.uid AND k.work_date=x.dd
    LEFT JOIN LATERAL (SELECT count(*)::int n,
        count(*) FILTER (WHERE i.created_at > coalesce(k.plan_due,(x.dd + (x.c).plan_by) AT TIME ZONE 'Asia/Ho_Chi_Minh'))::int extra,
        avg(least(private.k3d_pct(i),100)) avgp
      FROM public.k3d_items i WHERE i.user_id=x.uid AND i.work_date=x.dd) s ON true
  ), st AS (
    SELECT c.*,
      CASE WHEN fp<=pdue THEN 'planned' WHEN NOT obl THEN 'off' WHEN now()>pdue THEN 'missed' ELSE 'pending' END ps,
      CASE WHEN ca IS NOT NULL AND ca<=cdue THEN 'on_time' WHEN ca IS NOT NULL THEN 'late'
           WHEN NOT obl THEN 'off' WHEN now()>cdue THEN 'missing' ELSE 'pending' END cs
    FROM calc c
  ), agg AS (
    SELECT uid,
      count(*) FILTER (WHERE obl AND now()>pdue)::int plan_days,
      count(*) FILTER (WHERE obl AND now()>pdue AND ps='planned')::int planned,
      count(*) FILTER (WHERE obl AND ps='missed')::int missed,
      count(*) FILTER (WHERE obl AND now()>cdue)::int close_days,
      count(*) FILTER (WHERE obl AND now()>cdue AND cs='on_time')::int closed_on_time,
      count(*) FILTER (WHERE obl AND cs='late')::int closed_late,
      count(*) FILTER (WHERE obl AND cs='missing')::int not_closed,
      coalesce(sum(n),0)::int items, coalesce(sum(extra),0)::int extra,
      round(avg(avgp) FILTER (WHERE n>0))::int avg_pct,
      jsonb_agg(jsonb_build_object('d',dd,'p',ps,'c',cs,'n',coalesce(n,0),'pct',round(avgp)) ORDER BY dd) days
    FROM st GROUP BY uid
  )
  SELECT jsonb_build_object('month',m0,'last',lastd,'unit_id',_unit,'server_now',now(),
    'people',coalesce(jsonb_agg(jsonb_build_object('user_id',p.uid,'full_name',p.full_name,'unit_id',p.unit_id,'unit_name',p.unit_name,
      'block_name',p.block_name,'position',p.position,
      'plan_days',a.plan_days,'planned',a.planned,'missed',a.missed,'close_days',a.close_days,
      'closed_on_time',a.closed_on_time,'closed_late',a.closed_late,'not_closed',a.not_closed,
      'items',a.items,'extra',a.extra,'avg_pct',a.avg_pct,
      'score',CASE WHEN a.plan_days + a.close_days = 0 THEN NULL
        ELSE round(100.0 * (a.planned + a.closed_on_time + 0.5 * a.closed_late) / (a.plan_days + a.close_days)) END,
      'days',a.days) ORDER BY p.block_name, p.unit_name, p.full_name),'[]'::jsonb))
  INTO response FROM ppl p JOIN agg a ON a.uid=p.uid;
  RETURN response;
END $$;

-- Cấu hình giờ 3K theo phòng ban.
CREATE OR REPLACE FUNCTION private.k3d_can_config(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce(private.is_super_admin(_uid),false) OR coalesce(private.has_permission(_uid,'k3hub.config'),false)
$$;
CREATE OR REPLACE FUNCTION public.k3d_config_read()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF uid IS NULL OR NOT private.is_active(uid) THEN RAISE EXCEPTION 'Cần đăng nhập.' USING ERRCODE='42501'; END IF;
  RETURN jsonb_build_object('can_edit',private.k3d_can_config(uid),
    'rows',coalesce((SELECT jsonb_agg(jsonb_build_object('unit_id',c.unit_id,
        'unit_name',CASE WHEN c.unit_id='default' THEN 'Mặc định toàn công ty' ELSE u.name END,
        'plan_by',to_char(c.plan_by,'HH24:MI'),'close_by',CASE WHEN c.close_by='24:00' THEN '24:00' ELSE to_char(c.close_by,'HH24:MI') END,
        'work_days',c.work_days,'start_from',c.start_from,'remind_plan',to_char(c.remind_plan,'HH24:MI'),
        'remind_close',(SELECT coalesce(jsonb_agg(to_char(r,'HH24:MI')),'[]'::jsonb) FROM unnest(c.remind_close) r))
      ORDER BY c.unit_id<>'default', u.name) FROM public.k3d_config c LEFT JOIN public.org_units u ON u.id=c.unit_id),'[]'::jsonb),
    'units',coalesce((SELECT jsonb_agg(jsonb_build_object('id',u.id,'name',u.name,'kind',u.kind) ORDER BY u.name)
      FROM public.org_units u WHERE u.active AND u.kind IN ('block','system','department')),'[]'::jsonb));
END $$;
CREATE OR REPLACE FUNCTION public.k3d_config_save(_unit text, _plan_by time, _close_by time, _work_days smallint[],
  _remind_plan time, _remind_close time[], _start_from date DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); r time;
BEGIN
  IF uid IS NULL OR NOT private.is_active(uid) OR NOT private.k3d_can_config(uid) THEN
    RAISE EXCEPTION 'Bạn không có quyền cài đặt giờ 3K.' USING ERRCODE='42501'; END IF;
  IF _unit IS NULL OR (_unit <> 'default' AND NOT EXISTS (SELECT 1 FROM public.org_units WHERE id=_unit AND active)) THEN
    RAISE EXCEPTION 'Không tìm thấy phòng ban.'; END IF;
  IF _plan_by IS NULL OR _close_by IS NULL OR _close_by <= _plan_by THEN RAISE EXCEPTION 'Hạn chốt phải sau hạn lập.'; END IF;
  IF _remind_plan IS NOT NULL AND _remind_plan >= _plan_by THEN RAISE EXCEPTION 'Giờ nhắc lập phải trước hạn lập.'; END IF;
  IF _work_days IS NULL OR cardinality(_work_days) = 0 THEN RAISE EXCEPTION 'Chọn ít nhất 1 ngày làm việc.'; END IF;
  FOREACH r IN ARRAY coalesce(_remind_close,'{}') LOOP
    IF r <= _plan_by OR r >= _close_by THEN RAISE EXCEPTION 'Giờ nhắc tổng kết phải nằm giữa hạn lập và hạn chốt.'; END IF;
  END LOOP;
  INSERT INTO public.k3d_config(unit_id,plan_by,close_by,work_days,remind_plan,remind_close,start_from,updated_at,updated_by)
  VALUES (_unit,_plan_by,_close_by,(SELECT array_agg(DISTINCT x ORDER BY x) FROM unnest(_work_days) x),_remind_plan,
    coalesce((SELECT array_agg(DISTINCT x ORDER BY x) FROM unnest(_remind_close) x),'{}'),
    coalesce(_start_from,(SELECT start_from FROM public.k3d_config WHERE unit_id='default'),'2026-12-04'),now(),uid)
  ON CONFLICT (unit_id) DO UPDATE SET plan_by=excluded.plan_by, close_by=excluded.close_by, work_days=excluded.work_days,
    remind_plan=excluded.remind_plan, remind_close=excluded.remind_close,
    start_from=coalesce(_start_from, k3d_config.start_from), updated_at=now(), updated_by=uid;
END $$;
CREATE OR REPLACE FUNCTION public.k3d_config_delete(_unit text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF uid IS NULL OR NOT private.is_active(uid) OR NOT private.k3d_can_config(uid) THEN
    RAISE EXCEPTION 'Bạn không có quyền cài đặt giờ 3K.' USING ERRCODE='42501'; END IF;
  IF _unit = 'default' THEN RAISE EXCEPTION 'Không xoá được cấu hình mặc định.'; END IF;
  DELETE FROM public.k3d_config WHERE unit_id=_unit;
END $$;

-- (Ngày trước start_from của phòng: không tính, không nhắc.)
-- Nhắc việc: chạy mỗi 15 phút, mỗi người tự theo giờ của phòng mình. Không nhắc Khối Marketing (làm riêng sau),
-- ngày nghỉ và người nghỉ phép. Thông báo trong app + đẩy về điện thoại (biz_k3_remind).
CREATE OR REPLACE FUNCTION public.k3d_reminder_tick()
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE d date := private.k3d_today(); tm time := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::time; u record; c public.k3d_config;
  r time; idx int; n int := 0; got int; un text; has_items boolean; closed boolean; tok text;
BEGIN
  FOR u IN SELECT p.id FROM public.profiles p WHERE p.status='Đang hoạt động'
      AND EXISTS (SELECT 1 FROM public.org_assignments a WHERE a.user_id=p.id AND a.status='active' AND (a.ends_at IS NULL OR a.ends_at>now())
        AND EXISTS (SELECT 1 FROM private.k3hub_path(a.unit_id) pp WHERE pp.id=ANY(private.k3hub_policy_at(d))))
      AND NOT EXISTS (SELECT 1 FROM public.org_assignments a WHERE a.user_id=p.id AND a.status='active' AND (a.ends_at IS NULL OR a.ends_at>now())
        AND private.org_contains('b5e00000-0000-4000-8000-000000000001', a.unit_id))
  LOOP
    IF NOT public.k3_can(u.id,'k3.use') OR NOT private.k3d_obligated(u.id,d) THEN CONTINUE; END IF;
    c := private.k3d_cfg(u.id,d); un := private.k3d_unit(u.id,d);
    has_items := EXISTS (SELECT 1 FROM public.k3d_items WHERE user_id=u.id AND work_date=d);
    closed := EXISTS (SELECT 1 FROM public.k3d_days WHERE user_id=u.id AND work_date=d AND closed_at IS NOT NULL);
    IF c.remind_plan IS NOT NULL AND NOT has_items AND tm >= c.remind_plan AND tm < c.plan_by AND tm - c.remind_plan < interval '30 minutes' THEN
      INSERT INTO public.notifications(recipient_id,kind,dedup_key,zalo_status,push_status,payload)
      VALUES (u.id,'biz_k3_remind','k3d:plan:'||d||':'||u.id,'ineligible','pending',jsonb_build_object('module','k3','slot','plan',
        'title','Lập kế hoạch 3K','message','Bạn chưa lập kế hoạch 3K hôm nay — hạn '||to_char(c.plan_by,'HH24"h"MI')||'.',
        'url',CASE WHEN un IS NULL THEN '/k3-center' ELSE '/k3/unit/'||un END))
      ON CONFLICT (dedup_key) DO NOTHING;
      GET DIAGNOSTICS got = ROW_COUNT; n := n + got;
    END IF;
    IF has_items AND NOT closed THEN
      idx := 0;
      FOREACH r IN ARRAY c.remind_close LOOP
        idx := idx + 1;
        IF tm >= r AND tm - r < interval '30 minutes' THEN
          INSERT INTO public.notifications(recipient_id,kind,dedup_key,zalo_status,push_status,payload)
          VALUES (u.id,'biz_k3_remind','k3d:close:'||d||':'||idx||':'||u.id,'ineligible','pending',jsonb_build_object('module','k3','slot','close',
            'title','Tổng kết 3K','message','Bạn chưa tổng kết & chốt sổ 3K hôm nay — hạn '||CASE WHEN c.close_by='24:00' THEN '24h' ELSE to_char(c.close_by,'HH24"h"MI') END||'.',
            'url',CASE WHEN un IS NULL THEN '/k3-center' ELSE '/k3/unit/'||un END))
          ON CONFLICT (dedup_key) DO NOTHING;
          GET DIAGNOSTICS got = ROW_COUNT; n := n + got;
        END IF;
      END LOOP;
    END IF;
  END LOOP;
  IF n > 0 THEN
    SELECT token INTO tok FROM public.push_config WHERE id = 1;
    BEGIN
      PERFORM net.http_post(url := 'https://base.suviet.vn/api/public/push/dispatch',
        headers := jsonb_build_object('Content-Type','application/json','x-push-token', tok), body := '{}'::jsonb);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END IF;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.k3d_reminder_tick() FROM PUBLIC, anon, authenticated;

DO $$ BEGIN
  PERFORM cron.unschedule('k3d-reminders') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname='k3d-reminders');
  PERFORM cron.schedule('k3d-reminders', '*/15 * * * *', 'SELECT public.k3d_reminder_tick();');
END $$;

DROP FUNCTION IF EXISTS private.k3d_plan_due(date);
DROP FUNCTION IF EXISTS private.k3d_close_due(date);

REVOKE ALL ON FUNCTION public.k3d_day_close(date,text,jsonb), public.k3d_month_stats(date,text), public.k3d_config_read(),
  public.k3d_config_save(text,time,time,smallint[],time,time[],date), public.k3d_config_delete(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.k3d_day_close(date,text,jsonb), public.k3d_month_stats(date,text), public.k3d_config_read(),
  public.k3d_config_save(text,time,time,smallint[],time,time[],date), public.k3d_config_delete(text) TO authenticated;
DO $$ DECLARE a uuid; b uuid; e1 text; e2 text; e3 text; r jsonb; ms jsonb; tm jsonb; cfg jsonb; n int; u uuid := '4a03d311-1e80-4c9f-8ec9-e8fad8f710e8';
BEGIN
 PERFORM set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
 a := public.k3d_item_save(NULL,NULL,'A','increase',0,10,'khách','focus');
 PERFORM public.k3d_item_save(NULL,NULL,'B','done',0,NULL,NULL,'focus');
 PERFORM public.k3d_item_save(NULL,NULL,'C','done',0,NULL,NULL,'focus');
 BEGIN PERFORM public.k3d_item_save(NULL,NULL,'D','done',0,NULL,NULL,'focus'); EXCEPTION WHEN OTHERS THEN e1 := SQLERRM; END;
 PERFORM public.k3d_item_update(a, 12, null);
 BEGIN PERFORM public.k3d_day_close(private.k3d_today(),'x','[]'); EXCEPTION WHEN OTHERS THEN e2 := SQLERRM; END;
 PERFORM public.k3d_day_close(private.k3d_today(),'x',(SELECT jsonb_agg(jsonb_build_object('id',id,'vn','thiếu thời gian','gb','làm sớm hơn')) FROM k3d_items WHERE user_id=u AND work_date=private.k3d_today()));
 r := public.k3d_day_read(NULL, private.k3d_today());
 ms := public.k3d_month_stats(private.k3d_today(), NULL);
 PERFORM set_config('request.jwt.claims', json_build_object('sub','513712ca-d679-41aa-9c68-97c3bb6cd9df','role','authenticated')::text, true);
 PERFORM public.k3d_config_save('biz-block','08:30','20:00','{1,2,3,4,5,6}','08:15','{17:30,19:00}');
 BEGIN PERFORM public.k3d_config_save('biz-block','08:30','20:00','{1,2,3,4,5,6}','08:15','{21:00}'); EXCEPTION WHEN OTHERS THEN e3 := SQLERRM; END;
 cfg := public.k3d_config_read();
 tm := public.k3d_month_stats(private.k3d_today(), 'biz-block');
 n := public.k3d_reminder_tick();
 RAISE EXCEPTION 'DRYRUN_RESULT %', jsonb_build_object('e1',e1,'e2',e2,'e3',e3,
   'items',(SELECT jsonb_agg(jsonb_build_object('t',x->>'title','p',x->>'priority','pct',x->>'pct')) FROM jsonb_array_elements(r->'items') x),
   'cfgday',r->'config','obl',r->'obligated',
   'me_days',jsonb_array_length(ms->'people'->0->'days'),
   'cfg_rows',jsonb_array_length(cfg->'rows'),'units',jsonb_array_length(cfg->'units'),
   'team_n',jsonb_array_length(tm->'people'),'dung',(SELECT x - 'days' FROM jsonb_array_elements(tm->'people') x WHERE x->>'user_id'=u::text),
   'tick',n)::text;
END $$;
