-- 3K hằng ngày: thêm kiểu đo lường cho nhiều phòng ban.
--   checklist : nhiều bước nhỏ, % = số bước xong / tổng bước (1–20 bước)
--   max       : "Không vượt quá" (sai sót, chi phí, thời gian xử lý...) — đạt khi kết quả ≤ chỉ tiêu,
--               chỉ tính sau khi đã nhập kết quả (result_at), vượt thì % = chỉ tiêu / thực tế
--   percent   : tỷ lệ đạt ít nhất X% (không cần điểm bắt đầu)
BEGIN;

ALTER TABLE public.k3d_items ADD COLUMN IF NOT EXISTS steps jsonb;
ALTER TABLE public.k3d_items ADD COLUMN IF NOT EXISTS result_at timestamptz;
ALTER TABLE public.k3d_items DROP CONSTRAINT IF EXISTS k3d_items_kind_check;
ALTER TABLE public.k3d_items ADD CONSTRAINT k3d_items_kind_check
  CHECK (kind IN ('done','checklist','increase','money','percent','max','decrease'));
ALTER TABLE public.k3d_items DROP CONSTRAINT IF EXISTS k3d_items_shape;
ALTER TABLE public.k3d_items ADD CONSTRAINT k3d_items_shape CHECK (
  (kind = 'done' AND start_value = 0 AND target = 1 AND current IN (0,1))
  OR (kind = 'checklist' AND start_value = 0 AND target BETWEEN 1 AND 20 AND jsonb_typeof(steps) = 'array'
      AND jsonb_array_length(steps) = target AND current BETWEEN 0 AND target)
  OR (kind IN ('increase','money','percent') AND start_value = 0 AND target > 0)
  OR (kind = 'max' AND start_value = 0 AND target >= 0)
  OR (kind = 'decrease' AND target <> start_value));
UPDATE public.k3d_items SET result_at = updated_at WHERE result_at IS NULL AND current <> start_value;

CREATE OR REPLACE FUNCTION private.k3d_pct(i public.k3d_items) RETURNS numeric LANGUAGE sql IMMUTABLE AS $$
  SELECT round(greatest(0, least(100,
    CASE WHEN i.kind = 'done' THEN least(i.current, 1) * 100
         WHEN i.kind = 'max' THEN CASE WHEN i.result_at IS NULL THEN 0
                                       WHEN i.current <= i.target THEN 100
                                       ELSE i.target / i.current * 100 END
         WHEN i.target = i.start_value THEN 0
         ELSE (i.current - i.start_value) / (i.target - i.start_value) * 100 END)), 1)
$$;

CREATE OR REPLACE FUNCTION private.k3d_item_json(i public.k3d_items) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object('id',i.id,'work_date',i.work_date,'title',i.title,'kind',i.kind,
    'start_value',i.start_value,'target',i.target,'current',i.current,'unit',i.unit,'priority',i.priority,
    'note',i.note,'steps',coalesce(i.steps,'[]'::jsonb),'result_at',i.result_at,
    'carried_from',i.carried_from,'carried_to',i.carried_to,'created_at',i.created_at,
    'late_added', i.created_at > private.k3d_plan_due(i.work_date),'pct',private.k3d_pct(i))
$$;

DROP FUNCTION IF EXISTS public.k3d_item_save(uuid,date,text,text,numeric,numeric,text,text);
CREATE OR REPLACE FUNCTION public.k3d_item_save(_id uuid, _date date, _title text, _kind text, _start numeric,
  _target numeric, _unit text, _priority text, _steps jsonb DEFAULT NULL)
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
    -- Bước giữ trạng thái đã tick nếu tên bước không đổi.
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
  IF pr = 'focus' THEN
    UPDATE public.k3d_items SET priority='high', updated_at=now()
     WHERE user_id=uid AND work_date=d AND priority='focus' AND id IS DISTINCT FROM _id;
  END IF;
  cur := CASE WHEN k='checklist' THEN (SELECT count(*) FROM jsonb_array_elements(stp) e WHERE (e->>'d')::boolean) ELSE st END;
  IF _id IS NULL THEN
    IF (SELECT count(*) FROM public.k3d_items WHERE user_id=uid AND work_date=d) >= 30 THEN
      RAISE EXCEPTION 'Mỗi ngày tối đa 30 việc.'; END IF;
    INSERT INTO public.k3d_items(user_id,work_date,title,kind,start_value,target,current,unit,priority,steps)
    VALUES (uid,d,btrim(_title),k,st,tg,cur,CASE WHEN keep_unit THEN nullif(btrim(coalesce(_unit,'')),'') END,pr,stp)
    RETURNING id INTO nid;
    INSERT INTO public.k3d_days(user_id,work_date,first_planned_at) VALUES (uid,d,now())
      ON CONFLICT (user_id,work_date) DO UPDATE SET first_planned_at=coalesce(k3d_days.first_planned_at, excluded.first_planned_at);
    RETURN nid;
  END IF;
  UPDATE public.k3d_items SET title=btrim(_title), kind=k, start_value=st, target=tg, steps=stp,
    current=CASE WHEN k='checklist' THEN cur
      WHEN prev.kind=k AND prev.start_value=st THEN CASE WHEN k='done' THEN least(greatest(prev.current,0),1) ELSE prev.current END
      ELSE st END,
    result_at=CASE WHEN prev.kind=k THEN prev.result_at END,
    unit=CASE WHEN keep_unit THEN nullif(btrim(coalesce(_unit,'')),'') END,
    priority=pr, updated_at=now() WHERE id=_id;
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
  IF i.kind IN ('increase','money','percent','max') AND _current < 0 THEN RAISE EXCEPTION 'Kết quả không được âm.'; END IF;
  UPDATE public.k3d_items SET current=_current, result_at=now(), note=nullif(btrim(coalesce(_note,'')),''), updated_at=now() WHERE id=_id;
