const VN_OFFSET_MS = 7 * 60 * 60 * 1e3;
const KR_KINDS = {
  increase: { label: "Số lượng", icon: "🔢", hint: "Đạt bao nhiêu trên chỉ tiêu — 3K tự cộng dồn", needsStart: false, example: "VD: 300 lead, 40 bài, 12 video" },
  money: { label: "Tiền", icon: "💰", hint: "Số tiền đạt được — 3K tự cộng dồn", needsStart: false, example: "VD: Doanh thu kênh online 300.000.000" },
  budget: { label: "Ngân sách tối đa", icon: "🧾", hint: "Tổng chi không vượt ngân sách — 3K tự cộng dồn", needsStart: false, example: "VD: Ngân sách quảng cáo ≤ 30.000.000" },
  percent: { label: "Tỷ lệ %", icon: "📊", hint: "Đạt ít nhất tỷ lệ — nhập số mới nhất", needsStart: false, example: "VD: CTR ≥ 2%, tỷ lệ lead → đơn ≥ 12%" },
  max: { label: "Chi phí / Không vượt quá", icon: "🏷️", hint: "Càng thấp càng tốt — nhập số mới nhất", needsStart: false, example: "VD: CPL ≤ 45.000 đ, số lần sửa ≤ 2" },
  ratio: { label: "Hệ số", icon: "✖️", hint: "Đạt ít nhất hệ số — nhập số mới nhất", needsStart: false, example: "VD: ROAS ≥ 4x" },
  done: { label: "Xong / Chưa", icon: "✅", hint: "Việc chỉ có xong hoặc chưa xong", needsStart: false, example: "VD: Ra mắt landing page chiến dịch Tết" },
  checklist: { label: "Checklist", icon: "☑️", hint: "Việc gồm nhiều bước — tích từng bước", needsStart: false, example: "VD: Brief → key visual → landing → chạy ads" },
  decrease: { label: "Giảm xuống", icon: "📉", hint: "Từ điểm bắt đầu giảm về mục tiêu", needsStart: true, example: "VD: Chi phí/lead 60.000 → 45.000" }
};
const CONFIDENCE = {
  on_track: { label: "Đúng hướng", dot: "bg-emerald-500", badge: "border-emerald-500/50 text-emerald-700 dark:text-emerald-400" },
  at_risk: { label: "Có rủi ro", dot: "bg-amber-500", badge: "border-amber-500/50 text-amber-700 dark:text-amber-400" },
  off_track: { label: "Khó đạt", dot: "bg-red-500", badge: "border-red-500/50 text-red-700 dark:text-red-400" }
};
function vnToday(now = /* @__PURE__ */ new Date()) {
  return new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
}
const parse = (iso) => /* @__PURE__ */ new Date(`${iso}T00:00:00Z`);
const fmt = (d) => d.toISOString().slice(0, 10);
const addDays = (iso, n) => fmt(new Date(parse(iso).getTime() + n * 864e5));
const monthStart = (iso) => `${iso.slice(0, 7)}-01`;
const addMonths = (month, n) => {
  const d = parse(monthStart(month));
  d.setUTCMonth(d.getUTCMonth() + n);
  return fmt(d);
};
const monthEnd = (month) => addDays(addMonths(month, 1), -1);
const monthLabel = (month) => `Tháng ${Number(month.slice(5, 7))}/${month.slice(0, 4)}`;
function weekStart(iso) {
  const dow = parse(iso).getUTCDay();
  return addDays(iso, dow === 0 ? -6 : 1 - dow);
}
function weekDeadline(week) {
  return new Date(parse(addDays(week, 6)).getTime() + 20 * 36e5 - VN_OFFSET_MS);
}
const isLate = (week, at = /* @__PURE__ */ new Date()) => at.getTime() > weekDeadline(week).getTime();
function weeksOfMonth(month) {
  const out = [];
  const end = monthEnd(month);
  for (let w = weekStart(monthStart(month)); w <= end; w = addDays(w, 7)) out.push(w);
  return out;
}
const weekLabel = (week) => {
  const e = addDays(week, 6);
  return `${Number(week.slice(8))}/${Number(week.slice(5, 7))} – ${Number(e.slice(8))}/${Number(e.slice(5, 7))}`;
};
function krProgress(kind, start, target, current) {
  const raw = kind === "done" ? Math.min(current, 1) * 100 : kind === "budget" ? current <= target ? 100 : target / current * 100 : kind === "max" ? current <= 0 ? 0 : current <= target ? 100 : target / current * 100 : target === start ? 0 : (current - start) / (target - start) * 100;
  return Math.round(Math.max(0, Math.min(100, raw)) * 10) / 10;
}
function fmtKrValue(kind, v, unit = "") {
  if (kind === "done") return v >= 1 ? "Đã xong" : "Chưa xong";
  const n = v.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
  if (kind === "money" || kind === "budget") return `${n} đ`;
  if (kind === "percent") return `${n}%`;
  if (kind === "ratio") return `${n}x`;
  if (kind === "checklist") return `${n} bước`;
  return unit ? `${n} ${unit}` : n;
}
function weekState(week, krIds, checkins, at = /* @__PURE__ */ new Date()) {
  if (krIds.length === 0) return "upcoming";
  const rows = checkins.filter((c) => c.week_start === week && krIds.includes(c.kr_id));
  if (rows.length >= krIds.length) return rows.some((c) => c.is_late) ? "late" : "done";
  return isLate(week, at) ? "missing" : "upcoming";
}
const KG_STATUS = { open: "Đang chạy", closed: "Đã chốt · chờ xác nhận", confirmed: "Đã xác nhận" };
function fmtDay(iso, today = vnToday()) {
  const d = `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`;
  return iso.slice(0, 4) === today.slice(0, 4) ? d : `${d}/${iso.slice(0, 4)}`;
}
const cycleLabel = (start, end, today = vnToday()) => `${fmtDay(start, today)} → ${fmtDay(end, today)}`;
const daysUntil = (iso, today = vnToday()) => Math.round((parse(iso).getTime() - parse(today).getTime()) / 864e5);
function cycleElapsedPct(start, end, today = vnToday()) {
  const s = parse(start).getTime(), e = parse(end).getTime() + 864e5;
  const t = parse(today).getTime() + 864e5;
  return Math.max(0, Math.min(100, Math.round((t - s) / (e - s) * 100)));
}
const overlaps = (start, end, from, to) => start <= to && end >= from;
function dueInfo(due, pct, today = vnToday()) {
  const days = daysUntil(due, today);
  if (pct >= 100) return { label: `Hạn ${fmtDay(due, today)} · đã đạt`, tone: "done", days };
  if (days < 0) return { label: `Quá hạn ${-days} ngày`, tone: "overdue", days };
  if (days === 0) return { label: "Hạn hôm nay", tone: "soon", days };
  if (days <= 3) return { label: `Còn ${days} ngày`, tone: "soon", days };
  return { label: `Hạn ${fmtDay(due, today)}`, tone: "later", days };
}
const DUE_TONE = {
  done: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  overdue: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  soon: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  later: "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
};
function kgCheckinWeeks(start, end, today = vnToday()) {
  const cur = weekStart(today);
  return [cur, addDays(cur, -7)].filter((w) => overlaps(w, addDays(w, 6), start, end));
}
function cyclePresets(month, today = vnToday()) {
  const q = Math.floor((Number(month.slice(5, 7)) - 1) / 3) * 3 + 1;
  const qStart = `${month.slice(0, 4)}-${String(q).padStart(2, "0")}-01`;
  const from = month <= today && today <= monthEnd(month) ? today : month;
  return [
    { key: "month", label: "Cả tháng", start: month, end: monthEnd(month) },
    { key: "2w", label: "2 tuần", start: from, end: addDays(from, 13) },
    { key: "6w", label: "6 tuần", start: from, end: addDays(from, 41) },
    { key: "quarter", label: "Cả quý", start: qStart, end: addDays(addMonths(qStart, 3), -1) }
  ];
}
const PRIORITIES = {
  focus: {
    chip: "border-violet-500 bg-violet-500 text-white"
  },
  high: {
    chip: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
  },
  medium: {
    chip: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
  },
  low: {
    chip: "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
  }
};
const URGENCY_ORDER = ["low", "medium", "high"];
const URGENCY = {
  high: { label: "Khẩn cấp", chip: PRIORITIES.high.chip, hint: "Cần xử lý ngay" },
  medium: { label: "Cần sớm", chip: PRIORITIES.medium.chip, hint: "Chủ động xử lý sớm" },
  low: { label: "Linh hoạt", chip: PRIORITIES.low.chip, hint: "Chủ động sắp xếp thời gian" }
};
const importanceOf = (priority) => priority === "focus" ? "focus" : "normal";
const urgencyOf = (item) => item.priority === "focus" ? item.urgency && URGENCY_ORDER.includes(item.urgency) ? item.urgency : "medium" : item.priority;
const legacyPriority = (importance, urgency) => importance === "focus" ? "focus" : urgency;
const sortItems = (items) => [...items].sort((a, b) => Number(b.priority === "focus") - Number(a.priority === "focus") || URGENCY_ORDER.indexOf(urgencyOf(b)) - URGENCY_ORDER.indexOf(urgencyOf(a)) || a.created_at.localeCompare(b.created_at));
const matrixItems = (items, importance, urgency) => sortItems(items.filter((i) => importanceOf(i.priority) === importance && urgencyOf(i) === urgency));
const PLAN_STATE = { off: "Ngày nghỉ", pending: "Chưa lập", planned: "Đúng hạn", late: "Lập muộn", overdue: "Quá hạn chưa lập", missed: "Không lập" };
const VN_OFFSET = 7 * 36e5, DAY = 864e5;
const planDayEnd = (planDue) => Math.floor((Date.parse(planDue) + VN_OFFSET) / DAY) * DAY + DAY - VN_OFFSET;
function planState(firstPlannedAt, planDue, obligated = true, now = Date.now()) {
  const due = Date.parse(planDue);
  if (firstPlannedAt && Date.parse(firstPlannedAt) <= due) return "planned";
  if (!obligated) return "off";
  if (firstPlannedAt) return "late";
  if (now <= due) return "pending";
  return now < planDayEnd(planDue) ? "overdue" : "missed";
}
const CLOSE_STATE = { off: "Ngày nghỉ", pending: "Chưa tổng kết", on_time: "Đã tổng kết", late: "Tổng kết muộn", missing: "Không tổng kết" };
function closeState(closedAt, closeDue, obligated = true, now = Date.now()) {
  if (closedAt) return Date.parse(closedAt) <= Date.parse(closeDue) ? "on_time" : "late";
  if (!obligated) return "off";
  return now > Date.parse(closeDue) ? "missing" : "pending";
}
const STATE_TONE = {
  off: "border-slate-200 text-muted-foreground dark:border-slate-800",
  pending: "border-slate-200 text-muted-foreground dark:border-slate-800",
  planned: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  on_time: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  late: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  overdue: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  missed: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  missing: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
};
const ITEM_STATUS = {
  todo: { label: "Chưa làm", cls: "text-muted-foreground" },
  doing: { label: "Đang làm", cls: "text-blue-700 dark:text-blue-400" },
  done: { label: "Hoàn thành", cls: "text-emerald-700 dark:text-emerald-400" },
  over: { label: "Vượt", cls: "text-violet-700 dark:text-violet-400" },
  pass: { label: "Đạt", cls: "text-emerald-700 dark:text-emerald-400" },
  fail: { label: "Vượt mức", cls: "text-red-600 dark:text-red-400" }
};
function itemStatus(i) {
  if (i.kind === "max") return !i.result_at ? "todo" : i.pct >= 100 ? "pass" : "fail";
  if (i.pct > 100) return "over";
  if (i.pct >= 100) return "done";
  const touched = i.kind === "checklist" || i.kind === "done" ? i.current > 0 : i.result_at != null || i.current !== i.start_value;
  return i.pct > 0 || touched ? "doing" : "todo";
}
const scoreTone = (s) => s == null ? "text-muted-foreground" : s >= 90 ? "text-emerald-600" : s >= 70 ? "text-amber-600" : "text-red-600";
const scoreBar = (s) => s == null ? "bg-muted" : s >= 90 ? "bg-emerald-500" : s >= 70 ? "bg-amber-500" : "bg-red-500";
function dayCell(p, c) {
  if (p === "off" && (c === "off" || c === "pending")) return "bg-slate-100 dark:bg-slate-800";
  if (p === "pending") return "border border-dashed border-slate-300 bg-transparent dark:border-slate-700";
  const pts = (p === "planned" ? 1 : p === "late" ? 0.5 : 0) + (c === "on_time" ? 1 : c === "late" ? 0.5 : 0);
  if (c === "pending") return p === "planned" ? "bg-emerald-300 dark:bg-emerald-800" : p === "late" ? "bg-amber-300 dark:bg-amber-700" : "bg-red-400";
  return pts >= 2 ? "bg-emerald-500" : pts >= 1 ? "bg-amber-400" : "bg-red-500";
}
const WEEKDAYS = [{ v: 1, l: "T2" }, { v: 2, l: "T3" }, { v: 3, l: "T4" }, { v: 4, l: "T5" }, { v: 5, l: "T6" }, { v: 6, l: "T7" }, { v: 7, l: "CN" }];
const KINDS = {
  done: { label: "Xong / Chưa", icon: "✅", hint: "Việc chỉ có xong hoặc chưa", example: "Nộp báo cáo, gửi báo giá" },
  checklist: { label: "Checklist", icon: "☑️", hint: "Việc gồm nhiều bước nhỏ", example: "Soạn → duyệt → gửi hồ sơ" },
  increase: { label: "Số lượng", icon: "🔢", hint: "Đạt ít nhất bao nhiêu", example: "Gọi 30 khách, viết 3 bài", target: "Chỉ tiêu" },
  money: { label: "Tiền", icon: "💰", hint: "Đạt ít nhất số tiền", example: "Doanh số 50.000.000 đ", target: "Chỉ tiêu (đ)" },
  percent: { label: "Tỷ lệ %", icon: "📊", hint: "Đạt ít nhất tỷ lệ", example: "Tỷ lệ chốt ≥ 20%", target: "Đạt ít nhất (%)" },
  max: { label: "Không vượt quá", icon: "⛔", hint: "Càng ít càng tốt, không quá mức", example: "Sai sót ≤ 2, xử lý ≤ 30 phút", target: "Tối đa" },
  decrease: { label: "Giảm xuống", icon: "📉", hint: "Giảm từ mức hiện tại về mục tiêu", example: "Tồn kho 120 → 100", target: "Mục tiêu" },
  budget: { label: "Ngân sách tối đa", icon: "🧾", hint: "Tiền chi không vượt ngân sách — cộng dồn", example: "Chi ads ≤ 1.000.000 đ", target: "Ngân sách tối đa (đ)" },
  ratio: { label: "Hệ số", icon: "✖️", hint: "Đạt ít nhất hệ số — lấy số mới nhất", example: "ROAS ≥ 3,5x", target: "Đạt ít nhất (x)" }
};
const KIND_ORDER = ["done", "checklist", "increase", "money", "percent", "max", "decrease"];
const MKT_EXAMPLES = {
  increase: "30 lead, 3 bài, 2 video",
  money: "Doanh thu 50.000.000 đ",
  percent: "CTR ≥ 2%",
  max: "CPL ≤ 50.000 đ",
  done: "Duyệt key visual",
  checklist: "Brief → thiết kế → đăng"
};
const KIND_GROUPS = [
  { label: "Cộng dồn", kinds: ["increase", "money", "budget"] },
  { label: "Chỉ số · lấy số mới nhất", kinds: ["percent", "max", "ratio"] },
  { label: "Hoàn thành", kinds: ["done", "checklist"] }
];
const CUMULATIVE_KINDS = ["increase", "money", "budget"];
const needsStart = (k) => k === "decrease";
const hasUnit = (k) => k === "increase" || k === "max" || k === "decrease";
const UNIT_SUGGESTIONS = ["lead", "bài", "video", "lượt", "đ", "khách", "đơn", "cuộc gọi", "ấn phẩm", "từ khoá", "hồ sơ", "sản phẩm", "lỗi", "lần", "phút", "giờ"];
const QUICK_METRICS = [
  { label: "Lead", kind: "increase", unit: "lead", title: "Lead mới" },
  { label: "Bài đăng", kind: "increase", unit: "bài", title: "Bài đăng" },
  { label: "Video", kind: "increase", unit: "video", title: "Video đăng" },
  { label: "Reach", kind: "increase", unit: "lượt", title: "Lượt tiếp cận" },
  { label: "CTR", kind: "percent", unit: "", title: "CTR quảng cáo" },
  { label: "CPL", kind: "max", unit: "đ", title: "Chi phí mỗi lead (CPL)" },
  { label: "ROAS", kind: "ratio", unit: "", title: "ROAS" },
  { label: "Doanh thu", kind: "money", unit: "", title: "Doanh thu" },
  { label: "Ngân sách", kind: "budget", unit: "", title: "Ngân sách quảng cáo" }
];
const num = (v) => v.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
function fmtValue(kind, v, unit) {
  if (kind === "money" || kind === "budget") return `${num(v)} đ`;
  if (kind === "percent") return `${num(v)}%`;
  if (kind === "ratio") return `${num(v)}x`;
  return unit ? `${num(v)} ${unit}` : num(v);
}
function resultText(i) {
  switch (i.kind) {
    case "done":
      return i.current >= 1 ? "Xong" : "Chưa";
    case "checklist":
      return `${num(i.current)}/${num(i.target)} bước`;
    case "max":
      return i.result_at ? `${num(i.current)}/≤${fmtValue("max", i.target, i.unit)}` : `≤ ${fmtValue("max", i.target, i.unit)}`;
    case "budget":
      return i.result_at ? `${num(i.current)}/≤${fmtValue("budget", i.target)}` : `≤ ${fmtValue("budget", i.target)}`;
    case "money":
      return `${num(i.current)}/${fmtValue("money", i.target)}`;
    default:
      return `${num(i.current)}/${fmtValue(i.kind, i.target, i.unit)}`;
  }
}
function targetText(i) {
  switch (i.kind) {
    case "done":
      return "Xong / Chưa";
    case "checklist":
      return `${num(i.target)} bước`;
    case "max":
      return `Không vượt quá ${fmtValue("max", i.target, i.unit)}`;
    case "budget":
      return `Chi tối đa ${fmtValue("budget", i.target)}`;
    case "decrease":
      return `${fmtValue("decrease", i.start_value, i.unit)} → ${fmtValue("decrease", i.target, i.unit)}`;
    default:
      return `Đạt ${fmtValue(i.kind, i.target, i.unit)}`;
  }
}
function dayLabel(date, today) {
  const d = Date.parse(`${date}T00:00:00Z`), t = Date.parse(`${today}T00:00:00Z`);
  const diff = Math.round((d - t) / 864e5);
  const [y, m, dd] = date.split("-");
  const base = `${dd}/${m}/${y}`;
  if (diff === 0) return `Hôm nay · ${base}`;
  if (diff === -1) return `Hôm qua · ${base}`;
  if (diff === 1) return `Ngày mai · ${base}`;
  return base;
}
const vnTime = (iso) => new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
export {
  KR_KINDS as $,
  sortItems as A,
  itemStatus as B,
  CLOSE_STATE as C,
  DUE_TONE as D,
  resultText as E,
  dayCell as F,
  legacyPriority as G,
  addMonths as H,
  ITEM_STATUS as I,
  weekStart as J,
  KINDS as K,
  weekState as L,
  MKT_EXAMPLES as M,
  kgCheckinWeeks as N,
  weekDeadline as O,
  PLAN_STATE as P,
  QUICK_METRICS as Q,
  weeksOfMonth as R,
  STATE_TONE as S,
  weekLabel as T,
  URGENCY as U,
  overlaps as V,
  WEEKDAYS as W,
  krProgress as X,
  cycleElapsedPct as Y,
  KG_STATUS as Z,
  cyclePresets as _,
  addDays as a,
  CONFIDENCE as a0,
  cycleLabel as a1,
  monthEnd as a2,
  fmtKrValue as a3,
  vnTime as b,
  closeState as c,
  dayLabel as d,
  daysUntil as e,
  dueInfo as f,
  monthStart as g,
  monthLabel as h,
  importanceOf as i,
  fmtValue as j,
  fmtDay as k,
  CUMULATIVE_KINDS as l,
  matrixItems as m,
  needsStart as n,
  PRIORITIES as o,
  planState as p,
  URGENCY_ORDER as q,
  KIND_GROUPS as r,
  KIND_ORDER as s,
  hasUnit as t,
  urgencyOf as u,
  vnToday as v,
  UNIT_SUGGESTIONS as w,
  targetText as x,
  scoreTone as y,
  scoreBar as z
};
