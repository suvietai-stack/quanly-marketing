-- ONE canonical plan workspace, ONE canonical org tree for B2B, Distribution and Showroom.
-- Old B2B documents stay intact for audit; current latest version is safely copied when a canonical role exists.
-- Only current canonical position-role assignments may submit/review.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';

CREATE TABLE IF NOT EXISTS public.center_plan_documents (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 center text NOT NULL CHECK (center IN ('b2b','distribution','showroom')),
 user_id uuid NOT NULL REFERENCES public.profiles(id),
 unit_id text NOT NULL REFERENCES public.org_units(id),
 period_kind text NOT NULL CHECK (period_kind IN ('month','quarter','year')),
 year integer NOT NULL CHECK (year BETWEEN 2000 AND 2200),
 period integer NOT NULL,
 url text,
 notes text,
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','submitted','changes','resubmitted')),
 revision integer NOT NULL DEFAULT 0 CHECK (revision >= 0),
 first_submitted_at timestamptz,
 last_submitted_at timestamptz,
 review_comment text,
 requested_by uuid REFERENCES public.profiles(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT center_plan_valid_period CHECK (
   (period_kind='month' AND period BETWEEN 1 AND 12)
   OR (period_kind='quarter' AND period BETWEEN 1 AND 4)
   OR (period_kind='year' AND period=1)
 ),
 CONSTRAINT center_plan_unique_period UNIQUE(center,user_id,period_kind,year,period)
);
CREATE INDEX IF NOT EXISTS center_plan_period_idx
 ON public.center_plan_documents(center,period_kind,year,period);
ALTER TABLE public.center_plan_documents ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.center_plan_documents FROM PUBLIC,anon,authenticated;

-- Exact Role V2 allowlist, not display-name matching or possession of generic 3K rights.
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
 ELSE false END
$$;
CREATE OR REPLACE FUNCTION private.center_plan_root(_center text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT CASE _center WHEN 'b2b' THEN '624e6e56-eeab-42d5-85af-6af284e72f34'
 WHEN 'distribution' THEN '3df93c75-8a46-4c2f-bc09-7583aa672b52'
 WHEN 'showroom' THEN 'showroom-block' ELSE NULL END
$$;

CREATE OR REPLACE FUNCTION private.center_plan_actor_unit(_actor uuid,_center text)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT a.unit_id FROM public.org_assignments a
 JOIN public.org_units u ON u.id=a.unit_id AND u.active
 JOIN public.org_position_roles pr ON pr.unit_id=a.unit_id AND pr.title_id=a.title_id
 JOIN public.app_roles r ON r.id=pr.role_id AND r.catalog_generation>=2 AND r.catalog_state='standard'
 JOIN public.profiles p ON p.id=a.user_id AND p.status='Đang hoạt động'
 WHERE a.user_id=_actor AND a.source='canonical' AND a.status='active'
 AND a.starts_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now())
 AND private.org_contains(private.center_plan_root(_center),a.unit_id)
 AND private.center_plan_role_ok(_center,pr.role_id)
 ORDER BY CASE u.kind WHEN 'team' THEN 0 WHEN 'department' THEN 1 WHEN 'system' THEN 2 ELSE 3 END,a.starts_at DESC,a.id
 LIMIT 1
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
   'role-v2-btc-director','role-v2-showroom-manager')))
 )
$$;

CREATE OR REPLACE FUNCTION public.center_plan_access()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid();
BEGIN
 IF u IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u AND status='Đang hoạt động')
 THEN RETURN jsonb_build_object('b2b',false,'distribution',false,'showroom',false); END IF;
 RETURN jsonb_build_object(
  'b2b',public.is_super_admin(u) OR private.center_plan_actor_unit(u,'b2b') IS NOT NULL,
  'distribution',public.is_super_admin(u) OR private.center_plan_actor_unit(u,'distribution') IS NOT NULL,
  'showroom',public.is_super_admin(u) OR private.center_plan_actor_unit(u,'showroom') IS NOT NULL);
END; $$;

-- Read the existing shared milestone config without the legacy biz.* gate:
-- Showroom/Distribution are authorized through canonical org roles above.
-- This function is private and never granted to authenticated clients.
CREATE OR REPLACE FUNCTION private.center_plan_phase(
 _pk text,_year integer,_period integer,_now timestamptz DEFAULT now())
RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE r jsonb; ex jsonb; ek text; m text;
        opened timestamptz; due timestamptz; late_close timestamptz;
