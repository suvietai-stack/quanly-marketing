// Marketing OKR date rules. Mirrors private.okr_today/okr_week_deadline in
// drizzle/migrations/0487_marketing_okr.sql — the database stays authoritative.
import type { K3dKind } from '@/lib/k3d/logic';
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

export type OkrConfidence = 'on_track' | 'at_risk' | 'off_track';
export type OkrMonthStatus = 'open' | 'closed' | 'confirmed';
export type OkrKrKind = K3dKind;

/** Cách đo KF — cùng bộ với 3K hằng ngày (src/lib/k3d/logic.ts). Mirrors okr_key_results.kind. */
export const KR_KINDS: Record<OkrKrKind, { label: string; icon: string; hint: string; needsStart: boolean; example: string }> = {
  increase: { label: 'Số lượng', icon: '🔢', hint: 'Đạt bao nhiêu trên chỉ tiêu — 3K tự cộng dồn', needsStart: false, example: 'VD: 300 lead, 40 bài, 12 video' },
  money: { label: 'Tiền', icon: '💰', hint: 'Số tiền đạt được — 3K tự cộng dồn', needsStart: false, example: 'VD: Doanh thu kênh online 300.000.000' },
  budget: { label: 'Ngân sách tối đa', icon: '🧾', hint: 'Tổng chi không vượt ngân sách — 3K tự cộng dồn', needsStart: false, example: 'VD: Ngân sách quảng cáo ≤ 30.000.000' },
  percent: { label: 'Tỷ lệ %', icon: '📊', hint: 'Đạt ít nhất tỷ lệ — nhập số mới nhất', needsStart: false, example: 'VD: CTR ≥ 2%, tỷ lệ lead → đơn ≥ 12%' },
  max: { label: 'Chi phí / Không vượt quá', icon: '🏷️', hint: 'Càng thấp càng tốt — nhập số mới nhất', needsStart: false, example: 'VD: CPL ≤ 45.000 đ, số lần sửa ≤ 2' },
  ratio: { label: 'Hệ số', icon: '✖️', hint: 'Đạt ít nhất hệ số — nhập số mới nhất', needsStart: false, example: 'VD: ROAS ≥ 4x' },
  done: { label: 'Xong / Chưa', icon: '✅', hint: 'Việc chỉ có xong hoặc chưa xong', needsStart: false, example: 'VD: Ra mắt landing page chiến dịch Tết' },
  checklist: { label: 'Checklist', icon: '☑️', hint: 'Việc gồm nhiều bước — tích từng bước', needsStart: false, example: 'VD: Brief → key visual → landing → chạy ads' },
  decrease: { label: 'Giảm xuống', icon: '📉', hint: 'Từ điểm bắt đầu giảm về mục tiêu', needsStart: true, example: 'VD: Chi phí/lead 60.000 → 45.000' },
};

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

/** % progress of a KR for its kind, clamped 0–100 (same formula as private.okr_kr_pct). */
export function krProgress(kind: OkrKrKind, start: number, target: number, current: number): number {
  const raw = kind === 'done' ? Math.min(current, 1) * 100
    : kind === 'budget' ? (current <= target ? 100 : (target / current) * 100)
    : kind === 'max' ? (current <= 0 ? 0 : current <= target ? 100 : (target / current) * 100)
    : target === start ? 0 : ((current - start) / (target - start)) * 100;
  return Math.round(Math.max(0, Math.min(100, raw)) * 10) / 10;
}

