import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { a as useQuery, u as useQueryClient, b as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { u as useCurrentUser, P as PageHeader, B as Button, F as useAuth, j as cn, L as Label, I as Input, l as Badge, D as Dialog, x as DialogContent, y as DialogHeader, A as DialogTitle, a9 as DialogDescription, E as DialogFooter, C as Card, o as CardContent } from "./router-Cpr2cZYi.mjs";
import { a as areaUnitIds, h as hasAreaAppointment, s as selectAreaUnit } from "./area-BwBtq_yo.mjs";
import { B as Biz3K } from "./Biz3K-BTEQ77j2.mjs";
import { s as supabase } from "./client-DfPXH9B8.mjs";
import { T as Textarea } from "./textarea-BcOE_AJa.mjs";
import { A as AlertDialog, a as AlertDialogContent, b as AlertDialogHeader, c as AlertDialogTitle, d as AlertDialogDescription, e as AlertDialogFooter, f as AlertDialogCancel, g as AlertDialogAction } from "./alert-dialog-COItnUQ0.mjs";
import { v as vnToday$1, a as addDays, b as vnTime, d as dayLabel, p as planState, c as closeState, P as PLAN_STATE, C as CLOSE_STATE, e as daysUntil, f as dueInfo, D as DUE_TONE, U as URGENCY, m as matrixItems, i as importanceOf, u as urgencyOf, g as monthStart, h as monthLabel, n as needsStart, j as fmtValue, k as fmtDay, l as CUMULATIVE_KINDS, o as PRIORITIES, q as URGENCY_ORDER, K as KINDS, Q as QUICK_METRICS, r as KIND_GROUPS, M as MKT_EXAMPLES, s as KIND_ORDER, t as hasUnit, w as UNIT_SUGGESTIONS, x as targetText, S as STATE_TONE, y as scoreTone, z as scoreBar, A as sortItems, I as ITEM_STATUS, B as itemStatus, E as resultText, F as dayCell, G as legacyPriority, H as addMonths, W as WEEKDAYS } from "./logic-CA8oMHSx.mjs";
import { k as k3HubAccessWithSignal, a as k3HubAreaChartWithSignal, b as k3HubReport, c as k3HubTotals, K as K3_HUB_STATES, d as k3HubPolicyRead, e as k3HubDetails, f as k3HubFeedbackSave, g as k3HubPolicySave } from "./api-B_q16te0.mjs";
import { p as ClipboardList, v as Users, aj as Settings2, am as BookOpen, aN as ArrowRightLeft, a4 as Star, aO as Lock, a6 as Plus, D as CalendarDays, aP as CalendarRange, aC as RefreshCw, aQ as CalendarClock, aD as Clock3, ar as CircleCheck, aw as CircleAlert, Y as ChartColumn, aR as ChevronLeft, s as ChevronRight, as as Clock, aS as Flag, t as Circle, ap as Trash2, ao as Pencil, q as Check, X, ab as RotateCcw, aM as Info, aT as MessageSquareText, I as Building2 } from "../_libs/lucide-react.mjs";
async function k3TimingRead(start, end, unit) {
  const { data, error } = await supabase.rpc(
    "k3hub_timing_read",
    { _start: start, _end: end, _unit: unit }
  );
  if (error) throw new Error(error.message);
  return data;
}
function uniqueEmployeeDays(rows) {
  const grouped = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const key = `${row.date}:${row.user_id}`;
    const existing = grouped.get(key);
    if (!existing) {
      grouped.set(key, row);
      continue;
    }
    const score = (item2) => Number(item2.planned_at !== null) * 3 + Number(item2.summarized_at !== null) * 3 + Number(item2.work_created_at !== null);
    if (score(row) > score(existing)) grouped.set(key, row);
  }
  return [...grouped.values()];
}
function timingTotals(rows) {
  const unique = uniqueEmployeeDays(rows);
  const recordedPlan = unique.filter((r) => r.planned_at !== null);
  const recordedSummary = unique.filter((r) => r.summarized_at !== null);
  return {
    peopleDays: unique.length,
    planned: recordedPlan.length,
    planOnTime: recordedPlan.filter((r) => r.plan_status === "on_time").length,
    planLate: recordedPlan.filter((r) => r.plan_status === "late").length,
    hasWorkOnly: unique.filter((r) => !r.planned_at && !!r.work_created_at).length,
    summarized: recordedSummary.length,
    summaryOnTime: recordedSummary.filter((r) => r.summary_status === "on_time").length,
    summaryLate: recordedSummary.filter((r) => r.summary_status === "late").length,
    noPlanRecord: unique.filter((r) => !r.planned_at && !r.work_created_at).length,
    noSummaryRecord: unique.length - recordedSummary.length
  };
}
function timingDaily(rows) {
  const dates = [...new Set(rows.map((row) => row.date))].sort();
  return dates.map((date) => ({
    date,
    ...timingTotals(rows.filter((row) => row.date === date))
  }));
}
function timeInVietnam(value) {
  if (!value) return "—";
  const instant = new Date(value);
  if (Number.isNaN(instant.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(instant);
}
function dateInVietnam(date) {
  const [year, month, day] = date.split("-");
  return [day, month, year].join("/");
}
const vnToday = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(/* @__PURE__ */ new Date());
  const get = (p) => parts.find((part) => part.type === p)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
};
function shift(date, days) {
  const stamp = /* @__PURE__ */ new Date(`${date}T12:00:00Z`);
  stamp.setUTCDate(stamp.getUTCDate() + days);
  return stamp.toISOString().slice(0, 10);
}
function timingStatus(item2, kind) {
  const status = kind === "plan" ? item2.plan_status : item2.summary_status;
  const recorded = kind === "plan" ? item2.planned_at : item2.summarized_at;
  if (status === "on_time") return { label: "Đúng hạn", tone: "secondary" };
  if (status === "late") return { label: "Sau mốc giờ", tone: "destructive" };
  if (kind === "plan" && status === "work_only") return { label: "Có việc, chưa ghi mốc lập", tone: "outline" };
  if (!recorded) return { label: "Chưa ghi nhận", tone: "outline" };
  return { label: "Chưa có dữ liệu", tone: "outline" };
}
function K3HubTimingDashboard({ unit, units, canCompany, onUnitChange }) {
  const { user } = useCurrentUser();
  const [window, setWindow] = reactExports.useState("seven");
  const [endDate, setEndDate] = reactExports.useState(vnToday);
  const [search, setSearch] = reactExports.useState("");
  const [filter, setFilter] = reactExports.useState("all");
  const startDate = shift(endDate, window === "thirty" ? -29 : window === "seven" ? -6 : 0);
  const query = useQuery({
    queryKey: ["k3hub-timing", user?.id, unit, startDate, endDate],
    queryFn: () => k3TimingRead(startDate, endDate, unit),
    enabled: !!user?.id && !!unit,
    staleTime: 3e4,
    retry: 1
  });
  const rows = query.data?.rows ?? [];
  const totals = reactExports.useMemo(() => timingTotals(rows), [rows]);
  const days = reactExports.useMemo(() => timingDaily(rows), [rows]);
  const selected = reactExports.useMemo(() => rows.filter(
    (item2) => item2.full_name.toLocaleLowerCase("vi").includes(search.trim().toLocaleLowerCase("vi")) && (filter === "all" || filter === "late_plan" && item2.plan_status === "late" || filter === "late_summary" && item2.summary_status === "late" || filter === "no_plan" && item2.plan_status === "no_record" || filter === "no_summary" && item2.summary_status === "no_record" || filter === "work_only" && item2.plan_status === "work_only")
  ), [rows, search, filter]);
  const visible = reactExports.useMemo(() => uniqueEmployeeDays(selected), [selected]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-end gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-52 flex-1 space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3-timing-unit", children: "Phạm vi báo cáo theo sơ đồ tổ chức" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            id: "k3-timing-unit",
            className: "h-10 w-full rounded-md border bg-background px-3 text-sm",
            value: unit,
            onChange: (e) => onUnitChange(e.target.value),
            children: [
              canCompany && /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "org-company", children: "Toàn công ty (các khối áp dụng 3K)" }),
              units.map((x) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: x.id, children: [
                x.block_name,
                " · ",
                x.name
              ] }, x.id))
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3-timing-end-date", children: "Ngày kết thúc" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "k3-timing-end-date",
            type: "date",
            max: vnToday(),
            value: endDate,
            onChange: (e) => setEndDate(e.target.value || vnToday()),
            className: "w-44"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3-timing-window", children: "Khoảng thống kê" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            id: "k3-timing-window",
            className: "h-10 rounded-md border bg-background px-3 text-sm",
            value: window,
            onChange: (e) => setWindow(e.target.value),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "today", children: "1 ngày" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "seven", children: "7 ngày" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "thirty", children: "30 ngày" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", size: "sm", onClick: () => query.refetch(), disabled: !unit || query.isFetching, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: `mr-2 h-4 w-4 ${query.isFetching ? "animate-spin" : ""}` }),
        "Làm mới"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex flex-wrap items-center gap-2 text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarClock, { className: "h-4 w-4" }),
      "Kỳ ",
      dateInVietnam(startDate),
      " – ",
      dateInVietnam(endDate),
      " · Giờ Việt Nam (UTC+7)",
      query.data && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        "· Mốc tham chiếu lập ",
        query.data.plan_by.slice(0, 5),
        ", tổng kết ",
        query.data.summary_by.slice(0, 5)
      ] })
    ] }),
    query.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { role: "status", className: "rounded-xl border bg-card p-8 text-sm text-muted-foreground", children: "Đang đọc thống kê thời gian thực hiện 3K theo phạm vi quản lý…" }),
    query.error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { role: "alert", className: "space-y-2 rounded-xl border border-destructive/30 p-4 text-sm text-destructive", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
        "Không tải được bảng thống kê giờ 3K: ",
        query.error.message
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", size: "sm", onClick: () => query.refetch(), children: "Thử lại" })
    ] }),
    query.data && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Metric, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { className: "h-4 w-4" }), label: "Lượt nhân sự / ngày", value: totals.peopleDays, note: "Không đếm trùng kiêm nhiệm" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Metric, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(ClipboardList, { className: "h-4 w-4" }), label: "Có giờ lập 3K", value: totals.planned, note: `${totals.planOnTime} đúng mốc` }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Metric, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Clock3, { className: "h-4 w-4" }), label: "Lập sau mốc", value: totals.planLate, note: "Theo giờ lập được lưu" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Metric, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-4 w-4" }), label: "Đã tổng kết", value: totals.summarized, note: `${totals.summaryOnTime} đúng mốc` }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Metric, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "h-4 w-4" }), label: "Tổng kết sau mốc", value: totals.summaryLate, note: "Theo xác nhận hoặc lịch sử" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Metric, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartColumn, { className: "h-4 w-4" }), label: "Có KG/KF, thiếu giờ lập", value: totals.hasWorkOnly, note: "Không quy thành trễ" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-3 rounded-xl border bg-card p-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-semibold", children: "Xu hướng lập và tổng kết 3K theo ngày" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: "Mỗi lượt nhân viên chỉ tính một lần trong ngày; màu thể hiện số lượt có dấu thời gian thực tế." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-4 text-xs text-muted-foreground", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "h-2.5 w-2.5 rounded-sm bg-primary" }),
            "Có giờ lập"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "h-2.5 w-2.5 rounded-sm bg-emerald-600" }),
            "Đã tổng kết"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "h-2.5 w-2.5 rounded-sm bg-amber-500" }),
            "Có KG/KF nhưng thiếu giờ lập"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-h-96 space-y-3 overflow-y-auto pr-1", children: [
          days.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-6 text-center text-sm text-muted-foreground", children: "Không có nhân sự thuộc phạm vi hoặc chưa có dữ liệu trong kỳ." }),
          days.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-[4.6rem_minmax(0,1fr)_2.4rem] items-center gap-3 text-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums text-muted-foreground", children: dateInVietnam(d.date).slice(0, 5) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", "aria-label": `${d.date}: ${d.planned} lập, ${d.summarized} tổng kết, ${d.hasWorkOnly} chỉ có công việc`, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-2.5 w-full rounded bg-muted", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-2.5 rounded bg-primary", style: { width: `${d.peopleDays ? 100 * d.planned / d.peopleDays : 0}%` } }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-2.5 w-full rounded bg-muted", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-2.5 rounded bg-emerald-600", style: { width: `${d.peopleDays ? 100 * d.summarized / d.peopleDays : 0}%` } }) }),
              d.hasWorkOnly > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 w-full rounded bg-muted", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-1.5 rounded bg-amber-500", style: { width: `${d.peopleDays ? 100 * d.hasWorkOnly / d.peopleDays : 0}%` } }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-right tabular-nums text-muted-foreground", children: d.peopleDays })
          ] }, d.date))
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-semibold", children: "Bảng giờ lập / giờ tổng kết của nhân viên" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: "Xem đúng đơn vị được phân công trong sơ đồ tổ chức." })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Badge, { variant: "outline", children: [
            visible.length,
            " lượt nhân sự · ",
            selected.length,
            " dòng vị trí"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              value: search,
              onChange: (e) => setSearch(e.target.value),
              "aria-label": "Tìm nhân viên thống kê 3K",
              placeholder: "Tìm tên nhân viên…",
              className: "min-w-40 flex-1 sm:max-w-72"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              "aria-label": "Lọc theo tình trạng giờ 3K",
              value: filter,
              onChange: (e) => setFilter(e.target.value),
              className: "h-10 max-w-full rounded-md border bg-background px-3 text-sm",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "Tất cả ghi nhận" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "late_plan", children: "Lập sau mốc giờ" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "late_summary", children: "Tổng kết sau mốc giờ" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "work_only", children: "Có công việc, chưa ghi giờ lập" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "no_plan", children: "Chưa ghi nhận lập 3K" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "no_summary", children: "Chưa ghi nhận tổng kết" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "max-h-[640px] overflow-auto rounded-xl border", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full min-w-[970px] text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "sticky top-0 z-10 bg-muted/95 text-left text-xs", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-3 py-3 font-medium", children: "Ngày" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "min-w-44 px-3 py-3 font-medium", children: "Nhân viên / đơn vị" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-3 py-3 font-medium", children: "Giờ lập 3K" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-3 py-3 font-medium", children: "Mốc lập" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-3 py-3 font-medium", children: "Đánh giá mốc lập" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-3 py-3 font-medium", children: "Giờ tổng kết" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-3 py-3 font-medium", children: "Mốc tổng kết" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-3 py-3 font-medium", children: "Đánh giá tổng kết" })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { className: "divide-y", children: [
            selected.map((x) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "align-top hover:bg-muted/30", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "whitespace-nowrap px-3 py-3 text-xs tabular-nums", children: dateInVietnam(x.date) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-3 py-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: x.full_name }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs text-muted-foreground", children: [
                  x.block_name,
                  " · ",
                  x.unit_name
                ] }),
                x.multi_unit && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-[11px] text-muted-foreground", children: "Kiêm nhiệm" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-3 py-3 tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: timeInVietnam(x.planned_at) }),
                !x.planned_at && x.work_created_at && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 max-w-32 text-xs text-muted-foreground", children: [
                  "KG/KF tạo lúc ",
                  timeInVietnam(x.work_created_at),
                  " (không phải giờ xác nhận lập)"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-3 tabular-nums text-muted-foreground", children: timeInVietnam(x.plan_deadline) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TimingBadge, { item: x, kind: "plan" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-3 py-3 tabular-nums", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: timeInVietnam(x.summarized_at) }),
                x.summary_source === "employee_review" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-[11px] text-muted-foreground", children: "Xác nhận tổng kết" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-3 tabular-nums text-muted-foreground", children: timeInVietnam(x.summary_deadline) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-3 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TimingBadge, { item: x, kind: "summary" }) })
            ] }, `${x.date}:${x.user_id}:${x.unit_id}`)),
            selected.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 8, className: "px-4 py-8 text-center text-sm text-muted-foreground", children: "Không có bản ghi phù hợp với bộ lọc." }) })
          ] })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "rounded-lg border bg-muted/20 p-3 text-xs leading-5 text-muted-foreground", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Lưu ý:" }),
        " Giờ lập chỉ được xác nhận khi có dấu thời gian ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("code", { children: "planned_at" }),
        ". Giờ tạo KG/KF là dữ liệu tham khảo, không thay thế xác nhận lập. Giờ tổng kết lấy từ xác nhận tổng kết mới hoặc lịch sử chốt ngày. Mốc giờ căn cứ quy định 3K và thời hạn lưu trong bản ghi (nếu có). Dòng chưa có dữ liệu không tự đồng nghĩa với vi phạm; không phát sinh phạt hoặc nhắc hạn hồi tố."
      ] })
    ] })
  ] });
}
function Metric({ icon, label, value, note }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-2 p-3 sm:p-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [
      icon,
      label
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-semibold tabular-nums", children: value }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-muted-foreground", children: note })
  ] }) });
}
function TimingBadge({ item: item2, kind }) {
  const s = timingStatus(item2, kind);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: s.tone, className: "max-w-40 whitespace-normal text-left leading-4", children: s.label });
}
const db = supabase;
const k3dErr = (e) => e?.message || "Có lỗi xảy ra, vui lòng thử lại.";
const n = (v) => Number(v ?? 0);
const item = (x) => ({ ...x, urgency: urgencyOf(x), steps: Array.isArray(x.steps) ? x.steps : [], start_value: n(x.start_value), target: n(x.target), current: n(x.current), pct: n(x.pct) });
async function call(fn, args) {
  const { data, error } = await db.rpc(fn, args);
  if (error) throw error;
  return data;
}
const k3dKeys = {
  day: (actor, user, date) => ["k3d-day", actor, user, date],
  team: (actor, unit, date) => ["k3d-team", actor, unit, date],
  month: (actor, unit, month) => ["k3d-month", actor, unit, month],
  config: (actor) => ["k3d-config", actor]
};
async function readDay(userId, date, unit = null) {
  const d = await call("k3d_day_read", { _user: userId, _date: date, _unit: unit });
  return { ...d, items: (d.items ?? []).map(item), carry: (d.carry ?? []).map(item), krs: (d.krs ?? []).map((k) => ({ ...k, target: n(k.target), current: n(k.current), start_value: n(k.start_value), due_date: k.due_date ?? null, objective_end: k.objective_end ?? null, pct: n(k.pct) })) };
}
async function readTeam(date, unit) {
  const d = await call("k3d_team_read", { _date: date, _unit: unit });
  return { ...d, people: (d.people ?? []).map((p) => ({ ...p, focus: Array.isArray(p.focus) ? p.focus.map((f) => ({ ...f, pct: n(f.pct) })) : null })) };
}
async function readMonth(month, unit) {
  const d = await call("k3d_month_stats", { _month: month, _unit: unit });
  return { ...d, people: d.people ?? [] };
}
const readConfig = () => call("k3d_config_read", {});
const saveConfig = (r) => call("k3d_config_save", {
  _unit: r.unit_id,
  _plan_by: r.plan_by,
  _close_by: r.close_by,
  _work_days: r.work_days,
  _remind_plan: r.remind_plan || null,
  _remind_close: r.remind_close.filter(Boolean),
  _start_from: r.start_from || null
});
const deleteConfig = (unit) => call("k3d_config_delete", { _unit: unit });
const saveItem = (x) => call("k3d_item_save_classified", {
  _id: x.id,
  _date: x.date,
  _title: x.title,
  _kind: x.kind,
  _start: x.start,
  _target: x.target,
  _unit: x.unit,
  _priority: x.priority,
  _steps: x.kind === "checklist" ? x.steps : null,
  _kr_id: x.krId,
  _urgency: x.urgency
});
const classifyItem = (id, importance, urgency) => call("k3d_item_classify", { _id: id, _importance: importance, _urgency: urgency });
const checkItem = (id, done, note) => call("k3d_item_check", { _id: id, _done: done, _note: note });
const updateItem = (id, current, note) => call("k3d_item_update", { _id: id, _current: current, _note: note });
const deleteItem = (id) => call("k3d_item_delete", { _id: id });
const carryItems = (ids) => call("k3d_item_carry", { _ids: ids });
const lateKeys = { list: (uid, date) => ["k3d-late", uid, date] };
const readLateRequests = (date = null) => call("k3d_late_read", { _date: date });
const requestLateUpdate = (itemId, value, steps, note, reason) => call("k3d_late_request", { _item: itemId, _current: value, _steps: steps, _note: note, _reason: reason });
const decideLateUpdate = (id, approve, comment) => call("k3d_late_decide", { _request: id, _approve: approve, _comment: comment });
const isMarketing = () => call("k3d_is_marketing", {});
const pct = (a, b) => b > 0 ? Math.round(a / b * 100) : null;
function MonthNav({ month, onChange }) {
  const cur = monthStart(vnToday$1());
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 rounded-2xl border bg-card p-1.5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", className: "h-10 w-10", "aria-label": "Tháng trước", onClick: () => onChange(addMonths(month, -1)), children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "flex-1 text-center text-sm font-semibold", children: monthLabel(month) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", className: "h-10 w-10", "aria-label": "Tháng sau", disabled: month >= cur, onClick: () => onChange(addMonths(month, 1)), children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, {}) })
  ] });
}
function DayStrip({ p, compact = false }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-[3px]", "aria-label": "Lịch 3K trong tháng", children: p.days.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    "span",
    {
      title: `${d.d.slice(8)}/${d.d.slice(5, 7)}: ${PLAN_STATE[d.p]} · ${CLOSE_STATE[d.c]}${d.n ? ` · ${d.n} việc${d.pct != null ? `, ${d.pct}%` : ""}` : ""}`,
      className: cn("inline-block rounded-[3px]", compact ? "h-3 w-3" : "h-4 w-4", dayCell(d.p, d.c))
    },
    d.d
  )) });
}
function Legend() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground", children: [["bg-emerald-500", "Lập + tổng kết đúng"], ["bg-amber-400", "Thiếu một phần"], ["bg-red-500", "Không lập / không tổng kết"], ["bg-slate-200 dark:bg-slate-800", "Nghỉ"]].map(([c, l]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("h-2.5 w-2.5 rounded-[3px]", c) }),
    l
  ] }, l)) });
}
function ScoreRing({ score, size = 64 }) {
  const v = score ?? 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative shrink-0", style: { width: size, height: size }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { viewBox: "0 0 36 36", className: "h-full w-full -rotate-90", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "18", cy: "18", r: "15.9", fill: "none", className: "stroke-muted", strokeWidth: "3.5" }),
      score != null && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "circle",
        {
          cx: "18",
          cy: "18",
          r: "15.9",
          fill: "none",
          strokeWidth: "3.5",
          strokeLinecap: "round",
          strokeDasharray: `${v} 100`,
          className: v >= 90 ? "stroke-emerald-500" : v >= 70 ? "stroke-amber-500" : "stroke-red-500"
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums", scoreTone(score)), children: score ?? "—" })
  ] });
}
function MyMonth() {
  const uid = useAuth((s) => s.currentUserId) ?? "";
  const month = monthStart(vnToday$1());
  const q = useQuery({ queryKey: k3dKeys.month(uid, "me", month), queryFn: () => readMonth(month, null), enabled: !!uid, staleTime: 6e4 });
  const p = q.data?.people[0];
  if (!p) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border bg-card p-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(ScoreRing, { score: p.score, size: 56 }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-semibold", children: [
          "Điểm kỷ luật 3K · ",
          monthLabel(month)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
          "Lập đúng hạn ",
          p.planned,
          "/",
          p.plan_days,
          " ngày · Tổng kết đúng hạn ",
          p.closed_on_time,
          "/",
          p.close_days,
          p.missed + p.not_closed > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-red-600", children: [
            " · ",
            p.missed + p.not_closed,
            " lỗi"
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(DayStrip, { p, compact: true }) })
  ] });
}
function K3MonthBoard({ unit }) {
  const uid = useAuth((s) => s.currentUserId) ?? "";
  const [month, setMonth] = reactExports.useState(monthStart(vnToday$1()));
  const [sort, setSort] = reactExports.useState("score");
  const [showRule, setShowRule] = reactExports.useState(false);
  const q = useQuery({ queryKey: k3dKeys.month(uid, unit, month), queryFn: () => readMonth(month, unit), enabled: !!uid && !!unit, staleTime: 6e4, retry: 1 });
  const people = reactExports.useMemo(() => {
    const list = [...q.data?.people ?? []];
    if (sort === "name") list.sort((a, b) => a.full_name.localeCompare(b.full_name, "vi"));
    else if (sort === "missed") list.sort((a, b) => b.missed + b.not_closed - (a.missed + a.not_closed));
    else list.sort((a, b) => (a.score ?? 101) - (b.score ?? 101));
    return list;
  }, [q.data, sort]);
  const tot = reactExports.useMemo(() => {
    const all = q.data?.people ?? [];
    const s = (k) => all.reduce((x, p) => x + Number(p[k] ?? 0), 0);
    const scored = all.filter((p) => p.score != null);
    const withPct = all.filter((p) => p.avg_pct != null);
    return {
      score: scored.length ? Math.round(scored.reduce((x, p) => x + (p.score ?? 0), 0) / scored.length) : null,
      plan: pct(s("planned"), s("plan_days")),
      close: pct(s("closed_on_time"), s("close_days")),
      done: withPct.length ? Math.round(withPct.reduce((x, p) => x + (p.avg_pct ?? 0), 0) / withPct.length) : null,
      missed: s("missed"),
      planLate: s("plan_late"),
      late: s("closed_late"),
      notClosed: s("not_closed"),
      extra: s("extra")
    };
  }, [q.data]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(MonthNav, { month, onChange: setMonth }),
    q.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-6 text-center text-sm text-muted-foreground", children: "Đang tổng hợp tháng…" }),
    q.error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { role: "alert", className: "rounded-xl border p-4 text-sm text-destructive", children: [
      k3dErr(q.error),
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", size: "sm", onClick: () => q.refetch(), children: "Thử lại" })
    ] }),
    q.data && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border bg-card p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ScoreRing, { score: tot.score, size: 72 }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "Điểm kỷ luật 3K trung bình" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
              q.data.people.length,
              " nhân sự · tính đến ",
              q.data.last.split("-").reverse().join("/")
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", className: "mt-1 inline-flex items-center gap-1 text-xs text-primary", onClick: () => setShowRule((v) => !v), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "h-3.5 w-3.5" }),
              "Cách tính"
            ] })
          ] })
        ] }),
        showRule && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 rounded-lg bg-muted/60 p-2 text-xs text-muted-foreground", children: "Điểm = (số ngày lập kế hoạch đúng hạn + số ngày tổng kết đúng hạn + ½ số ngày tổng kết muộn) ÷ (số ngày phải lập + số ngày phải tổng kết) × 100. Không tính ngày nghỉ theo lịch phòng, ngày nghỉ phép đã duyệt và ngày trước khi phòng bắt đầu áp dụng." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3 grid grid-cols-3 gap-2 text-center", children: [["Lập KH đúng hạn", tot.plan], ["Tổng kết đúng hạn", tot.close], ["Hoàn thành việc", tot.done]].map(([l, v]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-muted/50 px-1 py-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: cn("text-lg font-bold tabular-nums", scoreTone(v)), children: v == null ? "—" : `${v}%` }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] leading-tight text-muted-foreground", children: l })
        ] }, l)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 grid grid-cols-3 gap-2 text-center sm:grid-cols-5", children: [["Không lập", tot.missed, "text-red-600"], ["Lập muộn", tot.planLate, "text-amber-600"], ["Không tổng kết", tot.notClosed, "text-red-600"], ["Tổng kết muộn", tot.late, "text-amber-600"], ["Việc phát sinh", tot.extra, "text-muted-foreground"]].map(([l, v, c]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border px-1 py-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: cn("text-base font-bold tabular-nums", Number(v) > 0 ? c : "text-muted-foreground"), children: v }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] leading-tight text-muted-foreground", children: l })
        ] }, l)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Legend, {}),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { "aria-label": "Sắp xếp", value: sort, onChange: (e) => setSort(e.target.value), className: "h-9 shrink-0 rounded-lg border bg-background px-2 text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "score", children: "Điểm thấp trước" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "missed", children: "Nhiều lỗi trước" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "name", children: "Theo tên" })
        ] })
      ] }),
      !people.length && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-xl border px-4 py-8 text-center text-sm text-muted-foreground", children: "Không có nhân sự trong phạm vi." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: people.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border bg-card p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate font-semibold", children: p.full_name }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "truncate text-xs text-muted-foreground", children: [
              p.unit_name,
              p.position ? ` · ${p.position}` : ""
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-20 shrink-0 text-right", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: cn("text-lg font-bold leading-none tabular-nums", scoreTone(p.score)), children: p.score ?? "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: cn("h-full rounded-full", scoreBar(p.score)), style: { width: `${p.score ?? 0}%` } }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(DayStrip, { p }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2.5 flex flex-wrap gap-1.5 text-[11px]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full border px-2 py-0.5", children: [
            "Lập đúng hạn ",
            p.planned,
            "/",
            p.plan_days
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full border px-2 py-0.5", children: [
            "Tổng kết ",
            p.closed_on_time,
            "/",
            p.close_days
          ] }),
          p.missed > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300", children: [
            p.missed,
            " ngày không lập"
          ] }),
          (p.plan_late ?? 0) > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300", children: [
            p.plan_late,
            " ngày lập muộn"
          ] }),
          p.not_closed > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300", children: [
            p.not_closed,
            " ngày không tổng kết"
          ] }),
          p.closed_late > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300", children: [
            p.closed_late,
            " ngày tổng kết muộn"
          ] }),
          p.avg_pct != null && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full border px-2 py-0.5 text-muted-foreground", children: [
            "Hoàn thành TB ",
            p.avg_pct,
            "%"
          ] })
        ] })
      ] }, p.user_id)) })
    ] })
  ] });
}
const statusNames = { pending: "Chờ Lead duyệt", approved: "Đã duyệt", rejected: "Từ chối" };
function useRefresh() {
  const qc = useQueryClient();
  return () => {
    for (const key of ["k3d-day", "k3d-team", "k3d-month", "k3d-late"]) {
      void qc.invalidateQueries({ queryKey: [key] });
    }
  };
}
function K3LateRequestSheet({ item: item2, onClose }) {
  const [value, setValue] = reactExports.useState(item2.result_at ? String(item2.current) : "");
  const [ticks, setTicks] = reactExports.useState(item2.steps.map((x) => !!x.d));
  const [note, setNote] = reactExports.useState(item2.note ?? "");
  const [reason, setReason] = reactExports.useState("");
  const refresh = useRefresh();
  const checklist = item2.kind === "checklist";
  const numberValid = value.trim() !== "" && Number.isFinite(Number(value)) && (item2.kind !== "done" || [0, 1].includes(Number(value))) && (!["increase", "money", "budget", "ratio", "percent", "max"].includes(item2.kind) || Number(value) >= 0);
  const valid = reason.trim().length >= 5 && (checklist || numberValid);
  const m = useMutation({
    mutationFn: () => requestLateUpdate(item2.id, checklist ? null : Number(value), checklist ? ticks : null, note, reason),
    onSuccess: () => {
      toast.success("Đã gửi bổ sung, chờ Lead duyệt.");
      refresh();
      onClose();
    },
    onError: (e) => toast.error(k3dErr(e))
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (v) => {
    if (!v && !m.isPending) onClose();
  }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-md max-h-[90dvh] overflow-y-auto", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Cập nhật bổ sung" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { children: [
        item2.title,
        " · Ngày ",
        item2.work_date.split("-").reverse().join("/"),
        ". Kết quả chính thức chỉ thay đổi khi Lead duyệt."
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
      checklist ? item2.steps.map((step, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex items-center gap-3 rounded-lg border p-3 text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: ticks[i] ?? false, onChange: () => setTicks((v) => v.map((x, n2) => n2 === i ? !x : x)) }),
        step.t
      ] }, i)) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "late-value", className: "text-sm font-medium", children: "Kết quả bổ sung" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "late-value",
            type: "number",
            inputMode: "decimal",
            step: "any",
            value,
            onChange: (e) => setValue(e.target.value),
            placeholder: "Nhập kết quả thực tế"
          }
        ),
        item2.kind === "done" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "0 = chưa hoàn thành; 1 = hoàn thành." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "late-note", className: "text-sm font-medium", children: "Ghi chú kết quả" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { id: "late-note", value: note, onChange: (e) => setNote(e.target.value), maxLength: 2e3, rows: 2 })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "late-reason", className: "text-sm font-medium", children: "Lý do cập nhật muộn *" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Textarea,
          {
            id: "late-reason",
            value: reason,
            onChange: (e) => setReason(e.target.value),
            maxLength: 2e3,
            rows: 3,
            placeholder: "Giải thích vì sao chưa cập nhật trước 24h…"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: onClose, disabled: m.isPending, children: "Hủy" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { disabled: !valid || m.isPending, onClick: () => m.mutate(), children: m.isPending ? "Đang gửi…" : "Gửi Lead duyệt" })
    ] })
  ] }) });
}
function K3LateInbox({ date = null, managerView = false }) {
  const uid = useAuth((s) => s.currentUserId) ?? "";
  const refresh = useRefresh();
  const q = useQuery({ queryKey: lateKeys.list(uid, date), queryFn: () => readLateRequests(date), enabled: !!uid, staleTime: 2e4 });
  const [pick, setPick] = reactExports.useState(null);
  const [comment, setComment] = reactExports.useState("");
  const action = useMutation({
    mutationFn: () => decideLateUpdate(pick.row.id, pick.approve, comment),
    onSuccess: () => {
      toast.success(pick?.approve ? "Đã duyệt bổ sung." : "Đã từ chối bổ sung.");
      refresh();
      setPick(null);
      setComment("");
    },
    onError: (e) => toast.error(k3dErr(e))
  });
  const items = reactExports.useMemo(() => (q.data ?? []).filter((r) => managerView ? r.status === "pending" && r.can_decide : r.user_id === uid), [q.data, managerView, uid]);
  if (q.isPending) return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Đang kiểm tra yêu cầu bổ sung…" });
  if (q.error) return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { role: "alert", className: "flex flex-wrap items-center gap-2 text-xs text-destructive", children: [
    "Không đọc được yêu cầu bổ sung. ",
    /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", size: "sm", onClick: () => void q.refetch(), children: "Thử lại" })
  ] });
  if (!items.length) return managerView ? null : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Chưa có yêu cầu cập nhật bổ sung." });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", "aria-label": managerView ? "Duyệt bổ sung 3K" : "Yêu cầu bổ sung của tôi", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "flex items-center gap-2 text-sm font-semibold", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "h-4 w-4" }),
      managerView ? `Bổ sung 3K chờ duyệt (${items.length})` : "Yêu cầu bổ sung"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-2 sm:grid-cols-2", children: items.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border bg-card p-3 text-sm space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "min-w-0 break-words font-medium", children: [
          managerView && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            r.employee_name,
            " · "
          ] }),
          r.item_title
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: r.status === "rejected" ? "destructive" : "secondary", children: statusNames[r.status] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
        r.work_date.split("-").reverse().join("/"),
        " · ",
        r.kind === "checklist" ? `Checklist: ${r.proposed_steps?.filter(Boolean).length ?? 0}/${r.proposed_steps?.length ?? 0}` : `Đang ghi: ${r.current} → đề nghị: ${r.proposed_current}`
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs break-words", children: [
        "Lý do: ",
        r.reason
      ] }),
      r.review_comment && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
        "Phản hồi: ",
        r.review_comment
      ] }),
      managerView && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { size: "sm", onClick: () => {
          setPick({ row: r, approve: true });
          setComment("");
        }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "mr-1 h-4 w-4" }),
          "Duyệt"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { size: "sm", variant: "outline", onClick: () => {
          setPick({ row: r, approve: false });
          setComment("");
        }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "mr-1 h-4 w-4" }),
          "Từ chối"
        ] })
      ] })
    ] }, r.id)) }),
    pick && /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (v) => {
      if (!v && !action.isPending) setPick(null);
    }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { children: [
          pick.approve ? "Duyệt" : "Từ chối",
          " cập nhật bổ sung"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { children: [
          pick.row.employee_name,
          " · ",
          pick.row.item_title,
          ". Quyết định được lưu lịch sử; bản chốt gốc không thay đổi."
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Textarea,
        {
          "aria-label": "Ghi chú phản hồi",
          rows: 3,
          maxLength: 2e3,
          value: comment,
          onChange: (e) => setComment(e.target.value),
          placeholder: "Ghi chú cho nhân viên (không bắt buộc)…"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", disabled: action.isPending, onClick: () => setPick(null), children: "Hủy" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { disabled: action.isPending, onClick: () => action.mutate(), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "mr-1 h-4 w-4" }),
          "Xác nhận"
        ] })
      ] })
    ] }) })
  ] });
}
const SHEET = "max-h-[90dvh] max-w-lg grid-cols-[minmax(0,1fr)] overflow-y-auto max-md:left-0 max-md:right-0 max-md:top-auto max-md:bottom-0 max-md:translate-x-0 max-md:translate-y-0 max-md:w-full max-md:max-w-none max-md:rounded-b-none max-md:rounded-t-3xl max-md:p-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]";
const KEY = (uid) => `k3d-guide-seen-v2:${uid}`;
function useGuideOnce(uid) {
  const [open, setOpen] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (!uid) return;
    try {
      if (!localStorage.getItem(KEY(uid))) {
        setOpen(true);
        localStorage.setItem(KEY(uid), "1");
      }
    } catch {
    }
  }, [uid]);
  return [open, setOpen];
}
const K = [
  { k: "KG", name: "Mục tiêu lớn", text: "Cái đích có thời hạn riêng (2 tuần, 1 tháng, cả quý…). Đặt ở Mục tiêu KG, chia thành các KF (KF có thể đặt hạn) — khi lập việc 3K chọn KF để kết quả tự cộng dồn; KF sắp đến hạn tự hiện lên 3K.", ex: "Có 200 đại lý mới trước 31/12", cls: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200" },
  { k: "KF", name: "Việc làm hôm nay", text: "Mỗi dòng trong 3K là một KF — hành động cụ thể bạn làm trong ngày để tiến tới KG.", ex: "Gọi điện cho đại lý mới", cls: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200" },
  { k: "KPI", name: "Con số đo KF", text: "Cách đo xem KF đạt hay chưa: Xong/Chưa, Checklist, Số lượng, Tiền, Tỷ lệ %, Không vượt quá, Giảm xuống.", ex: "30 cuộc gọi", cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" }
];
const STEPS = [
  ["Trước 8h30", "Lập kế hoạch: liệt kê các việc (KF) hôm nay, mỗi việc có KPI. Chọn 1–3 việc ⭐ Trọng tâm (mũi khoan). Bắt buộc."],
  ["Trong ngày", "Có việc mới thì thêm — hệ thống tự gắn nhãn Phát sinh."],
  ["Cuối ngày", "Bấm từng việc, nhập kết quả thực tế (con số thật, không ước lượng). Hệ thống tự tính % — vượt chỉ tiêu được ghi nhận."],
  ["Trước 24h", "Cập nhật kết quả từng việc. Hệ thống tự chốt đúng 24h và lấy kết quả mới nhất. Việc chưa cập nhật ghi nhận 0/chưa cập nhật tùy cách đo."]
];
const NAMING = [
  ["Gọi data", "Gọi 30 data mới"],
  ["Xuất hoá đơn", "Xuất hoá đơn ngày 23/08"],
  ["Thu bill", "Thu 5 bill quá hạn"],
  ["Quay video", "Quay 2 video sản phẩm mới"],
  ["Làm báo cáo", "Nộp báo cáo doanh thu tuần cho trưởng phòng"]
];
const TERMS = [
  ["Đúng hạn", "Có ít nhất 1 việc lập trước 8h30."],
  ["Lập muộn", "Việc đầu tiên lập sau 8h30 — có kế hoạch nhưng không tính điểm đúng hạn."],
  ["Quá hạn chưa lập", "Đã qua 8h30, trong ngày vẫn chưa có việc nào."],
  ["Không lập", "Hết ngày vẫn không có việc nào."],
  ["Phát sinh", "Việc thêm sau 8h30."],
  ["Đã tự chốt", "Hệ thống lưu kết quả ngày lúc 24h. Không cần bấm chốt."],
  ["Tổng kết muộn", "Chốt sổ sau hạn."],
  ["Chưa cập nhật", "Việc chưa có kết quả tại thời điểm tự chốt được ghi nhận chưa cập nhật."],
  ["Ngày nghỉ", "Chủ nhật (hoặc theo lịch phòng) và ngày nghỉ phép đã duyệt — không tính."],
  ["Điểm kỷ luật", "Tỷ lệ ngày lập kế hoạch và tổng kết đúng hạn trong tháng."]
];
function K3Guide({ onClose }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (o) => !o && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: SHEET, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "3K là gì?" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "Mỗi ngày trả lời rõ: làm gì, đo bằng gì, đạt bao nhiêu. 3K không phải để ghi cho có — mà để làm việc rõ mục tiêu, rõ cách làm, rõ kết quả." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: K.map((x) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-3 rounded-xl border p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `flex h-9 w-12 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${x.cls}`, children: x.k }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: x.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: x.text }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs", children: [
            "Ví dụ: ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("i", { children: x.ex })
          ] })
        ] })
      ] }, x.k)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "Một ngày làm 3K" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "space-y-2", children: STEPS.map(([t, d], i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground", children: i + 1 }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
              t,
              ":"
            ] }),
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: d })
          ] })
        ] }, t)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "Hai trục phân loại" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-muted-foreground", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Mức độ quan trọng:" }),
          " ⭐ Trọng tâm (tối đa 3 việc/ngày) hoặc Bình thường."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-muted-foreground", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Mức độ khẩn cấp:" }),
          " Khẩn cấp · Cần sớm · Linh hoạt. Chọn độc lập với mức quan trọng. Mở Biểu đồ Oxy để xem 6 nhóm việc."
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "Đặt tên việc đúng" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-1 text-xs", children: NAMING.map(([bad, good]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-red-600", children: [
            "✗ ",
            bad
          ] }),
          " → ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-emerald-700 dark:text-emerald-400", children: [
            "✓ ",
            good
          ] })
        ] }, bad)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "Quy ước" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("dl", { className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs", children: TERMS.map(([t, d]) => /* @__PURE__ */ jsxRuntimeExports.jsxs(reactExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { className: "font-medium", children: t }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "text-muted-foreground", children: d })
        ] }, t)) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(DialogFooter, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "h-11 w-full sm:w-auto", onClick: onClose, children: "Đã hiểu" }) })
  ] }) });
}
function K3Daily({ marketing: mktProp = false }) {
  const uid = useAuth((s) => s.currentUserId) ?? "";
  const mq = useQuery({ queryKey: ["k3d-is-mkt", uid], queryFn: isMarketing, enabled: !!uid && !mktProp, staleTime: 10 * 6e4 });
  const marketing = mktProp || mq.data === true;
  const qc = useQueryClient();
  const today = vnToday$1();
  const [date, setDate] = reactExports.useState(today);
  const q = useQuery({ queryKey: k3dKeys.day(uid, uid, date), queryFn: () => readDay(null, date), enabled: !!uid, staleTime: 15e3 });
  const refresh = () => qc.invalidateQueries({ queryKey: ["k3d-day", uid] });
  const [form, setForm] = reactExports.useState(null);
  const [presetKr, setPresetKr] = reactExports.useState(null);
  const [upd, setUpd] = reactExports.useState(null);
  const [lateItem, setLateItem] = reactExports.useState(null);
  const [carrying, setCarrying] = reactExports.useState(false);
  const [guide, setGuide] = useGuideOnce(uid);
  const day = q.data;
  const classification = useMutation({ mutationFn: ({ id, importance, urgency }) => classifyItem(id, importance, urgency), onSuccess: () => {
    toast.success("Đã đổi phân loại");
    refresh();
  }, onError: (e) => toast.error(k3dErr(e)) });
  const closed = !!day?.closed_at || date < today;
  const editable = !!day && !closed;
  const canAdd = editable && date >= today && date <= addDays(today, 1);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-w-0 flex-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx(DateNav, { date, today, min: addDays(today, -7), max: addDays(today, 1), onChange: setDate }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", className: "h-auto shrink-0 rounded-2xl px-3 text-xs", onClick: () => setGuide(true), "aria-label": "Hướng dẫn 3K", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "h-4 w-4 sm:mr-1" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "max-sm:sr-only", children: "3K là gì?" })
      ] })
    ] }),
    q.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-8 text-center text-sm text-muted-foreground", children: "Đang tải 3K…" }),
    q.error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { role: "alert", className: "rounded-xl border p-4 text-sm text-destructive", children: [
      k3dErr(q.error),
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", size: "sm", onClick: () => q.refetch(), children: "Thử lại" })
    ] }),
    day && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DayStatus, { day }),
      date === today && day.carry.length > 0 && !closed && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => setCarrying(true), className: "flex w-full items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-left text-sm text-blue-900 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-100", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRightLeft, { className: "h-5 w-5 shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
            day.carry.length,
            " việc chưa xong"
          ] }),
          " từ hôm trước"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold", children: "Chuyển sang hôm nay" })
      ] }),
      canAdd && date === today && /* @__PURE__ */ jsxRuntimeExports.jsx(
        DueSoon,
        {
          krs: day.krs,
          linked: new Set(day.items.map((i) => i.kr_id).filter(Boolean)),
          today,
          onPick: (id) => {
            setPresetKr(id);
            setForm("new");
          }
        }
      ),
      editable && date === today && day.items.length > 0 && !day.items.some((i) => i.priority === "focus") && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex items-center gap-2 rounded-xl bg-violet-50 px-3 py-2 text-xs text-violet-800 dark:bg-violet-950 dark:text-violet-200", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "h-4 w-4" }),
        "Chưa có việc ⭐ Trọng tâm — chọn 1–3 việc quan trọng nhất hôm nay."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ItemViews, { items: day.items, onPick: (i) => editable ? i.work_date > today ? setForm(i) : setUpd(i) : setLateItem(i), onMove: editable && !classification.isPending ? (i, importance, urgency) => classification.mutate({ id: i.id, importance, urgency }) : void 0 }),
      !day.items.length && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground", children: canAdd ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        "Chưa có việc nào. Lập kế hoạch trước ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: vnTime(day.plan_due) }),
        " — qua giờ này mới lập sẽ tính ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Lập muộn" }),
        "."
      ] }) : "Ngày này không có việc." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sticky bottom-0 z-30 -mx-1 flex gap-2 rounded-2xl border bg-background/95 p-2 shadow-lg backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0 md:shadow-none", children: closed ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-1 items-center gap-2 text-sm text-muted-foreground", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "h-4 w-4" }),
        day.closed_at ? "Dữ liệu đã tự chốt · " + vnTime(day.closed_at) : "Đã hết ngày · chờ hệ thống lưu bản chốt",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs", children: "· Chạm vào việc để xin cập nhật bổ sung" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        canAdd && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { className: "h-11 flex-1 md:flex-none", onClick: () => {
          setPresetKr(null);
          setForm("new");
        }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "mr-1 h-4 w-4" }),
          "Thêm việc"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "self-center text-xs text-muted-foreground", children: "Kết quả được lưu ngay · Hệ thống tự chốt lúc 24h" })
      ] }) })
    ] }),
    day && date === today && /* @__PURE__ */ jsxRuntimeExports.jsx(MyMonth, {}),
    form && /* @__PURE__ */ jsxRuntimeExports.jsx(ItemForm, { item: form === "new" ? null : form, presetKr: form === "new" ? presetKr : null, date, krs: day?.krs ?? [], marketing, onClose: () => setForm(null), onSaved: refresh }),
    upd && /* @__PURE__ */ jsxRuntimeExports.jsx(UpdateSheet, { item: upd, onClose: () => setUpd(null), onEdit: () => {
      setForm(upd);
      setUpd(null);
    }, onSaved: refresh }),
    lateItem && /* @__PURE__ */ jsxRuntimeExports.jsx(K3LateRequestSheet, { item: lateItem, onClose: () => setLateItem(null) }),
    day && date < today && /* @__PURE__ */ jsxRuntimeExports.jsx(K3LateInbox, { date }),
    guide && /* @__PURE__ */ jsxRuntimeExports.jsx(K3Guide, { onClose: () => setGuide(false) }),
    carrying && day && /* @__PURE__ */ jsxRuntimeExports.jsx(CarrySheet, { items: day.carry, onClose: () => setCarrying(false), onSaved: refresh })
  ] });
}
function DueSoon({ krs, linked, today, onPick }) {
  const list = krs.filter((k) => k.due_date && k.pct < 100 && daysUntil(k.due_date, today) <= 3 && !linked.has(k.id)).sort((a, b) => a.due_date.localeCompare(b.due_date));
  if (!list.length) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-2xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-900 dark:bg-amber-950/40", "aria-label": "KF sắp đến hạn", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mb-2 flex items-center gap-1.5 text-sm font-semibold text-amber-900 dark:text-amber-100", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Flag, { className: "h-4 w-4" }),
      "Sắp đến hạn · bấm để thêm vào hôm nay"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-1.5", children: list.map((k) => {
      const d = dueInfo(k.due_date, k.pct, today);
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => onPick(k.id), className: "flex min-h-12 w-full items-center gap-2 rounded-xl bg-background px-3 py-2 text-left text-sm active:bg-muted", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4 shrink-0 text-primary" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block truncate font-medium", children: k.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "block truncate text-[11px] text-muted-foreground", children: [
            k.objective,
            " · ",
            Math.round(k.pct),
            "%"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium", DUE_TONE[d.tone]), children: d.label })
      ] }, k.id);
    }) })
  ] });
}
function DateNav({ date, today, min, max, onChange }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 rounded-2xl border bg-card p-1.5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", className: "h-10 w-10", "aria-label": "Ngày trước", disabled: !!min && date <= min, onClick: () => onChange(addDays(date, -1)), children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "flex-1 text-center text-sm font-semibold", onClick: () => onChange(today), children: dayLabel(date, today) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", className: "h-10 w-10", "aria-label": "Ngày sau", disabled: !!max && date >= max, onClick: () => onChange(addDays(date, 1)), children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, {}) })
  ] });
}
const TONE = { none: "text-muted-foreground", on_time: "text-emerald-700 dark:text-emerald-400", late: "text-amber-700 dark:text-amber-400" };
const PLAN_TONE = { off: TONE.none, pending: TONE.none, planned: TONE.on_time, late: TONE.late, overdue: "text-red-600 dark:text-red-400", missed: "text-red-600 dark:text-red-400" };
const CLOSE_TONE = { off: TONE.none, pending: TONE.none, on_time: TONE.on_time, late: TONE.late, missing: "text-red-600 dark:text-red-400" };
function DayStatus({ day }) {
  const plan = planState(day.first_planned_at, day.plan_due, day.obligated);
  const close = closeState(day.closed_at, day.close_due, day.obligated);
  const done = day.items.filter((i) => i.pct >= 100).length;
  const avg = day.items.length ? Math.round(day.items.reduce((s, i) => s + Math.min(i.pct, 100), 0) / day.items.length) : 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border bg-card p-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-end justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-2xl font-bold tabular-nums", children: [
        done,
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-base font-medium text-muted-foreground", children: [
          "/",
          day.items.length,
          " việc xong"
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-semibold tabular-nums", children: [
        avg,
        "%"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 h-2 overflow-hidden rounded-full bg-muted", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: cn("h-full rounded-full", avg >= 100 ? "bg-emerald-500" : "bg-primary"), style: { width: `${avg}%` } }) }),
    !day.obligated && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs text-muted-foreground", children: "Ngày nghỉ theo lịch phòng — không bắt buộc lập 3K." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 grid grid-cols-2 gap-2 text-xs", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: cn("flex items-center gap-1.5", PLAN_TONE[plan]), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "h-3.5 w-3.5 shrink-0" }),
        plan === "pending" ? `Lập trước ${vnTime(day.plan_due)}` : plan === "planned" || plan === "late" ? `${PLAN_STATE[plan]} · ${vnTime(day.first_planned_at)}` : PLAN_STATE[plan]
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: cn("flex items-center gap-1.5", CLOSE_TONE[close]), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "h-3.5 w-3.5 shrink-0" }),
        close === "pending" ? `Tổng kết trước ${day.config.close_by === "24:00" ? "24h" : day.config.close_by}` : day.closed_at ? `${CLOSE_STATE[close]} · ${vnTime(day.closed_at)}` : CLOSE_STATE[close]
      ] })
    ] }),
    day.note && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-2 rounded-lg bg-muted/60 px-2.5 py-2 text-xs", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "Tổng kết:" }),
      " ",
      day.note
    ] })
  ] });
}
function ItemList({ items, onPick }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: sortItems(items).map((i) => {
    const p = URGENCY[urgencyOf(i)];
    const done = i.pct >= 100;
    const st = ITEM_STATUS[itemStatus(i)];
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => onPick?.(i),
        disabled: !onPick,
        className: cn(
          "w-full rounded-2xl border bg-card p-3 text-left transition-colors enabled:hover:border-primary/50 disabled:cursor-default",
          i.priority === "focus" && "border-violet-300 bg-violet-50/60 ring-1 ring-violet-200 dark:border-violet-800 dark:bg-violet-950/40 dark:ring-violet-900"
        ),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2.5", children: [
          done ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "mt-0.5 h-5 w-5 shrink-0 text-emerald-500" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Circle, { className: "mt-0.5 h-5 w-5 shrink-0 text-muted-foreground/50" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: cn("font-medium leading-snug", done && "text-muted-foreground line-through decoration-1"), children: i.title }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5 flex flex-wrap items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("rounded-full border px-2 py-0.5 text-[11px] font-medium", p.chip), children: p.label }),
              i.priority === "focus" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("rounded-full border px-2 py-0.5 text-[11px] font-medium", PRIORITIES.focus.chip), children: "⭐ Trọng tâm" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("text-[11px] font-medium", st.cls), children: st.label }),
              i.late_added && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full border border-amber-300 px-2 py-0.5 text-[11px] text-amber-700 dark:text-amber-400", children: "Phát sinh" }),
              i.kr_title && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "max-w-[160px] truncate rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-200", children: [
                "↗ ",
                i.kr_title
              ] }),
              i.carried_from && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground", children: "Từ hôm trước" }),
              i.carried_to && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground", children: "Đã chuyển sang ngày sau" })
            ] }),
            i.note && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1.5 line-clamp-2 text-xs text-muted-foreground", children: i.note }),
            (i.vn || i.gb) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1.5 space-y-0.5 rounded-lg bg-amber-50 px-2 py-1.5 text-[11px] text-amber-900 dark:bg-amber-950/60 dark:text-amber-100", children: [
              i.vn && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "VN:" }),
                " ",
                i.vn
              ] }),
              i.gb && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "GB:" }),
                " ",
                i.gb
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-20 shrink-0 text-right", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: cn("text-xs font-semibold tabular-nums", i.pct > 100 && "text-violet-600"), children: i.kind === "done" ? done ? "Xong" : "Chưa" : `${Math.round(i.pct)}%` }),
            i.kind !== "done" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-0.5 truncate text-[11px] tabular-nums text-muted-foreground", children: resultText(i) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: cn("h-full rounded-full", done ? "bg-emerald-500" : "bg-primary"), style: { width: `${Math.min(i.pct, 100)}%` } }) })
          ] })
        ] })
      },
      i.id
    );
  }) });
}
const OXY_COLS = ["high", "medium", "low"];
const OXY_CELL = {
  "focus-high": { no: 1, name: "Làm ngay", hint: "Quan trọng và gấp — xử lý đầu tiên.", badge: "bg-red-600 text-white", edge: "border-t-red-500" },
  "focus-medium": { no: 2, name: "Làm sớm", hint: "Quan trọng — làm ngay sau nhóm 1.", badge: "bg-orange-500 text-white", edge: "border-t-orange-400" },
  "focus-low": { no: 3, name: "Đầu tư", hint: "Quan trọng, chưa gấp — giữ giờ cố định để làm.", badge: "bg-violet-600 text-white", edge: "border-t-violet-500" },
  "normal-high": { no: 4, name: "Xử lý gọn", hint: "Gấp nhưng không trọng tâm — làm nhanh hoặc nhờ hỗ trợ.", badge: "bg-amber-500 text-white", edge: "border-t-amber-400" },
  "normal-medium": { no: 5, name: "Xếp sau", hint: "Làm khi xong việc trọng tâm.", badge: "bg-sky-500 text-white", edge: "border-t-sky-400" },
  "normal-low": { no: 6, name: "Khi rảnh", hint: "Không gấp, không trọng tâm.", badge: "bg-slate-400 text-white", edge: "border-t-slate-300" }
};
function OxyTip({ items }) {
  if (!items.length) return null;
  const open = (imp, u) => matrixItems(items, imp, u).filter((i) => i.pct < 100).length;
  const focus = items.filter((i) => i.priority === "focus").length;
  const tip = !focus ? "Chưa có việc Trọng tâm — chọn 1–3 việc quan trọng nhất." : open("focus", "high") ? `Còn ${open("focus", "high")} việc ở ô 1 — làm trước.` : matrixItems(items, "normal", "high").length > focus ? "Nhiều việc gấp nhưng không trọng tâm — làm gọn hoặc nhờ hỗ trợ." : "Làm theo thứ tự ô 1 → 6.";
  return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs text-muted-foreground", children: tip });
}
function ItemViews({ items, onPick, onMove }) {
  const [view, setView] = reactExports.useState("list");
  const [dragId, setDragId] = reactExports.useState(null);
  const [selectedId, setSelectedId] = reactExports.useState(null);
  const [viewId, setViewId] = reactExports.useState(null);
  const viewing = items.find((i) => i.id === viewId);
  const open = (i) => onPick ? onPick(i) : setViewId(i.id);
  const selected = items.find((i) => i.id === selectedId);
  const move = (i, importance, urgency) => {
    if (importanceOf(i.priority) !== importance || urgencyOf(i) !== urgency) onMove?.(i, importance, urgency);
    setDragId(null);
    setSelectedId(null);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-1 rounded-xl bg-muted p-1", role: "group", "aria-label": "Chế độ xem 3K", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: view === "list" ? "secondary" : "ghost", "aria-pressed": view === "list", onClick: () => setView("list"), children: "Danh sách" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: view === "matrix" ? "secondary" : "ghost", "aria-pressed": view === "matrix", onClick: () => setView("matrix"), children: "Biểu đồ Oxy" })
    ] }),
    view === "list" ? /* @__PURE__ */ jsxRuntimeExports.jsx(ItemList, { items, onPick }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "@container space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(OxyTip, { items }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-[1.25rem_repeat(3,minmax(0,1fr))] gap-1.5 @lg:grid-cols-[1.5rem_repeat(3,minmax(0,1fr))] @lg:gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", {}),
        OXY_COLS.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "truncate text-center text-[11px] font-medium text-muted-foreground @lg:text-xs", children: [
          URGENCY[u].label,
          u === "high" && " ⚡"
        ] }, u)),
        ["focus", "normal"].map((importance) => [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "flex items-center justify-center text-[11px] font-medium text-muted-foreground [writing-mode:vertical-rl] rotate-180 @lg:text-xs", children: importance === "focus" ? "⭐ Trọng tâm" : "Bình thường" }, importance + "-label"),
          ...OXY_COLS.map((urgency) => {
            const meta = OXY_CELL[`${importance}-${urgency}`];
            const cell = matrixItems(items, importance, urgency);
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "section",
              {
                "aria-label": `${meta.no}. ${meta.name}`,
                title: meta.hint,
                className: cn("flex min-h-24 min-w-0 flex-col rounded-lg border border-t-[3px] bg-card p-1.5 @lg:min-h-28 @lg:p-2", cell.length ? meta.edge : "border-dashed border-t-muted-foreground/20 bg-transparent", dragId && onMove && "border-primary/40"),
                onDragOver: (e) => {
                  if (dragId && onMove) e.preventDefault();
                },
                onDrop: (e) => {
                  if (!onMove || !dragId) return;
                  e.preventDefault();
                  const i = items.find((x) => x.id === dragId);
                  if (i) move(i, importance, urgency);
                },
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white @lg:h-5 @lg:w-5 @lg:text-[11px]", cell.length ? meta.badge : "bg-muted-foreground/30"), children: meta.no }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: cn("min-w-0 flex-1 truncate text-[11px] font-semibold @lg:text-xs", !cell.length && "font-medium text-muted-foreground"), children: meta.name }),
                    cell.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "shrink-0 text-[11px] font-semibold tabular-nums text-muted-foreground", children: cell.length })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-1 min-w-0 space-y-0.5", children: cell.map((i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { draggable: !!onMove, onDragStart: (e) => {
                    e.dataTransfer.setData("text/plain", i.id);
                    e.dataTransfer.effectAllowed = "move";
                    setDragId(i.id);
                  }, onDragEnd: () => setDragId(null), className: "flex min-w-0 items-center rounded hover:bg-muted/60", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", title: `${i.title} · ${Math.round(i.pct)}%`, onClick: () => open(i), className: "flex min-w-0 flex-1 items-center gap-1 py-0.5 pl-0.5 text-left text-[11px] leading-tight @lg:text-xs", children: [
                      i.pct >= 100 ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-3 w-3 shrink-0 text-emerald-500", "aria-hidden": true }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Circle, { className: "h-3 w-3 shrink-0 text-muted-foreground/40", "aria-hidden": true }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("min-w-0 flex-1 truncate", i.pct >= 100 && "text-muted-foreground"), children: i.title }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "hidden shrink-0 tabular-nums text-muted-foreground @lg:inline", children: [
                        Math.round(i.pct),
                        "%"
                      ] })
                    ] }),
                    onMove && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", "aria-label": "Đổi nhóm", className: "shrink-0 p-0.5 text-muted-foreground/60 hover:text-primary", onClick: () => setSelectedId(i.id), children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRightLeft, { className: "h-3 w-3" }) })
                  ] }, i.id)) })
                ]
              },
              importance + urgency
            );
          })
        ])
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-muted-foreground", children: [
        "Ô 1 → 6 là thứ tự nên làm. Bấm vào việc để mở",
        onMove ? ", ⇄ hoặc kéo thả để đổi ô" : "",
        "."
      ] })
    ] }),
    viewing && /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (o) => {
      if (!o) setViewId(null);
    }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: SHEET, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Chi tiết việc" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { children: [
          OXY_CELL[`${importanceOf(viewing.priority)}-${urgencyOf(viewing)}`].no,
          ". ",
          OXY_CELL[`${importanceOf(viewing.priority)}-${urgencyOf(viewing)}`].name
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ItemList, { items: [viewing] })
    ] }) }),
    selected && onMove && /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (o) => {
      if (!o) setSelectedId(null);
    }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: SHEET, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Đổi nhóm công việc" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: selected.title })
      ] }),
      ["focus", "normal"].map((importance) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold", children: importance === "focus" ? "⭐ Trọng tâm" : "Bình thường" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2", children: OXY_COLS.map((urgency) => /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", className: cn("min-h-11 whitespace-normal px-1 text-xs", URGENCY[urgency].chip), onClick: () => move(selected, importance, urgency), children: URGENCY[urgency].label }, urgency)) })
      ] }, importance))
    ] }) })
  ] });
}
function Chips({ value, options, onChange, label, className }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { role: "radiogroup", "aria-label": label, className: cn("flex flex-wrap gap-1.5", className), children: options.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    "button",
    {
      type: "button",
      role: "radio",
      "aria-checked": value === o.key,
      onClick: () => onChange(o.key),
      className: cn("min-h-9 rounded-full border px-3 text-sm transition-colors", value === o.key ? o.cls ?? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground"),
      children: o.label
    },
    o.key
  )) });
}
function ItemForm({ item: item2, presetKr = null, date, krs, marketing, onClose, onSaved }) {
  const preset = !item2 && presetKr ? krs.find((k) => k.id === presetKr) ?? null : null;
  const [krId, setKrId] = reactExports.useState(item2?.kr_id ?? preset?.id ?? null);
  const kf = krs.find((k) => k.id === krId) ?? null;
  const [title, setTitle] = reactExports.useState(item2?.title ?? preset?.title ?? "");
  const [importance, setImportance] = reactExports.useState(item2 ? importanceOf(item2.priority) : "normal");
  const [urgency, setUrgency] = reactExports.useState(item2 ? urgencyOf(item2) : preset ? "high" : "medium");
  const [kind, setKind] = reactExports.useState(item2?.kind ?? preset?.kind ?? "done");
  const [start, setStart] = reactExports.useState(item2 && needsStart(item2.kind) ? String(item2.start_value) : "");
  const [target, setTarget] = reactExports.useState(item2 && item2.kind !== "done" && item2.kind !== "checklist" ? String(item2.target) : "");
  const [unit, setUnit] = reactExports.useState(item2?.unit ?? preset?.unit ?? "");
  const [steps, setSteps] = reactExports.useState(item2?.steps.length ? item2.steps.map((x) => x.t) : ["", ""]);
  const [confirmDel, setConfirmDel] = reactExports.useState(false);
  const cleanSteps = steps.map((x) => x.trim()).filter(Boolean);
  const m = useMutation({
    mutationFn: () => saveItem({
      id: item2?.id ?? null,
      date,
      title,
      kind,
      priority: legacyPriority(importance, urgency),
      urgency,
      unit,
      steps: cleanSteps,
      krId,
      start: needsStart(kind) ? Number(start) : 0,
      target: kind === "done" || kind === "checklist" ? null : Number(target)
    }),
    onSuccess: () => {
      toast.success(item2 ? "Đã lưu việc" : "Đã thêm việc");
      onSaved();
      onClose();
    },
    onError: (e) => toast.error(k3dErr(e))
  });
  const del = useMutation({ mutationFn: () => deleteItem(item2.id), onSuccess: () => {
    toast.success("Đã xoá việc");
    onSaved();
    onClose();
  }, onError: (e) => toast.error(k3dErr(e)) });
  const valid = title.trim().length > 0 && (kind === "done" || (kind === "checklist" ? cleanSteps.length > 0 && cleanSteps.length <= 20 : target.trim() !== "" && (!needsStart(kind) || start.trim() !== "")));
  const setStep = (i, v) => setSteps((s) => s.map((x, j) => j === i ? v : x));
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (o) => !o && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: SHEET, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: item2 ? "Sửa việc" : "Thêm việc" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "Làm gì · đo bằng gì · phân loại" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "space-y-4", onSubmit: (e) => {
      e.preventDefault();
      if (valid) m.mutate();
    }, children: [
      krs.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { htmlFor: "k3d-kf", children: [
          "Thuộc KF nào? ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-normal text-muted-foreground", children: "· từ Mục tiêu KG" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { id: "k3d-kf", value: krId ?? "", className: "h-11 w-full rounded-xl border bg-background px-3 text-sm", onChange: (e) => {
          const k = krs.find((x) => x.id === e.target.value) ?? null;
          setKrId(k?.id ?? null);
          if (k) {
            setTitle(k.title);
            setKind(k.kind);
            setUnit(k.unit ?? "");
            setStart(k.kind === "decrease" ? String(k.current) : "");
            setTarget("");
          }
        }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "— Không thuộc KF nào —" }),
          [...new Set(krs.map((k) => k.objective))].map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx("optgroup", { label: `KG: ${o}`, children: krs.filter((k) => k.objective === o).map((k) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: k.id, children: [
            k.is_focus ? "⭐ " : "",
            k.title,
            " (",
            fmtValue(k.kind, k.current, k.unit),
            " / ",
            fmtValue(k.kind, k.target, k.unit),
            ")",
            k.due_date ? ` · hạn ${fmtDay(k.due_date)}` : ""
          ] }, k.id)) }, o))
        ] }),
        kf && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-blue-700 dark:text-blue-400", children: [
          CUMULATIVE_KINDS.includes(kf.kind) ? "Kết quả hôm nay sẽ tự cộng vào KF." : "KF này cập nhật số trong Mục tiêu KG.",
          kf.due_date ? ` Hạn KF: ${fmtDay(kf.due_date)}.` : ""
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { htmlFor: "k3d-title", children: [
          "Làm gì? ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-normal text-muted-foreground", children: "· KF" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "k3d-title", autoFocus: true, value: title, maxLength: 300, onChange: (e) => setTitle(e.target.value), placeholder: "VD: Gọi 30 khách cũ khu vực Hà Nội", className: "h-11" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-muted-foreground", children: "Ghi rõ làm gì, bao nhiêu: ✗ “Gọi data” → ✓ “Gọi 30 data mới”." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 rounded-xl border p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Mức độ quan trọng" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Chips, { label: "Mức độ quan trọng", value: importance, onChange: setImportance, options: [{ key: "focus", label: "⭐ Trọng tâm", cls: PRIORITIES.focus.chip }, { key: "normal", label: "Bình thường" }] }),
          importance === "focus" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Tối đa 3 việc Trọng tâm mỗi ngày." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Mức độ khẩn cấp" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Chips, { label: "Mức độ khẩn cấp", value: urgency, onChange: setUrgency, options: [...URGENCY_ORDER].reverse().map((key) => ({ key, label: URGENCY[key].label, cls: URGENCY[key].chip })) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
            URGENCY[urgency].hint,
            "."
          ] })
        ] })
      ] }),
      kf ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "rounded-xl bg-muted/60 px-3 py-2 text-sm", children: [
        "Đo bằng: ",
        /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
          KINDS[kind].icon,
          " ",
          KINDS[kind].label
        ] }),
        unit ? ` · ${unit}` : "",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: "— theo KF" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { children: [
          "Đo bằng gì? ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-normal text-muted-foreground", children: "· KPI" })
        ] }),
        marketing ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5", "aria-label": "Chỉ số nhanh", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "shrink-0 self-center text-[11px] text-muted-foreground", children: "Nhanh:" }),
            QUICK_METRICS.map((q) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                className: "min-h-8 shrink-0 rounded-full bg-muted px-2.5 text-xs font-medium hover:bg-primary/10",
                onClick: () => {
                  setKind(q.kind);
                  setUnit(q.unit);
                  if (!title.trim()) setTitle(q.title);
                },
                children: q.label
              },
              q.label
            ))
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { role: "radiogroup", "aria-label": "Đo lường", className: "space-y-1.5", children: [
            KIND_GROUPS.map((g) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground", children: g.label }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: cn("grid gap-1.5", g.kinds.length === 3 ? "grid-cols-3" : "grid-cols-2"), children: g.kinds.map((k) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  role: "radio",
                  "aria-checked": kind === k,
                  onClick: () => setKind(k),
                  className: cn("rounded-xl border p-2 text-left transition-colors", kind === k ? "border-primary bg-primary/10 ring-1 ring-primary" : "bg-background hover:border-primary/40"),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "block text-[13px] font-medium leading-tight", children: [
                      KINDS[k].icon,
                      " ",
                      k === "max" ? "Chi phí / Tối đa" : KINDS[k].label
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mt-0.5 block truncate text-[10px] text-muted-foreground", children: MKT_EXAMPLES[k] ?? KINDS[k].example })
                  ]
                },
                k
              )) })
            ] }, g.label)),
            kind === "decrease" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Việc cũ đo kiểu “Giảm xuống” — nên đổi sang “Chi phí / Không vượt quá”." })
          ] })
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { role: "radiogroup", "aria-label": "Đo lường", className: "grid grid-cols-2 gap-1.5", children: KIND_ORDER.map((k) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": kind === k,
            onClick: () => setKind(k),
            className: cn("rounded-xl border p-2 text-left transition-colors", kind === k ? "border-primary bg-primary/10 ring-1 ring-primary" : "bg-background hover:border-primary/40"),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "block text-sm font-medium", children: [
                KINDS[k].icon,
                " ",
                KINDS[k].label
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block truncate text-[11px] text-muted-foreground", children: KINDS[k].example })
            ]
          },
          k
        )) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
          KINDS[kind].hint,
          "."
        ] })
      ] }),
      kind === "checklist" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Các bước" }),
        steps.map((x, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: x, maxLength: 200, onChange: (e) => setStep(i, e.target.value), placeholder: `Bước ${i + 1}`, className: "h-10", "aria-label": `Bước ${i + 1}` }),
          steps.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "ghost", size: "icon", className: "h-10 w-10 shrink-0", "aria-label": "Bỏ bước", onClick: () => setSteps((s) => s.filter((_, j) => j !== i)), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" }) })
        ] }, i)),
        steps.length < 20 && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "button", variant: "outline", size: "sm", onClick: () => setSteps((s) => [...s, ""]), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "mr-1 h-4 w-4" }),
          "Thêm bước"
        ] })
      ] }),
      kind !== "done" && kind !== "checklist" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
        needsStart(kind) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3d-start", children: "Hiện tại" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "k3d-start", inputMode: "decimal", type: "number", step: "any", value: start, onChange: (e) => setStart(e.target.value), className: "h-11" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3d-target", children: kf ? "Chỉ tiêu hôm nay" : KINDS[kind].target }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "k3d-target", inputMode: "decimal", type: "number", min: 0, step: "any", value: target, onChange: (e) => setTarget(e.target.value), className: "h-11" })
        ] }),
        hasUnit(kind) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3d-unit", children: "Đơn vị" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "k3d-unit", list: "k3d-units", readOnly: !!kf, value: unit, maxLength: 40, placeholder: "bài, khách, lỗi…", onChange: (e) => setUnit(e.target.value), className: "h-11" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("datalist", { id: "k3d-units", children: UNIT_SUGGESTIONS.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: u }, u)) })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { className: "gap-2 max-md:flex-row", children: [
        item2 && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "button", variant: "ghost", className: "text-destructive max-md:flex-1", onClick: () => setConfirmDel(true), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "mr-1 h-4 w-4" }),
          "Xoá"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "submit", className: "h-11 max-md:flex-[2]", disabled: !valid || m.isPending, children: m.isPending ? "Đang lưu…" : item2 ? "Lưu" : "Thêm việc" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialog, { open: confirmDel, onOpenChange: setConfirmDel, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogContent, { className: "max-md:w-[calc(100%-2rem)] max-md:rounded-3xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogTitle, { children: "Xoá việc này?" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogDescription, { children: [
          "“",
          item2?.title,
          "” sẽ bị xoá khỏi ngày."
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogCancel, { children: "Huỷ" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogAction, { onClick: () => del.mutate(), className: "bg-destructive text-destructive-foreground", children: "Xoá" })
      ] })
    ] }) })
  ] }) });
}
function UpdateSheet({ item: item2, onClose, onEdit, onSaved }) {
  const capped = item2.kind === "max" || item2.kind === "budget";
  const [value, setValue] = reactExports.useState(capped && !item2.result_at ? "" : String(item2.current));
  const [note, setNote] = reactExports.useState(item2.note ?? "");
  const [ticks, setTicks] = reactExports.useState(item2.steps.map((x) => !!x.d));
  const done = () => {
    toast.success("Đã cập nhật");
    onSaved();
    onClose();
  };
  const m = useMutation({ mutationFn: (v) => updateItem(item2.id, v, note), onSuccess: done, onError: (e) => toast.error(k3dErr(e)) });
  const chk = useMutation({ mutationFn: () => checkItem(item2.id, ticks, note), onSuccess: done, onError: (e) => toast.error(k3dErr(e)) });
  const p = URGENCY[urgencyOf(item2)];
  const unitLabel = item2.unit ? ` (${item2.unit})` : item2.kind === "money" || item2.kind === "budget" ? " (đ)" : item2.kind === "percent" ? " (%)" : item2.kind === "ratio" ? " (x)" : "";
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (o) => !o && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: SHEET, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { className: "pr-6 text-left leading-snug", children: item2.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { className: "text-left", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: cn("mr-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium", p.chip), children: [
          item2.priority === "focus" ? "⭐ Trọng tâm · " : "Bình thường · ",
          p.label
        ] }),
        KINDS[item2.kind].icon,
        " ",
        targetText(item2)
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
      item2.kind === "done" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: item2.current >= 1 ? "outline" : "secondary", className: "h-12", disabled: m.isPending, onClick: () => m.mutate(0), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Circle, { className: "mr-1 h-4 w-4" }),
          "Chưa xong"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { className: "h-12 bg-emerald-600 hover:bg-emerald-700", disabled: m.isPending, onClick: () => m.mutate(1), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "mr-1 h-4 w-4" }),
          "Đã xong"
        ] })
      ] }),
      item2.kind === "checklist" && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-1.5", children: item2.steps.map((x, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", className: "h-5 w-5", checked: ticks[i], onChange: () => setTicks((t) => t.map((v, j) => j === i ? !v : v)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("text-sm", ticks[i] && "text-muted-foreground line-through"), children: x.t })
      ] }, i)) }),
      item2.kind !== "done" && item2.kind !== "checklist" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Label, { htmlFor: "k3d-val", children: [
          item2.kind === "budget" ? "Đã chi" : item2.kind === "max" || item2.kind === "ratio" ? "Thực tế" : "Đạt được",
          unitLabel
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "k3d-val", autoFocus: true, type: "number", min: 0, inputMode: "decimal", step: "any", value, onChange: (e) => setValue(e.target.value), className: "h-12 text-lg" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: item2.kind === "budget" ? "Nhập số tiền đã chi trong ngày — không vượt ngân sách là đạt." : item2.kind === "max" ? "Nhập số thực tế — không vượt mức tối đa là đạt." : item2.kind === "ratio" ? "Nhập chỉ số mới nhất (lấy từ báo cáo, không ước lượng)." : "Nhập tổng đạt được trong ngày (con số thật, không ước lượng)." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3d-note", children: "Ghi chú / vướng mắc" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { id: "k3d-note", rows: 2, maxLength: 2e3, value: note, onChange: (e) => setNote(e.target.value), placeholder: "Không bắt buộc" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { className: "gap-2 max-md:flex-row", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "ghost", className: "max-md:flex-1", onClick: onEdit, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "mr-1 h-4 w-4" }),
        "Sửa việc"
      ] }),
      item2.kind === "checklist" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "h-11 max-md:flex-[2]", disabled: chk.isPending, onClick: () => chk.mutate(), children: chk.isPending ? "Đang lưu…" : "Lưu" }) : item2.kind !== "done" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { className: "h-11 max-md:flex-[2]", disabled: value.trim() === "" || m.isPending, onClick: () => m.mutate(Number(value)), children: m.isPending ? "Đang lưu…" : "Lưu kết quả" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", className: "h-11 max-md:flex-[2]", disabled: m.isPending, onClick: () => m.mutate(item2.current), children: "Lưu ghi chú" })
    ] })
  ] }) });
}
function CarrySheet({ items, onClose, onSaved }) {
  const [sel, setSel] = reactExports.useState(() => new Set(items.map((i) => i.id)));
  reactExports.useEffect(() => {
    setSel(new Set(items.map((i) => i.id)));
  }, [items]);
  const m = useMutation({ mutationFn: () => carryItems([...sel]), onSuccess: (n2) => {
    toast.success(`Đã chuyển ${n2} việc sang hôm nay`);
    onSaved();
    onClose();
  }, onError: (e) => toast.error(k3dErr(e)) });
  const toggle = (id) => setSel((s) => {
    const x = new Set(s);
    if (x.has(id)) x.delete(id);
    else x.add(id);
    return x;
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (o) => !o && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: SHEET, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Chuyển việc chưa xong" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "Chọn việc muốn làm tiếp hôm nay. Kết quả đang có được giữ nguyên." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: items.map((i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "flex cursor-pointer items-start gap-3 rounded-xl border p-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", className: "mt-1 h-4 w-4", checked: sel.has(i.id), onChange: () => toggle(i.id) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-sm font-medium", children: i.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
          i.work_date.split("-").reverse().join("/"),
          " · ",
          i.priority === "focus" ? "Trọng tâm" : "Bình thường",
          " · ",
          URGENCY[urgencyOf(i)].label,
          " · ",
          Math.round(i.pct),
          "%"
        ] })
      ] })
    ] }, i.id)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(DialogFooter, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { className: "h-11 w-full sm:w-auto", disabled: !sel.size || m.isPending, onClick: () => m.mutate(), children: [
      "Chuyển ",
      sel.size,
      " việc"
    ] }) })
  ] }) });
}
const daysText = (d) => WEEKDAYS.filter((w) => d.includes(w.v)).map((w) => w.l).join(", ");
function K3ConfigSheet({ onClose }) {
  const uid = useAuth((s) => s.currentUserId) ?? "";
  const q = useQuery({ queryKey: k3dKeys.config(uid), queryFn: readConfig, enabled: !!uid });
  const [edit, setEdit] = reactExports.useState(null);
  const data = q.data;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (o) => !o && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: SHEET, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Cài đặt giờ 3K" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "Mỗi phòng/khối có thể đặt giờ riêng. Phòng chưa cài sẽ theo khối, khối chưa cài theo mặc định." })
    ] }),
    q.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-6 text-center text-sm text-muted-foreground", children: "Đang tải…" }),
    q.error && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive", children: k3dErr(q.error) }),
    data && !edit && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
      data.rows.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2 rounded-xl border p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: r.unit_name ?? r.unit_id }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
            "Lập trước ",
            r.plan_by,
            " · Chốt trước ",
            r.close_by === "24:00" ? "24h" : r.close_by
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
            "Ngày làm: ",
            daysText(r.work_days),
            " · Áp dụng từ ",
            r.start_from.split("-").reverse().join("/")
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
            "Nhắc: ",
            [r.remind_plan && `lập ${r.remind_plan}`, r.remind_close.length && `tổng kết ${r.remind_close.join(", ")}`].filter(Boolean).join(" · ") || "không nhắc"
          ] })
        ] }),
        data.can_edit && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", "aria-label": "Sửa", onClick: () => setEdit(r), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "h-4 w-4" }) })
      ] }, r.unit_id)),
      data.can_edit && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", className: "w-full", onClick: () => {
        const d = data.rows.find((r) => r.unit_id === "default");
        setEdit({ ...d, unit_id: "", unit_name: "" });
      }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "mr-1 h-4 w-4" }),
        "Cài riêng cho một phòng/khối"
      ] }),
      !data.can_edit && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Chỉ người có quyền cấu hình 3K mới sửa được." })
    ] }),
    data && edit && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ConfigForm,
      {
        row: edit,
        units: data.units.filter((u) => edit.unit_id || !data.rows.some((r) => r.unit_id === u.id)),
        onDone: () => setEdit(null)
      }
    )
  ] }) });
}
function ConfigForm({ row, units, onDone }) {
  const uid = useAuth((s) => s.currentUserId) ?? "";
  const qc = useQueryClient();
  const [r, setR] = reactExports.useState({ ...row, remind_close: [...row.remind_close] });
  const set = (k, v) => setR((x) => ({ ...x, [k]: v }));
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: k3dKeys.config(uid) });
    void qc.invalidateQueries({ queryKey: ["k3d-day"] });
    void qc.invalidateQueries({ queryKey: ["k3d-team"] });
    void qc.invalidateQueries({ queryKey: ["k3d-month"] });
  };
  const save = useMutation({ mutationFn: () => saveConfig({ ...r, close_by: "24:00" }), onSuccess: () => {
    toast.success("Đã lưu giờ 3K");
    refresh();
    onDone();
  }, onError: (e) => toast.error(k3dErr(e)) });
  const del = useMutation({ mutationFn: () => deleteConfig(r.unit_id), onSuccess: () => {
    toast.success("Đã bỏ cài riêng — phòng sẽ theo cấp trên");
    refresh();
    onDone();
  }, onError: (e) => toast.error(k3dErr(e)) });
  const isNew = !row.unit_id;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "space-y-4", onSubmit: (e) => {
    e.preventDefault();
    if (r.unit_id) save.mutate();
  }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Phòng / khối" }),
      isNew ? /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { className: "h-11 w-full rounded-xl border bg-background px-3 text-sm", value: r.unit_id, onChange: (e) => set("unit_id", e.target.value), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "— Chọn —" }),
        units.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: u.id, children: u.name }, u.id))
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold", children: row.unit_name })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "cfg-plan", children: "Hạn lập kế hoạch" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "cfg-plan", type: "time", value: r.plan_by, onChange: (e) => set("plan_by", e.target.value), className: "h-11" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Chốt sổ cuối ngày" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-lg border bg-muted/40 p-3 text-sm", children: "Hệ thống tự chốt lúc 24h Việt Nam. Nhân viên không cần thao tác. Cập nhật muộn phải được Lead duyệt." })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Ngày làm việc" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: WEEKDAYS.map((w) => {
        const on = r.work_days.includes(w.v);
        return /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            "aria-pressed": on,
            onClick: () => set("work_days", on ? r.work_days.filter((x) => x !== w.v) : [...r.work_days, w.v].sort()),
            className: cn("h-10 w-11 rounded-xl border text-sm", on ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground"),
            children: w.l
          },
          w.v
        );
      }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "cfg-rp", children: "Nhắc lập lúc" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "cfg-rp", type: "time", value: r.remind_plan ?? "", onChange: (e) => set("remind_plan", e.target.value || null), className: "h-11" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "cfg-start", children: "Áp dụng từ ngày" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { id: "cfg-start", type: "date", value: r.start_from, onChange: (e) => set("start_from", e.target.value), className: "h-11" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Nhắc cập nhật việc còn thiếu (tối đa 3 lần)" }),
      r.remind_close.map((t, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "time", value: t, onChange: (e) => set("remind_close", r.remind_close.map((x, j) => j === i ? e.target.value : x)), className: "h-10", "aria-label": `Nhắc cập nhật lần ${i + 1}` }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "ghost", size: "icon", className: "h-10 w-10 shrink-0", "aria-label": "Bỏ", onClick: () => set("remind_close", r.remind_close.filter((_, j) => j !== i)), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" }) })
      ] }, i)),
      r.remind_close.length < 3 && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { type: "button", variant: "outline", size: "sm", onClick: () => set("remind_close", [...r.remind_close, "17:30"]), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "mr-1 h-4 w-4" }),
        "Thêm giờ nhắc"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { className: "gap-2 max-md:flex-row", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "ghost", className: "max-md:flex-1", onClick: onDone, children: "Huỷ" }),
      !isNew && row.unit_id !== "default" && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", variant: "ghost", className: "text-destructive max-md:flex-1", disabled: del.isPending, onClick: () => del.mutate(), children: "Bỏ cài riêng" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "submit", className: "h-11 max-md:flex-[2]", disabled: !r.unit_id || !r.work_days.length || save.isPending, children: save.isPending ? "Đang lưu…" : "Lưu" })
    ] })
  ] });
}
const FILTERS = { all: "Tất cả", missed: "Không lập", late_plan: "Lập muộn", pending: "Chưa lập", extra: "Có phát sinh", not_closed: "Chưa/không tổng kết", late_close: "Tổng kết muộn" };
function K3DailyTeam({ unit, units, canCompany, onUnitChange }) {
  const uid = useAuth((s) => s.currentUserId) ?? "";
  const [view, setView] = reactExports.useState("day");
  const [config, setConfig] = reactExports.useState(false);
  const today = useQuery({ queryKey: k3dKeys.team(uid, unit, vnToday$1()), queryFn: () => readTeam(vnToday$1(), unit), enabled: !!uid && !!unit, staleTime: 2e4, retry: 1 });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid flex-1 grid-cols-2 gap-1 rounded-xl border bg-muted/40 p-1", children: [["day", "Theo ngày", CalendarDays], ["month", "Báo cáo tháng", CalendarRange]].map(([k, l, I]) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => setView(k),
          "aria-pressed": view === k,
          className: cn("flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-medium", view === k ? "bg-background shadow-sm" : "text-muted-foreground"),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(I, { className: "h-4 w-4" }),
            l
          ]
        },
        k
      )) }),
      today.data?.can_config && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", size: "icon", className: "h-11 w-11 shrink-0 rounded-xl", "aria-label": "Cài đặt giờ 3K", onClick: () => setConfig(true), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Settings2, { className: "h-4 w-4" }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { "aria-label": "Phạm vi", value: unit, onChange: (e) => onUnitChange(e.target.value), className: "h-10 w-full rounded-xl border bg-background px-3 text-sm", children: [
      canCompany && /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "org-company", children: "Toàn công ty" }),
      units.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: u.id, children: u.block_name === u.name ? u.name : `${u.block_name} · ${u.name}` }, u.id))
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(K3LateInbox, { managerView: true }),
    view === "day" ? /* @__PURE__ */ jsxRuntimeExports.jsx(DayView, { unit }) : /* @__PURE__ */ jsxRuntimeExports.jsx(K3MonthBoard, { unit }),
    config && /* @__PURE__ */ jsxRuntimeExports.jsx(K3ConfigSheet, { onClose: () => setConfig(false) })
  ] });
}
function Bar({ parts }) {
  const total = parts.reduce((s, p) => s + p.n, 0);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex h-3 overflow-hidden rounded-full bg-muted", children: total > 0 && parts.filter((p) => p.n > 0).map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: p.cls, style: { width: `${p.n / total * 100}%` }, title: `${p.label}: ${p.n}` }, p.label)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground", children: parts.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("h-2 w-2 rounded-full", p.cls) }),
      p.label,
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { className: "text-foreground", children: p.n })
    ] }, p.label)) })
  ] });
}
function DayView({ unit }) {
  const uid = useAuth((s) => s.currentUserId) ?? "";
  const today = vnToday$1();
  const [date, setDate] = reactExports.useState(today);
  const [filter, setFilter] = reactExports.useState("all");
  const [search, setSearch] = reactExports.useState("");
  const [picked, setPicked] = reactExports.useState(null);
  const q = useQuery({ queryKey: k3dKeys.team(uid, unit, date), queryFn: () => readTeam(date, unit), enabled: !!uid && !!unit, staleTime: 2e4, retry: 1 });
  const people = q.data?.people ?? [];
  const c = reactExports.useMemo(() => {
    const by = (f) => people.filter(f).length;
    return {
      planned: by((p) => p.plan_state === "planned"),
      late: by((p) => p.plan_state === "late"),
      missed: by((p) => p.plan_state === "missed" || p.plan_state === "overdue"),
      pending: by((p) => p.plan_state === "pending"),
      off: by((p) => p.plan_state === "off"),
      onTime: by((p) => p.close_state === "on_time"),
      closeLate: by((p) => p.close_state === "late"),
      open: by((p) => p.close_state === "pending" || p.close_state === "missing")
    };
  }, [people]);
  const shown = people.filter((p) => {
    const ok = filter === "all" || filter === "missed" && (p.plan_state === "missed" || p.plan_state === "overdue") || filter === "late_plan" && p.plan_state === "late" || filter === "pending" && p.plan_state === "pending" || filter === "extra" && p.late_added > 0 || filter === "not_closed" && (p.close_state === "pending" || p.close_state === "missing") || filter === "late_close" && p.close_state === "late";
    return ok && p.full_name.toLocaleLowerCase("vi").includes(search.trim().toLocaleLowerCase("vi"));
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-w-0 flex-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx(DateNav, { date, today, max: addDays(today, 1), onChange: setDate }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", size: "icon", className: "h-auto w-11 shrink-0 rounded-2xl", "aria-label": "Làm mới", onClick: () => q.refetch(), disabled: q.isFetching, children: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: cn("h-4 w-4", q.isFetching && "animate-spin") }) })
    ] }),
    q.data && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 rounded-2xl border bg-card p-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-1.5 text-sm font-semibold", children: "Lập kế hoạch" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Bar, { parts: [{ n: c.planned, cls: "bg-emerald-500", label: "Đúng hạn" }, { n: c.late, cls: "bg-amber-400", label: "Lập muộn" }, { n: c.missed, cls: "bg-red-500", label: "Không lập" }, { n: c.pending, cls: "bg-slate-300 dark:bg-slate-600", label: "Chưa lập" }, { n: c.off, cls: "bg-slate-200 dark:bg-slate-800", label: "Nghỉ" }] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-1.5 text-sm font-semibold", children: "Tổng kết" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Bar, { parts: [{ n: c.onTime, cls: "bg-emerald-500", label: "Đúng hạn" }, { n: c.closeLate, cls: "bg-amber-400", label: "Muộn" }, { n: c.open, cls: "bg-slate-300 dark:bg-slate-600", label: "Chưa tổng kết" }] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: Object.keys(FILTERS).map((f) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setFilter(f), className: cn("rounded-full border px-3 py-1.5 text-xs", filter === f ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground"), children: FILTERS[f] }, f)) }),
    people.length > 8 && /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: search, onChange: (e) => setSearch(e.target.value), placeholder: "Tìm nhân viên…", "aria-label": "Tìm nhân viên", className: "h-10" }),
    q.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-6 text-center text-sm text-muted-foreground", children: "Đang tổng hợp…" }),
    q.error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { role: "alert", className: "rounded-xl border p-4 text-sm text-destructive", children: [
      k3dErr(q.error),
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", size: "sm", onClick: () => q.refetch(), children: "Thử lại" })
    ] }),
    q.data && !shown.length && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-xl border px-4 py-8 text-center text-sm text-muted-foreground", children: "Không có nhân viên phù hợp." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: shown.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => setPicked(p), className: "w-full rounded-2xl border bg-card p-3 text-left hover:border-primary/50", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate font-semibold", children: p.full_name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "truncate text-xs text-muted-foreground", children: [
            p.unit_name,
            " · ",
            p.position
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-16 shrink-0 text-right", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold tabular-nums", children: p.items ? `${p.avg_pct}%` : "—" }),
          p.items > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-1 h-1.5 overflow-hidden rounded-full bg-muted", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: cn("h-full rounded-full", p.avg_pct >= 100 ? "bg-emerald-500" : "bg-primary"), style: { width: `${p.avg_pct}%` } }) })
        ] })
      ] }),
      p.focus?.map((f) => /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1.5 flex items-center gap-1.5 truncate text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "h-3.5 w-3.5 shrink-0 fill-violet-500 text-violet-500" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: f.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "shrink-0 text-xs text-muted-foreground", children: [
          Math.round(f.pct),
          "%"
        ] })
      ] }, f.title)),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex flex-wrap gap-1.5 text-[11px]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("rounded-full border px-2 py-0.5", STATE_TONE[p.plan_state]), children: PLAN_STATE[p.plan_state] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("rounded-full border px-2 py-0.5", STATE_TONE[p.close_state]), children: CLOSE_STATE[p.close_state] }),
        p.items > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full border px-2 py-0.5 text-muted-foreground", children: [
          p.done,
          "/",
          p.items,
          " việc đạt"
        ] }),
        p.late_added > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full border border-amber-300 px-2 py-0.5 text-amber-700 dark:text-amber-400", children: [
          p.late_added,
          " phát sinh"
        ] }),
        p.vngb > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full border px-2 py-0.5 text-muted-foreground", children: [
          p.vngb,
          " VNGB"
        ] })
      ] })
    ] }, p.user_id)) }),
    picked && /* @__PURE__ */ jsxRuntimeExports.jsx(PersonDay, { person: picked, date, onClose: () => setPicked(null) })
  ] });
}
function PersonDay({ person, date, onClose }) {
  const uid = useAuth((s) => s.currentUserId) ?? "";
  const q = useQuery({ queryKey: k3dKeys.day(uid, person.user_id, date), queryFn: () => readDay(person.user_id, date, person.unit_id), enabled: !!uid });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: true, onOpenChange: (o) => !o && onClose(), children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: SHEET, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: person.full_name }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { children: [
        person.unit_name,
        " · ",
        date.split("-").reverse().join("/")
      ] })
    ] }),
    q.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-6 text-center text-sm text-muted-foreground", children: "Đang tải…" }),
    q.error && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive", children: k3dErr(q.error) }),
    q.data && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DayStatus, { day: q.data }),
      q.data.items.length ? /* @__PURE__ */ jsxRuntimeExports.jsx(ItemViews, { items: q.data.items }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-xl border border-dashed py-8 text-center text-sm text-muted-foreground", children: "Chưa lập việc nào." })
    ] })
  ] }) });
}
const MARKETING_UNIT = "b5e00000-0000-4000-8000-000000000001";
const vietnamToday = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(/* @__PURE__ */ new Date());
  const get = (part) => parts.find((p) => p.type === part)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
};
const statusBadge = (s) => s === "confirmed" ? "default" : s === "none" ? "outline" : "secondary";
function K3CommonWorkspace({ title, initialUnit, central = false, restrictToArea = false }) {
  const { user, can } = useCurrentUser();
  const [tab, setTab] = reactExports.useState(central ? "report" : "mine");
  const [unitOverride, setUnitOverride] = reactExports.useState(null);
  const [legacy, setLegacy] = reactExports.useState(false);
  const access = useQuery({
    queryKey: ["k3hub-access", user?.id],
    queryFn: ({ signal }) => k3HubAccessWithSignal(signal),
    enabled: !!user?.id && user.status === "Đang hoạt động",
    staleTime: 9e4,
    refetchOnWindowFocus: false,
    retry: 1
  });
  const data = access.data;
  const chart = useQuery({
    queryKey: ["k3hub-area-chart", user?.id],
    queryFn: ({ signal }) => k3HubAreaChartWithSignal(signal),
    enabled: restrictToArea && !!user?.id && user.status === "Đang hoạt động",
    staleTime: 9e4,
    refetchOnWindowFocus: false,
    retry: 1
  });
  const areaIds = reactExports.useMemo(() => areaUnitIds(chart.data?.units ?? [], initialUnit), [chart.data, initialUnit]);
  const options = (data?.units ?? []).filter((u) => !restrictToArea || areaIds.has(u.id));
  const canReport = !!(data?.can_manage || data?.can_company) && (!restrictToArea || options.length > 0);
  const hasPersonalArea = !restrictToArea || !!data?.can_company || !!user && !!chart.data && hasAreaAppointment(chart.data.members, user.id, areaIds, Date.parse(chart.data.server_now));
  const canPersonal = !!data?.can_personal && hasPersonalArea;
  const initial = central ? data?.can_company ? "org-company" : options[0]?.id ?? "" : data?.can_company ? initialUnit : options.find((x) => x.id === initialUnit)?.id ?? options.find((x) => x.block_id === initialUnit)?.id ?? "";
  const selectedUnit = restrictToArea ? selectAreaUnit(options, initialUnit, unitOverride) : unitOverride !== null && (unitOverride === "org-company" && data?.can_company || options.some((x) => x.id === unitOverride)) ? unitOverride : initial;
  const visibleTab = tab === "policy" && !data?.can_config ? "report" : tab === "mine" && !canPersonal && canReport ? "report" : tab === "report" && !canReport ? "mine" : tab;
  const hasArea = (central ? canReport : canPersonal || canReport) && (!restrictToArea || can("k3hub.biz") || can("k3hub.use") || initialUnit === "b5e00000-0000-4000-8000-000000000001" && (can("k3.use") || can("k3hub.center")));
  const pending = access.isPending || restrictToArea && chart.isPending;
  const error = access.error ?? (restrictToArea ? chart.error : null);
  if (user?.status !== "Đang hoạt động") return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "p-6 text-sm text-muted-foreground", children: "Cần đăng nhập tài khoản đang hoạt động." });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 space-y-5 pb-10", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(PageHeader, { title, description: central ? "Dashboard phân tích giờ lập · giờ tổng kết · đúng hạn / trễ hạn theo cơ cấu tổ chức" : "Lập kế hoạch trước 8h30 · Nhập kết quả · Tổng kết trước 24h" }),
    pending && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-xl border bg-card p-6 text-sm text-muted-foreground", children: "Đang xác minh phạm vi 3K theo sơ đồ tổ chức…" }),
    error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { role: "alert", className: "space-y-2 rounded-xl border p-4 text-sm text-destructive", children: [
      "Không tải được quyền 3K: ",
      error.message,
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => {
        void access.refetch();
        if (restrictToArea) void chart.refetch();
      }, children: "Tải lại" })
    ] }),
    data && !pending && !error && !hasArea && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { role: "alert", className: "rounded-xl border bg-card p-6 text-sm text-muted-foreground", children: "Chưa có phân công hoặc quyền 3K hợp lệ trong khu vực này." }),
    data && !pending && !error && hasArea && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2 border-b pb-3", children: [
        !central && canPersonal && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            variant: visibleTab === "mine" ? "default" : "outline",
            onClick: () => setTab("mine"),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ClipboardList, { className: "mr-2 h-4 w-4" }),
              "3K của tôi"
            ]
          }
        ),
        canReport && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            variant: visibleTab === "report" ? "default" : "outline",
            onClick: () => setTab("report"),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { className: "mr-2 h-4 w-4" }),
              "Theo dõi ",
              central ? "toàn hệ thống" : "khu vực"
            ]
          }
        ),
        central && data.can_config && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            variant: visibleTab === "policy" ? "default" : "outline",
            onClick: () => setTab("policy"),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Settings2, { className: "mr-2 h-4 w-4" }),
              "Phạm vi áp dụng"
            ]
          }
        )
      ] }),
      visibleTab === "mine" && canPersonal && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
        legacy ? /* @__PURE__ */ jsxRuntimeExports.jsx(Biz3K, { personalOnly: true }) : /* @__PURE__ */ jsxRuntimeExports.jsx(K3Daily, { marketing: initialUnit === MARKETING_UNIT }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(LegacyToggle, { legacy, onToggle: () => setLegacy((v) => !v) })
      ] }),
      visibleTab === "report" && canReport && !legacy && /* @__PURE__ */ jsxRuntimeExports.jsx(K3DailyTeam, { unit: selectedUnit, units: options, canCompany: data.can_company && !restrictToArea, onUnitChange: setUnitOverride }),
      visibleTab === "report" && canReport && legacy && (central ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        K3HubTimingDashboard,
        {
          unit: selectedUnit,
          units: options,
          canCompany: data.can_company && !restrictToArea,
          onUnitChange: setUnitOverride
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
        K3HubReportPanel,
        {
          unit: selectedUnit,
          units: options,
          canCompany: data.can_company && !restrictToArea,
          onUnitChange: setUnitOverride
        }
      )),
      visibleTab === "report" && canReport && /* @__PURE__ */ jsxRuntimeExports.jsx(LegacyToggle, { legacy, onToggle: () => setLegacy((v) => !v) }),
      visibleTab === "policy" && data.can_config && /* @__PURE__ */ jsxRuntimeExports.jsx(K3HubPolicyPanel, {}),
      central && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Trung tâm 3K dành cho quản lý xem số liệu, giờ lập, giờ tổng kết và phân tích theo cây tổ chức. Nhân viên làm 3K trong khu vực của mình; dữ liệu chỉ được lập một lần và tổng hợp lên cấp quản lý." })
    ] })
  ] });
}
function LegacyToggle({ legacy, onToggle }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "pt-2 text-center text-xs text-muted-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "underline underline-offset-2 hover:text-foreground", onClick: onToggle, children: legacy ? "← Quay lại 3K hằng ngày" : "Xem dữ liệu 3K cũ" }) });
}
function K3HubReportPanel({ unit, units, canCompany, onUnitChange }) {
  const { user } = useCurrentUser();
  const [date, setDate] = reactExports.useState(vietnamToday);
  const [status, setStatus] = reactExports.useState("all");
  const [search, setSearch] = reactExports.useState("");
  const [selected, setSelected] = reactExports.useState(null);
  const report = useQuery({
    queryKey: ["k3hub-report", user?.id, date, unit],
    queryFn: () => k3HubReport(date, unit),
    enabled: !!user?.id && !!unit,
    retry: 1,
    staleTime: 2e4
  });
  const filtered = reactExports.useMemo(() => (report.data?.people ?? []).filter(
    (p) => (status === "all" || p.state === status) && p.full_name.toLocaleLowerCase("vi").includes(search.trim().toLocaleLowerCase("vi"))
  ), [report.data, status, search]);
  const totals = k3HubTotals(report.data?.people ?? []);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-end gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3hub-date", children: "Ngày xem" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "k3hub-date",
            type: "date",
            value: date,
            max: vietnamToday(),
            onChange: (e) => setDate(e.target.value),
            className: "w-44"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-44 flex-1 space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3hub-unit", children: "Phạm vi tổ chức" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            id: "k3hub-unit",
            value: unit,
            onChange: (e) => {
              onUnitChange(e.target.value);
              setSelected(null);
            },
            className: "h-10 w-full rounded-md border bg-background px-3 text-sm",
            children: [
              canCompany && /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "org-company", children: "Toàn công ty (trừ khối chưa áp dụng)" }),
              units.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: u.id, children: [
                u.block_name,
                " · ",
                u.name
              ] }, u.id))
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", size: "sm", disabled: report.isFetching, onClick: () => report.refetch(), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: `mr-2 h-4 w-4 ${report.isFetching ? "animate-spin" : ""}` }),
        "Làm mới"
      ] })
    ] }),
    report.data && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Nhân sự", value: totals.people }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Chưa cập nhật", value: totals.pending }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Đã xác nhận", value: totals.confirmed }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "KG", value: totals.goals }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "KF", value: totals.actions }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Kết quả KPI", value: totals.results })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          value: search,
          onChange: (e) => setSearch(e.target.value),
          "aria-label": "Tìm nhân sự 3K",
          placeholder: "Tìm nhân viên…",
          className: "min-w-40 flex-1 sm:max-w-72"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "select",
        {
          "aria-label": "Lọc trạng thái",
          value: status,
          onChange: (e) => setStatus(e.target.value),
          className: "h-10 rounded-md border bg-background px-3 text-sm",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "all", children: "Tất cả trạng thái" }),
            Object.entries(K3_HUB_STATES).map(([k, v]) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: k, children: v }, k))
          ]
        }
      )
    ] }),
    report.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-6 text-sm text-muted-foreground", children: "Đang tổng hợp dữ liệu 3K…" }),
    report.error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { role: "alert", className: "rounded-xl border p-4 text-sm text-destructive", children: [
      report.error.message,
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => report.refetch(), children: "Thử lại" })
    ] }),
    report.data && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
        filtered.length,
        " dòng phân công thuộc phạm vi được xem. Người có nhiều vị trí chỉ được tính một lần ở chỉ số nhân sự."
      ] }),
      !filtered.length && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-xl border px-4 py-7 text-center text-sm text-muted-foreground", children: "Chưa có nhân sự hoặc kết quả phù hợp." }),
      filtered.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: () => setSelected(p),
          className: "w-full rounded-xl border bg-card p-4 text-left hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-primary",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: p.full_name }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs text-muted-foreground", children: [
                  p.block_name,
                  " · ",
                  p.unit_name,
                  " · ",
                  p.position
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: statusBadge(p.state), children: K3_HUB_STATES[p.state] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-3 text-xs text-muted-foreground", children: [
              p.goals_count,
              " KG · ",
              p.actions_count,
              " KF · ",
              p.results_count,
              " kết quả KPI"
            ] })
          ]
        },
        `${p.unit_id}:${p.user_id}`
      ))
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-lg border bg-muted/20 p-3 text-xs text-muted-foreground", children: "Trung tâm 3K chỉ tổng hợp dữ liệu đã lưu có nguồn tổ chức xác định. Các công việc cũ không đủ thông tin đơn vị không tự bị gán sang phòng khác. Không phát sinh chấm lỗi hoặc kỷ luật hồi tố." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(K3HubMemberDialog, { person: selected, unit, date, onClose: () => setSelected(null) })
  ] });
}
function Stat({ label, value }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "space-y-2 p-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-semibold tabular-nums", children: value })
  ] }) });
}
function K3HubMemberDialog({ person, unit, date, onClose }) {
  const { user } = useCurrentUser();
  const qc = useQueryClient();
  const [body, setBody] = reactExports.useState("");
  const details = useQuery({
    queryKey: ["k3hub-member", user?.id, person?.user_id, date, unit],
    queryFn: () => {
      if (!person) throw new Error("Chưa chọn nhân sự.");
      return k3HubDetails(person.user_id, date, unit);
    },
    enabled: !!person,
    retry: 1,
    staleTime: 15e3
  });
  const save = useMutation({
    mutationFn: () => {
      if (!person) throw new Error("Chưa chọn nhân sự.");
      return k3HubFeedbackSave(person.user_id, date, unit, body);
    },
    onSuccess: async () => {
      setBody("");
      toast.success("Đã ghi nhận nhận xét.");
      await qc.invalidateQueries({ queryKey: ["k3hub-member"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Không thể lưu nhận xét.")
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: !!person, onOpenChange: (open) => {
    if (!open) {
      setBody("");
      onClose();
    }
  }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-h-[88dvh] w-[calc(100vw-2rem)] max-w-2xl overflow-y-auto", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { children: [
      "3K ",
      person?.full_name,
      " · ",
      date.split("-").reverse().join("/")
    ] }) }),
    details.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-6 text-sm text-muted-foreground", children: "Đang đọc KG/KF/KPI…" }),
    details.error && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive", children: details.error.message }),
    details.data && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5 text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-semibold", children: [
          "KG · Mục tiêu (",
          details.data.goals.length,
          ")"
        ] }),
        !details.data.goals.length && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: "Chưa có KG thuộc phạm vi này." }),
        details.data.goals.map((g) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border p-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: g.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs text-muted-foreground", children: [
            g.status,
            " · Hạn ",
            g.due_date ?? "—"
          ] }),
          g.expected_result && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1", children: g.expected_result })
        ] }, g.id))
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-semibold", children: [
          "KF · Việc thực thi (",
          details.data.actions.length,
          ")"
        ] }),
        !details.data.actions.length && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: "Chưa có KF thuộc phạm vi này." }),
        details.data.actions.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border p-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: a.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs text-muted-foreground", children: [
            a.goal_name,
            " · ",
            a.status
          ] })
        ] }, a.id))
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "font-semibold", children: [
          "KPI · Kết quả thực tế (",
          details.data.results.length,
          ")"
        ] }),
        !details.data.results.length && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: "Chưa có kết quả KPI thuộc phạm vi này." }),
        details.data.results.map((r, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border p-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium", children: r.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
            "Thực tế: ",
            /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { children: [
              r.value ?? "Chưa có",
              " ",
              r.unit ?? ""
            ] }),
            r.target == null ? "" : ` / Mục tiêu: ${r.target} ${r.unit ?? ""}`
          ] }),
          r.note && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-muted-foreground", children: r.note })
        ] }, i))
      ] }),
      details.data.day?.summary_note && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-lg border p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "mb-1 font-semibold", children: "Tổng kết ngày" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "whitespace-pre-wrap", children: details.data.day.summary_note })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2 border-t pt-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "flex items-center gap-2 font-semibold", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(MessageSquareText, { className: "h-4 w-4" }),
          "Nhận xét quản lý"
        ] }),
        details.data.feedback.map((f) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border p-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "whitespace-pre-wrap", children: f.body }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs text-muted-foreground", children: [
            f.author_name,
            " · ",
            new Date(f.created_at).toLocaleString("vi-VN")
          ] })
        ] }, f.id)),
        !details.data.feedback.length && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: "Chưa có nhận xét." }),
        details.data.can_comment && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3hub-comment", children: "Nhận xét (tối đa 2.000 ký tự)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Textarea,
            {
              id: "k3hub-comment",
              value: body,
              onChange: (e) => setBody(e.target.value),
              maxLength: 2e3,
              rows: 3,
              placeholder: "Nhận xét kết quả và hướng dẫn cải thiện…"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { disabled: !body.trim() || save.isPending, onClick: () => save.mutate(), children: save.isPending ? "Đang lưu…" : "Lưu nhận xét" })
        ] })
      ] })
    ] })
  ] }) });
}
function K3HubPolicyPanel() {
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["k3hub-policy"], queryFn: k3HubPolicyRead, retry: 1 });
  if (query.isPending) return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-6 text-sm text-muted-foreground", children: "Đang tải phạm vi áp dụng 3K…" });
  if (query.error) return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-sm text-destructive", children: [
    query.error.message,
    /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: () => query.refetch(), children: "Thử lại" })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(PolicyEditor, { policy: query.data, onSaved: async () => {
    await qc.invalidateQueries({ queryKey: ["k3hub-policy"] });
    await qc.invalidateQueries({ queryKey: ["k3hub-access"] });
    await qc.invalidateQueries({ queryKey: ["k3hub-report"] });
  } }, String(query.data.revision));
}
function PolicyEditor({ policy, onSaved }) {
  const [blocks, setBlocks] = reactExports.useState(policy.applied_block_ids);
  const [date, setDate] = reactExports.useState(policy.effective_from >= policy.today ? policy.effective_from : policy.today);
  const [reason, setReason] = reactExports.useState("");
  const save = useMutation({
    mutationFn: () => k3HubPolicySave(policy.revision, date, blocks, reason),
    onSuccess: async () => {
      toast.success("Đã lưu phiên bản chính sách 3K.");
      await onSaved();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Không lưu được chính sách.")
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "max-w-2xl space-y-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border bg-muted/20 p-4 text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "Áp dụng 3K theo Khối" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-muted-foreground", children: "Các Khối được chọn sẽ xuất hiện trong báo cáo chung và khu vực. Marketing mặc định không chọn. Đây là chính sách phạm vi hiển thị, chưa tự kích hoạt chế tài, nhắc hạn hoặc áp nghĩa vụ hồi tố trong hệ thống 3K cũ." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: policy.blocks.map((block) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "label",
      {
        className: "flex cursor-pointer items-center justify-between gap-4 rounded-lg border bg-card p-3 text-sm",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Building2, { className: "h-4 w-4" }),
            block.name
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "checkbox",
              className: "size-4 accent-primary",
              checked: blocks.includes(block.id),
              onChange: (e) => setBlocks((curr) => e.target.checked ? [...curr, block.id] : curr.filter((x) => x !== block.id))
            }
          )
        ]
      },
      block.id
    )) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3hub-effective", children: "Ngày bắt đầu hiệu lực" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "k3hub-effective",
            type: "date",
            min: policy.today,
            value: date,
            onChange: (e) => setDate(e.target.value)
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "k3hub-reason", children: "Lý do thay đổi" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "k3hub-reason",
            value: reason,
            onChange: (e) => setReason(e.target.value),
            placeholder: "Ví dụ: Kích hoạt 3K cho Khối Vận hành"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
      "Phiên bản #",
      policy.revision,
      " · Lịch sử các phiên bản không bị xóa. Việc chọn Khối mới không tự động cấp quyền nhân sự và không sửa lịch sử 3K."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Button,
      {
        disabled: save.isPending || reason.trim().length < 5 || !date,
        onClick: () => save.mutate(),
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "mr-2 h-4 w-4" }),
          save.isPending ? "Đang lưu…" : "Lưu phạm vi áp dụng"
        ]
      }
    )
  ] });
}
export {
  K3CommonWorkspace as K
};
