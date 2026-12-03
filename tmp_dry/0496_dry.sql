-- Bộ cách đo thống nhất cho 3K hằng ngày và Mục tiêu KG (phù hợp Digital Marketing):
--   Cộng dồn : increase (Số lượng ≥), money (Tiền ≥), budget (Ngân sách tối đa ≤, cộng dồn)
--   Chỉ số   : percent (Tỷ lệ % ≥), max (Chi phí / Không vượt quá ≤), ratio (Hệ số x ≥) — lấy số mới nhất, không cộng dồn
--   Hoàn thành: done, checklist
--   'decrease' giữ để tương thích dữ liệu cũ, không còn hiện để chọn.
BEGIN;

-- ===== 3K hằng ngày =====
ALTER TABLE public.k3d_items DROP CONSTRAINT IF EXISTS k3d_items_kind_check;
ALTER TABLE public.k3d_items ADD CONSTRAINT k3d_items_kind_check
  CHECK (kind IN ('done','checklist','increase','money','budget','percent','max','ratio','decrease'));
ALTER TABLE public.k3d_items DROP CONSTRAINT IF EXISTS k3d_items_shape;
ALTER TABLE public.k3d_items ADD CONSTRAINT k3d_items_shape CHECK (
  (kind = 'done' AND start_value = 0 AND target = 1 AND current IN (0,1))
  OR (kind = 'checklist' AND start_value = 0 AND target BETWEEN 1 AND 20 AND jsonb_typeof(steps) = 'array'
      AND jsonb_array_length(steps) = target AND current BETWEEN 0 AND target)
  OR (kind IN ('increase','money','budget','ratio','percent') AND start_value = 0 AND target > 0)
  OR (kind = 'max' AND start_value = 0 AND target >= 0)
  OR (kind = 'decrease' AND target <> start_value));

CREATE OR REPLACE FUNCTION private.k3d_pct(i public.k3d_items) RETURNS numeric LANGUAGE sql IMMUTABLE AS $$
  SELECT round(greatest(0, least(999,
    CASE WHEN i.kind = 'done' THEN least(i.current, 1) * 100
         WHEN i.kind IN ('max','budget') THEN CASE WHEN i.result_at IS NULL THEN 0
                                       WHEN i.current <= i.target THEN 100
                                       ELSE i.target / i.current * 100 END
         WHEN i.target = i.start_value THEN 0
         ELSE (i.current - i.start_value) / (i.target - i.start_value) * 100 END)), 1)
$$;

-- ===== Mục tiêu KG =====
ALTER TABLE public.okr_key_results ADD COLUMN IF NOT EXISTS steps jsonb;
ALTER TABLE public.okr_key_results DROP CONSTRAINT IF EXISTS okr_key_results_kind_check;
ALTER TABLE public.okr_key_results ADD CONSTRAINT okr_key_results_kind_check
  CHECK (kind IN ('increase','decrease','percent','money','done','budget','max','ratio','checklist'));
ALTER TABLE public.okr_key_results DROP CONSTRAINT IF EXISTS okr_key_results_shape_check;
ALTER TABLE public.okr_key_results ADD CONSTRAINT okr_key_results_shape_check CHECK (
  (kind = 'done' AND start_value = 0 AND target = 1)
  OR (kind = 'checklist' AND start_value = 0 AND target BETWEEN 1 AND 20 AND jsonb_typeof(steps) = 'array' AND jsonb_array_length(steps) = target)
  OR (kind IN ('increase','money','budget','ratio') AND target > 0)
  OR (kind = 'max' AND target >= 0)
  OR (kind = 'percent' AND target > start_value)
  OR (kind = 'decrease' AND target < start_value));

