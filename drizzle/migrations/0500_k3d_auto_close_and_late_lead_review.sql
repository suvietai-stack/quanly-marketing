-- 0500: employee updates are sufficient; the server seals each VN calendar day at 00:00.
-- Late result adjustments are suggestions until the direct manager (or Super Admin) approves.
-- Preserve the immutable original snapshot; never backdate an approved adjustment.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='120s';

ALTER TABLE public.k3d_days ADD COLUMN IF NOT EXISTS close_source text
  CHECK(close_source IS NULL OR close_source IN ('auto','legacy'));
ALTER TABLE public.k3d_days ADD COLUMN IF NOT EXISTS closed_processed_at timestamptz;

CREATE TABLE IF NOT EXISTS public.k3d_close_snapshots (
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  work_date date NOT NULL,
  cutoff_at timestamptz NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now(),
  original_items jsonb NOT NULL,
  PRIMARY KEY(user_id,work_date)
);
ALTER TABLE public.k3d_close_snapshots ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.k3d_close_snapshots FROM PUBLIC,anon,authenticated;
-- Access only through explicit scope-checked RPC. Original payload cannot be overwritten.

CREATE TABLE IF NOT EXISTS public.k3d_late_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES public.k3d_items(id),
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  work_date date NOT NULL,
  original_updated_at timestamptz NOT NULL,
  proposed_current numeric,
  proposed_steps jsonb,
  proposed_note text CHECK(proposed_note IS NULL OR char_length(proposed_note)<=2000),
  reason text NOT NULL CHECK(char_length(btrim(reason)) BETWEEN 5 AND 2000),
  status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  reviewer_id uuid REFERENCES public.profiles(id),
  review_comment text CHECK(review_comment IS NULL OR char_length(review_comment)<=2000),
  old_result jsonb,
  applied_result jsonb,
  requested_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS k3d_late_one_pending
  ON public.k3d_late_requests(item_id) WHERE status='pending';
CREATE INDEX IF NOT EXISTS k3d_late_by_owner ON public.k3d_late_requests(user_id,work_date,requested_at DESC);
ALTER TABLE public.k3d_late_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.k3d_late_requests FROM PUBLIC,anon,authenticated;

