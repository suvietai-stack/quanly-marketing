-- 3K hằng ngày (owner decision 2026-12-07): tách trạng thái lập kế hoạch.
-- planned = việc đầu tiên trước hạn (Đúng hạn); late = có lập nhưng sau hạn (Lập muộn);
-- overdue = qua hạn, trong ngày chưa có việc (Quá hạn chưa lập); missed = hết ngày (0h VN hôm sau) vẫn không có việc (Không lập).
-- Điểm kỷ luật giữ nguyên: chỉ 'planned' được tính; month stats thêm plan_late, missed gồm cả overdue.
CREATE OR REPLACE FUNCTION private.k3d_plan_state(_fp timestamptz, _pdue timestamptz, _obl boolean, _date date)
RETURNS text LANGUAGE sql STABLE SET search_path=public AS $$
  SELECT CASE WHEN _fp <= _pdue THEN 'planned' WHEN NOT _obl THEN 'off' WHEN _fp IS NOT NULL THEN 'late'
    WHEN now() <= _pdue THEN 'pending'
    WHEN now() < ((_date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') THEN 'overdue' ELSE 'missed' END;
$$;
REVOKE ALL ON FUNCTION private.k3d_plan_state(timestamptz,timestamptz,boolean,date) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.k3d_month_stats(_month date, _unit text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE me uuid := auth.uid(); t date := private.k3d_today(); m0 date := date_trunc('month',_month)::date;
  m1 date := (date_trunc('month',_month) + interval '1 month - 1 day')::date; lastd date; response jsonb;
BEGIN
  IF _month IS NULL OR m0 > t OR m0 < DATE '2026-01-01' THEN RAISE EXCEPTION 'Tháng không hợp lệ.'; END IF;
  lastd := least(m1, t);
  IF _unit IS NULL THEN PERFORM private.k3d_require_user(me);
  ELSE PERFORM private.k3d_scope_guard(me, lastd, _unit); END IF;
  WITH ppl AS (
    SELECT sp.user_id uid, sp.full_name, sp.unit_id, sp.unit_name, sp.block_name, sp.title_name AS position
      FROM private.k3d_scope_people(me,lastd,_unit) sp WHERE _unit IS NOT NULL
    UNION ALL
    SELECT me, (SELECT full_name FROM public.profiles WHERE id=me), private.k3d_unit(me,lastd), NULL::text, NULL::text, NULL::text WHERE _unit IS NULL
  ), cf AS (SELECT p.*, private.k3d_cfg(p.uid, lastd) c FROM ppl p),
  days AS (SELECT cf.*, g::date dd FROM cf CROSS JOIN generate_series(m0::timestamp, lastd::timestamp, interval '1 day') g),
  calc AS (
    SELECT x.uid, x.dd,
      (x.dd >= (x.c).start_from AND extract(isodow FROM x.dd)::smallint = ANY((x.c).work_days) AND NOT private.k3d_on_leave(x.uid,x.dd)) obl,
      coalesce(k.plan_due, (x.dd + (x.c).plan_by) AT TIME ZONE 'Asia/Ho_Chi_Minh') pdue,
      coalesce(k.close_due, (x.dd + (x.c).close_by) AT TIME ZONE 'Asia/Ho_Chi_Minh') cdue,
      k.first_planned_at fp, k.closed_at ca, s.n, s.extra, s.avgp
    FROM days x LEFT JOIN public.k3d_days k ON k.user_id=x.uid AND k.work_date=x.dd
    LEFT JOIN LATERAL (SELECT count(*)::int n,
        count(*) FILTER (WHERE i.created_at > coalesce(k.plan_due,(x.dd + (x.c).plan_by) AT TIME ZONE 'Asia/Ho_Chi_Minh'))::int extra,
        avg(least(private.k3d_pct(i),100)) avgp
      FROM public.k3d_items i WHERE i.user_id=x.uid AND i.work_date=x.dd) s ON true
  ), st AS (
    SELECT c.*,
      private.k3d_plan_state(fp, pdue, obl, dd) ps,
      CASE WHEN ca IS NOT NULL AND ca<=cdue THEN 'on_time' WHEN ca IS NOT NULL THEN 'late'
           WHEN NOT obl THEN 'off' WHEN now()>cdue THEN 'missing' ELSE 'pending' END cs
    FROM calc c
  ), agg AS (
    SELECT uid,
      count(*) FILTER (WHERE obl AND now()>pdue)::int plan_days,
      count(*) FILTER (WHERE obl AND now()>pdue AND ps='planned')::int planned,
      count(*) FILTER (WHERE obl AND ps='late')::int plan_late,
      count(*) FILTER (WHERE obl AND ps IN ('missed','overdue'))::int missed,
      count(*) FILTER (WHERE obl AND now()>cdue)::int close_days,
      count(*) FILTER (WHERE obl AND now()>cdue AND cs='on_time')::int closed_on_time,
      count(*) FILTER (WHERE obl AND cs='late')::int closed_late,
      count(*) FILTER (WHERE obl AND cs='missing')::int not_closed,
      coalesce(sum(n),0)::int items, coalesce(sum(extra),0)::int extra,
      round(avg(avgp) FILTER (WHERE n>0))::int avg_pct,
      jsonb_agg(jsonb_build_object('d',dd,'p',ps,'c',cs,'n',coalesce(n,0),'pct',round(avgp)) ORDER BY dd) days
    FROM st GROUP BY uid
  )
  SELECT jsonb_build_object('month',m0,'last',lastd,'unit_id',_unit,'server_now',now(),
    'people',coalesce(jsonb_agg(jsonb_build_object('user_id',p.uid,'full_name',p.full_name,'unit_id',p.unit_id,'unit_name',p.unit_name,
      'block_name',p.block_name,'position',p.position,
      'plan_days',a.plan_days,'planned',a.planned,'plan_late',a.plan_late,'missed',a.missed,'close_days',a.close_days,
      'closed_on_time',a.closed_on_time,'closed_late',a.closed_late,'not_closed',a.not_closed,
      'items',a.items,'extra',a.extra,'avg_pct',a.avg_pct,
      'score',CASE WHEN a.plan_days + a.close_days = 0 THEN NULL
        ELSE round(100.0 * (a.planned + a.closed_on_time + 0.5 * a.closed_late) / (a.plan_days + a.close_days)) END,
      'days',a.days) ORDER BY p.block_name, p.unit_name, p.full_name),'[]'::jsonb))
  INTO response FROM ppl p JOIN agg a ON a.uid=p.uid;
  RETURN response;
END $function$;

CREATE OR REPLACE FUNCTION public.k3d_team_read(_date date, _unit text DEFAULT 'org-company'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); response jsonb;
BEGIN
  PERFORM private.k3d_scope_guard(uid, _date, _unit);
  SELECT jsonb_build_object('date',_date,'unit_id',_unit,'server_now',now(),
    'can_config',private.is_super_admin(uid) OR private.has_permission(uid,'k3hub.config'),
    'people',coalesce((SELECT jsonb_agg(to_jsonb(v) - 'pdue' - 'cdue' - 'obl' || jsonb_build_object(
        'obligated',v.obl,'plan_due',v.pdue,'close_due',v.cdue,
        'plan_state',private.k3d_plan_state(v.first_planned_at, v.pdue, v.obl, _date),
        'close_state',CASE WHEN v.closed_at IS NOT NULL AND v.closed_at<=v.cdue THEN 'on_time' WHEN v.closed_at IS NOT NULL THEN 'late'
          WHEN NOT v.obl THEN 'off' WHEN now()>v.cdue THEN 'missing' ELSE 'pending' END)
      ORDER BY v.block_name, v.unit_name, v.full_name) FROM (
      SELECT sp.user_id::text user_id, sp.full_name, sp.unit_id, sp.unit_name, sp.block_name, sp.title_name AS position,
        s.items, s.done, s.avg_pct, s.late_added, s.vngb, d.first_planned_at, d.closed_at,
        private.k3d_obligated(sp.user_id,_date) obl, private.k3d_plan_due(sp.user_id,_date) pdue, private.k3d_close_due(sp.user_id,_date) cdue,
        (SELECT jsonb_agg(jsonb_build_object('title',f.title,'pct',private.k3d_pct(f)) ORDER BY f.created_at) FROM public.k3d_items f
          WHERE f.user_id=sp.user_id AND f.work_date=_date AND f.priority='focus') focus
      FROM private.k3d_scope_people(uid,_date,_unit) sp
      LEFT JOIN public.k3d_days d ON d.user_id=sp.user_id AND d.work_date=_date
      LEFT JOIN LATERAL (SELECT count(*)::int items,
          count(*) FILTER (WHERE private.k3d_pct(i) >= 100)::int done,
          coalesce(round(avg(least(private.k3d_pct(i),100))),0)::int avg_pct,
          count(*) FILTER (WHERE i.created_at > coalesce(d.plan_due, private.k3d_plan_due(sp.user_id,_date)))::int late_added,
          count(*) FILTER (WHERE i.vn IS NOT NULL)::int vngb
        FROM public.k3d_items i WHERE i.user_id=sp.user_id AND i.work_date=_date) s ON true) v),'[]'::jsonb)) INTO response;
  RETURN response;
END $function$;
