-- 0501: Danh mục hàng hoá đồng bộ từ KiotViet (gombattranghn) cho Kiot AI.
-- Owner decision 2026-12-06: gói KiotViet hiện tại chưa mở Public API, nên tạm nạp
-- một lần từ trang quản lý KiotViet. Chỉ thêm/cập nhật theo kiot_id, KHÔNG xoá.
-- Giá vốn (cost) cố ý không lưu.

CREATE TABLE IF NOT EXISTS public.kiot_products (
  kiot_id        bigint PRIMARY KEY,
  code           text NOT NULL,
  master_code    text,
  name           text NOT NULL,
  name_original  text,
  category_id    bigint,
  category_name  text,
  category_tree  text,
  trademark      text,
  unit           text,
  attributes     text[] NOT NULL DEFAULT '{}',
  base_price     numeric(14,0),
  on_hand        numeric(14,2),
  image_url      text,
  allows_sale    boolean NOT NULL DEFAULT true,
  is_active      boolean NOT NULL DEFAULT true,
  description    text,
  raw            jsonb NOT NULL DEFAULT '{}'::jsonb,
  first_synced_at timestamptz NOT NULL DEFAULT now(),
  synced_at      timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS kiot_products_code_uq ON public.kiot_products(lower(code));
CREATE INDEX IF NOT EXISTS kiot_products_category ON public.kiot_products(category_name);

ALTER TABLE public.kiot_products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS kiot_products_read ON public.kiot_products;
CREATE POLICY kiot_products_read ON public.kiot_products FOR SELECT TO authenticated USING (true);
REVOKE ALL ON public.kiot_products FROM anon;
GRANT SELECT ON public.kiot_products TO authenticated;

-- Phiếu nạp dùng một lần (hết hạn nhanh) để trang KiotViet đẩy dữ liệu lên.
CREATE TABLE IF NOT EXISTS private.kiot_import_tickets (
  token      text PRIMARY KEY,
  expires_at timestamptz NOT NULL,
  rows_done  integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON private.kiot_import_tickets FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.kiot_products_import(p_token text, p_rows jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_n integer := 0;
BEGIN
  IF p_token IS NULL OR length(p_token) < 32 OR NOT EXISTS (
    SELECT 1 FROM private.kiot_import_tickets t
    WHERE t.token = p_token AND t.expires_at > now()
  ) THEN
    RAISE EXCEPTION 'Phiếu nạp không hợp lệ hoặc đã hết hạn';
  END IF;
  IF jsonb_typeof(p_rows) <> 'array' OR jsonb_array_length(p_rows) > 1000 THEN
    RAISE EXCEPTION 'Dữ liệu không hợp lệ (tối đa 1000 dòng mỗi lần)';
  END IF;

  INSERT INTO public.kiot_products AS k (
    kiot_id, code, master_code, name, name_original, category_id, category_name,
    category_tree, trademark, unit, attributes, base_price, on_hand, image_url,
    allows_sale, is_active, description, raw, synced_at)
  SELECT
    (r->>'Id')::bigint,
    left(r->>'Code', 100),
    left(r->>'MasterCode', 100),
    left(coalesce(r->>'FullName', r->>'Name'), 500),
    left(r->>'NameOriginal', 500),
    nullif(r->>'CategoryId','')::bigint,
    left(r->>'CategoryName', 300),
    left(r->>'CategoryNameTree', 600),
    left(r->>'TradeMarkName', 200),
    left(r->>'Unit', 50),
    coalesce(ARRAY(SELECT left(x, 100) FROM jsonb_array_elements_text(
      CASE WHEN jsonb_typeof(r->'lsAttributeName') = 'array' THEN r->'lsAttributeName' ELSE '[]'::jsonb END) x), '{}'),
    nullif(r->>'BasePrice','')::numeric,
    nullif(r->>'OnHand','')::numeric,
    CASE WHEN coalesce(r->>'Image', r->>'ProductImage') ~ '^https://[a-z0-9.-]+\.kiotviet\.vn/'
         THEN left(coalesce(r->>'Image', r->>'ProductImage'), 500) END,
    coalesce((r->>'AllowsSale')::boolean, true),
    coalesce((r->>'isActive')::boolean, true),
    left(r->>'Description', 4000),
    jsonb_strip_nulls(jsonb_build_object(
      'TradeMarkId', r->'TradeMarkId', 'ConditionTaxName', r->'ConditionTaxName',
      'HasVariants', r->'HasVariants', 'UnitListStr', r->'UnitListStr')),
    now()
  FROM jsonb_array_elements(p_rows) r
  WHERE (r->>'Id') ~ '^[0-9]+$' AND coalesce(r->>'Code','') <> ''
  ON CONFLICT (kiot_id) DO UPDATE SET
    code = EXCLUDED.code, master_code = EXCLUDED.master_code, name = EXCLUDED.name,
    name_original = EXCLUDED.name_original, category_id = EXCLUDED.category_id,
    category_name = EXCLUDED.category_name, category_tree = EXCLUDED.category_tree,
    trademark = EXCLUDED.trademark, unit = EXCLUDED.unit, attributes = EXCLUDED.attributes,
    base_price = EXCLUDED.base_price, on_hand = EXCLUDED.on_hand,
    image_url = coalesce(EXCLUDED.image_url, k.image_url),
    allows_sale = EXCLUDED.allows_sale, is_active = EXCLUDED.is_active,
    description = EXCLUDED.description, raw = EXCLUDED.raw, synced_at = now();
  GET DIAGNOSTICS v_n = ROW_COUNT;

  UPDATE private.kiot_import_tickets SET rows_done = rows_done + v_n WHERE token = p_token;
  RETURN jsonb_build_object('upserted', v_n);
END;
$$;
REVOKE ALL ON FUNCTION public.kiot_products_import(text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.kiot_products_import(text, jsonb) TO anon, authenticated;