CREATE OR REPLACE FUNCTION private.okr_kr_pct(_kind text, _start numeric, _target numeric, _current numeric)
RETURNS numeric LANGUAGE sql IMMUTABLE AS $$
  SELECT round(greatest(0, least(100,
    CASE WHEN _kind = 'done' THEN least(_current, 1) * 100
         WHEN _kind = 'budget' THEN CASE WHEN _current <= _target THEN 100 ELSE _target / _current * 100 END
         WHEN _kind = 'max' THEN CASE WHEN _current <= 0 THEN 0 WHEN _current <= _target THEN 100 ELSE _target / _current * 100 END
         WHEN _target = _start THEN 0
         ELSE (_current - _start) / (_target - _start) * 100 END)), 1)
$$;

CREATE OR REPLACE FUNCTION public.okr_objective_save(_id uuid, _month date, _title text, _description text, _krs jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); m date := date_trunc('month',_month)::date; oid uuid; kr jsonb; keep uuid[] := '{}'; kid uuid; n int := 0;
  k text; st numeric; tg numeric; stp jsonb; prev_steps jsonb;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền đặt mục tiêu KG.' USING ERRCODE='42501'; END IF;
  IF _month IS NULL OR m < (date_trunc('month', private.okr_today()) - interval '1 month')::date THEN
    RAISE EXCEPTION 'Chỉ đặt KG cho tháng trước, tháng này hoặc các tháng tới.' USING ERRCODE='22023'; END IF;
  IF coalesce(length(btrim(_title)),0) = 0 THEN RAISE EXCEPTION 'Chưa nhập KG.' USING ERRCODE='22023'; END IF;
  IF jsonb_typeof(_krs) <> 'array' OR jsonb_array_length(_krs) NOT BETWEEN 1 AND 10 THEN
    RAISE EXCEPTION 'Mỗi KG cần 1–10 KF.' USING ERRCODE='22023'; END IF;

  IF _id IS NULL THEN
    PERFORM private.okr_lock_open_month(uid, m);
    INSERT INTO public.okr_objectives(user_id, month, title, description, sort)
    VALUES (uid, m, btrim(_title), nullif(btrim(coalesce(_description,'')),''),
            (SELECT coalesce(max(sort),0)+1 FROM public.okr_objectives WHERE user_id=uid AND month=m))
    RETURNING id INTO oid;
  ELSE
    SELECT id, month INTO oid, m FROM public.okr_objectives WHERE id=_id AND user_id=uid FOR UPDATE;
    IF oid IS NULL THEN RAISE EXCEPTION 'Không tìm thấy KG của bạn.' USING ERRCODE='P0002'; END IF;
    PERFORM private.okr_lock_open_month(uid, m);
    UPDATE public.okr_objectives SET title=btrim(_title), description=nullif(btrim(coalesce(_description,'')),''), updated_at=now() WHERE id=oid;
  END IF;

  FOR kr IN SELECT value FROM jsonb_array_elements(_krs) LOOP
    n := n + 1; stp := NULL;
    k := coalesce(nullif(kr->>'kind',''),'increase');
    IF k NOT IN ('increase','money','budget','percent','max','ratio','done','checklist','decrease') THEN RAISE EXCEPTION 'Cách đo của KF % không hợp lệ.', n USING ERRCODE='22023'; END IF;
    IF coalesce(length(btrim(kr->>'title')),0) = 0 THEN RAISE EXCEPTION 'KF % chưa có tên.', n USING ERRCODE='22023'; END IF;
    kid := nullif(kr->>'id','')::uuid;
    prev_steps := (SELECT steps FROM public.okr_key_results WHERE id=kid AND objective_id=oid);
    IF k = 'done' THEN st := 0; tg := 1;
    ELSIF k = 'checklist' THEN
      st := 0;
      SELECT jsonb_agg(jsonb_build_object('t', s.t, 'd', coalesce((SELECT (o->>'d')::boolean FROM jsonb_array_elements(coalesce(prev_steps,'[]')) o
          WHERE o->>'t' = s.t LIMIT 1), false)) ORDER BY s.ord)
        INTO stp FROM (SELECT left(btrim(x),200) t, ord FROM jsonb_array_elements_text(CASE WHEN jsonb_typeof(kr->'steps')='array' THEN kr->'steps' ELSE '[]' END)
          WITH ORDINALITY AS e(x,ord) WHERE btrim(x) <> '') s;
      IF stp IS NULL OR jsonb_array_length(stp) NOT BETWEEN 1 AND 20 THEN RAISE EXCEPTION 'KF % (checklist) cần 1–20 bước.', n USING ERRCODE='22023'; END IF;
      tg := jsonb_array_length(stp);
    ELSIF k IN ('percent','decrease') THEN st := coalesce((kr->>'start')::numeric, 0); tg := (kr->>'target')::numeric;
    ELSE st := 0; tg := (kr->>'target')::numeric; END IF;
    IF tg IS NULL OR tg < 0 OR st < 0 THEN RAISE EXCEPTION 'KF % cần chỉ tiêu hợp lệ.', n USING ERRCODE='22023'; END IF;
    IF k = 'decrease' AND tg >= st THEN RAISE EXCEPTION 'KF % (giảm xuống): mục tiêu phải nhỏ hơn điểm bắt đầu.', n USING ERRCODE='22023'; END IF;
    IF k IN ('increase','money','budget','ratio') AND tg <= 0 THEN RAISE EXCEPTION 'KF %: chỉ tiêu phải lớn hơn 0.', n USING ERRCODE='22023'; END IF;
    IF k = 'percent' AND tg <= st THEN RAISE EXCEPTION 'KF %: tỷ lệ mục tiêu phải lớn hơn 0.', n USING ERRCODE='22023'; END IF;
    IF kid IS NOT NULL AND EXISTS (SELECT 1 FROM public.okr_key_results WHERE id=kid AND objective_id=oid) THEN
      UPDATE public.okr_key_results SET title=btrim(kr->>'title'), kind=k, is_focus=coalesce((kr->>'focus')::boolean,false), start_value=st, target=tg, steps=stp,
        current = CASE WHEN k='checklist' THEN (SELECT count(*) FROM jsonb_array_elements(stp) e WHERE (e->>'d')::boolean)
                       WHEN kind <> k THEN st ELSE current END,
        manual_base = CASE WHEN kind <> k THEN 0 ELSE manual_base END,
        unit=CASE WHEN k IN ('increase','max','decrease') THEN left(btrim(coalesce(kr->>'unit','')),40) ELSE '' END, sort=n, updated_at=now() WHERE id=kid;
    ELSE
      INSERT INTO public.okr_key_results(objective_id, title, kind, is_focus, start_value, target, current, unit, sort, steps)
      VALUES (oid, btrim(kr->>'title'), k, coalesce((kr->>'focus')::boolean,false), st, tg, st,
        CASE WHEN k IN ('increase','max','decrease') THEN left(btrim(coalesce(kr->>'unit','')),40) ELSE '' END, n, stp)
      RETURNING id INTO kid;
    END IF;
    PERFORM private.okr_kr_sync(kid);
    keep := keep || kid;
  END LOOP;
  DELETE FROM public.okr_key_results WHERE objective_id=oid AND NOT (id = ANY(keep));
  RETURN oid;
