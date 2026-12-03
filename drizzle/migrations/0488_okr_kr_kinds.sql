-- Marketing OKR: measurement kinds per Key Result and up to 10 KRs per Objective
-- (owner decision 2026-12-03).
--   increase : count up to a target (default, existing rows)
--   decrease : bring a value down from start to target (e.g. cost per lead)
--   percent  : a rate moving from start % to target %
--   money    : VND amount up to a target
--   done     : milestone, 0 = not done, 1 = done
-- Progress % = (current - start) / (target - start), clamped 0..100; for done it
-- is current * 100. Existing KRs keep kind=increase, start=0 (same % as before).
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';

ALTER TABLE public.okr_key_results
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'increase',
  ADD COLUMN IF NOT EXISTS start_value numeric NOT NULL DEFAULT 0;
ALTER TABLE public.okr_key_results DROP CONSTRAINT IF EXISTS okr_key_results_kind_check;
ALTER TABLE public.okr_key_results ADD CONSTRAINT okr_key_results_kind_check
  CHECK (kind IN ('increase','decrease','percent','money','done'));
ALTER TABLE public.okr_key_results DROP CONSTRAINT IF EXISTS okr_key_results_target_check;
ALTER TABLE public.okr_key_results ADD CONSTRAINT okr_key_results_target_check CHECK (target >= 0 AND start_value >= 0);
ALTER TABLE public.okr_key_results DROP CONSTRAINT IF EXISTS okr_key_results_shape_check;
ALTER TABLE public.okr_key_results ADD CONSTRAINT okr_key_results_shape_check CHECK (
  CASE kind
    WHEN 'done' THEN target = 1 AND start_value = 0
    WHEN 'decrease' THEN target < start_value
    ELSE target > start_value
  END);

CREATE OR REPLACE FUNCTION private.okr_kr_pct(_kind text, _start numeric, _target numeric, _current numeric)
RETURNS numeric LANGUAGE sql IMMUTABLE AS $$
  SELECT round(greatest(0, least(100,
    CASE WHEN _kind = 'done' THEN least(_current, 1) * 100
         WHEN _target = _start THEN 0
         ELSE (_current - _start) / (_target - _start) * 100 END)), 1)
$$;

