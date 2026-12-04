-- Mục tiêu KG theo chu kỳ (owner decision 2026-12-04):
--  * Mỗi KG có ngày bắt đầu / kết thúc riêng, dài bao lâu cũng được, có thể vắt qua nhiều tháng.
--    Xem theo tháng = lọc các KG có chạy trong tháng đó (giao nhau với tháng). Cột month giữ = tháng bắt đầu.
--  * Mỗi KF có hạn riêng (due_date, không bắt buộc, nằm trong khoảng của KG).
--  * Chốt & xác nhận theo từng KG (okr_objectives.status/lesson/...), không chốt cả tháng nữa.
--    okr_months giữ nguyên làm lịch sử; trạng thái tháng cũ được chép sang từng KG của tháng đó.
--  * 3K hằng ngày: chọn KF của KG đang chạy ngày đó (đang mở). Kèm hạn + % để 3K hiện "Sắp đến hạn".
--  * Nhắc 8h sáng: KF còn 3 ngày / 1 ngày / đến hạn hôm nay / quá hạn hôm qua; KG hết hạn hôm qua mà chưa chốt.
--  * Hàm cũ okr_objective_save(_month)/okr_month_close/okr_month_review vẫn chạy (bọc sang hàm mới) cho bản giao diện cũ.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';

-- ===== Bảng =====
ALTER TABLE public.okr_objectives
  ADD COLUMN IF NOT EXISTS start_date date,
  ADD COLUMN IF NOT EXISTS end_date date,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'open',
  ADD COLUMN IF NOT EXISTS lesson text,
  ADD COLUMN IF NOT EXISTS closed_at timestamptz,
  ADD COLUMN IF NOT EXISTS confirmed_by uuid REFERENCES public.profiles(id),
  ADD COLUMN IF NOT EXISTS confirmed_at timestamptz,
  ADD COLUMN IF NOT EXISTS review_note text;

-- KG cũ = cả tháng của nó.
UPDATE public.okr_objectives SET start_date = month WHERE start_date IS NULL;
UPDATE public.okr_objectives SET end_date = (month + interval '1 month - 1 day')::date WHERE end_date IS NULL;
-- Trạng thái chốt tháng cũ chép sang từng KG của tháng đó (chỉ lần đầu: KG chưa có dấu vết chốt).
UPDATE public.okr_objectives o SET status=m.status, lesson=m.lesson, closed_at=m.closed_at,
    confirmed_by=m.confirmed_by, confirmed_at=m.confirmed_at, review_note=m.review_note
  FROM public.okr_months m
  WHERE m.user_id=o.user_id AND m.month=o.month AND o.status='open' AND o.closed_at IS NULL AND o.review_note IS NULL
    AND (m.status <> 'open' OR m.review_note IS NOT NULL);

