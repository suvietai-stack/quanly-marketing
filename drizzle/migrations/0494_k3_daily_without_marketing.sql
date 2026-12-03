-- 3K hằng ngày: Khối Marketing không nằm trong luồng chung (theo dõi, thống kê, nhắc việc).
BEGIN;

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
    -- 3K Marketing tách khỏi luồng 3K hằng ngày chung (làm riêng sau).
    AND NOT private.org_contains('b5e00000-0000-4000-8000-000000000001', a.unit_id)
    AND private.k3hub_can_view(_actor,a.user_id,a.unit_id,_date)
  ORDER BY a.user_id, t.kind DESC, t.name
$$;

COMMIT;
