-- Marketing OKR (owner decision 2026-12-03).
-- * Staff create their own monthly Objectives and Key Results.
-- * Weekly check-in per KR (week = Monday..Sunday, Vietnam time); the
--   deadline is 20:00 Sunday, later submissions are kept but marked late.
-- * Month close: staff close (final % computed from value/target, capped at
--   100) with a lesson; a manager with okr.confirm confirms (locks) or returns.
-- Independent from 3K, Sao, KPI legacy tables and business plans.
-- Clients are SELECT-only; every write goes through okr_* SECURITY DEFINER RPCs.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';

INSERT INTO public.base_permission_catalog (key,label,module,dependencies) VALUES
 ('okr.use','Tự đặt OKR tháng và check-in hằng tuần','Mục tiêu OKR',ARRAY[]::text[]),
 ('okr.view_team','Xem OKR và check-in của cả phòng','Mục tiêu OKR',ARRAY[]::text[]),
 ('okr.confirm','Xác nhận chốt OKR tháng của nhân viên','Mục tiêu OKR',ARRAY['okr.view_team']::text[])
ON CONFLICT (key) DO UPDATE SET label=EXCLUDED.label,module=EXCLUDED.module,dependencies=EXCLUDED.dependencies;

CREATE TABLE IF NOT EXISTS public.okr_months (
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  month date NOT NULL CHECK (month = date_trunc('month',month)::date),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed','confirmed')),
  lesson text CHECK (lesson IS NULL OR length(lesson) <= 4000),
  closed_at timestamptz,
  confirmed_by uuid REFERENCES public.profiles(id),
  confirmed_at timestamptz,
  review_note text CHECK (review_note IS NULL OR length(review_note) <= 2000),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, month)
);

CREATE TABLE IF NOT EXISTS public.okr_objectives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  month date NOT NULL CHECK (month = date_trunc('month',month)::date),
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 300),
  description text CHECK (description IS NULL OR length(description) <= 2000),
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS okr_objectives_user_month ON public.okr_objectives(user_id, month);
CREATE INDEX IF NOT EXISTS okr_objectives_month ON public.okr_objectives(month);

CREATE TABLE IF NOT EXISTS public.okr_key_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  objective_id uuid NOT NULL REFERENCES public.okr_objectives(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 300),
  target numeric NOT NULL CHECK (target > 0),
  unit text NOT NULL DEFAULT '' CHECK (length(unit) <= 40),
  current numeric NOT NULL DEFAULT 0 CHECK (current >= 0),
  confidence text CHECK (confidence IS NULL OR confidence IN ('on_track','at_risk','off_track')),
  final_pct numeric CHECK (final_pct IS NULL OR final_pct BETWEEN 0 AND 100),
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS okr_key_results_objective ON public.okr_key_results(objective_id);

CREATE TABLE IF NOT EXISTS public.okr_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kr_id uuid NOT NULL REFERENCES public.okr_key_results(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  week_start date NOT NULL CHECK (extract(isodow FROM week_start) = 1),
  value numeric NOT NULL CHECK (value >= 0),
  confidence text NOT NULL CHECK (confidence IN ('on_track','at_risk','off_track')),
  done text CHECK (done IS NULL OR length(done) <= 2000),
  blockers text CHECK (blockers IS NULL OR length(blockers) <= 2000),
  next_steps text CHECK (next_steps IS NULL OR length(next_steps) <= 2000),
  is_late boolean NOT NULL DEFAULT false,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (kr_id, week_start)
);
CREATE INDEX IF NOT EXISTS okr_checkins_user_week ON public.okr_checkins(user_id, week_start);

ALTER TABLE public.okr_months ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.okr_objectives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.okr_key_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.okr_checkins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.okr_months, public.okr_objectives, public.okr_key_results, public.okr_checkins FROM anon, authenticated;
GRANT SELECT ON public.okr_months, public.okr_objectives, public.okr_key_results, public.okr_checkins TO authenticated;

