-- Mục tiêu KG (đổi tên từ OKR: O = KG, KR = KF) nối với 3K hằng ngày:
--  * Việc 3K có thể gắn vào một KF (okr_key_results) của KG tháng đó: k3d_items.kr_id.
--  * KF đo bằng Số lượng / Tiền tự cộng dồn kết quả các việc 3K gắn vào (bỏ việc đã chuyển sang ngày sau để không đếm trùng)
--    + phần nhập tay (manual_base) qua okr_kr_set_value. Kiểu đo khác: nhập số qua okr_kr_set_value.
--  * Check-in tuần = tự đánh giá theo KG (okr_reviews): mức tự tin + nhận xét + vướng mắc + tuần tới; lead nhận xét & "Đã trao đổi".
--  * Khối Marketing dùng chung 3K hằng ngày (bỏ loại trừ ở 0494).
BEGIN;

ALTER TABLE public.k3d_items ADD COLUMN IF NOT EXISTS kr_id uuid REFERENCES public.okr_key_results(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS k3d_items_kr ON public.k3d_items(kr_id) WHERE kr_id IS NOT NULL;
ALTER TABLE public.okr_key_results ADD COLUMN IF NOT EXISTS manual_base numeric NOT NULL DEFAULT 0;
UPDATE public.okr_key_results SET manual_base=current WHERE kind IN ('increase','money') AND manual_base=0 AND current<>0;

CREATE OR REPLACE FUNCTION private.okr_kr_sync(_kr uuid) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$
  UPDATE public.okr_key_results k SET current = k.manual_base + coalesce((SELECT sum(i.current) FROM public.k3d_items i
      WHERE i.kr_id=k.id AND i.kind=k.kind AND i.carried_to IS NULL),0), updated_at=now()
  FROM public.okr_objectives o JOIN public.okr_months m ON m.user_id=o.user_id AND m.month=o.month AND m.status='open'
  WHERE k.id=_kr AND o.id=k.objective_id AND k.kind IN ('increase','money')
$$;
CREATE OR REPLACE FUNCTION private.k3d_kr_sync_trg() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF TG_OP IN ('UPDATE','DELETE') AND OLD.kr_id IS NOT NULL THEN PERFORM private.okr_kr_sync(OLD.kr_id); END IF;
  IF TG_OP IN ('INSERT','UPDATE') AND NEW.kr_id IS NOT NULL THEN PERFORM private.okr_kr_sync(NEW.kr_id); END IF;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS k3d_items_kr_sync ON public.k3d_items;
CREATE TRIGGER k3d_items_kr_sync AFTER INSERT OR DELETE OR UPDATE OF current, kr_id, kind, carried_to ON public.k3d_items
  FOR EACH ROW EXECUTE FUNCTION private.k3d_kr_sync_trg();

-- "Cập nhật số" trên KF: Số lượng/Tiền nhập tổng hiện có (phần ngoài 3K = tổng − phần từ 3K); kiểu khác nhập thẳng.
CREATE OR REPLACE FUNCTION public.okr_kr_set_value(_kr_id uuid, _value numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); k public.okr_key_results; m date; daily numeric;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền cập nhật mục tiêu.' USING ERRCODE='42501'; END IF;
  SELECT kr.* INTO k FROM public.okr_key_results kr JOIN public.okr_objectives o ON o.id=kr.objective_id WHERE kr.id=_kr_id AND o.user_id=uid FOR UPDATE OF kr;
  IF k.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy KF của bạn.' USING ERRCODE='P0002'; END IF;
  SELECT o.month INTO m FROM public.okr_objectives o WHERE o.id=k.objective_id;
  PERFORM private.okr_lock_open_month(uid, m);
  IF _value IS NULL OR _value < 0 THEN RAISE EXCEPTION 'Số không hợp lệ.' USING ERRCODE='22023'; END IF;
  IF k.kind='done' AND _value NOT IN (0,1) THEN RAISE EXCEPTION 'Số không hợp lệ.' USING ERRCODE='22023'; END IF;
  IF k.kind IN ('increase','money') THEN
    SELECT coalesce(sum(i.current),0) INTO daily FROM public.k3d_items i WHERE i.kr_id=k.id AND i.kind=k.kind AND i.carried_to IS NULL;
    UPDATE public.okr_key_results SET manual_base=_value - daily, updated_at=now() WHERE id=k.id;
    PERFORM private.okr_kr_sync(k.id);
  ELSE
    UPDATE public.okr_key_results SET current=_value, updated_at=now() WHERE id=k.id;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.okr_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  objective_id uuid NOT NULL REFERENCES public.okr_objectives(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  week_start date NOT NULL CHECK (extract(isodow FROM week_start) = 1),
  confidence text NOT NULL CHECK (confidence IN ('on_track','at_risk','off_track')),
  done text CHECK (done IS NULL OR length(done) <= 2000),
  blockers text CHECK (blockers IS NULL OR length(blockers) <= 2000),
  next_steps text CHECK (next_steps IS NULL OR length(next_steps) <= 2000),
  is_late boolean NOT NULL DEFAULT false,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  lead_note text CHECK (lead_note IS NULL OR length(lead_note) <= 2000),
  lead_by uuid REFERENCES public.profiles(id),
  lead_at timestamptz,
  discussed boolean NOT NULL DEFAULT false,
  UNIQUE (objective_id, week_start)
);
CREATE INDEX IF NOT EXISTS okr_reviews_user_week ON public.okr_reviews(user_id, week_start);
ALTER TABLE public.okr_reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS okr_reviews_read ON public.okr_reviews;
CREATE POLICY okr_reviews_read ON public.okr_reviews FOR SELECT TO authenticated USING ((SELECT private.okr_can_read(user_id)));
REVOKE ALL ON public.okr_reviews FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.okr_reviews FROM authenticated;
GRANT SELECT ON public.okr_reviews TO authenticated;

CREATE OR REPLACE FUNCTION public.okr_review_save(_objective_id uuid, _week_start date, _confidence text, _done text, _blockers text, _next text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); m date; cur_week date := date_trunc('week', private.okr_today())::date; late boolean; row_id uuid;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền check-in.' USING ERRCODE='42501'; END IF;
  SELECT o.month INTO m FROM public.okr_objectives o WHERE o.id=_objective_id AND o.user_id=uid;
  IF m IS NULL THEN RAISE EXCEPTION 'Không tìm thấy mục tiêu KG của bạn.' USING ERRCODE='P0002'; END IF;
  PERFORM private.okr_lock_open_month(uid, m);
  IF _week_start IS NULL OR extract(isodow FROM _week_start) <> 1 OR _week_start NOT IN (cur_week, cur_week - 7) THEN
    RAISE EXCEPTION 'Chỉ check-in cho tuần này hoặc tuần trước.' USING ERRCODE='22023'; END IF;
  IF _week_start + 6 < m OR _week_start > (m + interval '1 month' - interval '1 day')::date THEN
    RAISE EXCEPTION 'Tuần check-in không thuộc tháng của mục tiêu.' USING ERRCODE='22023'; END IF;
  IF _confidence NOT IN ('on_track','at_risk','off_track') THEN RAISE EXCEPTION 'Chưa chọn mức tự tin.' USING ERRCODE='22023'; END IF;
  late := now() > private.okr_week_deadline(_week_start);
  INSERT INTO public.okr_reviews(objective_id, user_id, week_start, confidence, done, blockers, next_steps, is_late, submitted_at)
  VALUES (_objective_id, uid, _week_start, _confidence, nullif(btrim(coalesce(_done,'')),''), nullif(btrim(coalesce(_blockers,'')),''),
          nullif(btrim(coalesce(_next,'')),''), late, now())
  ON CONFLICT (objective_id, week_start) DO UPDATE SET confidence=EXCLUDED.confidence, done=EXCLUDED.done, blockers=EXCLUDED.blockers,
    next_steps=EXCLUDED.next_steps, is_late=public.okr_reviews.is_late OR EXCLUDED.is_late, submitted_at=now()
  RETURNING id INTO row_id;
  RETURN jsonb_build_object('id', row_id, 'is_late', late);
END $$;

CREATE OR REPLACE FUNCTION public.okr_review_lead(_review_id uuid, _note text, _discussed boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); owner uuid;
BEGIN
  IF NOT (private.sig_can(uid,'okr.view_team') OR private.sig_can(uid,'okr.confirm')) THEN
    RAISE EXCEPTION 'Chỉ quản lý mới nhận xét được check-in.' USING ERRCODE='42501'; END IF;
  SELECT user_id INTO owner FROM public.okr_reviews WHERE id=_review_id FOR UPDATE;
  IF owner IS NULL THEN RAISE EXCEPTION 'Không tìm thấy check-in.' USING ERRCODE='P0002'; END IF;
  IF owner = uid THEN RAISE EXCEPTION 'Không tự nhận xét check-in của mình.' USING ERRCODE='42501'; END IF;
  UPDATE public.okr_reviews SET lead_note=nullif(btrim(coalesce(_note,'')),''), lead_by=uid, lead_at=now(),
    discussed=coalesce(_discussed,false) WHERE id=_review_id;
END $$;


DROP FUNCTION IF EXISTS public.k3d_item_save(uuid,date,text,text,numeric,numeric,text,text,jsonb);
CREATE OR REPLACE FUNCTION private.k3d_item_json(i public.k3d_items) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object('id',i.id,'work_date',i.work_date,'title',i.title,'kind',i.kind,
    'start_value',i.start_value,'target',i.target,'current',i.current,'unit',i.unit,'priority',i.priority,
    'note',i.note,'vn',i.vn,'gb',i.gb,'steps',coalesce(i.steps,'[]'::jsonb),'result_at',i.result_at,
    'kr_id',i.kr_id,'kr_title',(SELECT k.title FROM public.okr_key_results k WHERE k.id=i.kr_id),'carried_from',i.carried_from,'carried_to',i.carried_to,'created_at',i.created_at,
    'late_added', i.created_at > private.k3d_plan_due(i.user_id,i.work_date),'pct',private.k3d_pct(i))
$$;

CREATE OR REPLACE FUNCTION public.k3d_day_read(_user uuid, _date date, _unit text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); who uuid := coalesce(_user, auth.uid()); dd public.k3d_days; t date := private.k3d_today();
  c public.k3d_config;
BEGIN
  IF uid IS NULL OR NOT private.is_active(uid) THEN RAISE EXCEPTION 'Cần đăng nhập.' USING ERRCODE='42501'; END IF;
  IF _date IS NULL OR _date < DATE '2026-01-01' OR _date > t + 31 THEN RAISE EXCEPTION 'Ngày không hợp lệ.'; END IF;
  IF who = uid THEN PERFORM private.k3d_require_user(uid);
  ELSIF _unit IS NULL OR NOT private.k3hub_can_view(uid, who, _unit, _date) THEN
    RAISE EXCEPTION 'Bạn không có quyền xem 3K của người này.' USING ERRCODE='42501'; END IF;
  SELECT * INTO dd FROM public.k3d_days WHERE user_id=who AND work_date=_date;
  c := private.k3d_cfg(who,_date);
  RETURN jsonb_build_object(
    'user_id',who,'date',_date,'today',t,'server_now',now(),'own',who=uid,
    'full_name',(SELECT full_name FROM public.profiles WHERE id=who),
    'plan_due',private.k3d_plan_due(who,_date),'close_due',private.k3d_close_due(who,_date),
    'obligated',private.k3d_obligated(who,_date),'focus_max',3,
    'config',jsonb_build_object('plan_by',to_char(c.plan_by,'HH24:MI'),'close_by',CASE WHEN c.close_by='24:00' THEN '24:00' ELSE to_char(c.close_by,'HH24:MI') END,'work_days',c.work_days),
    'first_planned_at',dd.first_planned_at,'closed_at',dd.closed_at,'note',dd.note,
    'items',coalesce((SELECT jsonb_agg(private.k3d_item_json(i) ORDER BY
        array_position(ARRAY['focus','high','medium','low'],i.priority), i.created_at)
      FROM public.k3d_items i WHERE i.user_id=who AND i.work_date=_date),'[]'::jsonb),
    'krs',CASE WHEN who=uid THEN coalesce((SELECT jsonb_agg(jsonb_build_object('id',k.id,'title',k.title,'kind',k.kind,'unit',k.unit,
        'target',k.target,'current',k.current,'start_value',k.start_value,'is_focus',k.is_focus,'objective',o.title,'objective_focus',o.is_focus)
        ORDER BY o.is_focus DESC, o.sort, k.is_focus DESC, k.sort)
      FROM public.okr_objectives o JOIN public.okr_key_results k ON k.objective_id=o.id
      JOIN public.okr_months mo ON mo.user_id=o.user_id AND mo.month=o.month AND mo.status='open'
      WHERE o.user_id=uid AND o.month=date_trunc('month',_date)::date),'[]'::jsonb) ELSE '[]'::jsonb END,
    'carry',CASE WHEN who=uid AND _date=t THEN coalesce((SELECT jsonb_agg(private.k3d_item_json(i) ORDER BY i.work_date DESC, i.created_at)
      FROM public.k3d_items i WHERE i.user_id=uid AND i.work_date < t AND i.work_date >= t - 7
        AND i.carried_to IS NULL AND private.k3d_pct(i) < 100),'[]'::jsonb) ELSE '[]'::jsonb END);
END $$;

CREATE OR REPLACE FUNCTION public.k3d_item_save(_id uuid, _date date, _title text, _kind text, _start numeric,
  _target numeric, _unit text, _priority text, _steps jsonb DEFAULT NULL, _kr_id uuid DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); t date := private.k3d_today(); prev public.k3d_items; d date; nid uuid;
  k text := coalesce(_kind,'done'); st numeric := coalesce(_start,0); tg numeric := _target;
  pr text := coalesce(_priority,'medium'); stp jsonb; cur numeric; keep_unit boolean;
BEGIN
  PERFORM private.k3d_require_user(uid);
  IF nullif(btrim(coalesce(_title,'')),'') IS NULL THEN RAISE EXCEPTION 'Nhập tên việc.'; END IF;
  IF k NOT IN ('done','checklist','increase','money','percent','max','decrease') THEN RAISE EXCEPTION 'Kiểu đo lường không hợp lệ.'; END IF;
  IF pr NOT IN ('focus','high','medium','low') THEN RAISE EXCEPTION 'Mức ưu tiên không hợp lệ.'; END IF;
  IF _id IS NOT NULL THEN
    SELECT * INTO prev FROM public.k3d_items WHERE id=_id AND user_id=uid FOR UPDATE;
    IF prev.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy việc.'; END IF;
  END IF;
  IF k = 'done' THEN st := 0; tg := 1;
  ELSIF k = 'checklist' THEN
    st := 0;
    SELECT jsonb_agg(jsonb_build_object('t', s.t, 'd', coalesce((SELECT (o->>'d')::boolean FROM jsonb_array_elements(coalesce(prev.steps,'[]')) o
        WHERE o->>'t' = s.t LIMIT 1), false)) ORDER BY s.n)
      INTO stp FROM (SELECT btrim(x) t, n FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(_steps)='array' THEN _steps ELSE '[]' END)
        WITH ORDINALITY AS e(x,n) WHERE btrim(x) <> '') s;
    IF stp IS NULL OR jsonb_array_length(stp) < 1 THEN RAISE EXCEPTION 'Checklist cần ít nhất 1 bước.'; END IF;
    IF jsonb_array_length(stp) > 20 THEN RAISE EXCEPTION 'Checklist tối đa 20 bước.'; END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(stp) e WHERE char_length(e->>'t') > 200) THEN RAISE EXCEPTION 'Tên bước tối đa 200 ký tự.'; END IF;
    tg := jsonb_array_length(stp);
  ELSIF k IN ('increase','money','percent') THEN st := 0;
    IF tg IS NULL OR tg <= 0 THEN RAISE EXCEPTION 'Chỉ tiêu phải lớn hơn 0.'; END IF;
  ELSIF k = 'max' THEN st := 0;
    IF tg IS NULL OR tg < 0 THEN RAISE EXCEPTION 'Nhập mức tối đa (từ 0 trở lên).'; END IF;
  ELSIF tg IS NULL OR tg = st THEN RAISE EXCEPTION 'Mục tiêu phải khác điểm bắt đầu.'; END IF;
  keep_unit := k IN ('increase','max','decrease');
  IF _id IS NULL THEN
    d := coalesce(_date, t);
    IF d < t OR d > t + 1 THEN RAISE EXCEPTION 'Chỉ lập việc cho hôm nay hoặc ngày mai.'; END IF;
  ELSE
    d := prev.work_date;
  END IF;
  PERFORM private.k3d_assert_open(uid, d);
  IF _kr_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.okr_key_results k JOIN public.okr_objectives o ON o.id=k.objective_id
      WHERE k.id=_kr_id AND o.user_id=uid AND o.month=date_trunc('month',d)::date) THEN
    RAISE EXCEPTION 'KF đã chọn không thuộc mục tiêu KG tháng này của bạn.'; END IF;
  IF pr = 'focus' AND (SELECT count(*) FROM public.k3d_items WHERE user_id=uid AND work_date=d AND priority='focus'
      AND id IS DISTINCT FROM _id) >= 3 THEN
    RAISE EXCEPTION 'Mỗi ngày tối đa 3 việc Trọng tâm — hãy chuyển bớt một việc về mức Cao.'; END IF;
  cur := CASE WHEN k='checklist' THEN (SELECT count(*) FROM jsonb_array_elements(stp) e WHERE (e->>'d')::boolean) ELSE st END;
  IF _id IS NULL THEN
    IF (SELECT count(*) FROM public.k3d_items WHERE user_id=uid AND work_date=d) >= 30 THEN
      RAISE EXCEPTION 'Mỗi ngày tối đa 30 việc.'; END IF;
    PERFORM private.k3d_touch_day(uid, d);
    INSERT INTO public.k3d_items(user_id,work_date,title,kind,start_value,target,current,unit,priority,steps,kr_id)
    VALUES (uid,d,btrim(_title),k,st,tg,cur,CASE WHEN keep_unit THEN nullif(btrim(coalesce(_unit,'')),'') END,pr,stp,_kr_id)
    RETURNING id INTO nid;
    RETURN nid;
  END IF;
  UPDATE public.k3d_items SET title=btrim(_title), kind=k, start_value=st, target=tg, steps=stp,
    current=CASE WHEN k='checklist' THEN cur
      WHEN prev.kind=k AND prev.start_value=st THEN CASE WHEN k='done' THEN least(greatest(prev.current,0),1) ELSE prev.current END
      ELSE st END,
    result_at=CASE WHEN prev.kind=k THEN prev.result_at END,
    unit=CASE WHEN keep_unit THEN nullif(btrim(coalesce(_unit,'')),'') END,
    priority=pr, kr_id=_kr_id, updated_at=now() WHERE id=_id;
  RETURN _id;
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
    INSERT INTO public.k3d_items(user_id,work_date,title,kind,start_value,target,current,unit,priority,steps,kr_id,carried_from)
    VALUES (uid,t,i.title,i.kind,i.start_value,i.target,
      CASE WHEN i.kind='max' THEN 0 ELSE i.current END,i.unit,
      CASE WHEN i.priority='focus' AND (SELECT count(*) FROM public.k3d_items x WHERE x.user_id=uid AND x.work_date=t AND x.priority='focus') >= 3
        THEN 'high' ELSE i.priority END,i.steps,i.kr_id,i.id);
    UPDATE public.k3d_items SET carried_to=t WHERE id=i.id;
    n := n + 1;
  END LOOP;
  RETURN n;
