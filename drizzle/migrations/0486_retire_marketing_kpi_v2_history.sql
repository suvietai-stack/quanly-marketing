-- Permanently retire Marketing KPI V2 records, while preserving the separate 3K system.
-- Irreversible by design: no history / backup inside Base.
-- Do NOT use CASCADE: fails safely if any other live table starts to reference these records.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '45s';

TRUNCATE TABLE
  public.employee_kpi_adjustments,
  public.employee_kpi_snapshots,
  public.employee_kpi_items,
  public.employee_kpi_periods,
  public.goal_krs,
  public.goals
RESTRICT;

-- Legacy V2 API writes must not silently recreate a removed Marketing KPI.
-- These tables remain as empty compatibility shells because older Sao reward
-- functions still reference them. K3 uses separate k3_* tables.
CREATE OR REPLACE FUNCTION private.reject_retired_marketing_kpi_write()
RETURNS trigger LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  RAISE EXCEPTION 'Giao KPI / Báo cáo KPI Marketing cũ đã được gỡ bỏ.'
    USING ERRCODE='55000';
END;
$$;

DO $$
DECLARE tab text;
BEGIN
  FOREACH tab IN ARRAY ARRAY[
    'goals','goal_krs','employee_kpi_periods','employee_kpi_items',
    'employee_kpi_adjustments','employee_kpi_snapshots'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS legacy_marketing_kpi_retired ON public.%I',tab);
    EXECUTE format(
      'CREATE TRIGGER legacy_marketing_kpi_retired BEFORE INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION private.reject_retired_marketing_kpi_write()',tab
    );
  END LOOP;
END;
$$;

-- Retired KPI rights must also vanish from the server-side role-editor catalog.
DELETE FROM public.base_permission_catalog WHERE key LIKE 'kpi.%';

REVOKE INSERT, UPDATE, DELETE ON TABLE
  public.goals,public.goal_krs,public.employee_kpi_periods,
  public.employee_kpi_items,public.employee_kpi_adjustments,
  public.employee_kpi_snapshots
FROM authenticated,anon;
COMMIT;