END $$;

CREATE OR REPLACE FUNCTION private.okr_kr_sync(_kr uuid) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$
  UPDATE public.okr_key_results k SET current = k.manual_base + coalesce((SELECT sum(i.current) FROM public.k3d_items i
      WHERE i.kr_id=k.id AND i.kind=k.kind AND i.carried_to IS NULL),0), updated_at=now()
  FROM public.okr_objectives o JOIN public.okr_months m ON m.user_id=o.user_id AND m.month=o.month AND m.status='open'
  WHERE k.id=_kr AND o.id=k.objective_id AND k.kind IN ('increase','money','budget')
$$;

CREATE OR REPLACE FUNCTION public.okr_kr_set_value(_kr_id uuid, _value numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); k public.okr_key_results; m date; daily numeric;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền cập nhật mục tiêu.' USING ERRCODE='42501'; END IF;
  SELECT kr.* INTO k FROM public.okr_key_results kr JOIN public.okr_objectives o ON o.id=kr.objective_id WHERE kr.id=_kr_id AND o.user_id=uid FOR UPDATE OF kr;
  IF k.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy KF của bạn.' USING ERRCODE='P0002'; END IF;
  SELECT o.month INTO m FROM public.okr_objectives o WHERE o.id=k.objective_id;
  PERFORM private.okr_lock_open_month(uid, m);
  IF k.kind = 'checklist' THEN RAISE EXCEPTION 'KF checklist: tích từng bước.' USING ERRCODE='22023'; END IF;
  IF _value IS NULL OR _value < 0 THEN RAISE EXCEPTION 'Số không hợp lệ.' USING ERRCODE='22023'; END IF;
  IF k.kind='done' AND _value NOT IN (0,1) THEN RAISE EXCEPTION 'Số không hợp lệ.' USING ERRCODE='22023'; END IF;
  IF k.kind IN ('increase','money','budget') THEN
    SELECT coalesce(sum(i.current),0) INTO daily FROM public.k3d_items i WHERE i.kr_id=k.id AND i.kind=k.kind AND i.carried_to IS NULL;
    UPDATE public.okr_key_results SET manual_base=_value - daily, updated_at=now() WHERE id=k.id;
    PERFORM private.okr_kr_sync(k.id);
  ELSE
    UPDATE public.okr_key_results SET current=_value, updated_at=now() WHERE id=k.id;
  END IF;
