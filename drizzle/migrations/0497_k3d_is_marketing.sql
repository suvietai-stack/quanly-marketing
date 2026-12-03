-- 3K hằng ngày: người dùng hiện tại có thuộc Khối Marketing không (để hiện form 3K Marketing ở mọi lối vào, kể cả 3K trung tâm).
BEGIN;
CREATE OR REPLACE FUNCTION public.k3d_is_marketing()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (SELECT 1 FROM private.k3hub_path(private.k3d_unit(auth.uid(), private.k3d_today())) p
                 WHERE p.id = 'b5e00000-0000-4000-8000-000000000001')
$$;
REVOKE ALL ON FUNCTION public.k3d_is_marketing() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.k3d_is_marketing() TO authenticated;
COMMIT;
