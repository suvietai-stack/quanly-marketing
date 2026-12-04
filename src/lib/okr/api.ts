import { supabase } from '@/integrations/supabase/client';
import { monthEnd, type KgStatus, type OkrConfidence, type OkrKrKind, type OkrMonthStatus } from './logic';

// okr_* tables are not in the generated types yet; reads are RLS-scoped, writes go through okr_* RPCs.
const db = supabase as any;

export const okrErr = (e: unknown) => (e as { message?: string })?.message || 'Có lỗi xảy ra, vui lòng thử lại.';

export interface OkrKeyResult {
  id: string; objective_id: string; title: string; kind: OkrKrKind; is_focus: boolean; start_value: number; target: number; unit: string;
  current: number; confidence: OkrConfidence | null; final_pct: number | null; sort: number;
  steps: { t: string; d: boolean }[] | null;
  /** Hạn riêng của KF (không bắt buộc), nằm trong thời gian KG. */
  due_date: string | null;
}
export interface OkrObjective {
  id: string; user_id: string; month: string; title: string; description: string | null; is_focus: boolean; sort: number;
  /** Chu kỳ KG: dài bao lâu cũng được, có thể vắt qua nhiều tháng. */
  start_date: string; end_date: string;
  /** Chốt & xác nhận theo từng KG. */
  status: KgStatus; lesson: string | null; closed_at: string | null; confirmed_at: string | null; review_note: string | null;
  key_results: OkrKeyResult[];
}
export interface OkrCheckin {
  id: string; kr_id: string; user_id: string; week_start: string; value: number; confidence: OkrConfidence;
  done: string | null; blockers: string | null; next_steps: string | null; is_late: boolean; submitted_at: string;
}
export interface OkrMonth {
  user_id: string; month: string; status: OkrMonthStatus; lesson: string | null; closed_at: string | null;
  confirmed_by: string | null; confirmed_at: string | null; review_note: string | null;
}
/** Check-in tuần = nhân sự tự đánh giá theo KG; lead nhận xét và đánh dấu đã trao đổi (không bắt buộc). */
export interface OkrReview {
  id: string; objective_id: string; user_id: string; week_start: string; confidence: OkrConfidence;
  done: string | null; blockers: string | null; next_steps: string | null; is_late: boolean; submitted_at: string;
  lead_note: string | null; lead_by: string | null; lead_at: string | null; discussed: boolean;
}
export interface OkrMonthData { objectives: OkrObjective[]; checkins: OkrCheckin[]; reviews: OkrReview[] }

const num = (v: unknown) => Number(v ?? 0);

/** KG có chạy trong tháng (giao nhau với tháng); `userId` = của một người, bỏ trống = mọi KG người xem được (xem cả phòng). */
export async function readOkrMonth(month: string, userId: string | null): Promise<OkrMonthData> {
  let oq = db.from('okr_objectives').select('id,user_id,month,title,description,is_focus,sort,start_date,end_date,status,lesson,closed_at,confirmed_at,review_note,key_results:okr_key_results(id,objective_id,title,kind,is_focus,start_value,target,unit,current,confidence,final_pct,sort,steps,due_date)')
    .lte('start_date', monthEnd(month)).gte('end_date', month).order('start_date').order('sort');
  if (userId) oq = oq.eq('user_id', userId);
  const o = await oq;
  if (o.error) throw o.error;
  const objectives: OkrObjective[] = (o.data ?? []).map((x: any) => ({
    ...x, is_focus: !!x.is_focus, status: x.status ?? 'open',
    key_results: [...(x.key_results ?? [])].sort((a: any, b: any) => Number(!!b.is_focus) - Number(!!a.is_focus) || a.sort - b.sort)
      .map((k: any) => ({ ...k, kind: k.kind ?? 'increase', is_focus: !!k.is_focus, start_value: num(k.start_value), target: num(k.target), current: num(k.current), steps: Array.isArray(k.steps) ? k.steps : null, due_date: k.due_date ?? null, final_pct: k.final_pct == null ? null : num(k.final_pct) })),
  }));
  const krIds = objectives.flatMap((x) => x.key_results.map((k) => k.id));
  let checkins: OkrCheckin[] = [];
  if (krIds.length) {
    const c = await db.from('okr_checkins').select('*').in('kr_id', krIds).order('week_start');
    if (c.error) throw c.error;
    checkins = (c.data ?? []).map((x: any) => ({ ...x, value: num(x.value) }));
  }
  let reviews: OkrReview[] = [];
  if (objectives.length) {
    const r = await db.from('okr_reviews').select('*').in('objective_id', objectives.map((o) => o.id)).order('week_start');
    if (r.error) throw r.error;
    reviews = r.data ?? [];
  }
  // Đang chạy trước, rồi KG trọng tâm, rồi KG kết thúc sớm hơn.
  objectives.sort((a, b) => Number(a.status !== 'open') - Number(b.status !== 'open') || Number(b.is_focus) - Number(a.is_focus)
    || a.end_date.localeCompare(b.end_date) || a.sort - b.sort);
  return { objectives, checkins, reviews };
}

