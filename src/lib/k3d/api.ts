import { supabase } from '@/integrations/supabase/client';
import type { K3dKind, K3dPriority, K3dTiming } from './logic';

// k3d_* RPCs are not in the generated types yet; every write is a SECURITY DEFINER RPC.
const db = supabase as any;
export const k3dErr = (e: unknown) => (e as { message?: string })?.message || 'Có lỗi xảy ra, vui lòng thử lại.';

export interface K3dItem {
  id: string; work_date: string; title: string; kind: K3dKind; steps: { t: string; d: boolean }[]; result_at: string | null; start_value: number; target: number; current: number;
  unit: string | null; priority: K3dPriority; note: string | null; carried_from: string | null; carried_to: string | null;
  created_at: string; late_added: boolean; pct: number;
}
export interface K3dDay {
  user_id: string; date: string; today: string; server_now: string; own: boolean; full_name: string;
  plan_due: string; close_due: string; first_planned_at: string | null; closed_at: string | null; note: string | null;
  items: K3dItem[]; carry: K3dItem[];
}
export interface K3dPerson {
  user_id: string; full_name: string; unit_id: string; unit_name: string; block_name: string; position: string;
  items: number; done: number; avg_pct: number; late_added: number;
  first_planned_at: string | null; closed_at: string | null; plan_status: K3dTiming; close_status: K3dTiming;
  focus: { title: string; pct: number } | null;
}
export interface K3dTeam { date: string; unit_id: string; plan_due: string; close_due: string; people: K3dPerson[] }

const n = (v: unknown) => Number(v ?? 0);
const item = (x: any): K3dItem => ({ ...x, steps: Array.isArray(x.steps) ? x.steps : [], start_value: n(x.start_value), target: n(x.target), current: n(x.current), pct: n(x.pct) });

async function call<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await db.rpc(fn, args);
  if (error) throw error;
  return data as T;
}

export const k3dKeys = {
  day: (actor: string, user: string, date: string) => ['k3d-day', actor, user, date] as const,
  team: (actor: string, unit: string, date: string) => ['k3d-team', actor, unit, date] as const,
};

export async function readDay(userId: string | null, date: string, unit: string | null = null): Promise<K3dDay> {
  const d = await call<any>('k3d_day_read', { _user: userId, _date: date, _unit: unit });
  return { ...d, items: (d.items ?? []).map(item), carry: (d.carry ?? []).map(item) };
}
export async function readTeam(date: string, unit: string): Promise<K3dTeam> {
  const d = await call<any>('k3d_team_read', { _date: date, _unit: unit });
  return { ...d, people: (d.people ?? []).map((p: any) => ({ ...p, focus: p.focus ? { ...p.focus, pct: n(p.focus.pct) } : null })) };
}

export interface K3dItemInput {
  id: string | null; date: string; title: string; kind: K3dKind; start: number; target: number | null; unit: string; priority: K3dPriority; steps: string[];
}
export const saveItem = (x: K3dItemInput) => call<string>('k3d_item_save', {
  _id: x.id, _date: x.date, _title: x.title, _kind: x.kind, _start: x.start, _target: x.target, _unit: x.unit, _priority: x.priority,
  _steps: x.kind === 'checklist' ? x.steps : null,
});
export const checkItem = (id: string, done: boolean[], note: string) => call<void>('k3d_item_check', { _id: id, _done: done, _note: note });
export const updateItem = (id: string, current: number, note: string) => call<void>('k3d_item_update', { _id: id, _current: current, _note: note });
export const deleteItem = (id: string) => call<void>('k3d_item_delete', { _id: id });
export const carryItems = (ids: string[]) => call<number>('k3d_item_carry', { _ids: ids });
export const closeDay = (date: string, note: string) => call<void>('k3d_day_close', { _date: date, _note: note });
export const reopenDay = (date: string) => call<void>('k3d_day_reopen', { _date: date });
