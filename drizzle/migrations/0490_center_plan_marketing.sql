-- Marketing plans in the unified center plan system (owner decision 2026-12-03).
-- Adds center 'marketing' rooted at Khối Marketing (b5e00000-…-000000000001);
-- submitters: Marketing and Design positions; reviewers: Giám đốc / Trưởng phòng
-- Marketing and Trưởng phòng Thiết kế in the organization tree. Same deadline
-- rules as B2B / Distribution / Showroom (0484: deadline only, never blocked).
-- Function bodies are the 0482/0484 versions with 'marketing' added; nothing else changes.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';

ALTER TABLE public.center_plan_documents DROP CONSTRAINT IF EXISTS center_plan_documents_center_check;
ALTER TABLE public.center_plan_documents ADD CONSTRAINT center_plan_documents_center_check
  CHECK (center IN ('b2b','distribution','showroom','marketing'));
ALTER TABLE public.center_plan_late_requests DROP CONSTRAINT IF EXISTS center_plan_late_requests_center_check;
ALTER TABLE public.center_plan_late_requests ADD CONSTRAINT center_plan_late_requests_center_check
  CHECK (center IN ('b2b','distribution','showroom','marketing'));

CREATE OR REPLACE FUNCTION private.center_plan_role_ok(_center text,_role text)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT CASE _center
 WHEN 'b2b' THEN _role IN (
  'role-v2-b2b-director','role-v2-b2b-head',
  'role-v2-b2b-team','role-v2-b2b-staff')
 WHEN 'distribution' THEN _role IN (
  'role-v2-distribution-director','role-v2-distribution-head',
  'role-v2-distribution-team','role-v2-distribution-staff')
 WHEN 'showroom' THEN _role IN (
  'role-v2-btc-director','role-v2-showroom-manager','role-v2-showroom-staff')
 WHEN 'marketing' THEN _role IN (
  'role-v2-mkt-director','role-v2-mkt-head','role-v2-mkt-staff','role-v2-design-head','role-v2-design-staff')
 ELSE false END
$$;

CREATE OR REPLACE FUNCTION private.center_plan_root(_center text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT CASE _center WHEN 'b2b' THEN '624e6e56-eeab-42d5-85af-6af284e72f34'
 WHEN 'distribution' THEN '3df93c75-8a46-4c2f-bc09-7583aa672b52'
 WHEN 'showroom' THEN 'showroom-block'
 WHEN 'marketing' THEN 'b5e00000-0000-4000-8000-000000000001' ELSE NULL END
$$;

CREATE OR REPLACE FUNCTION private.center_plan_can_review(_actor uuid,_center text,_unit text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT coalesce(public.is_super_admin(_actor),false) OR EXISTS(
 SELECT 1 FROM public.org_assignments a
 JOIN public.org_units u ON u.id=a.unit_id AND u.active
 JOIN public.org_position_roles pr ON pr.unit_id=a.unit_id AND pr.title_id=a.title_id
 JOIN public.app_roles r ON r.id=pr.role_id AND r.catalog_generation>=2 AND r.catalog_state='standard'
 JOIN public.profiles p ON p.id=a.user_id AND p.status='Đang hoạt động'
 WHERE a.user_id=_actor AND a.source='canonical' AND a.status='active'
 AND a.starts_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now())
 AND private.org_contains(private.center_plan_root(_center),a.unit_id)
 AND private.org_contains(a.unit_id,_unit)
 AND ( (_center='b2b' AND pr.role_id IN (
   'role-v2-b2b-director','role-v2-b2b-head','role-v2-b2b-team'))
 OR (_center='distribution' AND pr.role_id IN (
   'role-v2-distribution-director','role-v2-distribution-head','role-v2-distribution-team'))
 OR (_center='showroom' AND pr.role_id IN (
   'role-v2-btc-director','role-v2-showroom-manager'))
 OR (_center='marketing' AND pr.role_id IN (
   'role-v2-mkt-director','role-v2-mkt-head','role-v2-design-head')))
 )
$$;

CREATE OR REPLACE FUNCTION public.center_plan_access()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid();
BEGIN
 IF u IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u AND status='Đang hoạt động')
 THEN RETURN jsonb_build_object('b2b',false,'distribution',false,'showroom',false,'marketing',false); END IF;
 RETURN jsonb_build_object(
  'b2b',public.is_super_admin(u) OR private.center_plan_actor_unit(u,'b2b') IS NOT NULL,
  'distribution',public.is_super_admin(u) OR private.center_plan_actor_unit(u,'distribution') IS NOT NULL,
  'showroom',public.is_super_admin(u) OR private.center_plan_actor_unit(u,'showroom') IS NOT NULL,
  'marketing',public.is_super_admin(u) OR private.center_plan_actor_unit(u,'marketing') IS NOT NULL);
END; $$;

CREATE OR REPLACE FUNCTION public.center_plan_late_request(
 _center text,_period_kind text,_year integer,_period integer,_reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); prev text;