export const okrKeys = {
  month: (actor: string | undefined, month: string, scope: 'mine' | 'team') => ['okr', actor ?? 'anon', scope, month] as const,
  all: (actor: string | undefined) => ['okr', actor ?? 'anon'] as const,
};

const rpc = async (fn: string, args: Record<string, unknown>) => {
  const { data, error } = await db.rpc(fn, args);
  if (error) throw error;
  return data;
};

export const saveObjective = (p: { id: string | null; start: string; end: string; title: string; description: string;
  krs: { id?: string; title: string; kind: OkrKrKind; focus: boolean; start: number; target: number; unit: string; steps?: string[]; due: string | null }[] }) =>
  rpc('okr_kg_save', { _id: p.id, _start: p.start, _end: p.end, _title: p.title, _description: p.description, _krs: p.krs });

export const setObjectiveFocus = (id: string, focus: boolean) => rpc('okr_objective_set_focus', { _id: id, _focus: focus });

export const deleteObjective = (id: string) => rpc('okr_objective_delete', { _id: id });

export const saveCheckin = (p: { krId: string; week: string; value: number; confidence: OkrConfidence; done: string; blockers: string; next: string }) =>
  rpc('okr_checkin_save', { _kr_id: p.krId, _week_start: p.week, _value: p.value, _confidence: p.confidence, _done: p.done, _blockers: p.blockers, _next: p.next }) as Promise<{ id: string; is_late: boolean }>;

/** Chốt một KG (tự chấm % theo kiểu đo của từng KF, kèm bài học). */
export const closeKg = (id: string, lesson: string) => rpc('okr_kg_close', { _id: id, _lesson: lesson });

/** Quản lý xác nhận (khoá) hoặc trả lại một KG đã chốt. */
export const reviewKg = (id: string, approve: boolean, note: string) => rpc('okr_kg_review', { _id: id, _approve: approve, _note: note });

export const saveReview = (p: { objectiveId: string; week: string; confidence: OkrConfidence; done: string; blockers: string; next: string }) =>
  rpc('okr_review_save', { _objective_id: p.objectiveId, _week_start: p.week, _confidence: p.confidence, _done: p.done, _blockers: p.blockers, _next: p.next }) as Promise<{ id: string; is_late: boolean }>;

export const leadReview = (id: string, note: string, discussed: boolean) => rpc('okr_review_lead', { _review_id: id, _note: note, _discussed: discussed });

/** "Cập nhật số" của KF: Số lượng/Tiền nhập tổng hiện có (phần từ 3K hằng ngày tự cộng thêm); kiểu khác nhập thẳng. */
export const setKrValue = (krId: string, value: number) => rpc('okr_kr_set_value', { _kr_id: krId, _value: value });

/** KF checklist: tích từng bước (mảng true/false theo thứ tự bước). */
export const checkKr = (krId: string, done: boolean[]) => rpc('okr_kr_check', { _kr_id: krId, _done: done });