BEGIN
 IF _pk NOT IN ('month','quarter','year') OR _year NOT BETWEEN 2000 AND 2200
 OR (_period<1 OR (_pk='month' AND _period>12) OR (_pk='quarter' AND _period>4) OR (_pk='year' AND _period<>1))
 THEN RAISE EXCEPTION 'Kỳ không hợp lệ.'; END IF;
 m:='plan_'||_pk;
 ek:=_year::text||'-'||lpad(_period::text,2,'0');
 SELECT data->m INTO r FROM public.biz_deadline_config WHERE id=true;
 IF r IS NULL THEN RETURN 'none'; END IF;
 ex:=r->'exceptions'->ek;
 opened:=CASE WHEN ex->>'open' IS NOT NULL
   THEN ((ex->>'open')::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
   ELSE public.biz_milestone_at(r->'open',m,_year,_period) END;
 due:=CASE WHEN ex->>'due' IS NOT NULL
   THEN ((ex->>'due')::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
   WHEN jsonb_typeof(ex)='string'
   THEN ((ex#>>'{}')::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
   ELSE public.biz_milestone_at(r->'due',m,_year,_period) END;
 late_close:=CASE WHEN ex->>'late_close' IS NOT NULL
   THEN ((ex->>'late_close')::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
   ELSE public.biz_milestone_at(r->'late_close',m,_year,_period) END;
 IF due IS NULL THEN RETURN 'none'; END IF;
 IF opened IS NOT NULL AND _now < opened THEN RETURN 'not_open'; END IF;
 IF late_close IS NOT NULL AND _now > late_close THEN RETURN 'closed'; END IF;
 IF _now > due THEN RETURN 'overdue'; END IF;
 RETURN 'open';
END; $$;

-- One late-submission request ledger across the three areas.
CREATE TABLE IF NOT EXISTS public.center_plan_late_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 center text NOT NULL CHECK(center IN ('b2b','distribution','showroom')),
 user_id uuid NOT NULL REFERENCES public.profiles(id),
 period_kind text NOT NULL CHECK(period_kind IN ('month','quarter','year')),
 year integer NOT NULL CHECK(year BETWEEN 2000 AND 2200),
 period integer NOT NULL,
 reason text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','used')),
 reviewer_id uuid REFERENCES public.profiles(id),
 review_comment text,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(center,user_id,period_kind,year,period)
);
ALTER TABLE public.center_plan_late_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.center_plan_late_requests FROM PUBLIC,anon,authenticated;

-- Preserve old B2B submissions, existing revision workflow and links.
-- Only import plan rows whose owners have a current canonical B2B appointment;
-- no old document, event, version or approval is removed or rewritten.
INSERT INTO public.center_plan_documents
  (center,user_id,unit_id,period_kind,year,period,url,notes,status,revision,
   first_submitted_at,last_submitted_at,review_comment,created_at,updated_at)
SELECT 'b2b', d.user_id, own.unit_id, d.period_kind, d.year, d.period,
  v.url, v.notes,
  CASE WHEN v.status='changes' THEN 'changes'
       WHEN v.submitted_at IS NOT NULL THEN 'submitted' ELSE 'draft' END,
  0,d.first_submitted_at,d.last_submitted_at,v.review_comment,d.created_at,
  greatest(coalesce(v.submitted_at,d.created_at),d.created_at)
FROM public.biz_documents d
JOIN LATERAL (
 SELECT a.unit_id FROM public.org_assignments a
 JOIN public.org_position_roles pr ON pr.unit_id=a.unit_id AND pr.title_id=a.title_id
 WHERE a.user_id=d.user_id AND a.source='canonical' AND a.status='active'
   AND a.starts_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now())
   AND private.org_contains('624e6e56-eeab-42d5-85af-6af284e72f34',a.unit_id)
   AND private.center_plan_role_ok('b2b',pr.role_id)
 ORDER BY a.starts_at DESC,a.id LIMIT 1
) own ON true
LEFT JOIN LATERAL (
 SELECT v.url,v.notes,v.status,v.submitted_at,v.review_comment
 FROM public.biz_document_versions v WHERE v.document_id=d.id
 ORDER BY v.version DESC LIMIT 1
) v ON true
WHERE d.kind='plan' AND d.period_kind IN ('month','quarter','year')
  AND d.year BETWEEN 2000 AND 2200
  AND d.period BETWEEN 1 AND CASE d.period_kind
      WHEN 'month' THEN 12 WHEN 'quarter' THEN 4 ELSE 1 END
ON CONFLICT (center,user_id,period_kind,year,period) DO NOTHING;

-- Read own and in-scope staff; include missing submissions in the roster.
CREATE OR REPLACE FUNCTION public.center_plan_read(_center text,_period_kind text,_year integer,_period integer)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid();
BEGIN
 IF _center NOT IN ('b2b','distribution','showroom') OR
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
 -- Same authoritative business submission window for all 3 centers;
 -- never bypass late-approval rules when moving from the old B2B form.
 IF _submit AND d.first_submitted_at IS NULL THEN
   DECLARE phase_ text; approval_id uuid;
   BEGIN
     phase_:=private.center_plan_phase(_period_kind,_year,_period,now());
     IF phase_='not_open' THEN RAISE EXCEPTION 'Kỳ nộp kế hoạch chưa mở.'; END IF;
     IF phase_='closed' THEN RAISE EXCEPTION 'Kỳ nộp kế hoạch đã đóng.'; END IF;
     IF phase_='overdue' THEN
       SELECT id INTO approval_id FROM public.center_plan_late_requests
       WHERE center=_center AND user_id=u AND period_kind=_period_kind
         AND year=_year AND period=_period AND status='approved'
       FOR UPDATE;
       IF approval_id IS NOT NULL THEN
         UPDATE public.center_plan_late_requests SET status='used',updated_at=now()
         WHERE id=approval_id;
       ELSIF _center='b2b' THEN
         -- Preserve B2B late approvals already granted in the legacy system.
         SELECT id INTO approval_id FROM public.biz_late_requests
         WHERE user_id=u AND kind='plan' AND period_kind=_period_kind
           AND year=_year AND period=_period AND status='approved'
         ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
         IF approval_id IS NOT NULL THEN
           UPDATE public.biz_late_requests SET status='used',used_at=now()
           WHERE id=approval_id;
         END IF;
       END IF;
       IF approval_id IS NULL THEN
         RAISE EXCEPTION 'Đã quá hạn. Cần được duyệt nộp bù trước khi nộp kế hoạch.';
       END IF;
     END IF;
   END;
 END IF;
 UPDATE public.center_plan_documents SET url=nullif(link_,''),notes=nullif(btrim(coalesce(_notes,'')),''),
 status=CASE WHEN _submit AND d.status='changes' THEN 'resubmitted'
  WHEN _submit THEN 'submitted' ELSE d.status END,
 first_submitted_at=CASE WHEN _submit THEN coalesce(d.first_submitted_at,now()) ELSE d.first_submitted_at END,
 last_submitted_at=CASE WHEN _submit THEN now() ELSE d.last_submitted_at END,
 revision=d.revision+1,updated_at=now()
 WHERE id=d.id RETURNING * INTO d;
 RETURN to_jsonb(d);
END; $$;

CREATE OR REPLACE FUNCTION public.center_plan_request_revision(_id uuid,_comment text,_expected_revision integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); d public.center_plan_documents;
BEGIN
 SELECT * INTO STRICT d FROM public.center_plan_documents WHERE id=_id FOR UPDATE;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=u AND status='Đang hoạt động')
 OR d.user_id=u OR NOT private.center_plan_can_review(u,d.center,d.unit_id)
 THEN RAISE EXCEPTION 'Không có quyền yêu cầu chỉnh sửa.' USING ERRCODE='42501'; END IF;
 IF d.status NOT IN ('submitted','resubmitted') OR d.revision<>_expected_revision
 THEN RAISE EXCEPTION 'Phiên bản không còn hợp lệ; hãy tải lại.'; END IF;
 IF length(btrim(coalesce(_comment,'')))<3 OR length(_comment)>2000
 THEN RAISE EXCEPTION 'Nêu lý do chỉnh sửa từ 3 đến 2000 ký tự.'; END IF;
 UPDATE public.center_plan_documents SET status='changes',review_comment=btrim(_comment),
 requested_by=u,revision=revision+1,updated_at=now() WHERE id=_id;
END; $$;

CREATE OR REPLACE FUNCTION public.center_plan_late_request(
 _center text,_period_kind text,_year integer,_period integer,_reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); prev text;
BEGIN
 IF _center NOT IN ('b2b','distribution','showroom') OR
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

CREATE OR REPLACE FUNCTION public.center_plan_late_review(
 _id uuid,_approve boolean,_comment text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u uuid:=auth.uid(); lr public.center_plan_late_requests; own_unit text;
BEGIN
 SELECT * INTO STRICT lr FROM public.center_plan_late_requests WHERE id=_id FOR UPDATE;
 own_unit:=private.center_plan_actor_unit(lr.user_id,lr.center);
 IF own_unit IS NULL OR u=lr.user_id OR NOT private.center_plan_can_review(u,lr.center,own_unit)
 THEN RAISE EXCEPTION 'Không có quyền duyệt nộp bù.' USING ERRCODE='42501'; END IF;
 IF lr.status<>'pending' THEN RAISE EXCEPTION 'Yêu cầu nộp bù đã được xử lý.'; END IF;
 IF length(coalesce(_comment,''))>2000 THEN RAISE EXCEPTION 'Ghi chú duyệt tối đa 2000 ký tự.'; END IF;
 UPDATE public.center_plan_late_requests
 SET status=CASE WHEN _approve THEN 'approved' ELSE 'rejected' END,
 reviewer_id=u,review_comment=nullif(btrim(_comment),''),
 updated_at=now() WHERE id=_id;
END; $$;

REVOKE ALL ON FUNCTION private.center_plan_phase(text,integer,integer,timestamptz) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION private.center_plan_role_ok(text,text),private.center_plan_root(text),
 private.center_plan_actor_unit(uuid,text),private.center_plan_can_review(uuid,text,text)
 FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.center_plan_access(),
 public.center_plan_read(text,text,integer,integer),
 public.center_plan_save(text,text,integer,integer,text,text,boolean,integer),
 public.center_plan_request_revision(uuid,text,integer),
 public.center_plan_late_request(text,text,integer,integer,text),
 public.center_plan_late_review(uuid,boolean,text)
 FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.center_plan_access(),
 public.center_plan_read(text,text,integer,integer),
 public.center_plan_save(text,text,integer,integer,text,text,boolean,integer),
 public.center_plan_request_revision(uuid,text,integer),
 public.center_plan_late_request(text,text,integer,integer,text),
 public.center_plan_late_review(uuid,boolean,text) TO authenticated;
COMMIT;
