import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { u as useQueryClient, a as useQuery, b as useMutation } from "../_libs/tanstack__react-query.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { F as useAuth, u as useCurrentUser, aS as centerPlanAccessQuery, aT as centerPlanRowsQuery, B as Button, l as Badge, D as Dialog, x as DialogContent, y as DialogHeader, A as DialogTitle, a9 as DialogDescription, I as Input, aY as CENTER_PLAN_STATUS, aU as centerPlanSave, aW as centerPlanRequestLate, aV as centerPlanRequestRevision, aX as centerPlanReviewLate } from "./router-Dkd1rUvh.mjs";
import { p as periodLabel, g as googleDocsOk } from "./documents-RNnMLtSC.mjs";
import { c as bizMilestonesQuery } from "./queries-D_iIARlF.mjs";
import { B as BizDeadlineEditor } from "./BizDeadlineEditor-DKDt3OS2.mjs";
import { T as Textarea } from "./textarea-DRHh15NQ.mjs";
import { T as Tabs, a as TabsList, b as TabsTrigger } from "./tabs-fQTQ7XvJ.mjs";
import { S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from "./select-P6e-mgbA.mjs";
import { aC as RefreshCw, y as Settings, ao as Pencil, ag as ExternalLink, ab as RotateCcw, F as FileText, ad as Send } from "../_libs/lucide-react.mjs";
function vnPeriod() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "numeric" }).formatToParts(/* @__PURE__ */ new Date());
  const value = (type) => Number(parts.find((p) => p.type === type)?.value || 1);
  return { year: value("year"), month: value("month") };
}
function nextPlanPeriod(kind, current = vnPeriod()) {
  if (kind === "year") return { year: current.year + 1, period: 1 };
  if (kind === "quarter") {
    const quarter = Math.ceil(current.month / 3);
    return { year: current.year + (quarter === 4 ? 1 : 0), period: quarter === 4 ? 1 : quarter + 1 };
  }
  return { year: current.year + (current.month === 12 ? 1 : 0), period: current.month === 12 ? 1 : current.month + 1 };
}
const humanArea = {
  b2b: "Kinh doanh B2B",
  distribution: "Phân Phối",
  showroom: "Showroom",
  marketing: "Marketing"
};
function PlanStatus({ status }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: status === "changes" ? "destructive" : status === "submitted" || status === "resubmitted" ? "secondary" : "outline", children: CENTER_PLAN_STATUS[status] ?? status });
}
const planTime = (v) => v ? new Date(v).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : "Chưa quy định";
function Timeliness({ submitted, due }) {
  if (!due) return null;
  const dueAt = Date.parse(due);
  if (submitted) return Date.parse(submitted) <= dueAt ? /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", className: "border-success/60 text-success", children: "Nộp đúng hạn" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "destructive", children: "Nộp quá hạn" });
  return Date.now() > dueAt ? /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "destructive", children: "Chưa nộp · Quá hạn" }) : null;
}
function CenterPlans({ area }) {
  const uid = useAuth((s) => s.currentUserId) ?? "";
  const { isSuperAdmin } = useCurrentUser();
  const current = vnPeriod();
  const [kind, setKind] = reactExports.useState("month");
  const [year, setYear] = reactExports.useState(() => nextPlanPeriod("month", current).year);
  const [period, setPeriod] = reactExports.useState(() => nextPlanPeriod("month", current).period);
  const [editorOpen, setEditorOpen] = reactExports.useState(false);
  const [url, setUrl] = reactExports.useState("");
  const [notes, setNotes] = reactExports.useState("");
  const [reviewTarget, setReviewTarget] = reactExports.useState(null);
  const [reviewComment, setReviewComment] = reactExports.useState("");
  const [lateOpen, setLateOpen] = reactExports.useState(false);
  const [settingsOpen, setSettingsOpen] = reactExports.useState(false);
  const [lateReason, setLateReason] = reactExports.useState("");
  const qc = useQueryClient();
  const access = useQuery({ ...centerPlanAccessQuery(uid), enabled: !!uid });
  const allowed = access.data?.[area] === true;
  const query = useQuery({ ...centerPlanRowsQuery(uid, area, kind, year, period), enabled: !!uid && allowed });
  const rows = reactExports.useMemo(() => query.data?.rows ?? [], [query.data]);
  query.data?.phase;
  const milestones = useQuery({ ...bizMilestonesQuery(`plan_${kind}`, year, period), enabled: !!uid && allowed });
  const mine = rows.find((r) => r.user_id === uid);
  const others = rows.filter((r) => r.user_id !== uid);
  const maxPeriod = kind === "month" ? 12 : kind === "quarter" ? 4 : 1;
  const canEdit = !!mine && ["missing", "draft", "changes"].includes(mine.status);
  const canSubmit = canEdit;
  const refresh = () => qc.invalidateQueries({ queryKey: ["center-plans", uid, area] });
  const save = useMutation({
    mutationFn: ({ submit }) => {
      if (submit && !googleDocsOk(url)) throw new Error("Vui lòng nhập link Google Docs kế hoạch chính thức.");
      if (url.trim() && !googleDocsOk(url)) throw new Error("Link Google Docs không hợp lệ.");
      return centerPlanSave({ area, kind, year, period, url: url.trim(), notes: notes.trim(), submit, revision: mine?.revision ?? 0 });
    },
    onSuccess: async (_, args) => {
      await refresh();
      toast.success(args.submit ? "Đã nộp kế hoạch." : "Đã lưu bản nháp.");
      setEditorOpen(false);
    },
    onError: (e) => toast.error(e.message)
  });
  const review = useMutation({
    mutationFn: (target) => centerPlanRequestRevision(target.id, reviewComment.trim(), target.revision),
    onSuccess: async () => {
      await refresh();
      toast.success("Đã gửi yêu cầu chỉnh sửa.");
      setReviewTarget(null);
      setReviewComment("");
    },
    onError: (e) => toast.error(e.message)
  });
  const late = useMutation({
    mutationFn: () => centerPlanRequestLate({ area, kind, year, period, reason: lateReason.trim() }),
    onSuccess: async () => {
      await refresh();
      setLateOpen(false);
      setLateReason("");
      toast.success("Đã gửi yêu cầu nộp bù cho quản lý.");
    },
    onError: (e) => toast.error(e.message)
  });
  useMutation({
    mutationFn: ({ id, approve }) => centerPlanReviewLate(id, approve, ""),
    onSuccess: async () => {
      await refresh();
      toast.success("Đã xử lý yêu cầu nộp bù.");
    },
    onError: (e) => toast.error(e.message)
  });
  const openEditor = () => {
    if (!canEdit) return;
    setUrl(mine?.url ?? "");
    setNotes(mine?.notes ?? "");
    setEditorOpen(true);
  };
  const changeKind = (value) => {
    const next = value;
    setKind(next);
    const target = nextPlanPeriod(next);
    setYear(target.year);
    setPeriod(target.period);
  };
  if (access.isPending) return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { role: "status", className: "text-sm text-muted-foreground", children: "Đang xác minh quyền theo vị trí…" });
  if (access.error) return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { role: "alert", className: "rounded-lg border p-5 space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-destructive", children: [
      "Chưa xác minh được quyền Kế hoạch ",
      humanArea[area],
      ". Hệ thống có thể chưa cập nhật database."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => void access.refetch(), children: "Thử lại" })
  ] });
  if (!allowed) return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { role: "alert", className: "rounded-lg border p-5 text-sm", children: [
    "Tài khoản chưa có vị trí đang hiệu lực tại hệ ",
    humanArea[area],
    " hoặc không có quyền xem kế hoạch trong hệ này."
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5 pb-28 sm:pb-8", children: [
    access.data && Object.values(access.data).filter(Boolean).length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs("nav", { "aria-label": "Chuyển khu vực Kế hoạch", className: "flex flex-wrap gap-2 border-b pb-3", children: [
      access.data.b2b && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: area === "b2b" ? "default" : "outline", asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/biz/plans", children: "B2B" }) }),
      access.data.distribution && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: area === "distribution" ? "default" : "outline", asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/distribution/plans", children: "Phân Phối" }) }),
      access.data.showroom && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: area === "showroom" ? "default" : "outline", asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/showroom/plans", children: "Showroom" }) }),
      access.data.marketing && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", variant: area === "marketing" ? "default" : "outline", asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/marketing/plans", children: "Marketing" }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Tabs, { value: kind, onValueChange: changeKind, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(TabsList, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "month", children: "Tháng" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "quarter", children: "Quý" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "year", children: "Năm" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: String(year), onValueChange: (v) => setYear(Number(v)), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { "aria-label": "Năm kế hoạch", className: "w-28", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: Array.from({ length: 201 }, (_, i) => 2200 - i).map((y) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: String(y), children: y }, y)) })
      ] }),
      maxPeriod > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: String(period), onValueChange: (v) => setPeriod(Number(v)), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { "aria-label": "Kỳ kế hoạch", className: "w-32", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: Array.from({ length: maxPeriod }, (_, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectItem, { value: String(i + 1), children: [
          kind === "month" ? "Tháng" : "Quý",
          " ",
          i + 1
        ] }, i + 1)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "icon", "aria-label": "Làm mới", onClick: () => void query.refetch(), children: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "h-4 w-4" }) }),
      isSuperAdmin && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", size: "sm", onClick: () => setSettingsOpen(true), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Settings, { className: "mr-2 h-4 w-4" }),
        "Cài đặt hạn nộp"
      ] })
    ] }),
    query.isPending && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { role: "status", children: "Đang tải kế hoạch…" }),
    query.error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { role: "alert", className: "rounded-lg border p-4 space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-destructive", children: [
        "Không tải được danh sách kế hoạch: ",
        query.error.message
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", onClick: () => void query.refetch(), children: "Thử lại" })
    ] }),
    query.isSuccess && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-xl border bg-card p-4 space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-lg font-semibold", children: "Kế hoạch của tôi" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground", children: [
              periodLabel(kind, year, period),
              " · ",
              humanArea[area]
            ] })
          ] }),
          mine && /* @__PURE__ */ jsxRuntimeExports.jsx(PlanStatus, { status: mine.status })
        ] }),
        !mine && !isSuperAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { role: "alert", className: "text-sm text-muted-foreground", children: "Không tìm thấy vị trí nộp kế hoạch đang hiệu lực. Kiểm tra Cơ cấu tổ chức." }),
        !mine && isSuperAdmin && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Quản trị tổng: đang xem đầy đủ nhân sự và kế hoạch của hệ này." }),
        milestones.data && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground", children: [
          "Hạn cuối nộp: ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-foreground", children: planTime(milestones.data.due) }),
          " (giờ Việt Nam)"
        ] }),
        milestones.error && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { role: "alert", className: "text-xs text-destructive", children: [
          "Chưa tải được lịch nộp. ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { type: "button", size: "sm", variant: "outline", onClick: () => void milestones.refetch(), children: "Thử lại" })
        ] }),
        mine && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Timeliness, { submitted: mine.first_submitted_at, due: milestones.data?.due }) }),
        mine && !mine.first_submitted_at && milestones.data?.due && Date.now() > Date.parse(milestones.data.due) && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-destructive", children: "Đã quá hạn. Vẫn nộp được, kế hoạch sẽ được ghi nhận Nộp quá hạn." }),
        mine?.review_comment && mine.status === "changes" && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-destructive", children: [
          "Yêu cầu chỉnh sửa: ",
          mine.review_comment
        ] }),
        mine?.last_submitted_at && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
          "Gửi gần nhất: ",
          new Date(mine.last_submitted_at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
          canEdit && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: openEditor, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "mr-2 h-4 w-4" }),
            mine?.status === "changes" ? "Sửa và nộp lại" : mine?.status === "draft" ? "Tiếp tục kế hoạch" : "Tạo kế hoạch"
          ] }),
          mine?.url && googleDocsOk(mine.url) && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: mine.url, target: "_blank", rel: "noopener noreferrer", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "mr-2 h-4 w-4" }),
            "Mở Google Docs"
          ] }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Kế hoạch nộp bằng Google Docs. Sau khi nộp, chỉ chỉnh sửa được nếu quản lý yêu cầu." })
      ] }),
      others.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-lg font-semibold", children: "Kế hoạch thuộc phạm vi quản lý" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Badge, { variant: "outline", children: [
              others.filter((r) => r.first_submitted_at).length,
              "/",
              others.length,
              " đã nộp"
            ] }),
            milestones.data?.due && /* @__PURE__ */ jsxRuntimeExports.jsxs(Badge, { variant: "outline", children: [
              others.filter((r) => r.first_submitted_at && Date.parse(r.first_submitted_at) > Date.parse(milestones.data.due)).length,
              " nộp quá hạn"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-3 md:grid-cols-2 xl:grid-cols-3", children: others.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl border bg-card p-4 space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium break-words", children: row.employee_name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: row.unit_name })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(PlanStatus, { status: row.status }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Timeliness, { submitted: row.first_submitted_at, due: milestones.data?.due })
            ] })
          ] }),
          row.last_submitted_at && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
            "Nộp: ",
            new Date(row.last_submitted_at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
            row.url && googleDocsOk(row.url) && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", size: "sm", asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: row.url, target: "_blank", rel: "noopener noreferrer", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "mr-2 h-4 w-4" }),
              "Xem kế hoạch"
            ] }) }),
            row.can_review && row.id && ["submitted", "resubmitted"].includes(row.status) && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", size: "sm", onClick: () => {
              setReviewTarget(row);
              setReviewComment("");
            }, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "mr-2 h-4 w-4" }),
              "Yêu cầu sửa"
            ] })
          ] })
        ] }, row.user_id)) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: editorOpen, onOpenChange: (v) => {
      if (!save.isPending) setEditorOpen(v);
    }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-lg max-h-[90dvh] overflow-y-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { children: [
          "Kế hoạch ",
          periodLabel(kind, year, period)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "Nhập tài liệu chính thức. Có thể lưu nháp trước khi nộp." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-medium", htmlFor: "center-plan-url", children: "Link Google Docs *" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            id: "center-plan-url",
            type: "url",
            value: url,
            onChange: (e) => setUrl(e.target.value),
            placeholder: "https://docs.google.com/document/d/…",
            "aria-invalid": !!url && !googleDocsOk(url)
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "text-sm font-medium block", htmlFor: "center-plan-notes", children: "Ghi chú" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { id: "center-plan-notes", value: notes, onChange: (e) => setNotes(e.target.value), maxLength: 5e3, rows: 3 }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2 pt-3 border-t", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", disabled: save.isPending, onClick: () => save.mutate({ submit: false }), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { className: "mr-2 h-4 w-4" }),
            "Lưu nháp"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { disabled: save.isPending || !canSubmit || !googleDocsOk(url), onClick: () => save.mutate({ submit: true }), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "mr-2 h-4 w-4" }),
            mine?.status === "changes" ? "Nộp lại" : "Nộp kế hoạch"
          ] })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: settingsOpen, onOpenChange: (v) => {
      setSettingsOpen(v);
      if (!v) void milestones.refetch();
    }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-4xl max-h-[90dvh] overflow-y-auto", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Cài đặt hạn nộp kế hoạch" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "Áp dụng chung cho Kinh doanh B2B, Phân Phối và Showroom. Nộp sau hạn vẫn được, hệ thống ghi nhận Nộp quá hạn." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(BizDeadlineEditor, { planOnly: true })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: lateOpen, onOpenChange: (v) => {
      if (!late.isPending) setLateOpen(v);
    }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-md", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Xin nộp bù kế hoạch" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { children: [
          periodLabel(kind, year, period),
          " · ",
          humanArea[area],
          ". Quản lý trong cây tổ chức sẽ xem và xử lý yêu cầu."
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Textarea,
        {
          "aria-label": "Lý do xin nộp bù",
          rows: 4,
          maxLength: 2e3,
          value: lateReason,
          onChange: (e) => setLateReason(e.target.value),
          placeholder: "Trình bày lý do xin nộp bù…"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { disabled: late.isPending || lateReason.trim().length < 5, onClick: () => late.mutate(), children: "Gửi yêu cầu" })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: !!reviewTarget, onOpenChange: (v) => {
      if (!v && !review.isPending) setReviewTarget(null);
    }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "max-w-md", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: "Yêu cầu chỉnh sửa kế hoạch" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogDescription, { children: [
          reviewTarget?.employee_name,
          " · ",
          periodLabel(kind, year, period)
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Textarea,
        {
          "aria-label": "Nội dung cần sửa",
          rows: 4,
          value: reviewComment,
          maxLength: 2e3,
          onChange: (e) => setReviewComment(e.target.value),
          placeholder: "Ghi rõ nội dung cần chỉnh sửa…"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { disabled: review.isPending || reviewComment.trim().length < 3, onClick: () => {
        if (reviewTarget) review.mutate(reviewTarget);
      }, children: "Gửi yêu cầu chỉnh sửa" })
    ] }) })
  ] });
}
export {
  CenterPlans as C
};
