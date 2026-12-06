-- Kiot AI: step 1 screens up to 240 same-type photos by eye, so the vector search must return that many.
-- Text fingerprints of brown teapots are near-identical: the right one can rank ~100th.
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
  -- "+ 0" keeps the exact scan: the HNSW index would stop at hnsw.ef_search (40) rows. ~6.5k rows, fast enough.
  ORDER BY (k.visual_embedding <=> p_embedding::extensions.vector(1536)) + 0
  LIMIT least(greatest(coalesce(p_limit, 30), 1), 300)
$$;

REVOKE ALL ON FUNCTION public.kiot_visual_search(text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.kiot_visual_search(text, text, integer) TO authenticated;