CREATE OR REPLACE FUNCTION private.okr_can_read(_owner uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT auth.uid() IS NOT NULL AND private.is_active(auth.uid()) AND (
    (_owner = auth.uid() AND private.sig_can(auth.uid(),'okr.use'))
    OR private.sig_can(auth.uid(),'okr.view_team')
    OR private.sig_can(auth.uid(),'okr.confirm'));
$$;

DROP POLICY IF EXISTS okr_months_read ON public.okr_months;
CREATE POLICY okr_months_read ON public.okr_months FOR SELECT TO authenticated USING ((SELECT private.okr_can_read(user_id)));
DROP POLICY IF EXISTS okr_objectives_read ON public.okr_objectives;
CREATE POLICY okr_objectives_read ON public.okr_objectives FOR SELECT TO authenticated USING ((SELECT private.okr_can_read(user_id)));
DROP POLICY IF EXISTS okr_key_results_read ON public.okr_key_results;
CREATE POLICY okr_key_results_read ON public.okr_key_results FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.okr_objectives o WHERE o.id = objective_id AND private.okr_can_read(o.user_id)));
DROP POLICY IF EXISTS okr_checkins_read ON public.okr_checkins;
CREATE POLICY okr_checkins_read ON public.okr_checkins FOR SELECT TO authenticated USING ((SELECT private.okr_can_read(user_id)));

-- Vietnam-time helpers shared by every RPC.
CREATE OR REPLACE FUNCTION private.okr_today() RETURNS date
LANGUAGE sql STABLE AS $$ SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date $$;

-- Deadline of a check-in week: Sunday 20:00 Vietnam time.
CREATE OR REPLACE FUNCTION private.okr_week_deadline(_week_start date) RETURNS timestamptz
LANGUAGE sql IMMUTABLE AS $$ SELECT ((_week_start + 6) + time '20:00') AT TIME ZONE 'Asia/Ho_Chi_Minh' $$;

-- Locks the owner's month row and raises unless it is still open.
CREATE OR REPLACE FUNCTION private.okr_lock_open_month(_user uuid, _month date) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE st text;
BEGIN
  INSERT INTO public.okr_months(user_id, month) VALUES (_user, _month) ON CONFLICT DO NOTHING;
  SELECT status INTO st FROM public.okr_months WHERE user_id=_user AND month=_month FOR UPDATE;
  IF st <> 'open' THEN RAISE EXCEPTION 'OKR tháng này đã chốt, không sửa được nữa.' USING ERRCODE='55000'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.okr_objective_save(_id uuid, _month date, _title text, _description text, _krs jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); m date := date_trunc('month',_month)::date; oid uuid; kr jsonb; keep uuid[] := '{}'; kid uuid; n int := 0;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền đặt OKR.' USING ERRCODE='42501'; END IF;
  IF _month IS NULL OR m < (date_trunc('month', private.okr_today()) - interval '1 month')::date THEN
    RAISE EXCEPTION 'Chỉ đặt OKR cho tháng trước, tháng này hoặc các tháng tới.' USING ERRCODE='22023'; END IF;
  IF coalesce(length(btrim(_title)),0) = 0 THEN RAISE EXCEPTION 'Chưa nhập mục tiêu.' USING ERRCODE='22023'; END IF;
  IF jsonb_typeof(_krs) <> 'array' OR jsonb_array_length(_krs) NOT BETWEEN 1 AND 5 THEN
    RAISE EXCEPTION 'Mỗi mục tiêu cần 1–5 kết quả then chốt.' USING ERRCODE='22023'; END IF;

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
    IF coalesce(length(btrim(kr->>'title')),0) = 0 OR coalesce((kr->>'target')::numeric,0) <= 0 THEN
      RAISE EXCEPTION 'Kết quả then chốt % cần tên và chỉ tiêu lớn hơn 0.', n USING ERRCODE='22023'; END IF;
    kid := nullif(kr->>'id','')::uuid;
    IF kid IS NOT NULL AND EXISTS (SELECT 1 FROM public.okr_key_results WHERE id=kid AND objective_id=oid) THEN
      UPDATE public.okr_key_results SET title=btrim(kr->>'title'), target=(kr->>'target')::numeric,
        unit=left(btrim(coalesce(kr->>'unit','')),40), sort=n, updated_at=now() WHERE id=kid;
    ELSE
      INSERT INTO public.okr_key_results(objective_id, title, target, unit, sort)
      VALUES (oid, btrim(kr->>'title'), (kr->>'target')::numeric, left(btrim(coalesce(kr->>'unit','')),40), n)
      RETURNING id INTO kid;
    END IF;
    keep := keep || kid;
  END LOOP;
  DELETE FROM public.okr_key_results WHERE objective_id=oid AND NOT (id = ANY(keep));
  RETURN oid;