/** Formats a KR value for its kind. */
export function fmtKrValue(kind: OkrKrKind, v: number, unit = ''): string {
  if (kind === 'done') return v >= 1 ? 'Đã xong' : 'Chưa xong';
  const n = v.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  if (kind === 'money' || kind === 'budget') return `${n} đ`;
  if (kind === 'percent') return `${n}%`;
  if (kind === 'ratio') return `${n}x`;
  if (kind === 'checklist') return `${n} bước`;
  return unit ? `${n} ${unit}` : n;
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

// ===== KG theo chu kỳ (0499): mỗi KG có ngày bắt đầu/kết thúc riêng, KF có hạn riêng. =====
export type KgStatus = OkrMonthStatus;
export const KG_STATUS: Record<KgStatus, string> = { open: 'Đang chạy', closed: 'Đã chốt · chờ xác nhận', confirmed: 'Đã xác nhận' };

/** "15/12" hoặc "15/12/2027" khi khác năm hiện tại. */
export function fmtDay(iso: string, today: string = vnToday()): string {
  const d = `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`;
  return iso.slice(0, 4) === today.slice(0, 4) ? d : `${d}/${iso.slice(0, 4)}`;
}
export const cycleLabel = (start: string, end: string, today: string = vnToday()) => `${fmtDay(start, today)} → ${fmtDay(end, today)}`;

/** Số ngày từ hôm nay tới ngày đó (âm = đã qua). */
export const daysUntil = (iso: string, today: string = vnToday()) => Math.round((parse(iso).getTime() - parse(today).getTime()) / 86400000);

/** Phần thời gian KG đã trôi qua (0–100), tính cả hôm nay. */
export function cycleElapsedPct(start: string, end: string, today: string = vnToday()): number {
  const s = parse(start).getTime(), e = parse(end).getTime() + 86400000;
  const t = parse(today).getTime() + 86400000;
  return Math.max(0, Math.min(100, Math.round(((t - s) / (e - s)) * 100)));
}

/** KG có chạy trong khoảng [from, to] không (giao nhau). */
export const overlaps = (start: string, end: string, from: string, to: string) => start <= to && end >= from;

export type DueTone = 'done' | 'overdue' | 'soon' | 'later';
/** Nhãn hạn KF: "Quá hạn 2 ngày", "Hạn hôm nay", "Còn 3 ngày", "Hạn 20/12". */
export function dueInfo(due: string, pct: number, today: string = vnToday()): { label: string; tone: DueTone; days: number } {
  const days = daysUntil(due, today);
  if (pct >= 100) return { label: `Hạn ${fmtDay(due, today)} · đã đạt`, tone: 'done', days };
  if (days < 0) return { label: `Quá hạn ${-days} ngày`, tone: 'overdue', days };
  if (days === 0) return { label: 'Hạn hôm nay', tone: 'soon', days };
  if (days <= 3) return { label: `Còn ${days} ngày`, tone: 'soon', days };
  return { label: `Hạn ${fmtDay(due, today)}`, tone: 'later', days };
}
export const DUE_TONE: Record<DueTone, string> = {
  done: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
  overdue: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
  soon: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300',
  later: 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
};

/** Tuần được tự đánh giá: tuần này và tuần trước, chỉ những tuần giao với thời gian KG. */
export function kgCheckinWeeks(start: string, end: string, today: string = vnToday()): string[] {
  const cur = weekStart(today);
  return [cur, addDays(cur, -7)].filter((w) => overlaps(w, addDays(w, 6), start, end));
}

/** Gợi ý khoảng thời gian khi tạo KG. */
export function cyclePresets(month: string, today: string = vnToday()): { key: string; label: string; start: string; end: string }[] {
  const q = Math.floor((Number(month.slice(5, 7)) - 1) / 3) * 3 + 1;
  const qStart = `${month.slice(0, 4)}-${String(q).padStart(2, '0')}-01`;
  const from = month <= today && today <= monthEnd(month) ? today : month;
  return [
    { key: 'month', label: 'Cả tháng', start: month, end: monthEnd(month) },
    { key: '2w', label: '2 tuần', start: from, end: addDays(from, 13) },
    { key: '6w', label: '6 tuần', start: from, end: addDays(from, 41) },
    { key: 'quarter', label: 'Cả quý', start: qStart, end: addDays(addMonths(qStart, 3), -1) },
  ];
}
