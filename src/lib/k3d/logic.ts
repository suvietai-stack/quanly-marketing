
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

/** The existing priority field remains compatible with historical reports. */
export type K3dImportance = 'focus' | 'normal';
export type K3dUrgency = 'high' | 'medium' | 'low';
export const URGENCY_ORDER: K3dUrgency[] = ['low', 'medium', 'high'];
export const URGENCY: Record<K3dUrgency, { label: string; chip: string; hint: string }> = {
  high: { label: 'Khẩn cấp', chip: PRIORITIES.high.chip, hint: 'Cần xử lý ngay' },
  medium: { label: 'Cần sớm', chip: PRIORITIES.medium.chip, hint: 'Chủ động xử lý sớm' },
  low: { label: 'Linh hoạt', chip: PRIORITIES.low.chip, hint: 'Chủ động sắp xếp thời gian' },
};
export const importanceOf = (priority: K3dPriority): K3dImportance => priority === 'focus' ? 'focus' : 'normal';
export const urgencyOf = (item: { priority: K3dPriority; urgency?: K3dUrgency | null }): K3dUrgency =>
  item.priority === 'focus' ? (item.urgency && URGENCY_ORDER.includes(item.urgency) ? item.urgency : 'medium') : item.priority;
export const legacyPriority = (importance: K3dImportance, urgency: K3dUrgency): K3dPriority => importance === 'focus' ? 'focus' : urgency;
export interface K3dSortable { priority: K3dPriority; urgency?: K3dUrgency | null; created_at: string }
export const sortItems = <T extends K3dSortable>(items: T[]): T[] =>
  [...items].sort((a, b) => Number(b.priority === 'focus') - Number(a.priority === 'focus') ||
    URGENCY_ORDER.indexOf(urgencyOf(b)) - URGENCY_ORDER.indexOf(urgencyOf(a)) || a.created_at.localeCompare(b.created_at));
export const matrixItems = <T extends K3dSortable>(items: T[], importance: K3dImportance, urgency: K3dUrgency): T[] =>
  sortItems(items.filter(i => importanceOf(i.priority) === importance && urgencyOf(i) === urgency));

export type K3dTiming = 'none' | 'on_time' | 'late';
/** Kế hoạch sáng: bắt buộc lập trước hạn lập của phòng (mặc định 8h30). */
export type K3dPlanState = 'off' | 'pending' | 'planned' | 'late' | 'overdue' | 'missed';
export const PLAN_STATE: Record<K3dPlanState, string> = { off: 'Ngày nghỉ', pending: 'Chưa lập', planned: 'Đúng hạn', late: 'Lập muộn', overdue: 'Quá hạn chưa lập', missed: 'Không lập' };
const VN_OFFSET = 7 * 3600_000, DAY = 86400_000;
/** 0h hôm sau (giờ Việt Nam) của ngày chứa mốc hạn lập. */
export const planDayEnd = (planDue: string) => Math.floor((Date.parse(planDue) + VN_OFFSET) / DAY) * DAY + DAY - VN_OFFSET;
/** Việc đầu tiên trước hạn = đúng hạn; sau hạn = lập muộn; qua hạn chưa có = quá hạn chưa lập; hết ngày vẫn không có = không lập. Ngày nghỉ không tính. */
export function planState(firstPlannedAt: string | null, planDue: string, obligated = true, now: number = Date.now()): K3dPlanState {
  const due = Date.parse(planDue);
  if (firstPlannedAt && Date.parse(firstPlannedAt) <= due) return 'planned';
  if (!obligated) return 'off';
  if (firstPlannedAt) return 'late';
  if (now <= due) return 'pending';
  return now < planDayEnd(planDue) ? 'overdue' : 'missed';
}

export type K3dCloseState = 'off' | 'pending' | 'on_time' | 'late' | 'missing';
export const CLOSE_STATE: Record<K3dCloseState, string> = { off: 'Ngày nghỉ', pending: 'Chưa tổng kết', on_time: 'Đã tổng kết', late: 'Tổng kết muộn', missing: 'Không tổng kết' };
export function closeState(closedAt: string | null, closeDue: string, obligated = true, now: number = Date.now()): K3dCloseState {
  if (closedAt) return Date.parse(closedAt) <= Date.parse(closeDue) ? 'on_time' : 'late';
  if (!obligated) return 'off';
  return now > Date.parse(closeDue) ? 'missing' : 'pending';
}
export const STATE_TONE: Record<K3dPlanState | K3dCloseState, string> = {
  off: 'border-slate-200 text-muted-foreground dark:border-slate-800',
  pending: 'border-slate-200 text-muted-foreground dark:border-slate-800',
  planned: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
  on_time: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
  late: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300',
  overdue: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
  missed: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
  missing: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
};