END $$;

CREATE OR REPLACE FUNCTION public.okr_objective_delete(_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); m date;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền đặt OKR.' USING ERRCODE='42501'; END IF;
  SELECT month INTO m FROM public.okr_objectives WHERE id=_id AND user_id=uid FOR UPDATE;
  IF m IS NULL THEN RAISE EXCEPTION 'Không tìm thấy mục tiêu của bạn.' USING ERRCODE='P0002'; END IF;
  PERFORM private.okr_lock_open_month(uid, m);
  DELETE FROM public.okr_objectives WHERE id=_id;
END $$;

-- Check-in is allowed for the current week and the previous week (late).
CREATE OR REPLACE FUNCTION public.okr_checkin_save(_kr_id uuid, _week_start date, _value numeric, _confidence text,
  _done text, _blockers text, _next text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); m date; cur_week date := date_trunc('week', private.okr_today())::date; late boolean; row_id uuid;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền check-in OKR.' USING ERRCODE='42501'; END IF;
  SELECT o.month INTO m FROM public.okr_key_results k JOIN public.okr_objectives o ON o.id=k.objective_id
   WHERE k.id=_kr_id AND o.user_id=uid FOR UPDATE OF k;
  IF m IS NULL THEN RAISE EXCEPTION 'Không tìm thấy kết quả then chốt của bạn.' USING ERRCODE='P0002'; END IF;
  PERFORM private.okr_lock_open_month(uid, m);
  IF _week_start IS NULL OR extract(isodow FROM _week_start) <> 1 OR _week_start NOT IN (cur_week, cur_week - 7) THEN
    RAISE EXCEPTION 'Chỉ check-in cho tuần này hoặc tuần trước.' USING ERRCODE='22023'; END IF;
  IF _week_start + 6 < m OR _week_start > (m + interval '1 month' - interval '1 day')::date THEN
    RAISE EXCEPTION 'Tuần check-in không thuộc tháng của mục tiêu.' USING ERRCODE='22023'; END IF;
  IF _value IS NULL OR _value < 0 THEN RAISE EXCEPTION 'Số đã đạt không hợp lệ.' USING ERRCODE='22023'; END IF;
  IF _confidence NOT IN ('on_track','at_risk','off_track') THEN RAISE EXCEPTION 'Chưa chọn mức tự tin.' USING ERRCODE='22023'; END IF;
  late := now() > private.okr_week_deadline(_week_start);
  INSERT INTO public.okr_checkins(kr_id, user_id, week_start, value, confidence, done, blockers, next_steps, is_late, submitted_at)
  VALUES (_kr_id, uid, _week_start, _value, _confidence, nullif(btrim(coalesce(_done,'')),''), nullif(btrim(coalesce(_blockers,'')),''),
          nullif(btrim(coalesce(_next,'')),''), late, now())
  ON CONFLICT (kr_id, week_start) DO UPDATE SET value=EXCLUDED.value, confidence=EXCLUDED.confidence, done=EXCLUDED.done,
    blockers=EXCLUDED.blockers, next_steps=EXCLUDED.next_steps,
    is_late=public.okr_checkins.is_late OR EXCLUDED.is_late, submitted_at=now()
  RETURNING id INTO row_id;
  -- The KR shows the latest week's value and confidence.
  UPDATE public.okr_key_results k SET current=c.value, confidence=c.confidence, updated_at=now()
    FROM (SELECT value, confidence FROM public.okr_checkins WHERE kr_id=_kr_id ORDER BY week_start DESC LIMIT 1) c
   WHERE k.id=_kr_id;
  RETURN jsonb_build_object('id', row_id, 'is_late', late);
