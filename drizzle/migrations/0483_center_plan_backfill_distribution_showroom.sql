-- 0482 copied only B2B plans into center_plan_documents. Distribution and
-- Showroom staff also submitted plans through biz_documents before the unified
-- plan pages shipped, so their history disappeared from the new pages.
-- Copy those rows with the same mapping as 0482 (latest version, canonical
-- active appointment inside the center tree, roles allowed for that center).
-- Additive and idempotent: no old document, version or event is changed.
-- Applied to production on 2026-12-01 (7 rows: 5 distribution, 2 showroom).
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';

INSERT INTO public.center_plan_documents
  (center,user_id,unit_id,period_kind,year,period,url,notes,status,revision,
   first_submitted_at,last_submitted_at,review_comment,created_at,updated_at)
SELECT ctr.center, d.user_id, own.unit_id, d.period_kind, d.year, d.period,
  v.url, v.notes,
  CASE WHEN v.status='changes' THEN 'changes'
       WHEN v.submitted_at IS NOT NULL THEN 'submitted' ELSE 'draft' END,
  0,d.first_submitted_at,d.last_submitted_at,v.review_comment,d.created_at,
  greatest(coalesce(v.submitted_at,d.created_at),d.created_at)
FROM public.biz_documents d
CROSS JOIN (VALUES ('distribution'),('showroom')) ctr(center)
JOIN LATERAL (
 SELECT a.unit_id FROM public.org_assignments a
 JOIN public.org_position_roles pr ON pr.unit_id=a.unit_id AND pr.title_id=a.title_id
 WHERE a.user_id=d.user_id AND a.source='canonical' AND a.status='active'
   AND a.starts_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now())
   AND private.org_contains(private.center_plan_root(ctr.center),a.unit_id)
   AND private.center_plan_role_ok(ctr.center,pr.role_id)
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
  AND NOT EXISTS (
    SELECT 1 FROM public.center_plan_documents c
    WHERE c.user_id=d.user_id AND c.period_kind=d.period_kind
      AND c.year=d.year AND c.period=d.period)
ON CONFLICT (center,user_id,period_kind,year,period) DO NOTHING;

COMMIT;