/** Trạng thái việc tự suy ra từ kết quả. */
export type K3dItemStatus = 'todo' | 'doing' | 'done' | 'over' | 'pass' | 'fail';
export const ITEM_STATUS: Record<K3dItemStatus, { label: string; cls: string }> = {
  todo: { label: 'Chưa làm', cls: 'text-muted-foreground' },
  doing: { label: 'Đang làm', cls: 'text-blue-700 dark:text-blue-400' },
  done: { label: 'Hoàn thành', cls: 'text-emerald-700 dark:text-emerald-400' },
  over: { label: 'Vượt', cls: 'text-violet-700 dark:text-violet-400' },
  pass: { label: 'Đạt', cls: 'text-emerald-700 dark:text-emerald-400' },
  fail: { label: 'Vượt mức', cls: 'text-red-600 dark:text-red-400' },
};
export function itemStatus(i: { kind: string; pct: number; current: number; start_value: number; result_at?: string | null }): K3dItemStatus {
  if (i.kind === 'max') return !i.result_at ? 'todo' : i.pct >= 100 ? 'pass' : 'fail';
  if (i.pct > 100) return 'over';
  if (i.pct >= 100) return 'done';
  const touched = i.kind === 'checklist' || i.kind === 'done' ? i.current > 0 : (i.result_at != null || i.current !== i.start_value);
  return i.pct > 0 || touched ? 'doing' : 'todo';
}

/** Điểm kỷ luật 3K: ≥90 tốt, ≥70 khá, còn lại cần cải thiện. */
export const scoreTone = (s: number | null) => s == null ? 'text-muted-foreground' : s >= 90 ? 'text-emerald-600' : s >= 70 ? 'text-amber-600' : 'text-red-600';
export const scoreBar = (s: number | null) => s == null ? 'bg-muted' : s >= 90 ? 'bg-emerald-500' : s >= 70 ? 'bg-amber-500' : 'bg-red-500';
/** Màu ô ngày trên lịch: xanh = lập + tổng kết đúng hạn, vàng = thiếu một nửa, đỏ = không làm, xám = nghỉ. */
export function dayCell(p: K3dPlanState, c: K3dCloseState): string {
  if (p === 'off' && (c === 'off' || c === 'pending')) return 'bg-slate-100 dark:bg-slate-800';
  if (p === 'pending') return 'border border-dashed border-slate-300 bg-transparent dark:border-slate-700';
  const pts = (p === 'planned' ? 1 : p === 'late' ? 0.5 : 0) + (c === 'on_time' ? 1 : c === 'late' ? 0.5 : 0);
  if (c === 'pending') return p === 'planned' ? 'bg-emerald-300 dark:bg-emerald-800' : p === 'late' ? 'bg-amber-300 dark:bg-amber-700' : 'bg-red-400';
  return pts >= 2 ? 'bg-emerald-500' : pts >= 1 ? 'bg-amber-400' : 'bg-red-500';
}
export const WEEKDAYS = [{ v: 1, l: 'T2' }, { v: 2, l: 'T3' }, { v: 3, l: 'T4' }, { v: 4, l: 'T5' }, { v: 5, l: 'T6' }, { v: 6, l: 'T7' }, { v: 7, l: 'CN' }];

