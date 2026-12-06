-- 0502: Tìm hàng KiotViet theo từ khoá (không dấu) cho Kiot AI.
-- Kiot AI: AI nhìn ảnh -> sinh từ khoá -> RPC này lấy ứng viên -> AI so ảnh từng ứng viên.

CREATE OR REPLACE FUNCTION public.kiot_vn_fold(p text)
RETURNS text LANGUAGE sql IMMUTABLE PARALLEL SAFE
SET search_path = pg_catalog
AS $$
  SELECT translate(lower(coalesce(p, '')),
    'àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ',
    'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd')
$$;

CREATE OR REPLACE FUNCTION public.kiot_search_doc(p_name text, p_code text, p_tree text, p_mark text, p_attrs text[])
RETURNS text LANGUAGE sql IMMUTABLE PARALLEL SAFE
SET search_path = pg_catalog
AS $$
  SELECT public.kiot_vn_fold(coalesce(p_name, '') || ' ' || coalesce(p_code, '') || ' ' ||
    coalesce(p_tree, '') || ' ' || coalesce(p_mark, '') || ' ' ||
    coalesce((SELECT string_agg(a, ' ') FROM unnest(p_attrs) a), ''))
$$;

ALTER TABLE public.kiot_products
  ADD COLUMN IF NOT EXISTS search_text text
  GENERATED ALWAYS AS (public.kiot_search_doc(name, code, category_tree, trademark, attributes)) STORED;

-- Ứng viên theo số từ khoá khớp (từ khoá đã gập dấu). Chỉ hàng đang bán.
CREATE OR REPLACE FUNCTION public.kiot_products_search(p_terms text[], p_limit integer DEFAULT 40)
RETURNS TABLE (kiot_id bigint, code text, name text, category_tree text, attributes text[],
               base_price numeric, on_hand numeric, image_url text, hits integer)
LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  WITH t AS (
    SELECT DISTINCT public.kiot_vn_fold(trim(x)) AS term
    FROM unnest(coalesce(p_terms, '{}'::text[])) x
    WHERE length(trim(x)) >= 2
    LIMIT 30
  )
  SELECT k.kiot_id, k.code, k.name, k.category_tree, k.attributes, k.base_price, k.on_hand, k.image_url,
         (SELECT count(*)::int FROM t WHERE k.search_text LIKE '%' || t.term || '%') AS hits
  FROM public.kiot_products k
  WHERE k.is_active AND k.allows_sale
    AND EXISTS (SELECT 1 FROM t WHERE k.search_text LIKE '%' || t.term || '%')
  ORDER BY hits DESC, (k.image_url IS NOT NULL) DESC, (coalesce(k.on_hand, 0) > 0) DESC, k.name
  LIMIT least(greatest(coalesce(p_limit, 40), 1), 80)
$$;
REVOKE ALL ON FUNCTION public.kiot_products_search(text[], integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.kiot_products_search(text[], integer) TO authenticated;

-- Phiếu nạp một lần đã dùng xong: thu hồi.
DELETE FROM private.kiot_import_tickets WHERE expires_at < now() + interval '2 hours';