END $$;

CREATE OR REPLACE FUNCTION public.okr_month_close(_month date, _lesson text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); m date := date_trunc('month',_month)::date;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền chốt OKR.' USING ERRCODE='42501'; END IF;
  PERFORM private.okr_lock_open_month(uid, m);
  IF NOT EXISTS (SELECT 1 FROM public.okr_objectives WHERE user_id=uid AND month=m) THEN
    RAISE EXCEPTION 'Tháng này chưa có mục tiêu để chốt.' USING ERRCODE='22023'; END IF;
  UPDATE public.okr_key_results k SET final_pct = round(least(100, k.current / k.target * 100), 1), updated_at=now()
    FROM public.okr_objectives o WHERE o.id=k.objective_id AND o.user_id=uid AND o.month=m;
  UPDATE public.okr_months SET status='closed', lesson=nullif(btrim(coalesce(_lesson,'')),''), closed_at=now(),
    review_note=NULL, updated_at=now() WHERE user_id=uid AND month=m;
END $$;

-- Manager confirms (locks) or returns a closed month to the owner.
CREATE OR REPLACE FUNCTION public.okr_month_review(_user uuid, _month date, _approve boolean, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); m date := date_trunc('month',_month)::date; st text;
BEGIN
  IF NOT private.sig_can(uid,'okr.confirm') THEN RAISE EXCEPTION 'Bạn chưa có quyền xác nhận OKR.' USING ERRCODE='42501'; END IF;
  SELECT status INTO st FROM public.okr_months WHERE user_id=_user AND month=m FOR UPDATE;
  IF st IS DISTINCT FROM 'closed' THEN RAISE EXCEPTION 'OKR tháng này chưa được nhân viên chốt.' USING ERRCODE='55000'; END IF;
  IF _approve THEN
    UPDATE public.okr_months SET status='confirmed', confirmed_by=uid, confirmed_at=now(),
      review_note=nullif(btrim(coalesce(_note,'')),''), updated_at=now() WHERE user_id=_user AND month=m;
  ELSE
    UPDATE public.okr_months SET status='open', closed_at=NULL,
      review_note=nullif(btrim(coalesce(_note,'')),''), updated_at=now() WHERE user_id=_user AND month=m;
    UPDATE public.okr_key_results k SET final_pct=NULL FROM public.okr_objectives o
     WHERE o.id=k.objective_id AND o.user_id=_user AND o.month=m;
  END IF;
END $$;

REVOKE ALL ON FUNCTION public.okr_objective_save(uuid,date,text,text,jsonb), public.okr_objective_delete(uuid),
  public.okr_checkin_save(uuid,date,numeric,text,text,text,text), public.okr_month_close(date,text),
  public.okr_month_review(uuid,date,boolean,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.okr_objective_save(uuid,date,text,text,jsonb), public.okr_objective_delete(uuid),
  public.okr_checkin_save(uuid,date,numeric,text,text,text,text), public.okr_month_close(date,text),
  public.okr_month_review(uuid,date,boolean,text) TO authenticated;
REVOKE ALL ON FUNCTION private.okr_can_read(uuid), private.okr_lock_open_month(uuid,date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.okr_can_read(uuid) TO authenticated;

COMMIT;