/** Kiểu đo lường (KPI) — dùng chung cho 3K hằng ngày và Mục tiêu KG. 'decrease' chỉ giữ cho dữ liệu cũ. */
export type K3dKind = 'done' | 'checklist' | 'increase' | 'money' | 'budget' | 'percent' | 'max' | 'ratio' | 'decrease';
export const KINDS: Record<K3dKind, { label: string; icon: string; hint: string; example: string; target?: string }> = {
  done: { label: 'Xong / Chưa', icon: '✅', hint: 'Việc chỉ có xong hoặc chưa', example: 'Nộp báo cáo, gửi báo giá' },
  checklist: { label: 'Checklist', icon: '☑️', hint: 'Việc gồm nhiều bước nhỏ', example: 'Soạn → duyệt → gửi hồ sơ' },
  increase: { label: 'Số lượng', icon: '🔢', hint: 'Đạt ít nhất bao nhiêu', example: 'Gọi 30 khách, viết 3 bài', target: 'Chỉ tiêu' },
  money: { label: 'Tiền', icon: '💰', hint: 'Đạt ít nhất số tiền', example: 'Doanh số 50.000.000 đ', target: 'Chỉ tiêu (đ)' },
  percent: { label: 'Tỷ lệ %', icon: '📊', hint: 'Đạt ít nhất tỷ lệ', example: 'Tỷ lệ chốt ≥ 20%', target: 'Đạt ít nhất (%)' },
  max: { label: 'Không vượt quá', icon: '⛔', hint: 'Càng ít càng tốt, không quá mức', example: 'Sai sót ≤ 2, xử lý ≤ 30 phút', target: 'Tối đa' },
  decrease: { label: 'Giảm xuống', icon: '📉', hint: 'Giảm từ mức hiện tại về mục tiêu', example: 'Tồn kho 120 → 100', target: 'Mục tiêu' },
  budget: { label: 'Ngân sách tối đa', icon: '🧾', hint: 'Tiền chi không vượt ngân sách — cộng dồn', example: 'Chi ads ≤ 1.000.000 đ', target: 'Ngân sách tối đa (đ)' },
  ratio: { label: 'Hệ số', icon: '✖️', hint: 'Đạt ít nhất hệ số — lấy số mới nhất', example: 'ROAS ≥ 3,5x', target: 'Đạt ít nhất (x)' },
};
/** Bộ cách đo của các bộ phận khác (Kinh doanh, Phân Phối, Showroom…) — giữ nguyên như trước. */
export const KIND_ORDER: K3dKind[] = ['done', 'checklist', 'increase', 'money', 'percent', 'max', 'decrease'];
/** Chỉ 3K Marketing: ví dụ Digital Marketing. */
export const MKT_EXAMPLES: Partial<Record<K3dKind, string>> = {
  increase: '30 lead, 3 bài, 2 video', money: 'Doanh thu 50.000.000 đ', percent: 'CTR ≥ 2%', max: 'CPL ≤ 50.000 đ', done: 'Duyệt key visual', checklist: 'Brief → thiết kế → đăng',
};
/** Chỉ 3K Marketing: nhóm cách đo (không có 'decrease'). */
export const KIND_GROUPS: { label: string; kinds: K3dKind[] }[] = [
  { label: 'Cộng dồn', kinds: ['increase', 'money', 'budget'] },
  { label: 'Chỉ số · lấy số mới nhất', kinds: ['percent', 'max', 'ratio'] },
  { label: 'Hoàn thành', kinds: ['done', 'checklist'] },
];
/** Cộng dồn vào KF: kết quả 3K hằng ngày tự cộng. */
export const CUMULATIVE_KINDS: K3dKind[] = ['increase', 'money', 'budget'];
export const needsStart = (k: K3dKind) => k === 'decrease';
export const hasUnit = (k: K3dKind) => k === 'increase' || k === 'max' || k === 'decrease';
export const UNIT_SUGGESTIONS = ['lead', 'bài', 'video', 'lượt', 'đ', 'khách', 'đơn', 'cuộc gọi', 'ấn phẩm', 'từ khoá', 'hồ sơ', 'sản phẩm', 'lỗi', 'lần', 'phút', 'giờ'];
/** Chỉ 3K Marketing — chỉ số nhanh Digital Marketing: bấm là tự chọn cách đo + đơn vị. */
export const QUICK_METRICS: { label: string; kind: K3dKind; unit: string; title: string }[] = [
  { label: 'Lead', kind: 'increase', unit: 'lead', title: 'Lead mới' },
  { label: 'Bài đăng', kind: 'increase', unit: 'bài', title: 'Bài đăng' },
  { label: 'Video', kind: 'increase', unit: 'video', title: 'Video đăng' },
  { label: 'Reach', kind: 'increase', unit: 'lượt', title: 'Lượt tiếp cận' },
  { label: 'CTR', kind: 'percent', unit: '', title: 'CTR quảng cáo' },
  { label: 'CPL', kind: 'max', unit: 'đ', title: 'Chi phí mỗi lead (CPL)' },
  { label: 'ROAS', kind: 'ratio', unit: '', title: 'ROAS' },
  { label: 'Doanh thu', kind: 'money', unit: '', title: 'Doanh thu' },
  { label: 'Ngân sách', kind: 'budget', unit: '', title: 'Ngân sách quảng cáo' },
];

const num = (v: number) => v.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
/** Một giá trị theo kiểu đo. */
export function fmtValue(kind: K3dKind, v: number, unit?: string | null): string {
  if (kind === 'money' || kind === 'budget') return `${num(v)} đ`;
  if (kind === 'percent') return `${num(v)}%`;
  if (kind === 'ratio') return `${num(v)}x`;
  return unit ? `${num(v)} ${unit}` : num(v);
}
/** Kết quả ngắn gọn hiển thị trên thẻ việc. */
export function resultText(i: { kind: K3dKind; current: number; target: number; unit: string | null; result_at?: string | null }): string {
  switch (i.kind) {
    case 'done': return i.current >= 1 ? 'Xong' : 'Chưa';
    case 'checklist': return `${num(i.current)}/${num(i.target)} bước`;
    case 'max': return i.result_at ? `${num(i.current)}/≤${fmtValue('max', i.target, i.unit)}` : `≤ ${fmtValue('max', i.target, i.unit)}`;
    case 'budget': return i.result_at ? `${num(i.current)}/≤${fmtValue('budget', i.target)}` : `≤ ${fmtValue('budget', i.target)}`;
    case 'money': return `${num(i.current)}/${fmtValue('money', i.target)}`;
    default: return `${num(i.current)}/${fmtValue(i.kind, i.target, i.unit)}`;
  }
}
/** Mục tiêu đọc thành câu. */
export function targetText(i: { kind: K3dKind; start_value: number; target: number; unit: string | null }): string {
  switch (i.kind) {
    case 'done': return 'Xong / Chưa';
    case 'checklist': return `${num(i.target)} bước`;
    case 'max': return `Không vượt quá ${fmtValue('max', i.target, i.unit)}`;
    case 'budget': return `Chi tối đa ${fmtValue('budget', i.target)}`;
    case 'decrease': return `${fmtValue('decrease', i.start_value, i.unit)} → ${fmtValue('decrease', i.target, i.unit)}`;
    default: return `Đạt ${fmtValue(i.kind, i.target, i.unit)}`;
  }
}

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