ALTER TABLE public.okr_objectives ALTER COLUMN start_date SET NOT NULL, ALTER COLUMN end_date SET NOT NULL;
ALTER TABLE public.okr_objectives DROP CONSTRAINT IF EXISTS okr_objectives_cycle_check;
ALTER TABLE public.okr_objectives ADD CONSTRAINT okr_objectives_cycle_check CHECK (end_date >= start_date);
ALTER TABLE public.okr_objectives DROP CONSTRAINT IF EXISTS okr_objectives_status_check;
ALTER TABLE public.okr_objectives ADD CONSTRAINT okr_objectives_status_check CHECK (status IN ('open','closed','confirmed'));
ALTER TABLE public.okr_objectives DROP CONSTRAINT IF EXISTS okr_objectives_lesson_check;
ALTER TABLE public.okr_objectives ADD CONSTRAINT okr_objectives_lesson_check CHECK (lesson IS NULL OR length(lesson) <= 4000);
ALTER TABLE public.okr_objectives DROP CONSTRAINT IF EXISTS okr_objectives_review_note_check;
ALTER TABLE public.okr_objectives ADD CONSTRAINT okr_objectives_review_note_check CHECK (review_note IS NULL OR length(review_note) <= 2000);
CREATE INDEX IF NOT EXISTS okr_objectives_user_cycle ON public.okr_objectives(user_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS okr_objectives_cycle ON public.okr_objectives(start_date, end_date);

ALTER TABLE public.okr_key_results ADD COLUMN IF NOT EXISTS due_date date;
CREATE INDEX IF NOT EXISTS okr_key_results_due ON public.okr_key_results(due_date) WHERE due_date IS NOT NULL;

-- ===== Khoá theo KG =====
-- Khoá dòng KG của chính mình và báo lỗi nếu KG đã chốt.
CREATE OR REPLACE FUNCTION private.okr_lock_open_kg(_oid uuid, _user uuid) RETURNS public.okr_objectives
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o public.okr_objectives;
BEGIN
  SELECT * INTO o FROM public.okr_objectives WHERE id=_oid AND user_id=_user FOR UPDATE;
  IF o.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy KG của bạn.' USING ERRCODE='P0002'; END IF;
  IF o.status <> 'open' THEN RAISE EXCEPTION 'KG này đã chốt, không sửa được nữa.' USING ERRCODE='55000'; END IF;
  RETURN o;
END $$;

-- ===== Lưu KG =====
-- _krs: [{id?, title, kind, focus, start, target, unit, steps?, due?}]. Thiếu khoá "due" = giữ hạn cũ.
CREATE OR REPLACE FUNCTION public.okr_kg_save(_id uuid, _start date, _end date, _title text, _description text, _krs jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); oid uuid; o public.okr_objectives; kr jsonb; keep uuid[] := '{}'; kid uuid; n int := 0;
  k text; st numeric; tg numeric; stp jsonb; prev public.okr_key_results; due date;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền đặt mục tiêu KG.' USING ERRCODE='42501'; END IF;
  IF _start IS NULL OR _end IS NULL THEN RAISE EXCEPTION 'Chọn ngày bắt đầu và ngày kết thúc của KG.' USING ERRCODE='22023'; END IF;
  IF _end < _start THEN RAISE EXCEPTION 'Ngày kết thúc phải sau ngày bắt đầu.' USING ERRCODE='22023'; END IF;
  IF _end - _start > 1825 THEN RAISE EXCEPTION 'KG dài tối đa 5 năm.' USING ERRCODE='22023'; END IF;
  IF coalesce(length(btrim(_title)),0) = 0 THEN RAISE EXCEPTION 'Chưa nhập KG.' USING ERRCODE='22023'; END IF;
  IF jsonb_typeof(_krs) <> 'array' OR jsonb_array_length(_krs) NOT BETWEEN 1 AND 10 THEN
    RAISE EXCEPTION 'Mỗi KG cần 1–10 KF.' USING ERRCODE='22023'; END IF;

  IF _id IS NULL THEN
    IF _end < private.okr_today() - 31 THEN RAISE EXCEPTION 'KG đã kết thúc quá 1 tháng, không tạo mới được.' USING ERRCODE='22023'; END IF;
    INSERT INTO public.okr_objectives(user_id, month, start_date, end_date, title, description, sort)
    VALUES (uid, date_trunc('month',_start)::date, _start, _end, btrim(_title), nullif(btrim(coalesce(_description,'')),''),
            (SELECT coalesce(max(sort),0)+1 FROM public.okr_objectives WHERE user_id=uid))
    RETURNING id INTO oid;
  ELSE
    o := private.okr_lock_open_kg(_id, uid);
    oid := o.id;
    UPDATE public.okr_objectives SET title=btrim(_title), description=nullif(btrim(coalesce(_description,'')),''),
      start_date=_start, end_date=_end, month=date_trunc('month',_start)::date, updated_at=now() WHERE id=oid;
  END IF;

  FOR kr IN SELECT value FROM jsonb_array_elements(_krs) LOOP
    n := n + 1; stp := NULL; prev := NULL;
    k := coalesce(nullif(kr->>'kind',''),'increase');
    IF k NOT IN ('increase','money','budget','percent','max','ratio','done','checklist','decrease') THEN RAISE EXCEPTION 'Cách đo của KF % không hợp lệ.', n USING ERRCODE='22023'; END IF;
    IF coalesce(length(btrim(kr->>'title')),0) = 0 THEN RAISE EXCEPTION 'KF % chưa có tên.', n USING ERRCODE='22023'; END IF;
    kid := nullif(kr->>'id','')::uuid;
    SELECT * INTO prev FROM public.okr_key_results WHERE id=kid AND objective_id=oid;
    due := CASE WHEN kr ? 'due' THEN nullif(kr->>'due','')::date ELSE prev.due_date END;
    IF due IS NOT NULL AND (due < _start OR due > _end) THEN
      RAISE EXCEPTION 'Hạn của KF % phải nằm trong thời gian của KG.', n USING ERRCODE='22023'; END IF;
    IF k = 'done' THEN st := 0; tg := 1;
    ELSIF k = 'checklist' THEN
      st := 0;
      SELECT jsonb_agg(jsonb_build_object('t', s.t, 'd', coalesce((SELECT (x->>'d')::boolean FROM jsonb_array_elements(coalesce(prev.steps,'[]')) x
          WHERE x->>'t' = s.t LIMIT 1), false)) ORDER BY s.ord)
        INTO stp FROM (SELECT left(btrim(x),200) t, ord FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(kr->'steps')='array' THEN kr->'steps' ELSE '[]' END)
          WITH ORDINALITY AS e(x,ord) WHERE btrim(x) <> '') s;
      IF stp IS NULL OR jsonb_array_length(stp) NOT BETWEEN 1 AND 20 THEN RAISE EXCEPTION 'KF % (checklist) cần 1–20 bước.', n USING ERRCODE='22023'; END IF;
      tg := jsonb_array_length(stp);
    ELSIF k IN ('percent','decrease') THEN st := coalesce((kr->>'start')::numeric, 0); tg := (kr->>'target')::numeric;
    ELSE st := 0; tg := (kr->>'target')::numeric; END IF;
    IF tg IS NULL OR tg < 0 OR st < 0 THEN RAISE EXCEPTION 'KF % cần chỉ tiêu hợp lệ.', n USING ERRCODE='22023'; END IF;
    IF k = 'decrease' AND tg >= st THEN RAISE EXCEPTION 'KF % (giảm xuống): mục tiêu phải nhỏ hơn điểm bắt đầu.', n USING ERRCODE='22023'; END IF;
    IF k IN ('increase','money','budget','ratio') AND tg <= 0 THEN RAISE EXCEPTION 'KF %: chỉ tiêu phải lớn hơn 0.', n USING ERRCODE='22023'; END IF;
    IF k = 'percent' AND tg <= st THEN RAISE EXCEPTION 'KF %: tỷ lệ mục tiêu phải lớn hơn 0.', n USING ERRCODE='22023'; END IF;
    IF prev.id IS NOT NULL THEN
      UPDATE public.okr_key_results SET title=btrim(kr->>'title'), kind=k, is_focus=coalesce((kr->>'focus')::boolean,false), start_value=st, target=tg, steps=stp,
        current = CASE WHEN k='checklist' THEN (SELECT count(*) FROM jsonb_array_elements(stp) e WHERE (e->>'d')::boolean)
                       WHEN kind <> k THEN st ELSE current END,
        manual_base = CASE WHEN kind <> k THEN 0 ELSE manual_base END, due_date=due,
        unit=CASE WHEN k IN ('increase','max','decrease') THEN left(btrim(coalesce(kr->>'unit','')),40) ELSE '' END, sort=n, updated_at=now() WHERE id=kid;
    ELSE
      INSERT INTO public.okr_key_results(objective_id, title, kind, is_focus, start_value, target, current, unit, sort, steps, due_date)
      VALUES (oid, btrim(kr->>'title'), k, coalesce((kr->>'focus')::boolean,false), st, tg, st,
        CASE WHEN k IN ('increase','max','decrease') THEN left(btrim(coalesce(kr->>'unit','')),40) ELSE '' END, n, stp, due)
      RETURNING id INTO kid;
    END IF;
    PERFORM private.okr_kr_sync(kid);
    keep := keep || kid;
  END LOOP;
  DELETE FROM public.okr_key_results WHERE objective_id=oid AND NOT (id = ANY(keep));
  RETURN oid;
