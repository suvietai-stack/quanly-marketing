-- 0503: Kiot AI tra hàng theo LOẠI MÓN trước (chén, ấm, bình...), rồi mới xếp theo đặc điểm.
-- Lỗi 06/12: chụp chén uống trà ra lọ lục bình vì tra chỉ theo từ khoá men/hoạ tiết.
-- So khớp theo nguyên từ (\m...\M) trên chuỗi đã gập dấu để "chen" không dính từ khác.

CREATE OR REPLACE FUNCTION public.kiot_products_search_typed(p_types text[], p_terms text[], p_limit integer DEFAULT 60)
RETURNS TABLE (kiot_id bigint, code text, name text, category_tree text, attributes text[],
               base_price numeric, on_hand numeric, image_url text, hits integer)
LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  WITH ty AS (
    SELECT DISTINCT '\m' || regexp_replace(public.kiot_vn_fold(trim(x)), '([.^$*+?()\[\]{}|\\])', '\\\1', 'g') || '\M' AS re
    FROM unnest(coalesce(p_types, '{}'::text[])) x WHERE length(trim(x)) >= 2 LIMIT 20
  ), t AS (
    SELECT DISTINCT '\m' || regexp_replace(public.kiot_vn_fold(trim(x)), '([.^$*+?()\[\]{}|\\])', '\\\1', 'g') || '\M' AS re
    FROM unnest(coalesce(p_terms, '{}'::text[])) x WHERE length(trim(x)) >= 2 LIMIT 30
  ), base AS (
    SELECT k.* FROM public.kiot_products k
    WHERE k.is_active AND k.allows_sale
      AND (NOT EXISTS (SELECT 1 FROM ty) OR EXISTS (SELECT 1 FROM ty WHERE public.kiot_vn_fold(k.name) ~ ty.re))
  )
  SELECT b.kiot_id, b.code, b.name, b.category_tree, b.attributes, b.base_price, b.on_hand, b.image_url,
         (SELECT count(*)::int FROM t WHERE b.search_text ~ t.re) AS hits
  FROM base b
  ORDER BY hits DESC, (b.image_url IS NOT NULL) DESC, (coalesce(b.on_hand, 0) > 0) DESC, b.name
  LIMIT least(greatest(coalesce(p_limit, 60), 1), 120)
$$;
REVOKE ALL ON FUNCTION public.kiot_products_search_typed(text[], text[], integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.kiot_products_search_typed(text[], text[], integer) TO authenticated;
