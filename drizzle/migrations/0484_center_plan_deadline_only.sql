-- Simplify plan deadlines (owner decision 2026-12-01): no opening time, no
-- late-approval or closing window for B2B / Distribution / Showroom plans.
-- Staff can always submit; the UI marks a plan "Nộp đúng hạn" or "Nộp quá hạn"
-- by comparing first_submitted_at with the configured due milestone.
-- Only center_plan_save changes; grants, tables and history are untouched.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';

CREATE OR REPLACE FUNCTION public.center_plan_save(
 _center text,_period_kind text,_year integer,_period integer,
 _url text,_notes text,_submit boolean,_expected_revision integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); unit_ text; d public.center_plan_documents; link_ text:=btrim(coalesce(_url,''));
BEGIN
 IF _center NOT IN ('b2b','distribution','showroom') OR _period_kind NOT IN ('month','quarter','year')
 OR _year NOT BETWEEN 2000 AND 2200 OR
 (_period<1 OR (_period_kind='month' AND _period>12) OR (_period_kind='quarter' AND _period>4) OR (_period_kind='year' AND _period<>1))
 THEN RAISE EXCEPTION 'Kỳ kế hoạch không hợp lệ.'; END IF;
 unit_:=private.center_plan_actor_unit(u,_center);
 IF unit_ IS NULL THEN RAISE EXCEPTION 'Chưa được phân công vị trí hợp lệ tại hệ này.' USING ERRCODE='42501'; END IF;
 IF _expected_revision IS NULL OR _expected_revision<0 THEN RAISE EXCEPTION 'Phiên bản không hợp lệ.'; END IF;
 IF length(link_)>2000 OR (link_<>'' AND NOT public.biz_docs_url_ok(link_))
 OR (_submit AND NOT public.biz_docs_url_ok(link_))
 THEN RAISE EXCEPTION 'Cần link Google Docs kế hoạch chính thức hợp lệ.'; END IF;
 IF length(coalesce(_notes,''))>5000 THEN RAISE EXCEPTION 'Ghi chú tối đa 5000 ký tự.'; END IF;
 -- Unique constraint plus row lock prevent concurrent edits/duplicate plans per period.
 INSERT INTO public.center_plan_documents(center,user_id,unit_id,period_kind,year,period)
 VALUES (_center,u,unit_,_period_kind,_year,_period) ON CONFLICT DO NOTHING;
 SELECT * INTO STRICT d FROM public.center_plan_documents
 WHERE center=_center AND user_id=u AND period_kind=_period_kind
 AND year=_year AND period=_period FOR UPDATE;
 IF d.revision<>_expected_revision THEN RAISE EXCEPTION 'Hồ sơ đã thay đổi. Hãy tải lại.'; END IF;
 IF d.status NOT IN ('draft','changes') THEN
  RAISE EXCEPTION 'Kế hoạch đã nộp; chỉ chỉnh sửa khi quản lý yêu cầu.'; END IF;
 -- Owner decision 2026-12-01: plans have only a deadline. Submission is never
 -- blocked by open/close windows; on-time vs late is derived from
 -- first_submitted_at against the configured due milestone.
 UPDATE public.center_plan_documents SET url=nullif(link_,''),notes=nullif(btrim(coalesce(_notes,'')),''),
 status=CASE WHEN _submit AND d.status='changes' THEN 'resubmitted'
  WHEN _submit THEN 'submitted' ELSE d.status END,
 first_submitted_at=CASE WHEN _submit THEN coalesce(d.first_submitted_at,now()) ELSE d.first_submitted_at END,
 last_submitted_at=CASE WHEN _submit THEN now() ELSE d.last_submitted_at END,
 revision=d.revision+1,updated_at=now()
 WHERE id=d.id RETURNING * INTO d;
 RETURN to_jsonb(d);
END; $$;

COMMIT;
