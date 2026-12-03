// Marketing OKR date rules. Mirrors private.okr_today/okr_week_deadline in
// drizzle/migrations/0487_marketing_okr.sql — the database stays authoritative.
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

export type OkrConfidence = 'on_track' | 'at_risk' | 'off_track';
export type OkrMonthStatus = 'open' | 'closed' | 'confirmed';

export const CONFIDENCE: Record<OkrConfidence, { label: string; dot: string; badge: string }> = {
  on_track: { label: 'Đúng hướng', dot: 'bg-emerald-500', badge: 'border-emerald-500/50 text-emerald-700 dark:text-emerald-400' },
  at_risk: { label: 'Có rủi ro', dot: 'bg-amber-500', badge: 'border-amber-500/50 text-amber-700 dark:text-amber-400' },
  off_track: { label: 'Khó đạt', dot: 'bg-red-500', badge: 'border-red-500/50 text-red-700 dark:text-red-400' },
};

export const MONTH_STATUS: Record<OkrMonthStatus, string> = {
  open: 'Đang thực hiện',
  closed: 'Đã chốt · chờ xác nhận',
  confirmed: 'Đã xác nhận',
};

/** ISO date (YYYY-MM-DD) of "today" in Vietnam time. */
export function vnToday(now: Date = new Date()): string {
  return new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
}

const parse = (iso: string) => new Date(`${iso}T00:00:00Z`);
const fmt = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (iso: string, n: number) => fmt(new Date(parse(iso).getTime() + n * 86400000));

/** First day of the month containing the date. */
export const monthStart = (iso: string) => `${iso.slice(0, 7)}-01`;
export const addMonths = (month: string, n: number) => {
  const d = parse(monthStart(month));
  d.setUTCMonth(d.getUTCMonth() + n);
  return fmt(d);
};
export const monthEnd = (month: string) => addDays(addMonths(month, 1), -1);
export const monthLabel = (month: string) => `Tháng ${Number(month.slice(5, 7))}/${month.slice(0, 4)}`;

/** Monday of the ISO week containing the date. */
export function weekStart(iso: string): string {
  const dow = parse(iso).getUTCDay(); // 0 = Sunday
  return addDays(iso, dow === 0 ? -6 : 1 - dow);
}

/** Deadline of a check-in week: Sunday 20:00 Vietnam time. */
export function weekDeadline(week: string): Date {
  return new Date(parse(addDays(week, 6)).getTime() + 20 * 3600000 - VN_OFFSET_MS);
}

export const isLate = (week: string, at: Date = new Date()) => at.getTime() > weekDeadline(week).getTime();

/** Check-in weeks (Mondays) that overlap the month. */
export function weeksOfMonth(month: string): string[] {
  const out: string[] = [];
  const end = monthEnd(month);
  for (let w = weekStart(monthStart(month)); w <= end; w = addDays(w, 7)) out.push(w);
  return out;
}

export const weekLabel = (week: string) => {
  const e = addDays(week, 6);
  return `${Number(week.slice(8))}/${Number(week.slice(5, 7))} – ${Number(e.slice(8))}/${Number(e.slice(5, 7))}`;
};

/** Weeks a user may check in now: this week and last week, limited to the month. */
export function checkinWeeks(month: string, today: string = vnToday()): string[] {
  const cur = weekStart(today);
  const inMonth = new Set(weeksOfMonth(month));
  return [cur, addDays(cur, -7)].filter((w) => inMonth.has(w));
}

/** % of target reached, capped at 100. */
export const progressPct = (current: number, target: number) =>
  target > 0 ? Math.min(100, Math.round((current / target) * 1000) / 10) : 0;

/** Share of the month already elapsed (0–100), used to colour progress. */
export function monthElapsedPct(month: string, today: string = vnToday()): number {
  const start = parse(month).getTime();
  const end = parse(addMonths(month, 1)).getTime();
  const t = parse(today).getTime() + 86400000; // count today as elapsed
  return Math.max(0, Math.min(100, Math.round(((t - start) / (end - start)) * 100)));
}

export type CheckinState = 'done' | 'late' | 'missing' | 'upcoming';

/** Status of one user's week: every KR checked in → done/late, otherwise missing once the deadline passed. */
export function weekState(week: string, krIds: string[], checkins: { kr_id: string; week_start: string; is_late: boolean }[], at: Date = new Date()): CheckinState {
  if (krIds.length === 0) return 'upcoming';
  const rows = checkins.filter((c) => c.week_start === week && krIds.includes(c.kr_id));
  if (rows.length >= krIds.length) return rows.some((c) => c.is_late) ? 'late' : 'done';
  return isLate(week, at) ? 'missing' : 'upcoming';
}
