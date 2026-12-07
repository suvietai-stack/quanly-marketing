import { supabase } from '@/integrations/supabase/client';
import { urgencyOf, type K3dCloseState, type K3dKind, type K3dPlanState, type K3dPriority, type K3dImportance, type K3dUrgency } from './logic';

// k3d_* RPCs are not in the generated types yet; every write is a SECURITY DEFINER RPC.
const db = supabase as any;
export const k3dErr = (e: unknown) => (e as { message?: string })?.message || 'Có lỗi xảy ra, vui lòng thử lại.';

export interface K3dItem {
  id: string; work_date: string; title: string; kind: K3dKind; steps: { t: string; d: boolean }[]; result_at: string | null;
  start_value: number; target: number; current: number; unit: string | null; priority: K3dPriority; urgency?: K3dUrgency; note: string | null;
  vn: string | null; gb: string | null; carried_from: string | null; carried_to: string | null; kr_id: string | null; kr_title: string | null;
  created_at: string; late_added: boolean; pct: number;
}
export interface K3dDay {
  user_id: string; date: string; today: string; server_now: string; own: boolean; full_name: string;
  plan_due: string; close_due: string; obligated: boolean; focus_max: number;
  config: { plan_by: string; close_by: string; work_days: number[] };
  first_planned_at: string | null; closed_at: string | null; note: string | null;
  items: K3dItem[]; carry: K3dItem[]; krs: K3dKf[];
}
/** KF của các KG đang chạy ngày đó (của chính mình) — chọn khi lập việc để kết quả tự cộng dồn. */
export interface K3dKf {
  id: string; title: string; kind: K3dKind; unit: string; target: number; current: number; start_value: number; is_focus: boolean; objective: string; objective_focus: boolean;
  /** Hạn riêng của KF (có thể trống), ngày kết thúc KG và % hiện tại — để hiện "Sắp đến hạn". */
  due_date: string | null; objective_end: string | null; pct: number;
}
export interface K3dPerson {
  user_id: string; full_name: string; unit_id: string; unit_name: string; block_name: string; position: string;
  items: number; done: number; avg_pct: number; late_added: number; vngb: number; obligated: boolean;
  first_planned_at: string | null; closed_at: string | null; plan_due: string; close_due: string;
  plan_state: K3dPlanState; close_state: K3dCloseState; focus: { title: string; pct: number }[] | null;
}
export interface K3dTeam { date: string; unit_id: string; can_config: boolean; people: K3dPerson[] }

export interface K3dMonthDay { d: string; p: K3dPlanState; c: K3dCloseState; n: number; pct: number | null }
export interface K3dMonthPerson {
  user_id: string; full_name: string; unit_id: string | null; unit_name: string | null; block_name: string | null; position: string | null;
  plan_days: number; planned: number; plan_late: number; missed: number; close_days: number; closed_on_time: number; closed_late: number; not_closed: number;
  items: number; extra: number; avg_pct: number | null; score: number | null; days: K3dMonthDay[];
}
export interface K3dMonth { month: string; last: string; people: K3dMonthPerson[] }

export interface K3dConfigRow {
  unit_id: string; unit_name: string; plan_by: string; close_by: string; work_days: number[]; start_from: string;
  remind_plan: string | null; remind_close: string[];
}
export interface K3dConfig { can_edit: boolean; rows: K3dConfigRow[]; units: { id: string; name: string; kind: string }[] }

const n = (v: unknown) => Number(v ?? 0);
const item = (x: any): K3dItem => ({ ...x, urgency: urgencyOf(x), steps: Array.isArray(x.steps) ? x.steps : [], start_value: n(x.start_value), target: n(x.target), current: n(x.current), pct: n(x.pct) });

async function call<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await db.rpc(fn, args);
  if (error) throw error;
  return data as T;
}

export const k3dKeys = {
  day: (actor: string, user: string, date: string) => ['k3d-day', actor, user, date] as const,
  team: (actor: string, unit: string, date: string) => ['k3d-team', actor, unit, date] as const,
  month: (actor: string, unit: string, month: string) => ['k3d-month', actor, unit, month] as const,
  config: (actor: string) => ['k3d-config', actor] as const,
};