CREATE OR REPLACE FUNCTION public.okr_objective_save(_id uuid, _month date, _title text, _description text, _krs jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); m date := date_trunc('month',_month)::date; oid uuid; kr jsonb; keep uuid[] := '{}'; kid uuid; n int := 0;
  k text; st numeric; tg numeric;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền đặt OKR.' USING ERRCODE='42501'; END IF;
  IF _month IS NULL OR m < (date_trunc('month', private.okr_today()) - interval '1 month')::date THEN
    RAISE EXCEPTION 'Chỉ đặt OKR cho tháng trước, tháng này hoặc các tháng tới.' USING ERRCODE='22023'; END IF;
  IF coalesce(length(btrim(_title)),0) = 0 THEN RAISE EXCEPTION 'Chưa nhập mục tiêu.' USING ERRCODE='22023'; END IF;
  IF jsonb_typeof(_krs) <> 'array' OR jsonb_array_length(_krs) NOT BETWEEN 1 AND 10 THEN
    RAISE EXCEPTION 'Mỗi mục tiêu cần 1–10 kết quả then chốt.' USING ERRCODE='22023'; END IF;

  IF _id IS NULL THEN
    PERFORM private.okr_lock_open_month(uid, m);
    INSERT INTO public.okr_objectives(user_id, month, title, description, sort)
    VALUES (uid, m, btrim(_title), nullif(btrim(coalesce(_description,'')),''),
            (SELECT coalesce(max(sort),0)+1 FROM public.okr_objectives WHERE user_id=uid AND month=m))
    RETURNING id INTO oid;
  ELSE
    SELECT id, month INTO oid, m FROM public.okr_objectives WHERE id=_id AND user_id=uid FOR UPDATE;
    IF oid IS NULL THEN RAISE EXCEPTION 'Không tìm thấy mục tiêu của bạn.' USING ERRCODE='P0002'; END IF;
    PERFORM private.okr_lock_open_month(uid, m);
    UPDATE public.okr_objectives SET title=btrim(_title), description=nullif(btrim(coalesce(_description,'')),''), updated_at=now() WHERE id=oid;
  END IF;

  FOR kr IN SELECT value FROM jsonb_array_elements(_krs) LOOP
    n := n + 1;
    k := coalesce(nullif(kr->>'kind',''),'increase');
    IF k NOT IN ('increase','decrease','percent','money','done') THEN RAISE EXCEPTION 'Kiểu đo của KR % không hợp lệ.', n USING ERRCODE='22023'; END IF;
    IF k = 'done' THEN st := 0; tg := 1;
    ELSE st := coalesce((kr->>'start')::numeric, 0); tg := (kr->>'target')::numeric; END IF;
    IF coalesce(length(btrim(kr->>'title')),0) = 0 THEN RAISE EXCEPTION 'KR % chưa có tên.', n USING ERRCODE='22023'; END IF;
    IF tg IS NULL OR tg < 0 OR st < 0 THEN RAISE EXCEPTION 'KR % cần chỉ tiêu hợp lệ.', n USING ERRCODE='22023'; END IF;
    IF k = 'decrease' AND tg >= st THEN RAISE EXCEPTION 'KR % (giảm xuống): mục tiêu phải nhỏ hơn điểm bắt đầu.', n USING ERRCODE='22023'; END IF;
    IF k IN ('increase','percent','money') AND tg <= st THEN RAISE EXCEPTION 'KR %: chỉ tiêu phải lớn hơn điểm bắt đầu.', n USING ERRCODE='22023'; END IF;
    kid := nullif(kr->>'id','')::uuid;
    IF kid IS NOT NULL AND EXISTS (SELECT 1 FROM public.okr_key_results WHERE id=kid AND objective_id=oid) THEN
      UPDATE public.okr_key_results SET title=btrim(kr->>'title'), kind=k, start_value=st, target=tg,
        current = CASE WHEN kind <> k THEN st ELSE current END,
        unit=CASE WHEN k='done' THEN '' ELSE left(btrim(coalesce(kr->>'unit','')),40) END, sort=n, updated_at=now() WHERE id=kid;
    ELSE
      INSERT INTO public.okr_key_results(objective_id, title, kind, start_value, target, current, unit, sort)
      VALUES (oid, btrim(kr->>'title'), k, st, tg, st, CASE WHEN k='done' THEN '' ELSE left(btrim(coalesce(kr->>'unit','')),40) END, n)
      RETURNING id INTO kid;
    END IF;
    keep := keep || kid;
  END LOOP;
  DELETE FROM public.okr_key_results WHERE objective_id=oid AND NOT (id = ANY(keep));
  RETURN oid;
END $$;

CREATE OR REPLACE FUNCTION public.okr_month_close(_month date, _lesson text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); m date := date_trunc('month',_month)::date;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền chốt OKR.' USING ERRCODE='42501'; END IF;
  PERFORM private.okr_lock_open_month(uid, m);
  IF NOT EXISTS (SELECT 1 FROM public.okr_objectives WHERE user_id=uid AND month=m) THEN
    RAISE EXCEPTION 'Tháng này chưa có mục tiêu để chốt.' USING ERRCODE='22023'; END IF;
  UPDATE public.okr_key_results k SET final_pct = private.okr_kr_pct(k.kind, k.start_value, k.target, k.current), updated_at=now()
    FROM public.okr_objectives o WHERE o.id=k.objective_id AND o.user_id=uid AND o.month=m;
  UPDATE public.okr_months SET status='closed', lesson=nullif(btrim(coalesce(_lesson,'')),''), closed_at=now(),
    review_note=NULL, updated_at=now() WHERE user_id=uid AND month=m;
END $$;

COMMIT;
