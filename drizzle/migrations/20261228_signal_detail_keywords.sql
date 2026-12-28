-- Preserve invoker permissions, ranking, note history, and unfiltered personal totals.
-- Apply before enabling the filter UI. Abort atomically if either read has drifted.
DO $migration$
DECLARE
  page_sql text;
  counts_sql text;
  predicate text := $predicate$CASE WHEN _filter->'detail'->>'text' IS NULL THEN true ELSE (
  SELECT coalesce(CASE WHEN _filter->'detail'->>'mode' = 'all'
    THEN bool_and(strpos(haystack, term) > 0)
    ELSE bool_or(strpos(haystack, term) > 0) END, true)
  FROM (SELECT regexp_replace(translate(normalize(lower(coalesce(src.need_detail,'')), NFD), 'đ̛̣̀́̃̉̂̆', 'd'), '[[:space:]]+', ' ', 'g') AS haystack OFFSET 0) h
  CROSS JOIN (
    SELECT btrim(regexp_replace(translate(normalize(lower(part), NFD), 'đ̛̣̀́̃̉̂̆', 'd'), '[[:space:]]+', ' ', 'g')) AS term
    FROM unnest(string_to_array(_filter->'detail'->>'text', ',')) AS terms(part)
  ) k WHERE term <> ''
) END$predicate$;
BEGIN
  SELECT pg_get_functiondef(oid) INTO STRICT page_sql FROM pg_proc
    WHERE oid = 'public.signal_list_page(jsonb,text,integer,integer)'::regprocedure
      AND NOT prosecdef AND md5(prosrc) = '886c3dcc8d645a8bc7622a19de169490';
  SELECT pg_get_functiondef(oid) INTO STRICT counts_sql FROM pg_proc
    WHERE oid = 'public.signal_list_counts(jsonb)'::regprocedure
      AND NOT prosecdef AND md5(prosrc) = '423dc79c12092ca97ec926c16e37ec89';

  EXECUTE replace(page_sql, 'SELECT * FROM signal_base_filtered(_filter)',
    'SELECT * FROM signal_base_filtered(_filter) src WHERE ' || predicate);
  counts_sql := replace(counts_sql, '),base AS MATERIALIZED(',
    '),detail_visible AS MATERIALIZED (SELECT * FROM visible src WHERE ' || predicate || '),base AS MATERIALIZED(');
  EXECUTE replace(counts_sql, 'FROM visible s CROSS JOIN', 'FROM detail_visible s CROSS JOIN');
END
$migration$;