export async function readDay(userId: string | null, date: string, unit: string | null = null): Promise<K3dDay> {
  const d = await call<any>('k3d_day_read', { _user: userId, _date: date, _unit: unit });
  return { ...d, items: (d.items ?? []).map(item), carry: (d.carry ?? []).map(item), krs: (d.krs ?? []).map((k: any) => ({ ...k, target: n(k.target), current: n(k.current), start_value: n(k.start_value), due_date: k.due_date ?? null, objective_end: k.objective_end ?? null, pct: n(k.pct) })) };
}
export async function readTeam(date: string, unit: string): Promise<K3dTeam> {
  const d = await call<any>('k3d_team_read', { _date: date, _unit: unit });
  return { ...d, people: (d.people ?? []).map((p: any) => ({ ...p, focus: Array.isArray(p.focus) ? p.focus.map((f: any) => ({ ...f, pct: n(f.pct) })) : null })) };
}
/** unit = null → thống kê của chính mình. */
export async function readMonth(month: string, unit: string | null): Promise<K3dMonth> {
  const d = await call<any>('k3d_month_stats', { _month: month, _unit: unit });
  return { ...d, people: d.people ?? [] };
}
export const readConfig = () => call<K3dConfig>('k3d_config_read', {});
export const saveConfig = (r: Omit<K3dConfigRow, 'unit_name'>) => call<void>('k3d_config_save', {
  _unit: r.unit_id, _plan_by: r.plan_by, _close_by: r.close_by, _work_days: r.work_days,
  _remind_plan: r.remind_plan || null, _remind_close: r.remind_close.filter(Boolean), _start_from: r.start_from || null,
});
export const deleteConfig = (unit: string) => call<void>('k3d_config_delete', { _unit: unit });

export interface K3dItemInput {
  id: string | null; date: string; title: string; kind: K3dKind; start: number; target: number | null; unit: string; priority: K3dPriority; urgency: K3dUrgency; steps: string[]; krId: string | null;
}
export const saveItem = (x: K3dItemInput) => call<string>('k3d_item_save_classified', {
  _id: x.id, _date: x.date, _title: x.title, _kind: x.kind, _start: x.start, _target: x.target, _unit: x.unit, _priority: x.priority,
  _steps: x.kind === 'checklist' ? x.steps : null, _kr_id: x.krId, _urgency: x.urgency,
});
export const classifyItem = (id: string, importance: K3dImportance, urgency: K3dUrgency) => call<void>('k3d_item_classify', { _id: id, _importance: importance, _urgency: urgency });
export const checkItem = (id: string, done: boolean[], note: string) => call<void>('k3d_item_check', { _id: id, _done: done, _note: note });
export const updateItem = (id: string, current: number, note: string) => call<void>('k3d_item_update', { _id: id, _current: current, _note: note });
export const deleteItem = (id: string) => call<void>('k3d_item_delete', { _id: id });
export const carryItems = (ids: string[]) => call<number>('k3d_item_carry', { _ids: ids });
/** Original snapshots are immutable. Approved late results are stored separately as audit history. */
export interface K3dLateRequest {
  id: string; item_id: string; user_id: string; work_date: string;
  item_title: string; employee_name: string; kind: K3dKind;
  current: number; proposed_current: number;
  steps: { t: string; d: boolean }[] | null; proposed_steps: boolean[] | null;
  reason: string; proposed_note: string | null; status: 'pending' | 'approved' | 'rejected';
  requested_at: string; decided_at: string | null; reviewer_id: string | null;
  review_comment: string | null; can_decide: boolean;
}
export const lateKeys = { list: (uid: string, date: string | null) => ['k3d-late', uid, date] as const };
export const readLateRequests = (date: string | null = null) =>
  call<K3dLateRequest[]>('k3d_late_read', { _date: date });
export const requestLateUpdate = (itemId: string, value: number | null, steps: boolean[] | null, note: string, reason: string) =>
  call<string>('k3d_late_request', { _item: itemId, _current: value, _steps: steps, _note: note, _reason: reason });
export const decideLateUpdate = (id: string, approve: boolean, comment: string) =>
  call<void>('k3d_late_decide', { _request: id, _approve: approve, _comment: comment });

/** Người dùng hiện tại thuộc Khối Marketing → form 3K Marketing ở mọi lối vào (kể cả 3K trung tâm). */
export const isMarketing = () => call<boolean>('k3d_is_marketing', {});