BEGIN
 IF _center NOT IN ('b2b','distribution','showroom','marketing') OR
 _period_kind NOT IN ('month','quarter','year') OR _year NOT BETWEEN 2000 AND 2200 OR
 (_period<1 OR (_period_kind='month' AND _period>12) OR (_period_kind='quarter' AND _period>4) OR (_period_kind='year' AND _period<>1))
 THEN RAISE EXCEPTION 'Kỳ không hợp lệ.'; END IF;
 IF private.center_plan_actor_unit(u,_center) IS NULL
 THEN RAISE EXCEPTION 'Không có quyền nộp kế hoạch.' USING ERRCODE='42501'; END IF;
 IF length(btrim(coalesce(_reason,'')))<5 OR length(_reason)>2000
 THEN RAISE EXCEPTION 'Cần nêu lý do nộp bù từ 5 đến 2000 ký tự.'; END IF;
 IF private.center_plan_phase(_period_kind,_year,_period,now())<>'overdue'
 THEN RAISE EXCEPTION 'Chỉ xin nộp bù trong giai đoạn quá hạn chưa đóng.'; END IF;
 IF EXISTS(SELECT 1 FROM public.center_plan_documents d
   WHERE d.center=_center AND d.user_id=u AND d.period_kind=_period_kind
     AND d.year=_year AND d.period=_period AND d.first_submitted_at IS NOT NULL)
 THEN RAISE EXCEPTION 'Kế hoạch kỳ này đã nộp.'; END IF;
 SELECT status INTO prev FROM public.center_plan_late_requests
 WHERE center=_center AND user_id=u AND period_kind=_period_kind AND year=_year AND period=_period
 FOR UPDATE;
 IF prev IN ('pending','approved','used') THEN
   RAISE EXCEPTION 'Yêu cầu nộp bù đã được gửi hoặc xử lý.'; END IF;
 INSERT INTO public.center_plan_late_requests(center,user_id,period_kind,year,period,reason)
 VALUES (_center,u,_period_kind,_year,_period,btrim(_reason))
 ON CONFLICT(center,user_id,period_kind,year,period)
 DO UPDATE SET reason=excluded.reason,status='pending',reviewer_id=NULL,
   review_comment=NULL,updated_at=now();
END; $$;

CREATE OR REPLACE FUNCTION public.center_plan_read(_center text,_period_kind text,_year integer,_period integer)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid();
BEGIN
 IF _center NOT IN ('b2b','distribution','showroom','marketing') OR
 _period_kind NOT IN ('month','quarter','year') OR _year NOT BETWEEN 2000 AND 2200 OR
 (_period<1 OR (_period_kind='month' AND _period>12) OR (_period_kind='quarter' AND _period>4) OR (_period_kind='year' AND _period<>1))
 THEN RAISE EXCEPTION 'Kỳ kế hoạch không hợp lệ.'; END IF;
 IF u IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u AND status='Đang hoạt động') OR
 (NOT public.is_super_admin(u) AND private.center_plan_actor_unit(u,_center) IS NULL)
 THEN RAISE EXCEPTION 'Không có quyền xem kế hoạch.' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('rows',coalesce((
 SELECT jsonb_agg(jsonb_build_object(
   'user_id',staff.user_id,'employee_name',staff.employee_name,
   'unit_name',staff.unit_name,'can_review',
     (staff.user_id<>u AND private.center_plan_can_review(u,_center,staff.unit_id)),
   'id',d.id,'unit_id',staff.unit_id,'status',coalesce(d.status,'missing'),
   'url',d.url,'notes',d.notes,'revision',coalesce(d.revision,0),
   'first_submitted_at',d.first_submitted_at,'last_submitted_at',d.last_submitted_at,
   'review_comment',d.review_comment,'updated_at',d.updated_at,
   'late_status',(SELECT l.status FROM public.center_plan_late_requests l
       WHERE l.center=_center AND l.user_id=staff.user_id AND l.period_kind=_period_kind
         AND l.year=_year AND l.period=_period),
   'late_request_id',(SELECT l.id FROM public.center_plan_late_requests l
       WHERE l.center=_center AND l.user_id=staff.user_id AND l.period_kind=_period_kind
         AND l.year=_year AND l.period=_period),
   'late_reason',(SELECT l.reason FROM public.center_plan_late_requests l
       WHERE l.center=_center AND l.user_id=staff.user_id AND l.period_kind=_period_kind
         AND l.year=_year AND l.period=_period)
 ) ORDER BY staff.employee_name,staff.user_id)
 FROM (
   SELECT DISTINCT ON (a.user_id)
     a.user_id,a.unit_id,
     coalesce(nullif(p.full_name,''),p.username,a.user_id::text) employee_name,
     unit.name unit_name
   FROM public.org_assignments a
   JOIN public.org_units unit ON unit.id=a.unit_id AND unit.active
   JOIN public.org_position_roles pr ON pr.unit_id=a.unit_id AND pr.title_id=a.title_id
   JOIN public.app_roles role ON role.id=pr.role_id AND role.catalog_generation>=2 AND role.catalog_state='standard'
   JOIN public.profiles p ON p.id=a.user_id AND p.status='Đang hoạt động'
   WHERE a.source='canonical' AND a.status='active'
   AND a.starts_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now())
   AND private.org_contains(private.center_plan_root(_center),a.unit_id)
   AND private.center_plan_role_ok(_center,pr.role_id)
   AND (a.user_id=u OR private.center_plan_can_review(u,_center,a.unit_id))
   ORDER BY a.user_id,
      CASE unit.kind WHEN 'team' THEN 0 WHEN 'department' THEN 1 WHEN 'system' THEN 2 ELSE 3 END,
      a.starts_at DESC,a.id
 ) staff
 LEFT JOIN public.center_plan_documents d
   ON d.center=_center AND d.user_id=staff.user_id AND d.period_kind=_period_kind
   AND d.year=_year AND d.period=_period
 ),'[]'::jsonb),
 'phase',private.center_plan_phase(_period_kind,_year,_period,now()),
 'server_now',now());
END; $$;

CREATE OR REPLACE FUNCTION public.center_plan_save(
 _center text,_period_kind text,_year integer,_period integer,
 _url text,_notes text,_submit boolean,_expected_revision integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); unit_ text; d public.center_plan_documents; link_ text:=btrim(coalesce(_url,''));
BEGIN
 IF _center NOT IN ('b2b','distribution','showroom','marketing') OR _period_kind NOT IN ('month','quarter','year')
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