END $$;

-- KF checklist: tích từng bước (_done là mảng boolean theo thứ tự bước).
CREATE OR REPLACE FUNCTION public.okr_kr_check(_kr_id uuid, _done jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); k public.okr_key_results; m date; stp jsonb;
BEGIN
  IF NOT private.sig_can(uid,'okr.use') THEN RAISE EXCEPTION 'Bạn chưa có quyền cập nhật mục tiêu.' USING ERRCODE='42501'; END IF;
  SELECT kr.* INTO k FROM public.okr_key_results kr JOIN public.okr_objectives o ON o.id=kr.objective_id WHERE kr.id=_kr_id AND o.user_id=uid FOR UPDATE OF kr;
  IF k.id IS NULL OR k.kind <> 'checklist' THEN RAISE EXCEPTION 'Không tìm thấy KF checklist của bạn.' USING ERRCODE='P0002'; END IF;
  SELECT o.month INTO m FROM public.okr_objectives o WHERE o.id=k.objective_id;
  PERFORM private.okr_lock_open_month(uid, m);
  IF jsonb_typeof(_done) <> 'array' OR jsonb_array_length(_done) <> jsonb_array_length(k.steps) THEN
    RAISE EXCEPTION 'Danh sách bước đã thay đổi, tải lại trang.' USING ERRCODE='22023'; END IF;
  SELECT jsonb_agg(jsonb_build_object('t', s.v->>'t', 'd', coalesce((_done->>(s.ord::int - 1))::boolean, false)) ORDER BY s.ord)
    INTO stp FROM jsonb_array_elements(k.steps) WITH ORDINALITY AS s(v,ord);
  UPDATE public.okr_key_results SET steps=stp, current=(SELECT count(*) FROM jsonb_array_elements(stp) e WHERE (e->>'d')::boolean), updated_at=now() WHERE id=k.id;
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
  IF k NOT IN ('done','checklist','increase','money','budget','percent','max','ratio','decrease') THEN RAISE EXCEPTION 'Kiểu đo lường không hợp lệ.'; END IF;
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
  ELSIF k IN ('increase','money','budget','ratio','percent') THEN st := 0;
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