END $$;

CREATE OR REPLACE FUNCTION private.k3d_scope_people(_actor uuid, _date date, _unit text)
RETURNS TABLE(user_id uuid, full_name text, unit_id text, unit_name text, block_name text, title_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT DISTINCT ON (a.user_id) a.user_id, p.full_name, a.unit_id, u.name, b.name, t.name
  FROM public.org_assignments a
  JOIN public.profiles p ON p.id=a.user_id AND p.status='Đang hoạt động'
  JOIN public.org_units u ON u.id=a.unit_id AND u.active
  JOIN public.org_titles t ON t.id=a.title_id AND t.active
  JOIN LATERAL (SELECT root.name FROM private.k3hub_path(a.unit_id) pp
    JOIN public.org_units root ON root.id=pp.id AND root.kind='block'
    WHERE pp.id=ANY(private.k3hub_policy_at(_date)) ORDER BY pp.depth LIMIT 1) b ON true
  WHERE a.status='active' AND a.starts_at<=now() AND (a.ends_at IS NULL OR a.ends_at>now())
    AND (_unit='org-company' OR EXISTS(SELECT 1 FROM private.k3hub_path(a.unit_id) pp WHERE pp.id=_unit))
    AND a.user_id <> _actor
    AND private.k3hub_can_view(_actor,a.user_id,a.unit_id,_date)
  ORDER BY a.user_id, t.kind DESC, t.name
$$;

CREATE OR REPLACE FUNCTION public.k3d_reminder_tick()
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE d date := private.k3d_today(); tm time := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::time; u record; c public.k3d_config;
  r time; idx int; n int := 0; got int; un text; has_items boolean; closed boolean; tok text;
BEGIN
  FOR u IN SELECT p.id FROM public.profiles p WHERE p.status='Đang hoạt động'
      AND EXISTS (SELECT 1 FROM public.org_assignments a WHERE a.user_id=p.id AND a.status='active' AND (a.ends_at IS NULL OR a.ends_at>now())
        AND EXISTS (SELECT 1 FROM private.k3hub_path(a.unit_id) pp WHERE pp.id=ANY(private.k3hub_policy_at(d))))
  LOOP
    IF NOT public.k3_can(u.id,'k3.use') OR NOT private.k3d_obligated(u.id,d) THEN CONTINUE; END IF;
    c := private.k3d_cfg(u.id,d); un := private.k3d_unit(u.id,d);
    has_items := EXISTS (SELECT 1 FROM public.k3d_items WHERE user_id=u.id AND work_date=d);
    closed := EXISTS (SELECT 1 FROM public.k3d_days WHERE user_id=u.id AND work_date=d AND closed_at IS NOT NULL);
    IF c.remind_plan IS NOT NULL AND NOT has_items AND tm >= c.remind_plan AND tm < c.plan_by AND tm - c.remind_plan < interval '30 minutes' THEN
      INSERT INTO public.notifications(recipient_id,kind,dedup_key,zalo_status,push_status,payload)
      VALUES (u.id,'biz_k3_remind','k3d:plan:'||d||':'||u.id,'ineligible','pending',jsonb_build_object('module','k3','slot','plan',
        'title','Lập kế hoạch 3K','message','Bạn chưa lập kế hoạch 3K hôm nay — hạn '||to_char(c.plan_by,'HH24"h"MI')||'.',
        'url',CASE WHEN un IS NULL THEN '/k3-center' ELSE '/k3/unit/'||un END))
      ON CONFLICT (dedup_key) DO NOTHING;
      GET DIAGNOSTICS got = ROW_COUNT; n := n + got;
    END IF;
    IF has_items AND NOT closed THEN
      idx := 0;
      FOREACH r IN ARRAY c.remind_close LOOP
        idx := idx + 1;
        IF tm >= r AND tm - r < interval '30 minutes' THEN
          INSERT INTO public.notifications(recipient_id,kind,dedup_key,zalo_status,push_status,payload)
          VALUES (u.id,'biz_k3_remind','k3d:close:'||d||':'||idx||':'||u.id,'ineligible','pending',jsonb_build_object('module','k3','slot','close',
            'title','Tổng kết 3K','message','Bạn chưa tổng kết & chốt sổ 3K hôm nay — hạn '||CASE WHEN c.close_by='24:00' THEN '24h' ELSE to_char(c.close_by,'HH24"h"MI') END||'.',
            'url',CASE WHEN un IS NULL THEN '/k3-center' ELSE '/k3/unit/'||un END))
          ON CONFLICT (dedup_key) DO NOTHING;
          GET DIAGNOSTICS got = ROW_COUNT; n := n + got;
        END IF;
      END LOOP;
    END IF;
  END LOOP;
  -- Check-in tuần (tự đánh giá KG) bắt buộc: nhắc 18h Chủ nhật người có KG tháng này mà tuần này chưa check-in hết.
  IF extract(isodow FROM d) = 7 AND tm >= '18:00' AND tm < '18:30' THEN
    FOR u IN SELECT DISTINCT o.user_id id FROM public.okr_objectives o JOIN public.okr_months mo ON mo.user_id=o.user_id AND mo.month=o.month AND mo.status='open'
        JOIN public.profiles p ON p.id=o.user_id AND p.status='Đang hoạt động'
        WHERE o.month=date_trunc('month', d)::date AND NOT EXISTS (SELECT 1 FROM public.okr_reviews r WHERE r.objective_id=o.id AND r.week_start=date_trunc('week', d)::date)
    LOOP
      INSERT INTO public.notifications(recipient_id,kind,dedup_key,zalo_status,push_status,payload)
      VALUES (u.id,'biz_k3_remind','okr:review:'||d||':'||u.id,'ineligible','pending',jsonb_build_object('module','k3','slot','review',
        'title','Check-in tuần','message','Bạn chưa tự đánh giá check-in tuần cho Mục tiêu KG — hạn 20h hôm nay.','url','/okr'))
      ON CONFLICT (dedup_key) DO NOTHING;
      GET DIAGNOSTICS got = ROW_COUNT; n := n + got;
    END LOOP;
  END IF;
  IF n > 0 THEN
    SELECT token INTO tok FROM public.push_config WHERE id = 1;
    BEGIN
      PERFORM net.http_post(url := 'https://base.suviet.vn/api/public/push/dispatch',
        headers := jsonb_build_object('Content-Type','application/json','x-push-token', tok), body := '{}'::jsonb);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END IF;
  RETURN n;
END $$;

REVOKE ALL ON FUNCTION public.okr_kr_set_value(uuid,numeric), public.okr_review_save(uuid,date,text,text,text,text),
  public.okr_review_lead(uuid,text,boolean), public.k3d_item_save(uuid,date,text,text,numeric,numeric,text,text,jsonb,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.okr_kr_set_value(uuid,numeric), public.okr_review_save(uuid,date,text,text,text,text),
  public.okr_review_lead(uuid,text,boolean), public.k3d_item_save(uuid,date,text,text,numeric,numeric,text,text,jsonb,uuid) TO authenticated;
REVOKE ALL ON FUNCTION private.okr_kr_sync(uuid) FROM PUBLIC, anon, authenticated;
DO $$ DECLARE oid uuid; kr uuid; a uuid; b uuid; r jsonb; v1 numeric; v2 numeric; v3 numeric; rv jsonb; u uuid := '3ecff748-acaf-454f-b29c-5bf3ab1d8469'; e text;
BEGIN
 PERFORM set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
 oid := public.okr_objective_save(NULL, date_trunc('month', private.k3d_today())::date, 'Tăng lead web', '', '[{"title":"Đăng 40 bài fanpage","kind":"increase","target":40,"unit":"bài","focus":true}]'::jsonb);
 SELECT id INTO kr FROM okr_key_results WHERE objective_id=oid;
 PERFORM public.okr_kr_set_value(kr, 5);
 a := public.k3d_item_save(NULL,NULL,'Viết 2 bài','increase',0,2,'bài','focus',NULL,kr);
 PERFORM public.k3d_item_update(a, 3, null);
 SELECT current INTO v1 FROM okr_key_results WHERE id=kr;
 PERFORM public.okr_kr_set_value(kr, 10);
 SELECT current INTO v2 FROM okr_key_results WHERE id=kr;
 PERFORM public.k3d_item_delete(a);
 SELECT current INTO v3 FROM okr_key_results WHERE id=kr;
 r := public.k3d_day_read(NULL, private.k3d_today());
 rv := public.okr_review_save(oid, date_trunc('week', private.okr_today())::date, 'at_risk', 'Đăng 10 bài', 'Thiếu ảnh', 'Chụp ảnh');
 PERFORM set_config('request.jwt.claims', json_build_object('sub','513712ca-d679-41aa-9c68-97c3bb6cd9df','role','authenticated')::text, true);
 BEGIN PERFORM public.okr_review_lead((rv->>'id')::uuid, 'Ưu tiên ảnh', true); EXCEPTION WHEN OTHERS THEN e := SQLERRM; END;
 RAISE EXCEPTION 'DRYRUN_RESULT %', jsonb_build_object('v1_5plus3',v1,'v2_set10',v2,'v3_after_delete',v3,'krs',r->'krs','review',rv,'lead_err',e,
   'lead',(SELECT to_jsonb(x) - 'id' - 'objective_id' FROM okr_reviews x WHERE x.id=(rv->>'id')::uuid))::text;
END $$;