-- The calendar cutoff is 00:00 in Vietnam, not the time that a delayed cron job runs.
CREATE OR REPLACE FUNCTION private.k3d_midnight(_date date)
RETURNS timestamptz LANGUAGE sql IMMUTABLE SET search_path=public AS $$
  SELECT ((_date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
$$;

-- Guard every existing k3d_* writer, even when pg_cron is late or unavailable.
CREATE OR REPLACE FUNCTION private.k3d_assert_open(_uid uuid,_d date)
RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF _d IS NULL OR now() >= private.k3d_midnight(_d)
      OR EXISTS(SELECT 1 FROM public.k3d_days
         WHERE user_id=_uid AND work_date=_d AND closed_at IS NOT NULL)
  THEN RAISE EXCEPTION 'Ngày đã chốt lúc 24h. Muốn bổ sung cần gửi Lead duyệt.'; END IF;
END $$;

-- Keep the existing employee-configurable plan/reminder times, but set closure
-- to midnight for the new workflow. Previously closed rows remain untouched.
UPDATE public.k3d_config SET close_by='24:00'
 WHERE close_by IS DISTINCT FROM '24:00'::time;
UPDATE public.k3d_days SET close_due=private.k3d_midnight(work_date)
 WHERE closed_at IS NULL AND work_date >= (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;

-- Exactly-once close per staff/day with immutable original measurements.
CREATE OR REPLACE FUNCTION private.k3d_auto_close_one(_uid uuid,_date date)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE due timestamptz := private.k3d_midnight(_date);
BEGIN
  IF _date < DATE '2026-12-04' OR due>now() THEN RETURN; END IF;
  -- Lock the day. The normal RPCs are blocked by the midnight guard.
  PERFORM 1 FROM public.k3d_days d WHERE d.user_id=_uid AND d.work_date=_date FOR UPDATE;
  IF NOT FOUND OR EXISTS(SELECT 1 FROM public.k3d_close_snapshots
      WHERE user_id=_uid AND work_date=_date) THEN RETURN; END IF;
  INSERT INTO public.k3d_close_snapshots(user_id,work_date,cutoff_at,original_items)
  SELECT _uid,_date,due,coalesce(jsonb_agg(jsonb_build_object(
      'id',i.id,'title',i.title,'kind',i.kind,'target',i.target,
      'start_value',i.start_value,'current',i.current,'steps',i.steps,
      'result_at',i.result_at,'note',i.note,
      'reported',i.result_at IS NOT NULL,
      'pct',CASE WHEN i.result_at IS NULL THEN 0 ELSE private.k3d_pct(i) END,
      'status',CASE WHEN i.result_at IS NULL THEN 'not_updated'
                    WHEN private.k3d_pct(i)>=100 THEN 'done' ELSE 'partial' END)
      ORDER BY i.created_at,i.id),'[]'::jsonb)
  FROM public.k3d_items i WHERE i.user_id=_uid AND i.work_date=_date;
  UPDATE public.k3d_days SET
    closed_at=coalesce(closed_at,due),
    close_source=coalesce(close_source,'auto'),
    closed_processed_at=now()
    WHERE user_id=_uid AND work_date=_date;
END $$;

CREATE OR REPLACE FUNCTION public.k3d_auto_close_tick()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE rec record; processed integer:=0; failed integer:=0;
BEGIN
  -- Finish any unsealed days since this rule took effect; idempotent on retry.
  FOR rec IN SELECT d.user_id,d.work_date FROM public.k3d_days d
    WHERE d.work_date >= DATE '2026-12-04'
      AND d.work_date < (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
      AND d.closed_at IS NULL
    ORDER BY d.work_date,d.user_id LIMIT 1000
  LOOP
    BEGIN
      PERFORM private.k3d_auto_close_one(rec.user_id,rec.work_date);
      processed:=processed+1;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'k3d auto close failed for %, %: %',rec.user_id,rec.work_date,SQLERRM;
      failed:=failed+1;
    END;
  END LOOP;
  RETURN jsonb_build_object('processed',processed,'failed',failed);
END $$;

-- Existing manual close and reopen RPCs stay defined for old code integrations,
-- but are no longer callable by employees.
REVOKE EXECUTE ON FUNCTION public.k3d_day_close(date,text,jsonb) FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.k3d_day_reopen(date) FROM PUBLIC,anon,authenticated;

-- Resolve the closest ACTIVE appointed manager in the actual organization tree.
-- Never treat a self-appointed editor or generic 3K viewer as a direct Lead.
CREATE OR REPLACE FUNCTION private.k3d_direct_lead(_employee uuid,_day date)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT manager.user_id FROM public.org_assignments emp
 JOIN LATERAL private.k3hub_path(emp.unit_id) tree ON true
 JOIN public.org_assignments manager ON manager.unit_id=tree.id
   AND manager.user_id<>_employee
   AND manager.status='active'
   AND manager.starts_at<=now() AND (manager.ends_at IS NULL OR manager.ends_at>now())
 JOIN public.org_titles title ON title.id=manager.title_id AND title.active AND title.kind='manager'
 JOIN public.org_position_roles pr ON pr.unit_id=manager.unit_id AND pr.title_id=manager.title_id
 JOIN public.profiles p ON p.id=manager.user_id AND p.status='Đang hoạt động'
 WHERE emp.user_id=_employee AND emp.source='canonical'
   AND emp.status='active' AND emp.starts_at<=now()
   AND (emp.ends_at IS NULL OR emp.ends_at>now())
   AND private.k3hub_can_view(manager.user_id,_employee,emp.unit_id,_day)
 ORDER BY tree.depth ASC,manager.starts_at DESC,manager.id
 LIMIT 1
$$;

CREATE OR REPLACE FUNCTION private.k3d_can_late_review(_actor uuid,_user uuid,_day date)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT _actor IS NOT NULL AND _actor<>_user AND private.is_active(_actor)
    AND (coalesce(private.is_super_admin(_actor),false)
         OR _actor=private.k3d_direct_lead(_user,_day))
$$;

-- Request never changes the frozen/original or current official value.
CREATE OR REPLACE FUNCTION public.k3d_late_request(
 _item uuid,_current numeric,_steps jsonb,_note text,_reason text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); i public.k3d_items; rid uuid; n numeric;
BEGIN
  PERFORM private.k3d_require_user(uid);
  SELECT * INTO i FROM public.k3d_items WHERE id=_item AND user_id=uid FOR UPDATE;
  IF i.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy công việc của bạn.'; END IF;
  IF i.work_date >= private.k3d_today() OR now()<private.k3d_midnight(i.work_date)
  THEN RAISE EXCEPTION 'Việc này vẫn trong ngày; hãy cập nhật trực tiếp.'; END IF;
  IF i.work_date<DATE '2026-12-04'
  THEN RAISE EXCEPTION 'Không thể chỉnh sửa các kỳ lịch sử trước khi áp dụng quy trình mới.'; END IF;
  PERFORM private.k3d_auto_close_one(uid,i.work_date);
  IF NOT EXISTS(SELECT 1 FROM public.k3d_close_snapshots
    WHERE user_id=uid AND work_date=i.work_date)
  THEN RAISE EXCEPTION 'Ngày chưa được chốt. Hãy báo quản trị kiểm tra lịch tự động.'; END IF;
  IF length(btrim(coalesce(_reason,'')))<5 OR length(_reason)>2000
  THEN RAISE EXCEPTION 'Nhập lý do bổ sung từ 5 đến 2000 ký tự.'; END IF;
  IF length(coalesce(_note,''))>2000 THEN RAISE EXCEPTION 'Ghi chú quá dài.'; END IF;
  IF i.kind='checklist' THEN
    IF jsonb_typeof(_steps)<>'array' OR jsonb_array_length(_steps)<>jsonb_array_length(i.steps)
    OR EXISTS(SELECT 1 FROM jsonb_array_elements(_steps) x WHERE jsonb_typeof(x)<>'boolean')
    THEN RAISE EXCEPTION 'Checklist không hợp lệ.'; END IF;
    n:=(SELECT count(*)::numeric FROM jsonb_array_elements(_steps) x WHERE x='true'::jsonb);
  ELSE
    IF _current IS NULL OR _current::text='NaN'
      OR (i.kind='done' AND _current NOT IN (0,1))
      OR (i.kind IN ('increase','money','budget','ratio','percent','max') AND _current<0)
    THEN RAISE EXCEPTION 'Kết quả bổ sung không hợp lệ.'; END IF;
    n:=_current;
  END IF;
  INSERT INTO public.k3d_late_requests(item_id,user_id,work_date,original_updated_at,
    proposed_current,proposed_steps,proposed_note,reason)
  VALUES(i.id,uid,i.work_date,i.updated_at,n,CASE WHEN i.kind='checklist' THEN _steps END,
    nullif(btrim(coalesce(_note,'')),''),btrim(_reason)) RETURNING id INTO rid;
  RETURN rid;
END $$;

CREATE OR REPLACE FUNCTION public.k3d_late_decide(_request uuid,_approve boolean,_comment text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE actor uuid:=auth.uid(); r public.k3d_late_requests; i public.k3d_items; old_ jsonb;
BEGIN
  SELECT * INTO r FROM public.k3d_late_requests WHERE id=_request FOR UPDATE;
  IF r.id IS NULL THEN RAISE EXCEPTION 'Yêu cầu không tồn tại.'; END IF;
  IF NOT private.k3d_can_late_review(actor,r.user_id,r.work_date)
  THEN RAISE EXCEPTION 'Chỉ Lead trực tiếp hoặc Admin tổng được duyệt.' USING ERRCODE='42501'; END IF;
  IF r.status<>'pending' THEN RAISE EXCEPTION 'Yêu cầu đã xử lý.'; END IF;
  IF length(coalesce(_comment,''))>2000 THEN RAISE EXCEPTION 'Ghi chú duyệt quá dài.'; END IF;
  IF coalesce(_approve,false) THEN
    SELECT * INTO i FROM public.k3d_items WHERE id=r.item_id AND user_id=r.user_id FOR UPDATE;
    IF i.id IS NULL OR i.work_date<>r.work_date THEN RAISE EXCEPTION 'Công việc đã thay đổi.'; END IF;
    IF i.updated_at IS DISTINCT FROM r.original_updated_at
    THEN RAISE EXCEPTION 'Kết quả đã thay đổi. Cần gửi yêu cầu mới.'; END IF;
    old_:=jsonb_build_object('current',i.current,'steps',i.steps,'note',i.note,'result_at',i.result_at);
    UPDATE public.k3d_items SET current=r.proposed_current,
      steps=CASE WHEN i.kind='checklist' THEN r.proposed_steps ELSE i.steps END,
      note=r.proposed_note,result_at=now(),updated_at=now()
      WHERE id=r.item_id;
    UPDATE public.k3d_late_requests SET status='approved',reviewer_id=actor,
      review_comment=nullif(btrim(coalesce(_comment,'')),''),decided_at=now(),
      old_result=old_,applied_result=jsonb_build_object('current',r.proposed_current,
        'steps',CASE WHEN i.kind='checklist' THEN r.proposed_steps ELSE i.steps END,
        'note',r.proposed_note)
      WHERE id=r.id;
  ELSE
    UPDATE public.k3d_late_requests SET status='rejected',reviewer_id=actor,
      review_comment=nullif(btrim(coalesce(_comment,'')),''),decided_at=now()
      WHERE id=r.id;
  END IF;
END $$;

-- One bounded inbox; each row is authorized in SQL (not through a broad client cache).
CREATE OR REPLACE FUNCTION public.k3d_late_read(_date date DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE actor uuid:=auth.uid();
BEGIN
  IF actor IS NULL OR NOT private.is_active(actor) THEN
    RAISE EXCEPTION 'Cần đăng nhập.' USING ERRCODE='42501'; END IF;
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object(
      'id',r.id,'item_id',r.item_id,'user_id',r.user_id,'work_date',r.work_date,
      'item_title',i.title,'employee_name',p.full_name,'kind',i.kind,
      'current',i.current,'proposed_current',r.proposed_current,
      'steps',i.steps,'proposed_steps',r.proposed_steps,
      'reason',r.reason,'proposed_note',r.proposed_note,
      'status',r.status,'requested_at',r.requested_at,
      'reviewer_id',r.reviewer_id,'decided_at',r.decided_at,
      'review_comment',r.review_comment,
      'can_decide',r.status='pending' AND private.k3d_can_late_review(actor,r.user_id,r.work_date))
      ORDER BY r.requested_at DESC)
    FROM (SELECT * FROM public.k3d_late_requests
      WHERE (_date IS NULL OR work_date=_date)
        AND (user_id=actor OR private.k3d_can_late_review(actor,user_id,work_date))
      ORDER BY requested_at DESC LIMIT 100) r
    JOIN public.k3d_items i ON i.id=r.item_id
    JOIN public.profiles p ON p.id=r.user_id
  ),'[]'::jsonb);
END $$;

REVOKE ALL ON FUNCTION private.k3d_midnight(date),
 private.k3d_auto_close_one(uuid,date),private.k3d_direct_lead(uuid,date),
 private.k3d_can_late_review(uuid,uuid,date) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.k3d_auto_close_tick() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.k3d_auto_close_tick() TO service_role;
REVOKE ALL ON FUNCTION public.k3d_late_request(uuid,numeric,jsonb,text,text),
 public.k3d_late_decide(uuid,boolean,text),public.k3d_late_read(date) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.k3d_late_request(uuid,numeric,jsonb,text,text),
 public.k3d_late_decide(uuid,boolean,text),public.k3d_late_read(date) TO authenticated;

-- Exact VN midnight, and the existing 5-minute recovery heartbeat is also
-- permitted to retry missed closures through its service_role credential.
SELECT cron.schedule('k3d-auto-close-midnight','0 17 * * *',
 'SELECT public.k3d_auto_close_tick()');
COMMIT;