END $$;

-- Tick các bước checklist: _done là mảng boolean theo đúng thứ tự bước.
CREATE OR REPLACE FUNCTION public.k3d_item_check(_id uuid, _done jsonb, _note text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); i public.k3d_items; stp jsonb;
BEGIN
  PERFORM private.k3d_require_user(uid);
  SELECT * INTO i FROM public.k3d_items WHERE id=_id AND user_id=uid FOR UPDATE;
  IF i.id IS NULL OR i.kind <> 'checklist' THEN RAISE EXCEPTION 'Không tìm thấy checklist.'; END IF;
  PERFORM private.k3d_assert_open(uid, i.work_date);
  IF i.work_date > private.k3d_today() THEN RAISE EXCEPTION 'Chưa tới ngày làm việc này.'; END IF;
  IF jsonb_typeof(_done) <> 'array' OR jsonb_array_length(_done) <> jsonb_array_length(i.steps) THEN
    RAISE EXCEPTION 'Danh sách bước đã thay đổi, tải lại trang.'; END IF;
  SELECT jsonb_agg(jsonb_build_object('t', s.v->>'t', 'd', coalesce((_done->>(s.n::int - 1))::boolean, false)) ORDER BY s.n)
    INTO stp FROM jsonb_array_elements(i.steps) WITH ORDINALITY AS s(v,n);
  UPDATE public.k3d_items SET steps=stp, current=(SELECT count(*) FROM jsonb_array_elements(stp) e WHERE (e->>'d')::boolean),
    result_at=now(), note=nullif(btrim(coalesce(_note,'')),''), updated_at=now() WHERE id=_id;
END $$;

CREATE OR REPLACE FUNCTION public.k3d_item_carry(_ids uuid[])
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); t date := private.k3d_today(); i public.k3d_items; n int := 0;
  has_focus boolean;
BEGIN
  PERFORM private.k3d_require_user(uid);
  PERFORM private.k3d_assert_open(uid, t);
  FOR i IN SELECT * FROM public.k3d_items WHERE id = ANY(coalesce(_ids,'{}')) AND user_id=uid
      AND work_date < t AND carried_to IS NULL ORDER BY work_date, created_at FOR UPDATE LOOP
    IF private.k3d_pct(i) >= 100 THEN CONTINUE; END IF;
    has_focus := EXISTS(SELECT 1 FROM public.k3d_items WHERE user_id=uid AND work_date=t AND priority='focus');
    INSERT INTO public.k3d_items(user_id,work_date,title,kind,start_value,target,current,unit,priority,steps,carried_from)
    VALUES (uid,t,i.title,i.kind,i.start_value,i.target,
      CASE WHEN i.kind='max' THEN 0 ELSE i.current END,i.unit,
      CASE WHEN i.priority='focus' AND has_focus THEN 'high' ELSE i.priority END,i.steps,i.id);
    UPDATE public.k3d_items SET carried_to=t WHERE id=i.id;
    n := n + 1;
  END LOOP;
  IF n > 0 THEN
    INSERT INTO public.k3d_days(user_id,work_date,first_planned_at) VALUES (uid,t,now())
      ON CONFLICT (user_id,work_date) DO UPDATE SET first_planned_at=coalesce(k3d_days.first_planned_at, excluded.first_planned_at);
  END IF;
  RETURN n;
END $$;

REVOKE ALL ON FUNCTION public.k3d_item_save(uuid,date,text,text,numeric,numeric,text,text,jsonb), public.k3d_item_check(uuid,jsonb,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.k3d_item_save(uuid,date,text,text,numeric,numeric,text,text,jsonb), public.k3d_item_check(uuid,jsonb,text) TO authenticated;
DO $$ DECLARE a uuid; b uuid; c uuid; r jsonb; u uuid := '4a03d311-1e80-4c9f-8ec9-e8fad8f710e8';
BEGIN
 PERFORM set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true);
 a := public.k3d_item_save(NULL,NULL,'Gửi hồ sơ thầu','checklist',0,NULL,NULL,'high','["Soạn","Duyệt"," ","Gửi"]'::jsonb);
 PERFORM public.k3d_item_check(a,'[true,false,true]'::jsonb,'ok');
 a := public.k3d_item_save(a,NULL,'Gửi hồ sơ thầu','checklist',0,NULL,NULL,'high','["Soạn","Duyệt","Gửi","Lưu"]'::jsonb);
 b := public.k3d_item_save(NULL,NULL,'Sai sót chứng từ','max',0,2,'lỗi','medium');
 c := public.k3d_item_save(NULL,NULL,'Tỷ lệ chốt','percent',0,20,NULL,'low');
 PERFORM public.k3d_item_update(c, 10, null);
 r := public.k3d_day_read(NULL, private.k3d_today());
 RAISE EXCEPTION 'DRYRUN_RESULT %', (SELECT jsonb_agg(jsonb_build_object('t',x->>'title','k',x->>'kind','tg',x->>'target','cur',x->>'current','pct',x->>'pct','steps',x->'steps')) FROM jsonb_array_elements(r->'items') x)::text;
END $$;
