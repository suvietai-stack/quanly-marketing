-- Marketing 3K navigation visibility, read-only and scoped to active organization assignments.
-- Existing 3K data/policy/write permissions are unchanged.
CREATE OR REPLACE FUNCTION public.k3hub_marketing_menu_read()
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  uid uuid := auth.uid();
  today_ date := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
  marketing_ text := 'b5e00000-0000-4000-8000-000000000001';
BEGIN
  IF uid IS NULL OR NOT private.is_active(uid) THEN RETURN false; END IF;
  IF NOT marketing_ = ANY(private.k3hub_policy_at(today_)) THEN RETURN false; END IF;
  IF private.is_super_admin(uid) THEN RETURN true; END IF;

  -- Showing a shortcut must not bypass the server-side K3 permission gate.
  IF NOT public.k3_can(uid,'k3.use') AND NOT private.has_permission(uid,'k3hub.center')
  THEN RETURN false; END IF;
  RETURN EXISTS (
    SELECT 1
    FROM public.org_assignments a
    WHERE a.user_id=uid AND a.status='active'
      AND a.starts_at<=now()
      AND (a.ends_at IS NULL OR a.ends_at>now())
      AND EXISTS (
        SELECT 1 FROM private.k3hub_path(a.unit_id) p WHERE p.id=marketing_
      )
  );
END
$fn$;
REVOKE ALL ON FUNCTION public.k3hub_marketing_menu_read() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.k3hub_marketing_menu_read() TO authenticated;