END $$;

-- Hàm cũ (giao diện bản trước): KG mới = cả tháng; sửa KG thì giữ nguyên khoảng ngày.
CREATE OR REPLACE FUNCTION public.okr_objective_save(_id uuid, _month date, _title text, _description text, _krs jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE m date := date_trunc('month',_month)::date; s date; e date;
BEGIN
  IF _id IS NOT NULL THEN SELECT start_date, end_date INTO s, e FROM public.okr_objectives WHERE id=_id; END IF;
  IF s IS NULL THEN s := m; e := (m + interval '1 month - 1 day')::date; END IF;
  RETURN public.okr_kg_save(_id, s, e, _title, _description, _krs);
END $$;

CREATE OR REPLACE FUNCTION public.okr_objective_delete(_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền đặt mục tiêu KG.' USING ERRCODE='42501'; END IF;
  PERFORM private.okr_lock_open_kg(_id, uid);
  DELETE FROM public.okr_objectives WHERE id=_id;
END $$;

CREATE OR REPLACE FUNCTION public.okr_objective_set_focus(_id uuid, _focus boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền đặt mục tiêu KG.' USING ERRCODE='42501'; END IF;
  PERFORM private.okr_lock_open_kg(_id, uid);
  UPDATE public.okr_objectives SET is_focus=coalesce(_focus,false), updated_at=now() WHERE id=_id;
END $$;

-- ===== Số liệu KF =====
CREATE OR REPLACE FUNCTION private.okr_kr_sync(_kr uuid) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$
  UPDATE public.okr_key_results k SET current = k.manual_base + coalesce((SELECT sum(i.current) FROM public.k3d_items i
      WHERE i.kr_id=k.id AND i.kind=k.kind AND i.carried_to IS NULL),0), updated_at=now()
  FROM public.okr_objectives o
  WHERE k.id=_kr AND o.id=k.objective_id AND o.status='open' AND k.kind IN ('increase','money','budget')
$$;

CREATE OR REPLACE FUNCTION public.okr_kr_set_value(_kr_id uuid, _value numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); k public.okr_key_results; daily numeric;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền cập nhật mục tiêu.' USING ERRCODE='42501'; END IF;
  SELECT kr.* INTO k FROM public.okr_key_results kr JOIN public.okr_objectives o ON o.id=kr.objective_id WHERE kr.id=_kr_id AND o.user_id=uid;
  IF k.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy KF của bạn.' USING ERRCODE='P0002'; END IF;
  PERFORM private.okr_lock_open_kg(k.objective_id, uid);
  SELECT * INTO k FROM public.okr_key_results WHERE id=_kr_id FOR UPDATE;
  IF k.kind = 'checklist' THEN RAISE EXCEPTION 'KF checklist: tích từng bước.' USING ERRCODE='22023'; END IF;
  IF _value IS NULL OR _value < 0 THEN RAISE EXCEPTION 'Số không hợp lệ.' USING ERRCODE='22023'; END IF;
  IF k.kind='done' AND _value NOT IN (0,1) THEN RAISE EXCEPTION 'Số không hợp lệ.' USING ERRCODE='22023'; END IF;
  IF k.kind IN ('increase','money','budget') THEN
    SELECT coalesce(sum(i.current),0) INTO daily FROM public.k3d_items i WHERE i.kr_id=k.id AND i.kind=k.kind AND i.carried_to IS NULL;
    UPDATE public.okr_key_results SET manual_base=_value - daily, updated_at=now() WHERE id=k.id;
    PERFORM private.okr_kr_sync(k.id);
  ELSE
    UPDATE public.okr_key_results SET current=_value, updated_at=now() WHERE id=k.id;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.okr_kr_check(_kr_id uuid, _done jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); k public.okr_key_results; stp jsonb;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền cập nhật mục tiêu.' USING ERRCODE='42501'; END IF;
  SELECT kr.* INTO k FROM public.okr_key_results kr JOIN public.okr_objectives o ON o.id=kr.objective_id WHERE kr.id=_kr_id AND o.user_id=uid;
  IF k.id IS NULL OR k.kind <> 'checklist' THEN RAISE EXCEPTION 'Không tìm thấy KF checklist của bạn.' USING ERRCODE='P0002'; END IF;
  PERFORM private.okr_lock_open_kg(k.objective_id, uid);
  SELECT * INTO k FROM public.okr_key_results WHERE id=_kr_id FOR UPDATE;
  IF jsonb_typeof(_done) <> 'array' OR jsonb_array_length(_done) <> jsonb_array_length(k.steps) THEN
    RAISE EXCEPTION 'Danh sách bước đã thay đổi, tải lại trang.' USING ERRCODE='22023'; END IF;
  SELECT jsonb_agg(jsonb_build_object('t', s.v->>'t', 'd', coalesce((_done->>(s.ord::int - 1))::boolean, false)) ORDER BY s.ord)
    INTO stp FROM jsonb_array_elements(k.steps) WITH ORDINALITY AS s(v,ord);
  UPDATE public.okr_key_results SET steps=stp, current=(SELECT count(*) FROM jsonb_array_elements(stp) e WHERE (e->>'d')::boolean), updated_at=now() WHERE id=k.id;
END $$;

-- ===== Check-in tuần: tuần phải giao với thời gian của KG =====
CREATE OR REPLACE FUNCTION public.okr_review_save(_objective_id uuid, _week_start date, _confidence text, _done text, _blockers text, _next text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); o public.okr_objectives; cur_week date := date_trunc('week', private.okr_today())::date; late boolean; row_id uuid;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền check-in.' USING ERRCODE='42501'; END IF;
  o := private.okr_lock_open_kg(_objective_id, uid);
  IF _week_start IS NULL OR extract(isodow FROM _week_start) <> 1 OR _week_start NOT IN (cur_week, cur_week - 7) THEN
    RAISE EXCEPTION 'Chỉ check-in cho tuần này hoặc tuần trước.' USING ERRCODE='22023'; END IF;
  IF _week_start + 6 < o.start_date OR _week_start > o.end_date THEN
    RAISE EXCEPTION 'Tuần check-in không nằm trong thời gian của KG.' USING ERRCODE='22023'; END IF;
  IF _confidence NOT IN ('on_track','at_risk','off_track') THEN RAISE EXCEPTION 'Chưa chọn mức tự tin.' USING ERRCODE='22023'; END IF;
  late := now() > private.okr_week_deadline(_week_start);
  INSERT INTO public.okr_reviews(objective_id, user_id, week_start, confidence, done, blockers, next_steps, is_late, submitted_at)
  VALUES (_objective_id, uid, _week_start, _confidence, nullif(btrim(coalesce(_done,'')),''), nullif(btrim(coalesce(_blockers,'')),''),
          nullif(btrim(coalesce(_next,'')),''), late, now())
  ON CONFLICT (objective_id, week_start) DO UPDATE SET confidence=EXCLUDED.confidence, done=EXCLUDED.done, blockers=EXCLUDED.blockers,
    next_steps=EXCLUDED.next_steps, is_late=public.okr_reviews.is_late OR EXCLUDED.is_late, submitted_at=now()
  RETURNING id INTO row_id;
  RETURN jsonb_build_object('id', row_id, 'is_late', late);
END $$;

-- ===== Chốt & xác nhận theo từng KG =====
CREATE OR REPLACE FUNCTION public.okr_kg_close(_id uuid, _lesson text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền chốt KG.' USING ERRCODE='42501'; END IF;
  PERFORM private.okr_lock_open_kg(_id, uid);
  UPDATE public.okr_key_results k SET final_pct = private.okr_kr_pct(k.kind, k.start_value, k.target, k.current), updated_at=now()
    WHERE k.objective_id=_id;
  UPDATE public.okr_objectives SET status='closed', lesson=nullif(btrim(coalesce(_lesson,'')),''), closed_at=now(),
    review_note=NULL, updated_at=now() WHERE id=_id;
END $$;

CREATE OR REPLACE FUNCTION public.okr_kg_review(_id uuid, _approve boolean, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); st text;
BEGIN
  IF NOT private.sig_can(uid,'okr.confirm') THEN RAISE EXCEPTION 'Bạn chưa có quyền xác nhận KG.' USING ERRCODE='42501'; END IF;
  SELECT status INTO st FROM public.okr_objectives WHERE id=_id FOR UPDATE;
  IF st IS DISTINCT FROM 'closed' THEN RAISE EXCEPTION 'KG này chưa được nhân viên chốt.' USING ERRCODE='55000'; END IF;
  IF _approve THEN
    UPDATE public.okr_objectives SET status='confirmed', confirmed_by=uid, confirmed_at=now(),
      review_note=nullif(btrim(coalesce(_note,'')),''), updated_at=now() WHERE id=_id;
  ELSE
    UPDATE public.okr_objectives SET status='open', closed_at=NULL,
      review_note=nullif(btrim(coalesce(_note,'')),''), updated_at=now() WHERE id=_id;
    UPDATE public.okr_key_results SET final_pct=NULL WHERE objective_id=_id;
    PERFORM private.okr_kr_sync(k.id) FROM public.okr_key_results k WHERE k.objective_id=_id;
  END IF;
END $$;

-- Hàm cũ: chốt / xác nhận cả tháng = làm cho từng KG bắt đầu trong tháng đó.
CREATE OR REPLACE FUNCTION public.okr_month_close(_month date, _lesson text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); r record; n int := 0;
BEGIN
  FOR r IN SELECT id FROM public.okr_objectives WHERE user_id=uid AND month=date_trunc('month',_month)::date AND status='open' LOOP
    PERFORM public.okr_kg_close(r.id, _lesson); n := n + 1;
  END LOOP;
  IF n = 0 THEN RAISE EXCEPTION 'Không có KG nào đang mở để chốt.' USING ERRCODE='22023'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.okr_month_review(_user uuid, _month date, _approve boolean, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE r record; n int := 0;
BEGIN
  FOR r IN SELECT id FROM public.okr_objectives WHERE user_id=_user AND month=date_trunc('month',_month)::date AND status='closed' LOOP
    PERFORM public.okr_kg_review(r.id, _approve, _note); n := n + 1;
  END LOOP;
  IF n = 0 THEN RAISE EXCEPTION 'Không có KG nào chờ xác nhận.' USING ERRCODE='55000'; END IF;
END $$;

-- ===== 3K hằng ngày =====
-- KF chọn được = KF của KG đang mở và đang chạy vào ngày đó. Kèm hạn + % để 3K hiện "Sắp đến hạn".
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
    'krs',CASE WHEN who=uid THEN coalesce((SELECT jsonb_agg(jsonb_build_object('id',k.id,'title',k.title,'kind',k.kind,'unit',k.unit,
        'target',k.target,'current',k.current,'start_value',k.start_value,'is_focus',k.is_focus,'objective',o.title,'objective_focus',o.is_focus,
        'due_date',k.due_date,'objective_end',o.end_date,'pct',private.okr_kr_pct(k.kind,k.start_value,k.target,k.current))
        ORDER BY o.is_focus DESC, o.sort, k.is_focus DESC, k.due_date NULLS LAST, k.sort)
      FROM public.okr_objectives o JOIN public.okr_key_results k ON k.objective_id=o.id
      WHERE o.user_id=uid AND o.status='open' AND _date BETWEEN o.start_date AND o.end_date),'[]'::jsonb) ELSE '[]'::jsonb END,
    'carry',CASE WHEN who=uid AND _date=t THEN coalesce((SELECT jsonb_agg(private.k3d_item_json(i) ORDER BY i.work_date DESC, i.created_at)
      FROM public.k3d_items i WHERE i.user_id=uid AND i.work_date < t AND i.work_date >= t - 7
        AND i.carried_to IS NULL AND private.k3d_pct(i) < 100),'[]'::jsonb) ELSE '[]'::jsonb END);
END $$;

CREATE OR REPLACE FUNCTION public.k3d_item_save(_id uuid, _date date, _title text, _kind text, _start numeric,
  _target numeric, _unit text, _priority text, _steps jsonb DEFAULT NULL, _kr_id uuid DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); t date := private.k3d_today(); prev public.k3d_items; d date; nid uuid;
  k text := coalesce(_kind,'done'); st numeric := coalesce(_start,0); tg numeric := _target;
  pr text := coalesce(_priority,'medium'); stp jsonb; cur numeric; keep_unit boolean;
BEGIN
  PERFORM private.k3d_require_user(uid);
  IF nullif(btrim(coalesce(_title,'')),'') IS NULL THEN RAISE EXCEPTION 'Nhập tên việc.'; END IF;
  IF k NOT IN ('done','checklist','increase','money','budget','percent','max','ratio','decrease') THEN RAISE EXCEPTION 'Kiểu đo lường không hợp lệ.'; END IF;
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
  ELSIF k IN ('increase','money','budget','ratio','percent') THEN st := 0;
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
  -- Giữ nguyên KF cũ khi sửa việc (kể cả khi KG đã chốt); KF mới phải thuộc KG đang mở, đang chạy vào ngày đó.
  IF _kr_id IS NOT NULL AND _kr_id IS DISTINCT FROM prev.kr_id AND NOT EXISTS (SELECT 1 FROM public.okr_key_results k JOIN public.okr_objectives o ON o.id=k.objective_id
      WHERE k.id=_kr_id AND o.user_id=uid AND o.status='open' AND d BETWEEN o.start_date AND o.end_date) THEN
    RAISE EXCEPTION 'KF đã chọn không thuộc KG đang chạy của bạn.'; END IF;
  IF pr = 'focus' AND (SELECT count(*) FROM public.k3d_items WHERE user_id=uid AND work_date=d AND priority='focus'
      AND id IS DISTINCT FROM _id) >= 3 THEN
    RAISE EXCEPTION 'Mỗi ngày tối đa 3 việc Trọng tâm — hãy chuyển bớt một việc về mức Cao.'; END IF;
  cur := CASE WHEN k='checklist' THEN (SELECT count(*) FROM jsonb_array_elements(stp) e WHERE (e->>'d')::boolean) ELSE st END;
  IF _id IS NULL THEN
    IF (SELECT count(*) FROM public.k3d_items WHERE user_id=uid AND work_date=d) >= 30 THEN
      RAISE EXCEPTION 'Mỗi ngày tối đa 30 việc.'; END IF;
    PERFORM private.k3d_touch_day(uid, d);
    INSERT INTO public.k3d_items(user_id,work_date,title,kind,start_value,target,current,unit,priority,steps,kr_id)
    VALUES (uid,d,btrim(_title),k,st,tg,cur,CASE WHEN keep_unit THEN nullif(btrim(coalesce(_unit,'')),'') END,pr,stp,_kr_id)
    RETURNING id INTO nid;
    RETURN nid;
  END IF;
  UPDATE public.k3d_items SET title=btrim(_title), kind=k, start_value=st, target=tg, steps=stp,
    current=CASE WHEN k='checklist' THEN cur
      WHEN prev.kind=k AND prev.start_value=st THEN CASE WHEN k='done' THEN least(greatest(prev.current,0),1) ELSE prev.current END
      ELSE st END,
    result_at=CASE WHEN prev.kind=k THEN prev.result_at END,
    unit=CASE WHEN keep_unit THEN nullif(btrim(coalesce(_unit,'')),'') END,
    priority=pr, kr_id=_kr_id, updated_at=now() WHERE id=_id;
  RETURN _id;
END $$;

-- ===== Nhắc việc =====
CREATE OR REPLACE FUNCTION public.k3d_reminder_tick()
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE d date := private.k3d_today(); tm time := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::time; u record; c public.k3d_config;
  r time; idx int; n int := 0; got int; un text; has_items boolean; closed boolean; tok text; f record; left_days int;
BEGIN
  FOR u IN SELECT p.id FROM public.profiles p WHERE p.status='Đang hoạt động'
      AND EXISTS (SELECT 1 FROM public.org_assignments a WHERE a.user_id=p.id AND a.status='active' AND (a.ends_at IS NULL OR a.ends_at>now())
        AND EXISTS (SELECT 1 FROM private.k3hub_path(a.unit_id) pp WHERE pp.id=ANY(private.k3hub_policy_at(d))))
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

  -- Hạn KF & KG hết hạn: 8h sáng mỗi ngày (kể cả ngày nghỉ — hạn là hạn).
  IF tm >= '08:00' AND tm < '08:30' THEN
    FOR f IN SELECT k.id, k.title, k.due_date, o.user_id FROM public.okr_key_results k
        JOIN public.okr_objectives o ON o.id=k.objective_id AND o.status='open'
        JOIN public.profiles p ON p.id=o.user_id AND p.status='Đang hoạt động'
        WHERE k.due_date BETWEEN d - 1 AND d + 3 AND k.due_date - d IN (-1,0,1,3)
          AND private.okr_kr_pct(k.kind,k.start_value,k.target,k.current) < 100
    LOOP
      left_days := f.due_date - d;
      INSERT INTO public.notifications(recipient_id,kind,dedup_key,zalo_status,push_status,payload)
      VALUES (f.user_id,'biz_k3_remind','okr:due:'||f.id||':'||d,'ineligible','pending',jsonb_build_object('module','k3','slot','due',
        'title',CASE WHEN left_days < 0 THEN 'KF quá hạn' WHEN left_days = 0 THEN 'KF đến hạn hôm nay' ELSE 'KF sắp đến hạn' END,
        'message',f.title||CASE WHEN left_days < 0 THEN ' đã quá hạn ('||to_char(f.due_date,'DD/MM')||') mà chưa xong.'
          WHEN left_days = 0 THEN ' — hạn hôm nay.' ELSE ' — còn '||left_days||' ngày (hạn '||to_char(f.due_date,'DD/MM')||').' END,
        'url','/okr'))
      ON CONFLICT (dedup_key) DO NOTHING;
      GET DIAGNOSTICS got = ROW_COUNT; n := n + got;
    END LOOP;
    FOR f IN SELECT o.id, o.title, o.user_id FROM public.okr_objectives o
        JOIN public.profiles p ON p.id=o.user_id AND p.status='Đang hoạt động'
        WHERE o.status='open' AND o.end_date = d - 1
    LOOP
      INSERT INTO public.notifications(recipient_id,kind,dedup_key,zalo_status,push_status,payload)
      VALUES (f.user_id,'biz_k3_remind','okr:end:'||f.id,'ineligible','pending',jsonb_build_object('module','k3','slot','kg_end',
        'title','KG đã hết hạn','message','"'||f.title||'" đã hết thời gian — vào Mục tiêu KG để chốt.','url','/okr'))
      ON CONFLICT (dedup_key) DO NOTHING;
      GET DIAGNOSTICS got = ROW_COUNT; n := n + got;
    END LOOP;
  END IF;

  -- Check-in tuần (tự đánh giá KG) bắt buộc: 18h Chủ nhật, KG đang mở có chạy trong tuần này mà chưa check-in.
  IF extract(isodow FROM d) = 7 AND tm >= '18:00' AND tm < '18:30' THEN
    FOR u IN SELECT DISTINCT o.user_id id FROM public.okr_objectives o
        JOIN public.profiles p ON p.id=o.user_id AND p.status='Đang hoạt động'
        WHERE o.status='open' AND o.start_date <= d AND o.end_date >= d - 6
          AND NOT EXISTS (SELECT 1 FROM public.okr_reviews r WHERE r.objective_id=o.id AND r.week_start=date_trunc('week', d)::date)
    LOOP
      INSERT INTO public.notifications(recipient_id,kind,dedup_key,zalo_status,push_status,payload)
      VALUES (u.id,'biz_k3_remind','okr:review:'||d||':'||u.id,'ineligible','pending',jsonb_build_object('module','k3','slot','review',
        'title','Check-in tuần','message','Bạn chưa tự đánh giá check-in tuần cho Mục tiêu KG — hạn 20h hôm nay.','url','/okr'))
      ON CONFLICT (dedup_key) DO NOTHING;
      GET DIAGNOSTICS got = ROW_COUNT; n := n + got;
    END LOOP;
  END IF;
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

-- ===== Quyền =====
REVOKE ALL ON FUNCTION public.okr_kg_save(uuid,date,date,text,text,jsonb), public.okr_kg_close(uuid,text),
  public.okr_kg_review(uuid,boolean,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.okr_kg_save(uuid,date,date,text,text,jsonb), public.okr_kg_close(uuid,text),
  public.okr_kg_review(uuid,boolean,text) TO authenticated;
REVOKE ALL ON FUNCTION private.okr_lock_open_kg(uuid,uuid) FROM PUBLIC, anon, authenticated;

COMMIT;
