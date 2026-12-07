-- Independent importance + urgency. Retain old priority values for existing reports/RPCs.
-- Old focus tasks had no urgency: read as medium, no historical rewrite.
BEGIN;
SET LOCAL lock_timeout='5s';
ALTER TABLE public.k3d_items ADD COLUMN IF NOT EXISTS focus_urgency text CHECK(focus_urgency IN ('high','medium','low'));

CREATE OR REPLACE FUNCTION private.k3d_item_json(i public.k3d_items) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object('id',i.id,'work_date',i.work_date,'title',i.title,'kind',i.kind,
    'start_value',i.start_value,'target',i.target,'current',i.current,'unit',i.unit,'priority',i.priority,'urgency',CASE WHEN i.priority='focus' THEN coalesce(i.focus_urgency,'medium') ELSE i.priority END,
    'note',i.note,'vn',i.vn,'gb',i.gb,'steps',coalesce(i.steps,'[]'::jsonb),'result_at',i.result_at,
    'kr_id',i.kr_id,'kr_title',(SELECT k.title FROM public.okr_key_results k WHERE k.id=i.kr_id),'carried_from',i.carried_from,'carried_to',i.carried_to,'created_at',i.created_at,
    'late_added', i.created_at > private.k3d_plan_due(i.user_id,i.work_date),'pct',private.k3d_pct(i))
$$;

-- New clients send both axes. Existing save remains the authority for ownership,
-- day window, measurement/KF validation and maximum focus count.
CREATE OR REPLACE FUNCTION public.k3d_item_save_classified(_id uuid,_date date,_title text,_kind text,_start numeric,_target numeric,_unit text,_priority text,_steps jsonb,_kr_id uuid,_urgency text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); nid uuid; d date;
BEGIN
  PERFORM private.k3d_require_user(uid);
  IF _urgency IS NULL OR _urgency NOT IN ('high','medium','low') OR _priority IS NULL OR _priority NOT IN ('focus',_urgency) THEN
    RAISE EXCEPTION 'Phân loại công việc không hợp lệ.' USING ERRCODE='22023';
  END IF;
  IF _id IS NULL THEN d:=coalesce(_date,private.k3d_today());
  ELSE SELECT work_date INTO d FROM public.k3d_items WHERE id=_id AND user_id=uid;
    IF d IS NULL THEN RAISE EXCEPTION 'Không tìm thấy việc.' USING ERRCODE='42501'; END IF;
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('k3d-classify:'||uid::text||':'||d::text,0));
  nid:=public.k3d_item_save(_id,_date,_title,_kind,_start,_target,_unit,_priority,_steps,_kr_id);
  UPDATE public.k3d_items SET focus_urgency=CASE WHEN _priority='focus' THEN _urgency ELSE NULL END WHERE id=nid AND user_id=uid;
  RETURN nid;
END $$;

-- Drag/drop and mobile group changes touch classification only, never KPI/result/KF.
CREATE OR REPLACE FUNCTION public.k3d_item_classify(_id uuid,_importance text,_urgency text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); i public.k3d_items; d date;
BEGIN
  PERFORM private.k3d_require_user(uid);
  IF _importance IS NULL OR _importance NOT IN ('focus','normal') OR _urgency IS NULL OR _urgency NOT IN ('high','medium','low') THEN
    RAISE EXCEPTION 'Phân loại công việc không hợp lệ.' USING ERRCODE='22023';
  END IF;
  SELECT work_date INTO d FROM public.k3d_items WHERE id=_id AND user_id=uid;
  IF d IS NULL THEN RAISE EXCEPTION 'Không tìm thấy việc.' USING ERRCODE='42501'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('k3d-classify:'||uid::text||':'||d::text,0));
  SELECT * INTO i FROM public.k3d_items WHERE id=_id AND user_id=uid FOR UPDATE;
  IF i.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy việc.' USING ERRCODE='42501'; END IF;
  PERFORM private.k3d_assert_open(uid,i.work_date);
  IF _importance='focus' AND i.priority<>'focus' AND (SELECT count(*) FROM public.k3d_items WHERE user_id=uid AND work_date=i.work_date AND priority='focus')>=3 THEN
    RAISE EXCEPTION 'Mỗi ngày tối đa 3 việc Trọng tâm.';
  END IF;
  UPDATE public.k3d_items SET priority=CASE WHEN _importance='focus' THEN 'focus' ELSE _urgency END,
    focus_urgency=CASE WHEN _importance='focus' THEN _urgency ELSE NULL END
    WHERE id=i.id;
END $$;

CREATE OR REPLACE FUNCTION public.k3d_item_carry(_ids uuid[])
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); t date := private.k3d_today(); i public.k3d_items; n int := 0;
BEGIN
  PERFORM private.k3d_require_user(uid);
  PERFORM private.k3d_assert_open(uid, t);
  FOR i IN SELECT * FROM public.k3d_items WHERE id = ANY(coalesce(_ids,'{}')) AND user_id=uid
      AND work_date < t AND carried_to IS NULL ORDER BY work_date, created_at FOR UPDATE LOOP
    IF private.k3d_pct(i) >= 100 THEN CONTINUE; END IF;
    IF n = 0 THEN PERFORM private.k3d_touch_day(uid, t); END IF;
    INSERT INTO public.k3d_items(user_id,work_date,title,kind,start_value,target,current,unit,priority,steps,kr_id,carried_from,focus_urgency)
    VALUES (uid,t,i.title,i.kind,i.start_value,i.target,
      CASE WHEN i.kind IN ('max','budget') THEN 0 ELSE i.current END,i.unit,
      CASE WHEN i.priority='focus' AND (SELECT count(*) FROM public.k3d_items x WHERE x.user_id=uid AND x.work_date=t AND x.priority='focus') >= 3
        THEN coalesce(i.focus_urgency,'medium') ELSE i.priority END,i.steps,i.kr_id,i.id,
      CASE WHEN i.priority='focus' AND (SELECT count(*) FROM public.k3d_items x WHERE x.user_id=uid AND x.work_date=t AND x.priority='focus') < 3
        THEN i.focus_urgency END);
    UPDATE public.k3d_items SET carried_to=t WHERE id=i.id;
    n := n + 1;
  END LOOP;
  RETURN n;
END $$;

REVOKE ALL ON FUNCTION public.k3d_item_save_classified(uuid,date,text,text,numeric,numeric,text,text,jsonb,uuid,text), public.k3d_item_classify(uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.k3d_item_save_classified(uuid,date,text,text,numeric,numeric,text,text,jsonb,uuid,text), public.k3d_item_classify(uuid,text,text) TO authenticated;
COMMIT;
