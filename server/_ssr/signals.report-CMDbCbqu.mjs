import { j as jsxRuntimeExports, r as reactExports } from "../_libs/react.mjs";
import { R as RequirePermission } from "./PermissionGate-Bi3UKrVP.mjs";
import { a as useQuery } from "../_libs/tanstack__react-query.mjs";
import { B as Button, S as Sheet, q as SheetContent, r as SheetHeader, t as SheetTitle, j as cn, I as Input, b5 as TooltipProvider, b6 as Tooltip, b7 as TooltipTrigger, b8 as TooltipContent } from "./router-MeBWQiAN.mjs";
import { C as ChartContainer, a as ChartTooltip, b as ChartTooltipContent } from "./chart-PPpy3qmO.mjs";
import { c as todayKey, S as STATUS_LABEL, f as fmtVnd, e as SIGNAL_LOST_REASONS } from "./catalog-BGi2Ua05.mjs";
import { u as useSignalPerms, c as useUserName, d as useSignalLabels, a as useOptions, f as reportInsights, w as weekStart, e as errMsg, P as POTENTIAL_LABEL, g as STAGES } from "./SignalsUi-BCqFkgXJ.mjs";
import { s as supabase } from "./client-DfPXH9B8.mjs";
import "../_libs/seroval.mjs";
import "../_libs/sonner.mjs";
import { g as SlidersHorizontal, ab as RotateCcw, bG as Lightbulb, bD as Signal, ar as CircleCheck, b0 as Percent, a9 as LoaderCircle, bH as CircleX, bI as UserX, bJ as Banknote, b2 as Timer } from "../_libs/lucide-react.mjs";
import { f as ComposedChart, c as CartesianGrid, X as XAxis, Y as YAxis, b as Bar, e as Line, B as BarChart } from "../_libs/recharts.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-router.mjs";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "async_hooks";
import "stream";
import "crypto";
import "node:stream";
import "../_libs/isbot.mjs";
import "./server-DsNlUH2c.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
import "node:http";
import "node:stream/promises";
import "node:https";
import "node:http2";
import "./auth-middleware-xqtcq2S2.mjs";
import "../_libs/supabase__supabase-js.mjs";
import "../_libs/supabase__postgrest-js.mjs";
import "../_libs/supabase__realtime-js.mjs";
import "../_libs/supabase__phoenix.mjs";
import "../_libs/supabase__storage-js.mjs";
import "../_libs/iceberg-js.mjs";
import "../_libs/supabase__auth-js.mjs";
import "tslib";
import "../_libs/supabase__functions-js.mjs";
import "./auth-errors-CN_iHaBn.mjs";
import "./branding-Bpuupoin.mjs";
import "../_libs/clsx.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/class-variance-authority.mjs";
import "./assistant.server-JDNLCwR7.mjs";
import "./personalContext.server-DsnLK7dc.mjs";
import "./recordContext.server-a38MmDl0.mjs";
import "./logic-DI94FmGj.mjs";
import "./providerKey.server-B-9Y0wNz.mjs";
import "./client.server-D5ro3rAQ.mjs";
import "../_libs/radix-ui__react-dialog.mjs";
import "../_libs/radix-ui__primitive.mjs";
import "../_libs/radix-ui__react-context.mjs";
import "../_libs/radix-ui__react-id.mjs";
import "../_libs/@radix-ui/react-use-layout-effect+[...].mjs";
import "../_libs/@radix-ui/react-use-controllable-state+[...].mjs";
import "../_libs/@radix-ui/react-dismissable-layer+[...].mjs";
import "../_libs/radix-ui__react-primitive.mjs";
import "../_libs/@radix-ui/react-use-callback-ref+[...].mjs";
import "../_libs/@radix-ui/react-use-escape-keydown+[...].mjs";
import "../_libs/radix-ui__react-focus-scope.mjs";
import "../_libs/radix-ui__react-portal.mjs";
import "../_libs/radix-ui__react-presence.mjs";
import "../_libs/radix-ui__react-focus-guards.mjs";
import "../_libs/react-remove-scroll.mjs";
import "../_libs/react-remove-scroll-bar.mjs";
import "../_libs/react-style-singleton.mjs";
import "../_libs/get-nonce.mjs";
import "../_libs/use-sidecar.mjs";
import "../_libs/use-callback-ref.mjs";
import "../_libs/aria-hidden.mjs";
import "../_libs/radix-ui__react-checkbox.mjs";
import "../_libs/radix-ui__react-use-previous.mjs";
import "../_libs/radix-ui__react-use-size.mjs";
import "./config-DnDqLpRb.mjs";
import "../_libs/radix-ui__react-tooltip.mjs";
import "../_libs/radix-ui__react-popper.mjs";
import "../_libs/floating-ui__react-dom.mjs";
import "../_libs/floating-ui__dom.mjs";
import "../_libs/floating-ui__core.mjs";
import "../_libs/floating-ui__utils.mjs";
import "../_libs/radix-ui__react-arrow.mjs";
import "../_libs/@radix-ui/react-visually-hidden+[...].mjs";
import "../_libs/radix-ui__react-label.mjs";
import "../_libs/radix-ui__react-switch.mjs";
import "../_libs/radix-ui__react-popover.mjs";
import "./notifyMessage-DnoA8PJG.mjs";
import "./notifyMessage-CLuxtttz.mjs";
import "./notify-CzSXyhJl.mjs";
import "../_libs/radix-ui__react-dropdown-menu.mjs";
import "../_libs/radix-ui__react-menu.mjs";
import "../_libs/radix-ui__react-collection.mjs";
import "../_libs/radix-ui__react-direction.mjs";
import "../_libs/radix-ui__react-roving-focus.mjs";
import "./storeRead-Ci9Vlcxx.mjs";
import "../_libs/radix-ui__react-progress.mjs";
import "node:crypto";
import "../_libs/zustand.mjs";
import "../_libs/zod.mjs";
import "./model-B_rsOxUC.mjs";
import "./useRecordContext-MOIepqyQ.mjs";
import "./textarea-Dc6asypc.mjs";
import "../_libs/lodash.mjs";
import "../_libs/react-smooth.mjs";
import "../_libs/prop-types.mjs";
import "../_libs/fast-equals.mjs";
import "../_libs/tiny-invariant.mjs";
import "../_libs/react-is.mjs";
import "../_libs/d3-shape.mjs";
import "../_libs/d3-path.mjs";
import "../_libs/victory-vendor.mjs";
import "../_libs/d3-scale.mjs";
import "../_libs/internmap.mjs";
import "../_libs/d3-array.mjs";
import "../_libs/d3-time-format.mjs";
import "../_libs/d3-time.mjs";
import "../_libs/d3-interpolate.mjs";
import "../_libs/d3-color.mjs";
import "../_libs/d3-format.mjs";
import "../_libs/recharts-scale.mjs";
import "../_libs/decimal.js-light.mjs";
import "../_libs/eventemitter3.mjs";
const VN_OFFSET = "+07:00";
const WORK_START = "08:00:00";
const WORK_END = "17:00:00";
const vnDateKey = (t) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t));
const addDay = (key) => {
  const d = /* @__PURE__ */ new Date(key + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
function businessMinutes(startIso, endIso) {
  if (!startIso || !endIso) return null;
  const s = new Date(startIso).getTime();
  const e = new Date(endIso).getTime();
  if (!Number.isFinite(s) || !Number.isFinite(e) || e < s) return null;
  let total = 0;
  const endKey = vnDateKey(e);
  for (let d = vnDateKey(s); d <= endKey; d = addDay(d)) {
    if ((/* @__PURE__ */ new Date(`${d}T00:00:00Z`)).getUTCDay() === 0) continue;
    const ws = Date.parse(`${d}T${WORK_START}${VN_OFFSET}`);
    const we = Date.parse(`${d}T${WORK_END}${VN_OFFSET}`);
    const a = Math.max(s, ws);
    const b = Math.min(e, we);
    if (b > a) total += (b - a) / 6e4;
  }
  return total;
}
function fmtMinutes(min) {
  if (min == null || !Number.isFinite(min) || min < 0) return "—";
  if (min > 0 && min * 60 < 1) return "<1 giây";
  const seconds = Math.round(min * 60);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds % 3600 / 60);
  const s = seconds % 60;
  const parts = [h ? `${h} giờ` : "", m ? `${m} phút` : "", s ? `${s} giây` : ""].filter(Boolean);
  return parts.join(" ") || "0 giây";
}
const asc = (a, b) => a.localeCompare(b);
function acceptMinutes(signal, events, notes) {
  if (!signal.assigned_to) return null;
  const assigns = events.filter((e) => e.signal_id === signal.id && e.kind === "assign" && e.detail?.to === signal.assigned_to).map((e) => e.created_at).sort(asc);
  const lastAssign = assigns[assigns.length - 1];
  if (!lastAssign) return null;
  const accept = notes.filter((n) => n.signal_id === signal.id && n.author_id === signal.assigned_to && n.status_from === "waiting" && n.created_at >= lastAssign).map((n) => n.created_at).sort(asc)[0];
  if (!accept) return null;
  return businessMinutes(lastAssign, accept);
}
function acceptStat(signals, events, notes) {
  let sum = 0;
  let valid = 0;
  let accepted = 0;
  for (const s of signals) {
    const m = acceptMinutes(s, events, notes);
    if (m == null) continue;
    accepted++;
    if (m > 0) {
      sum += m;
      valid++;
    }
  }
  return { avg: valid ? sum / valid : null, valid, accepted };
}
const firstNoteStat = (rows) => {
  const values = rows.map((r) => businessMinutes(r.accepted, r.first_note)).filter((m) => m !== null && m > 0);
  return { avg: values.length ? values.reduce((a, b) => a + b, 0) / values.length : null, valid: values.length, missing: rows.filter((r) => !r.first_note).length, cycles: rows.length };
};
async function getNoteReport(f) {
  const { data, error } = await supabase.rpc("signal_note_report", { _filter: f });
  if (error) throw error;
  return data;
}
async function getSalesReport(f) {
  const { data, error } = await supabase.rpc("signal_sales_report", { _filter: f });
  if (error) throw error;
  return data;
}
function ProgressionReport({ f, userId, name }) {
  const q = useQuery({ queryKey: ["sig:note-report", userId, f], queryFn: () => getNoteReport(f), enabled: !!userId, staleTime: 3e4 });
  const r = q.data;
  const stat = firstNoteStat(r?.firsts ?? []);
  const chart = { signals: { label: "Tín hiệu", color: "var(--primary)" }, notes: { label: "Lượt note", color: "var(--success)" } };
  if (q.error) return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { role: "alert", className: "text-destructive", children: errMsg(q.error) });
  if (!r) return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground", children: "Đang tải diễn biến…" });
  const ids = [.../* @__PURE__ */ new Set([...r.portfolio.map((p) => p.sale), ...r.activity.map((a) => a.sale), ...r.firsts.map((a) => a.sale)])];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-4 min-w-0", "aria-label": "Thống kê cập nhật diễn biến", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-semibold", children: "Thống kê cập nhật diễn biến" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Tệp tích lũy theo ngày tạo / kết thúc đang chọn; hoạt động note theo thời điểm ghi trong kỳ; tốc độ theo lượt tiếp nhận trong kỳ." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-2", children: [["Tổng tín hiệu", r.total], ["Chưa có diễn biến", r.zero], ["Có diễn biến", r.noted], ["Tỷ lệ có diễn biến", r.total ? `${(r.noted / r.total * 100).toFixed(1)}%` : "—"], ["Tổng lượt note", r.notes], ["TB trên tín hiệu đã note", r.noted ? (r.notes / r.noted).toFixed(2) : "—"], ["Thời gian TB từ tiếp nhận đến note đầu tiên", fmtMinutes(stat.avg)], ["Mẫu thời gian hợp lệ / lượt nhận", `${stat.valid} / ${stat.cycles}`]].map(([label, value]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "rounded-lg border bg-card p-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: label }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 font-semibold text-lg break-words", children: value })
    ] }, label)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
      "Chưa có note đầu tiên: ",
      stat.missing,
      " lượt tiếp nhận. Chỉ tính giờ làm việc theo quy tắc tiếp nhận; mẫu 0 phút không vào trung bình."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ChartContainer, { config: chart, className: "h-64 w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(BarChart, { data: r.distribution, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CartesianGrid, { vertical: false }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(XAxis, { dataKey: "n" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(YAxis, { allowDecimals: false }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltip, { content: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltipContent, {}) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Bar, { dataKey: "signals", fill: "var(--color-signals)", radius: 4 })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("details", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("summary", { className: "text-sm cursor-pointer", children: "Phân bố chính xác từng mức note" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-4 pt-3 text-sm", children: r.distribution.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        d.n,
        " lần: ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: d.signals }),
        " tín hiệu"
      ] }, d.n)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-medium text-sm", children: "Hoạt động note phát sinh trong kỳ" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ChartContainer, { config: chart, className: "h-52 w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(BarChart, { data: r.trend, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(XAxis, { dataKey: "date_key", minTickGap: 30 }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(YAxis, { allowDecimals: false }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltip, { content: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltipContent, {}) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Bar, { dataKey: "notes", fill: "var(--color-notes)", radius: 4 })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto border rounded-lg", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "bg-muted", children: /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: ["Sale", "Tệp hiện tại", "Chưa note", "Đã note", "Note tích lũy trong tệp", "Note do Sale ghi trong kỳ", "TB note đầu tiên", "Mẫu / lượt nhận", "Phân bố tệp"].map((h) => /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "p-3 text-left whitespace-nowrap", children: h }, h)) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: ids.map((id) => {
        const p = r.portfolio.find((p2) => p2.sale === id);
        const a = r.activity.find((a2) => a2.sale === id);
        const t = firstNoteStat(r.firsts.filter((s) => s.sale === id));
        const dist = /* @__PURE__ */ new Map();
        Object.values(p?.signal_counts ?? {}).forEach((n) => dist.set(n, (dist.get(n) ?? 0) + 1));
        return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-t", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 whitespace-nowrap", children: id ? name(id) : "Chưa phân công" }),
          [p?.total ?? 0, p?.zero ?? 0, p?.noted ?? 0, p?.notes ?? 0, a?.notes ?? 0, fmtMinutes(t.avg), `${t.valid} / ${t.cycles}`, [...dist].sort((a2, b) => a2[0] - b[0]).map(([n, c]) => `${n} lần: ${c}`).join(" · ")].map((v, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "p-3 whitespace-nowrap", children: v }, i))
        ] }, id ?? "unassigned");
      }) })
    ] }) })
  ] });
}
function SignalPotentialReport({ groups, stages: stageRows }) {
  const rows = Object.entries(POTENTIAL_LABEL).map(([key, label]) => {
    const s = groups.find((g) => g.key === key)?.s;
    return { key, label, n: s?.total ?? 0, won: s?.won ?? 0, rate: s?.closeRate ?? null };
  });
  const stages = Object.entries(STAGES).map(([key, label]) => ({ label, n: stageRows.find((s) => s.key === key)?.n ?? 0 }));
  const chart = { n: { label: "Số tín hiệu", color: "var(--primary)" } };
  const rateChart = { rate: { label: "Tỷ lệ chốt (%)", color: "var(--success)" } };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-4 min-w-0", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-semibold", children: "Mức độ tiềm năng" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-2", children: rows.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border bg-card p-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: r.label }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-semibold mt-1", children: r.n }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground mt-1", children: [
        "Chốt ",
        r.won,
        "/",
        r.n,
        " · ",
        r.rate == null ? "Chưa có dữ liệu" : `${r.rate.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%`
      ] })
    ] }, r.key)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid md:grid-cols-2 gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-medium mb-2", children: "Cơ cấu tiềm năng" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ChartContainer, { config: chart, className: "h-56 w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(BarChart, { data: rows, layout: "vertical", margin: { left: 0, right: 12 }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CartesianGrid, { horizontal: false }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(XAxis, { type: "number", allowDecimals: false }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(YAxis, { type: "category", dataKey: "label", width: 108, tick: { fontSize: 11 } }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltip, { content: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltipContent, {}) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Bar, { dataKey: "n", fill: "var(--color-n)", radius: 4 })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-medium mb-2", children: "Tiềm năng cao theo giai đoạn" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ChartContainer, { config: chart, className: "h-56 w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(BarChart, { data: stages, layout: "vertical", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(XAxis, { type: "number", allowDecimals: false }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(YAxis, { type: "category", dataKey: "label", width: 90, tick: { fontSize: 11 } }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltip, { content: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltipContent, {}) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Bar, { dataKey: "n", fill: "var(--color-n)", radius: 4 })
        ] }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-sm font-medium mb-2", children: "Tỷ lệ chốt theo tiềm năng" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ChartContainer, { config: rateChart, className: "h-56 w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(BarChart, { data: rows, layout: "vertical", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(XAxis, { type: "number", domain: [0, 100], unit: "%" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(YAxis, { type: "category", dataKey: "label", width: 108, tick: { fontSize: 11 } }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltip, { content: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltipContent, {}) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Bar, { dataKey: "rate", fill: "var(--color-rate)", radius: 4 })
      ] }) })
    ] })
  ] });
}
const pct = (s) => s.closeRate == null ? "Chưa có dữ liệu" : `${s.closeRate.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%`;
const C = {
  navy: "oklch(0.29 0.08 260)",
  brand: "oklch(0.49 0.13 262)",
  orange: "oklch(0.72 0.17 55)",
  green: "oklch(0.62 0.15 155)",
  red: "oklch(0.58 0.2 27)",
  muted: "oklch(0.75 0.03 262)"
};
const TREND_CONFIG = {
  created: { label: "Tín hiệu tạo trong kỳ", color: C.brand },
  won: { label: "Chốt phát sinh trong kỳ", color: C.orange }
};
const STATUS_CONFIG = { n: { label: "Số tín hiệu", color: C.brand } };
const SOURCE_CONFIG = { v: { label: "Giá trị", color: C.brand } };
function SignalsReport() {
  const p = useSignalPerms();
  const name = useUserName();
  const labels = useSignalLabels(p.userId);
  const t = todayKey();
  const [f, setF] = reactExports.useState({ basis: "created", from: `${t.slice(0, 7)}-01`, to: t });
  const [filterOpen, setFilterOpen] = reactExports.useState(false);
  const [draft, setDraft] = reactExports.useState(f);
  reactExports.useEffect(() => {
    if (filterOpen) setDraft(f);
  }, [filterOpen]);
  const [gran, setGran] = reactExports.useState("day");
  const [srcMetric, setSrcMetric] = reactExports.useState("total");
  const set = (k, v) => setF((x) => ({ ...x, [k]: v || void 0 }));
  const reset = () => setF({ basis: "created", from: `${t.slice(0, 7)}-01`, to: t });
  const report = useQuery({ queryKey: ["sig:sales-report", p.userId, f], queryFn: () => getSalesReport(f), enabled: !!p.userId && p.report, staleTime: 3e4 });
  const isLoading = report.isPending;
  const error = report.error;
  const empty = { total: 0, unassigned: 0, accepted: 0, waiting: 0, contacting: 0, consulting: 0, quoted: 0, deposit: 0, won: 0, lost: 0, closeRate: null, revenue: 0, overdue: 0, dueToday: 0, noNote: 0 };
  const sum = report.data?.summary ?? empty;
  const kpi = sum;
  const grouping = (kind) => (report.data?.groups ?? []).filter((g) => g.kind === kind).sort((a, b) => b.s.total - a.s.total);
  const bySource = grouping("source");
  const byProduct = grouping("product");
  const byNeed = grouping("need");
  const bySale = grouping("sale");
  const rateBySale = new Map(bySale.map((r) => [r.key, r.s]));
  const samples = report.data?.accepts ?? [];
  const signalsBySale = /* @__PURE__ */ new Map();
  const assignEvents = [];
  const acceptNotes = [];
  for (const r of samples) {
    const signal = { id: r.id, assigned_to: r.assigned_to };
    const group = signalsBySale.get(r.assigned_to) ?? [];
    group.push(signal);
    signalsBySale.set(r.assigned_to, group);
    if (r.starts) assignEvents.push({ signal_id: r.id, kind: "assign", detail: { to: r.assigned_to }, created_at: r.starts });
    if (r.accepted) acceptNotes.push({ signal_id: r.id, author_id: r.assigned_to, status_from: "waiting", created_at: r.accepted });
  }
  const assignments = { isPending: isLoading };
  const acceptances = assignments;
  const prodOpts = useOptions("signal_products");
  const needOpts = useOptions("signal_need_groups");
  const srcOpts = useOptions("signal_sources");
  const lost = report.data?.lost ?? [];
  const people = (ids) => [...new Set(ids.filter(Boolean))].map((id) => ({ id, n: name(id) }));
  const insights = reactExports.useMemo(() => reportInsights({ sum, bySource, byNeed }), [sum, bySource, byNeed]);
  const trend = reactExports.useMemo(() => (() => {
    const m = /* @__PURE__ */ new Map();
    for (const r of report.data?.trend ?? []) {
      const key = gran === "month" ? r.date_key.slice(0, 7) : gran === "week" ? weekStart(r.date_key) : r.date_key;
      const v = m.get(key) ?? { key, label: key, created: 0, won: 0 };
      v.created += r.created;
      v.won += r.won;
      m.set(key, v);
    }
    return [...m.values()];
  })(), [report.data, f, gran]);
  const statusDist = reactExports.useMemo(() => {
    const rows = [];
    if (sum.unassigned) rows.push({ key: "unassigned", label: "Chưa phân công", n: sum.unassigned, fill: C.muted });
    const tone = {
      waiting: C.orange,
      contacting: C.brand,
      consulting: C.navy,
      quoted: "oklch(0.55 0.12 300)",
      deposit: "oklch(0.6 0.14 330)",
      won: C.green,
      lost: C.red
    };
    for (const st of Object.keys(STATUS_LABEL)) {
      const n = sum[st];
      if (n) rows.push({ key: st, label: STATUS_LABEL[st], n, fill: tone[st] });
    }
    return rows;
  }, [sum]);
  const srcChart = reactExports.useMemo(() => bySource.map((r) => ({
    key: r.key,
    v: srcMetric === "total" ? r.s.total : srcMetric === "won" ? r.s.won : Math.round((r.s.closeRate ?? 0) * 10) / 10
  })).sort((a, b) => b.v - a.v), [bySource, srcMetric]);
  const acceptAll = reactExports.useMemo(
    () => acceptStat(samples.map((r) => ({ id: r.id, assigned_to: r.assigned_to })), assignEvents, acceptNotes),
    [report.data]
  );
  const processing = sum.contacting + sum.consulting + sum.quoted + sum.deposit;
  const activeCount = [f.source, f.product, f.needGroup, f.saleId, f.creatorId, f.status, f.lostReason, f.potential, f.labelId, f.stage].filter(Boolean).length;
  if (!p.report) return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "py-16 text-center text-muted-foreground", children: "Bạn không có quyền xem báo cáo tín hiệu." });
  const filterFields = /* @__PURE__ */ jsxRuntimeExports.jsx(
    ReportFilterFields,
    {
      f,
      set,
      setF,
      labels: (labels.data ?? []).map((l) => [l.id, l.name]),
      sources: [.../* @__PURE__ */ new Set([...srcOpts.names, ...bySource.map((g) => g.key)])],
      products: prodOpts.names,
      needs: needOpts.names,
      sales: people(report.data?.sales ?? []),
      creators: people(report.data?.creators ?? [])
    }
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "signals-report space-y-6 pb-20 md:pb-0", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-end justify-between gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "hidden md:block text-2xl font-semibold tracking-tight", children: "Báo cáo tín hiệu" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground", children: [
          "Đang phân tích ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
            f.from ?? "…",
            " → ",
            f.to ?? "…"
          ] }),
          " theo ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: f.basis === "created" ? "ngày tạo tín hiệu" : "ngày Chốt / Trượt" }),
          ". Doanh số là số Sale khai báo khi Chốt, chưa phải doanh thu kế toán xác nhận."
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", className: "md:hidden", onClick: () => setFilterOpen(true), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "h-4 w-4 mr-1" }),
          "Bộ lọc",
          activeCount ? ` (${activeCount})` : ""
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "ghost", onClick: reset, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "h-4 w-4 mr-1" }),
          "Đặt lại"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hidden md:block rounded-2xl border bg-card p-4 shadow-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 lg:grid-cols-5 gap-3 text-sm", children: filterFields }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sheet, { open: filterOpen, onOpenChange: setFilterOpen, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(SheetContent, { side: "bottom", className: "signal-mobile-sheet max-h-[85dvh] overflow-y-auto p-0 sm:max-w-xl sm:mx-auto sm:rounded-t-xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(SheetHeader, { className: "p-4 pb-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SheetTitle, { children: "Bộ lọc báo cáo" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 grid grid-cols-2 gap-3 pb-4 text-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ReportFilterFields, { f: draft, set: (k, v) => setDraft((x) => ({ ...x, [k]: v || void 0 })), setF: setDraft, sources: srcOpts.names, products: prodOpts.names, needs: needOpts.names, sales: people(report.data?.sales ?? []), creators: people(report.data?.creators ?? []), labels: (labels.data ?? []).map((l) => [l.id, l.name]) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sticky bottom-0 bg-background border-t p-3 grid grid-cols-2 gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", size: "lg", onClick: () => {
          setDraft({ basis: "created", from: `${t.slice(0, 7)}-01`, to: t });
        }, children: "Xóa bộ lọc" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "lg", onClick: () => {
          setF(draft);
          setFilterOpen(false);
        }, children: "Áp dụng" })
      ] })
    ] }) }),
    isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Đang tải…" }) : error ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-destructive", children: errMsg(error) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      insights.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-primary/20 bg-primary/5 p-4 space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-sm font-semibold text-primary", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Lightbulb, { className: "h-4 w-4" }),
          "Điểm đáng chú ý"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-1 text-sm", children: insights.map((i, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
          i.text,
          i.note && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-xs text-muted-foreground", children: i.note })
        ] }, idx)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(H, { children: "KPI tổng quan" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Kpi, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Signal, { className: "h-4 w-4" }), k: "Tổng tín hiệu", v: sum.total, hint: "Mọi tín hiệu hợp lệ trong bộ lọc (không tính tín hiệu đã hủy)." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Kpi, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-4 w-4" }), tone: "green", k: "Đã chốt", v: sum.won, hint: "Tín hiệu có trạng thái Chốt trong bộ lọc." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Kpi, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Percent, { className: "h-4 w-4" }), tone: "orange", k: "Tỷ lệ chốt", v: pct(kpi), hint: `Chốt / Tổng tín hiệu thuộc toàn bộ bộ lọc = ${kpi.won}/${kpi.total}.` }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Kpi, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "h-4 w-4" }), tone: "brand", k: "Đang xử lý", v: processing, hint: "Đang liên hệ + Đang tư vấn + Đã báo giá + Chờ xác nhận/cọc." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Kpi, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { className: "h-4 w-4" }), tone: "red", k: "Trượt", v: sum.lost, hint: "Tín hiệu có trạng thái Trượt trong bộ lọc." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Kpi, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(UserX, { className: "h-4 w-4" }), k: "Chưa phân công / Chờ nhận", v: `${sum.unassigned} / ${sum.waiting}`, hint: "Chưa có Sale phụ trách / đã giao nhưng Sale chưa tiếp nhận." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Kpi, { icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Banknote, { className: "h-4 w-4" }), tone: "green", k: "Doanh số chốt", v: fmtVnd(sum.revenue), hint: "Tổng doanh số Sale khai báo khi Chốt, chưa phải doanh thu kế toán." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Kpi,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Timer, { className: "h-4 w-4" }),
              tone: "brand",
              k: "TG tiếp nhận TB",
              v: fmtMinutes(acceptAll.avg),
              hint: `${acceptAll.valid} tín hiệu hợp lệ. Chỉ tính 08:00–17:00 Thứ Hai–Thứ Bảy (giờ VN), Chủ nhật nghỉ; tín hiệu không có phút làm việc bị loại khỏi trung bình.`
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(SignalPotentialReport, { groups: grouping("potential"), stages: report.data?.stages ?? [] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(H, { children: "Xu hướng tín hiệu" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1", children: [["day", "Ngày"], ["week", "Tuần"], ["month", "Tháng"]].map(([g, l]) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => setGran(g),
              className: cn("rounded-full border px-3 py-1 text-xs font-medium", gran === g ? "bg-primary text-primary-foreground border-primary" : "bg-card"),
              children: l
            },
            g
          )) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border bg-card p-3 shadow-sm", children: trend.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "p-6 text-sm text-muted-foreground text-center", children: "Không có dữ liệu trong khoảng thời gian đang chọn." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ChartContainer, { config: TREND_CONFIG, className: "h-[260px] w-full", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(ComposedChart, { data: trend, margin: { top: 8, right: 8, left: -18, bottom: 0 }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CartesianGrid, { vertical: false }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(XAxis, { dataKey: "label", tickLine: false, axisLine: false, interval: "preserveStartEnd", minTickGap: 24 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(YAxis, { allowDecimals: false, tickLine: false, axisLine: false }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltip, { content: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltipContent, {}) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Bar, { dataKey: "created", fill: "var(--color-created)", radius: [4, 4, 0, 0], maxBarSize: 28 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Line, { dataKey: "won", stroke: "var(--color-won)", strokeWidth: 2, dot: { r: 2.5 } })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-4 px-1 pt-2 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "h-2.5 w-2.5 rounded-sm", style: { background: C.brand } }),
              "Tín hiệu tạo trong kỳ"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "h-2.5 w-2.5 rounded-full", style: { background: C.orange } }),
              "Chốt phát sinh trong kỳ"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-1 pt-1 text-[11px] text-muted-foreground", children: "Cột theo ngày phát hiện tín hiệu; đường theo ngày Chốt thực tế trong khoảng thời gian và bộ lọc đã chọn." })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(H, { children: "Phân bố trạng thái" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-2xl border bg-card p-3 shadow-sm", children: statusDist.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "p-6 text-sm text-muted-foreground text-center", children: "Không có dữ liệu." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ChartContainer, { config: STATUS_CONFIG, className: "w-full", style: { height: Math.max(180, statusDist.length * 36) }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(BarChart, { data: statusDist, layout: "vertical", margin: { top: 0, right: 40, left: 8, bottom: 0 }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CartesianGrid, { horizontal: false }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(XAxis, { type: "number", allowDecimals: false, tickLine: false, axisLine: false }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(YAxis, { type: "category", dataKey: "label", width: 120, tickLine: false, axisLine: false }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltip, { content: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltipContent, {}) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Bar, { dataKey: "n", radius: [0, 4, 4, 0], maxBarSize: 22, label: { position: "right", fill: "currentColor", fontSize: 12 } })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "px-1 pt-1 text-[11px] text-muted-foreground", children: [
            "Đây là ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: "trạng thái hiện tại" }),
            " của từng tín hiệu (mỗi tín hiệu chỉ ở một trạng thái), không phải tỷ lệ chuyển đổi qua từng bước của phễu."
          ] })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(H, { children: "Hiệu quả nguồn tín hiệu" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1", children: [["total", "Tổng tín hiệu"], ["won", "Đã chốt"], ["rate", "Tỷ lệ chốt"]].map(([m, l]) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              onClick: () => setSrcMetric(m),
              className: cn("rounded-full border px-3 py-1 text-xs font-medium", srcMetric === m ? "bg-primary text-primary-foreground border-primary" : "bg-card"),
              children: l
            },
            m
          )) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border bg-card p-3 shadow-sm", children: [
          srcChart.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "p-6 text-sm text-muted-foreground text-center", children: "Không có dữ liệu." }) : /* @__PURE__ */ jsxRuntimeExports.jsx(ChartContainer, { config: SOURCE_CONFIG, className: "w-full", style: { height: Math.max(160, srcChart.length * 36) }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(BarChart, { data: srcChart, layout: "vertical", margin: { top: 0, right: 48, left: 8, bottom: 0 }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CartesianGrid, { horizontal: false }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(XAxis, { type: "number", allowDecimals: srcMetric === "rate", tickLine: false, axisLine: false }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(YAxis, { type: "category", dataKey: "key", width: 110, tickLine: false, axisLine: false }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltip, { content: /* @__PURE__ */ jsxRuntimeExports.jsx(ChartTooltipContent, {}) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Bar,
              {
                dataKey: "v",
                fill: "var(--color-v)",
                radius: [0, 4, 4, 0],
                maxBarSize: 22,
                label: { position: "right", fill: "currentColor", fontSize: 12, formatter: (v) => srcMetric === "rate" ? `${v}%` : v }
              }
            )
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "px-1 pt-1 text-[11px] text-muted-foreground", children: "Tỷ lệ chốt từng nguồn = Chốt của nguồn / Tổng tín hiệu của nguồn trong bộ lọc." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Tbl, { title: "Bảng so sánh nguồn", first: "Nguồn", rows: bySource.map((r) => [r.key, r.s]), cols: "mkt" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(H, { children: "Hiệu suất Sale" }),
        assignments.isPending || acceptances.isPending ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Đang tải lịch sử tiếp nhận…" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(SaleTable, { rows: bySale, name, rates: rateBySale, signalsBySale, events: assignEvents, notes: acceptNotes }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ProgressionReport, { f, name, userId: p.userId, onSale: (id) => setF((x) => ({ ...x, saleId: id })) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(H, { children: "Phân tích chi tiết" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Tbl, { title: "Theo nhóm sản phẩm", first: "Sản phẩm", rows: byProduct.map((r) => [r.key, r.s]), cols: "mkt" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Tbl, { title: "Theo nhóm nhu cầu", first: "Nhóm nhu cầu", rows: byNeed.map((r) => [r.key, r.s]), cols: "mkt" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground -mt-1", children: "Một tín hiệu chọn nhiều sản phẩm / nhóm nhu cầu được đếm ở mỗi dòng tương ứng, nên cộng các dòng có thể lớn hơn tổng tín hiệu. Tổng số ở phần KPI luôn đếm mỗi tín hiệu một lần." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border bg-card overflow-x-auto shadow-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 py-2.5 font-medium text-sm border-b", children: "Theo lý do trượt" }),
          lost.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "p-4 text-sm text-muted-foreground", children: "Chưa có tín hiệu trượt." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("table", { className: "hidden md:table w-full text-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: lost.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-t first:border-t-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2", children: r.key }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2 text-right", children: r.n })
          ] }, r.key)) }) })
        ] })
      ] })
    ] })
  ] });
}
function H({ children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground", children });
}
function Sel({ label, value, onChange, opts, noEmpty }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "space-y-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: label }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { className: "h-10 w-full rounded-md border bg-background px-2 text-sm", value: value ?? "", onChange: (e) => onChange(e.target.value), children: [
      !noEmpty && /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Tất cả" }),
      opts.map(([v, l]) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: v, children: l }, v))
    ] })
  ] });
}
function ReportFilterFields({ f, set, setF, sources, products, needs, sales, creators, labels }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sel, { label: "Tiềm năng", value: f.potential, onChange: (v) => set("potential", v), opts: Object.entries(POTENTIAL_LABEL) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sel, { label: "Giai đoạn", value: f.stage, onChange: (v) => set("stage", v), opts: Object.entries(STAGES) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sel, { label: "Nhãn", value: f.labelId, onChange: (v) => set("labelId", v), opts: labels }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sel, { label: "Tính theo", value: f.basis, onChange: (v) => setF((x) => ({ ...x, basis: v || "created" })), opts: [["created", "Ngày tạo tín hiệu"], ["closed", "Ngày chốt / trượt"]], noEmpty: true }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Từ ngày" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: f.from ?? "", onChange: (e) => set("from", e.target.value) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "space-y-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "Đến ngày" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: f.to ?? "", onChange: (e) => set("to", e.target.value) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sel, { label: "Nguồn", value: f.source, onChange: (v) => set("source", v), opts: sources.map((x) => [x, x]) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sel, { label: "Sản phẩm", value: f.product, onChange: (v) => set("product", v), opts: products.map((x) => [x, x]) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sel, { label: "Nhóm nhu cầu", value: f.needGroup, onChange: (v) => set("needGroup", v), opts: needs.map((x) => [x, x]) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sel, { label: "Sale phụ trách", value: f.saleId, onChange: (v) => set("saleId", v), opts: sales.map((x) => [x.id, x.n]) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sel, { label: "Người tạo", value: f.creatorId, onChange: (v) => set("creatorId", v), opts: creators.map((x) => [x.id, x.n]) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sel, { label: "Trạng thái", value: f.status, onChange: (v) => set("status", v), opts: [["unassigned", "Chưa phân công"], ...Object.entries(STATUS_LABEL)] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Sel, { label: "Lý do trượt", value: f.lostReason, onChange: (v) => set("lostReason", v), opts: SIGNAL_LOST_REASONS.map((x) => [x, x]) })
  ] });
}
const KPI_TONE = {
  brand: "text-primary bg-primary/10",
  green: "text-emerald-600 bg-emerald-500/10",
  red: "text-destructive bg-destructive/10",
  orange: "text-[oklch(0.62_0.17_55)] bg-[oklch(0.72_0.17_55)]/10"
};
function Kpi({ icon, k, v, hint, tone }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border bg-card p-3.5 shadow-sm", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("inline-flex h-8 w-8 items-center justify-center rounded-xl", tone ? KPI_TONE[tone] : "bg-muted text-muted-foreground"), children: icon }),
      hint && /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipProvider, { delayDuration: 200, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Tooltip, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { tabIndex: 0, className: "cursor-help text-xs text-muted-foreground", children: "?" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipContent, { className: "max-w-xs whitespace-normal", children: hint })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 text-2xl font-semibold leading-tight", children: v }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-muted-foreground mt-0.5", children: k })
  ] });
}
function Tbl({ title, first, rows, cols }) {
  const head = cols === "mkt" ? ["Tín hiệu", "Chốt", "Trượt", "Tỷ lệ chốt", "Doanh số"] : ["Được giao", "Đã tiếp nhận", "Đang liên hệ", "Đang tư vấn", "Đã báo giá", "Chờ xác nhận / cọc", "Chốt", "Trượt", "Doanh số"];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border bg-card overflow-x-auto shadow-sm", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 py-2.5 font-medium text-sm border-b", children: title }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "md:hidden divide-y px-3", children: rows.map(([key, s]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-3 text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: key }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-1 mt-2 text-xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "Tín hiệu: ",
          s.total
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "Chốt / Trượt: ",
          s.won,
          " / ",
          s.lost
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "Tỷ lệ chốt: ",
          pct(s)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: fmtVnd(s.revenue) })
      ] })
    ] }, key)) }),
    rows.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "p-4 text-sm text-muted-foreground", children: "Chưa có dữ liệu." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "hidden md:table w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "text-xs text-muted-foreground bg-muted/40", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2 text-left font-medium", children: first }),
        head.map((h) => /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2 text-right font-medium whitespace-nowrap", children: h }, h))
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: rows.map(([k, s]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-t", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2", children: k }),
        (cols === "mkt" ? [s.total, s.won, s.lost, pct(s), fmtVnd(s.revenue)] : [s.total - s.unassigned, s.accepted, s.contacting, s.consulting, s.quoted, s.deposit, s.won, s.lost, fmtVnd(s.revenue)]).map((v, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2 text-right whitespace-nowrap", children: v }, i))
      ] }, k)) })
    ] })
  ] });
}
const ACCEPT_HINT = "Chỉ tính thời gian 08:00–17:00 từ Thứ Hai đến Thứ Bảy, theo giờ Việt Nam; Chủ nhật nghỉ hoàn toàn. Tín hiệu không có phút làm việc giữa lúc giao và tiếp nhận không tham gia tính trung bình.";
function SaleTable({ rows, name, rates, signalsBySale, events, notes }) {
  const [sort, setSort] = reactExports.useState("default");
  const data = reactExports.useMemo(() => rows.map((r) => {
    const k = rates.get(r.key);
    const rate = k && k.total > 0 ? k.won / k.total * 100 : null;
    const acc = acceptStat(signalsBySale.get(r.key) ?? [], events, notes);
    return { ...r, rate, acc };
  }), [rows, rates, signalsBySale, events, notes]);
  const sorted = reactExports.useMemo(() => {
    if (sort === "rate") return [...data].sort((a, b) => (b.rate ?? -1) - (a.rate ?? -1));
    if (sort === "accept") return [...data].sort((a, b) => (a.acc.avg ?? Infinity) - (b.acc.avg ?? Infinity));
    return data;
  }, [data, sort]);
  const head = ["Được giao", "Đã tiếp nhận", "Đang liên hệ", "Đang tư vấn", "Đã báo giá", "Chờ xác nhận / cọc", "Chốt", "Trượt", "Doanh số"];
  const sortBtn = (key, label) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "button",
    {
      type: "button",
      onClick: () => setSort((s) => s === key ? "default" : key),
      className: `whitespace-nowrap font-medium ${sort === key ? "text-foreground underline" : ""}`,
      title: "Bấm để sắp xếp",
      children: [
        label,
        sort === key ? key === "rate" ? " ↓" : " ↑" : ""
      ]
    }
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border bg-card overflow-x-auto shadow-sm", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 py-2.5 font-medium text-sm border-b", children: "Theo Sale được phân công" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "md:hidden divide-y px-3", children: sorted.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-3 text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: name(r.key) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-1 mt-2 text-xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "Được giao: ",
          r.s.total - r.s.unassigned
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "Chốt / Trượt: ",
          r.s.won,
          " / ",
          r.s.lost
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "Tỷ lệ: ",
          r.rate == null ? "—" : r.rate.toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + "%"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "Tiếp nhận: ",
          fmtMinutes(r.acc.avg)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "col-span-2", children: [
          "Doanh số: ",
          fmtVnd(r.s.revenue)
        ] })
      ] })
    ] }, r.key)) }),
    rows.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "p-4 text-sm text-muted-foreground", children: "Chưa có dữ liệu." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "hidden md:table w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "text-xs text-muted-foreground bg-muted/40", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2 text-left font-medium", children: "Sale" }),
        head.map((h) => /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2 text-right font-medium whitespace-nowrap", children: h }, h)),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2 text-right", children: sortBtn("rate", "Tỷ lệ chốt") }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2 text-right", title: ACCEPT_HINT, children: sortBtn("accept", "TG tiếp nhận TB") })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: sorted.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-t", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2", children: name(r.key) }),
        [r.s.total - r.s.unassigned, r.s.accepted, r.s.contacting, r.s.consulting, r.s.quoted, r.s.deposit, r.s.won, r.s.lost, fmtVnd(r.s.revenue)].map((v, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2 text-right whitespace-nowrap", children: v }, i)),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-2 text-right whitespace-nowrap", children: [
          r.rate == null ? "—" : `${r.rate.toLocaleString("vi-VN", { maximumFractionDigits: 2 })}%`,
          r.rate != null && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "block text-[11px] text-muted-foreground", children: [
            r.s.won,
            "/",
            rates.get(r.key)?.total ?? 0,
            " tín hiệu"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2 text-right whitespace-nowrap", children: /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipProvider, { delayDuration: 200, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Tooltip, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { tabIndex: 0, className: "cursor-help", children: fmtMinutes(r.acc.avg) }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(TooltipContent, { className: "max-w-sm whitespace-normal space-y-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: r.acc.avg == null ? "Không có tín hiệu đủ điều kiện tính trung bình." : `Trung bình trước làm tròn: ${(r.acc.avg * 60).toLocaleString("vi-VN", { maximumFractionDigits: 12 })} giây (${r.acc.avg.toLocaleString("vi-VN", { maximumFractionDigits: 12 })} phút).` }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              r.acc.valid,
              "/",
              r.s.accepted,
              " tín hiệu hợp lệ / đã tiếp nhận."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              r.acc.accepted - r.acc.valid,
              " tín hiệu có 0 phút làm việc; ",
              Math.max(0, r.s.accepted - r.acc.accepted),
              " tín hiệu đã tiếp nhận thiếu hoặc sai mốc giao/nhận."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: ACCEPT_HINT })
          ] })
        ] }) }) })
      ] }, r.key)) })
    ] })
  ] });
}
const SplitComponent = () => /* @__PURE__ */ jsxRuntimeExports.jsx(RequirePermission, { perm: ["signal.report", "signal.manage"], children: /* @__PURE__ */ jsxRuntimeExports.jsx(SignalsReport, {}) });
export {
  SplitComponent as component
};