CREATE OR REPLACE FUNCTION public.k3d_item_update(_id uuid, _current numeric, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); i public.k3d_items;
BEGIN
  PERFORM private.k3d_require_user(uid);
  SELECT * INTO i FROM public.k3d_items WHERE id=_id AND user_id=uid FOR UPDATE;
  IF i.id IS NULL THEN RAISE EXCEPTION 'Không tìm thấy việc.'; END IF;
  PERFORM private.k3d_assert_open(uid, i.work_date);
  IF i.work_date > private.k3d_today() THEN RAISE EXCEPTION 'Chưa tới ngày làm việc này.'; END IF;
  IF _current IS NULL THEN RAISE EXCEPTION 'Nhập kết quả.'; END IF;
  IF i.kind = 'checklist' THEN
    UPDATE public.k3d_items SET note=nullif(btrim(coalesce(_note,'')),''), updated_at=now() WHERE id=_id; RETURN;
  END IF;
  IF i.kind = 'done' AND _current NOT IN (0,1) THEN RAISE EXCEPTION 'Kết quả không hợp lệ.'; END IF;
  IF i.kind IN ('increase','money','budget','ratio','percent','max') AND _current < 0 THEN RAISE EXCEPTION 'Kết quả không được âm.'; END IF;
  UPDATE public.k3d_items SET current=_current, result_at=now(), note=nullif(btrim(coalesce(_note,'')),''), updated_at=now() WHERE id=_id;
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
      CASE WHEN i.kind IN ('max','budget') THEN 0 ELSE i.current END,i.unit,
      CASE WHEN i.priority='focus' AND (SELECT count(*) FROM public.k3d_items x WHERE x.user_id=uid AND x.work_date=t AND x.priority='focus') >= 3
        THEN 'high' ELSE i.priority END,i.steps,i.kr_id,i.id);
    UPDATE public.k3d_items SET carried_to=t WHERE id=i.id;
    n := n + 1;
  END LOOP;
  RETURN n;
END $$;

REVOKE ALL ON FUNCTION public.okr_kr_check(uuid,jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.okr_kr_check(uuid,jsonb) TO authenticated;

DO $$ DECLARE oid uuid; kb uuid; kc uuid; km uuid; a uuid; r jsonb; u uuid := '3ecff748-acaf-454f-b29c-5bf3ab1d8469';
BEGIN
 PERFORM set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
 oid := public.okr_objective_save(NULL, date_trunc('month', private.k3d_today())::date, 'Tối ưu quảng cáo', '',
  '[{"title":"Ngân sách quảng cáo","kind":"budget","target":30000000},{"title":"CPL","kind":"max","target":50000,"unit":"đ"},{"title":"ROAS","kind":"ratio","target":3.5},{"title":"CTR","kind":"percent","target":2},{"title":"Chuẩn bị chiến dịch","kind":"checklist","steps":["Brief","Thiết kế","Duyệt","Chạy ads"]}]'::jsonb);
 SELECT id INTO kb FROM okr_key_results WHERE objective_id=oid AND kind='budget';
 SELECT id INTO kc FROM okr_key_results WHERE objective_id=oid AND kind='checklist';
 SELECT id INTO km FROM okr_key_results WHERE objective_id=oid AND kind='max';
 a := public.k3d_item_save(NULL,NULL,'Chi quảng cáo hôm nay','budget',0,1000000,NULL,'medium',NULL,kb);
 PERFORM public.k3d_item_update(a, 1200000, null);
 PERFORM public.okr_kr_check(kc, '[true,true,false,false]'::jsonb);
 PERFORM public.okr_kr_set_value(km, 60000);
 RAISE EXCEPTION 'DRYRUN_RESULT %', (SELECT jsonb_agg(jsonb_build_object('t',k.title,'k',k.kind,'cur',k.current,'tg',k.target,'pct',private.okr_kr_pct(k.kind,k.start_value,k.target,k.current)) ORDER BY k.sort) FROM okr_key_results k WHERE k.objective_id=oid)
   || jsonb_build_object('item_pct',(SELECT private.k3d_pct(i) FROM k3d_items i WHERE i.id=a));
END $$;
