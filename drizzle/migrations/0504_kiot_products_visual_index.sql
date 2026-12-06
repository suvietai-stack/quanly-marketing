-- 0504: "Dấu vân tay hình ảnh" cho hàng KiotViet (owner 2026-12-06: hàng có ảnh thì phải so bằng ảnh).
-- Mỗi ảnh sản phẩm được AI xem một lần -> mô tả hình dáng/men/hoạ tiết + vector (text-embedding-3-small, 1536).
-- Khi quét: ảnh khách chụp cũng được mô tả + vector -> tìm ảnh gần nhất trong TOÀN BỘ kho, rồi AI so ảnh trực tiếp.

CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

ALTER TABLE public.kiot_products
  ADD COLUMN IF NOT EXISTS visual_type text,
  ADD COLUMN IF NOT EXISTS visual_desc text,
  ADD COLUMN IF NOT EXISTS visual_embedding extensions.vector(1536),
  ADD COLUMN IF NOT EXISTS visual_image text,
  ADD COLUMN IF NOT EXISTS visual_at timestamptz,
  ADD COLUMN IF NOT EXISTS visual_error text;

CREATE INDEX IF NOT EXISTS kiot_products_visual_hnsw ON public.kiot_products
  USING hnsw (visual_embedding extensions.vector_cosine_ops) WHERE visual_embedding IS NOT NULL;

-- Ai được chạy lập chỉ mục: Super Admin.
CREATE OR REPLACE FUNCTION public.kiot_visual_pending(p_limit integer DEFAULT 24)
RETURNS TABLE (kiot_id bigint, code text, name text, image_url text)
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT private.is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Chỉ Super Admin được lập chỉ mục ảnh Kiot AI' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT k.kiot_id, k.code, k.name, k.image_url FROM public.kiot_products k
    WHERE k.image_url IS NOT NULL AND k.is_active
      AND (k.visual_at IS NULL OR k.visual_image IS DISTINCT FROM k.image_url)
      AND (k.visual_error IS NULL OR k.visual_at < now() - interval '1 day')
    ORDER BY (coalesce(k.on_hand, 0) > 0) DESC, k.kiot_id
    LIMIT least(greatest(coalesce(p_limit, 24), 1), 60);
END;
$$;

CREATE OR REPLACE FUNCTION public.kiot_visual_stats()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT jsonb_build_object(
    'with_image', count(*) FILTER (WHERE image_url IS NOT NULL AND is_active),
    'indexed', count(*) FILTER (WHERE visual_embedding IS NOT NULL AND visual_image = image_url),
    'failed', count(*) FILTER (WHERE visual_error IS NOT NULL))
  FROM public.kiot_products
$$;

CREATE OR REPLACE FUNCTION public.kiot_visual_save(p_rows jsonb)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
DECLARE v_n integer := 0;
BEGIN
  IF auth.uid() IS NULL OR NOT private.is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Chỉ Super Admin được lập chỉ mục ảnh Kiot AI' USING ERRCODE = '42501';
  END IF;
  IF jsonb_typeof(p_rows) <> 'array' OR jsonb_array_length(p_rows) > 60 THEN
    RAISE EXCEPTION 'Dữ liệu không hợp lệ';
  END IF;
  UPDATE public.kiot_products k SET
    visual_type  = CASE WHEN r->>'error' IS NULL THEN left(r->>'type', 30) ELSE k.visual_type END,
    visual_desc  = CASE WHEN r->>'error' IS NULL THEN left(r->>'desc', 1500) ELSE k.visual_desc END,
    visual_embedding = CASE WHEN r->>'error' IS NULL AND jsonb_typeof(r->'embedding') = 'array'
                            THEN (r->>'embedding')::extensions.vector(1536) ELSE k.visual_embedding END,
    visual_image = CASE WHEN r->>'error' IS NULL THEN r->>'image_url' ELSE k.visual_image END,
    visual_error = left(r->>'error', 300),
    visual_at = now()
  FROM jsonb_array_elements(p_rows) r
  WHERE k.kiot_id = (r->>'kiot_id')::bigint AND k.image_url = r->>'image_url';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END;
$$;

-- Tìm ảnh gần nhất. p_type null = mọi loại.
CREATE OR REPLACE FUNCTION public.kiot_visual_search(p_embedding text, p_type text DEFAULT NULL, p_limit integer DEFAULT 30)
RETURNS TABLE (kiot_id bigint, code text, name text, category_tree text, attributes text[],
               base_price numeric, on_hand numeric, image_url text, hits integer, distance double precision)
LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = public, extensions, pg_temp
AS $$
  SELECT k.kiot_id, k.code, k.name, k.category_tree, k.attributes, k.base_price, k.on_hand, k.image_url,
         0 AS hits, (k.visual_embedding <=> p_embedding::extensions.vector(1536)) AS distance
  FROM public.kiot_products k
  WHERE k.visual_embedding IS NOT NULL AND k.is_active AND k.allows_sale
    AND (p_type IS NULL OR k.visual_type = p_type)
  ORDER BY k.visual_embedding <=> p_embedding::extensions.vector(1536)
  LIMIT least(greatest(coalesce(p_limit, 30), 1), 80)
$$;

REVOKE ALL ON FUNCTION public.kiot_visual_pending(integer), public.kiot_visual_stats(),
  public.kiot_visual_save(jsonb), public.kiot_visual_search(text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.kiot_visual_pending(integer), public.kiot_visual_stats(),
  public.kiot_visual_save(jsonb), public.kiot_visual_search(text, text, integer) TO authenticated;
