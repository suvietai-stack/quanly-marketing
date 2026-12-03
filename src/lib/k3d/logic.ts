import type { OkrKrKind } from '@/lib/okr/logic';

/** 3K hằng ngày: mỗi việc là một KR lẻ, đo lường giống OKR. */
export type K3dPriority = 'focus' | 'high' | 'medium' | 'low';

export const PRIORITIES: Record<K3dPriority, { label: string; short: string; chip: string; dot: string; rank: number }> = {
  focus: { label: 'Trọng tâm', short: '⭐ Trọng tâm', rank: 0, dot: 'bg-violet-500',
    chip: 'border-violet-500 bg-violet-500 text-white' },
  high: { label: 'Cao', short: 'Cao', rank: 1, dot: 'bg-red-500',
    chip: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300' },
  medium: { label: 'Vừa', short: 'Vừa', rank: 2, dot: 'bg-amber-500',
    chip: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300' },
  low: { label: 'Thấp', short: 'Thấp', rank: 3, dot: 'bg-slate-400',
    chip: 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300' },
};
export const PRIORITY_ORDER: K3dPriority[] = ['focus', 'high', 'medium', 'low'];

export interface K3dSortable { priority: K3dPriority; created_at: string }
export const sortItems = <T extends K3dSortable>(items: T[]): T[] =>
  [...items].sort((a, b) => PRIORITIES[a.priority].rank - PRIORITIES[b.priority].rank || a.created_at.localeCompare(b.created_at));

export type K3dTiming = 'none' | 'on_time' | 'late';

/** Kế hoạch sáng: bắt buộc lập trước mốc (8h30). */
export type K3dPlanState = 'pending' | 'planned' | 'missed';
export const PLAN_STATE: Record<K3dPlanState, string> = { pending: 'Chưa lập', planned: 'Đã lập kế hoạch', missed: 'Không lập kế hoạch' };
/** Có việc tạo trước mốc = đã lập kế hoạch; qua mốc mà chưa có = không lập kế hoạch. */
export function planState(firstPlannedAt: string | null, planDue: string, now: number = Date.now()): K3dPlanState {
  const due = Date.parse(planDue);
  if (firstPlannedAt && Date.parse(firstPlannedAt) <= due) return 'planned';
  return now > due ? 'missed' : 'pending';
}

export const CLOSE_STATUS: Record<K3dTiming, string> = { none: 'Chưa tổng kết', on_time: 'Đã tổng kết', late: 'Tổng kết muộn' };
/** Tổng kết đúng hạn khi chốt sổ trước 24h của ngày đó. */
export function closeTiming(closedAt: string | null, closeDue: string): K3dTiming {
  if (!closedAt) return 'none';
  return Date.parse(closedAt) <= Date.parse(closeDue) ? 'on_time' : 'late';
}

/** Kiểu đo lường cần nhập điểm bắt đầu (giống OKR). */
export const needsStart = (k: OkrKrKind) => k === 'decrease' || k === 'percent';
export const hasUnit = (k: OkrKrKind) => k === 'increase' || k === 'decrease';

export function dayLabel(date: string, today: string): string {
  const d = Date.parse(`${date}T00:00:00Z`), t = Date.parse(`${today}T00:00:00Z`);
  const diff = Math.round((d - t) / 86400000);
  const [y, m, dd] = date.split('-');
  const base = `${dd}/${m}/${y}`;
  if (diff === 0) return `Hôm nay · ${base}`;
  if (diff === -1) return `Hôm qua · ${base}`;
  if (diff === 1) return `Ngày mai · ${base}`;
  return base;
}

export const vnTime = (iso: string) =>
  new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
