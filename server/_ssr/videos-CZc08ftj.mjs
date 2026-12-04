import { j as jsxRuntimeExports, r as reactExports } from "../_libs/react.mjs";
import { b as useStore, u as useCurrentUser, P as PageHeader, B as Button, I as Input, az as VIDEO_STATUSES, f as fmtDate, C as Card, o as CardContent, D as Dialog, x as DialogContent, y as DialogHeader, A as DialogTitle, E as DialogFooter, L as Label, al as uid, aA as VIDEO_TYPES, aB as VIDEO_USE_CHANNELS } from "./router-MeBWQiAN.mjs";
import { r as readOpenParam, s as syncOpenParam } from "./deep-link-CfE7_DgM.mjs";
import { R as RequirePermission } from "./PermissionGate-Bi3UKrVP.mjs";
import { S as StatusBadge } from "./StatusBadge-D-Xqronx.mjs";
import { S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from "./select-CVf8RUiu.mjs";
import { T as Textarea } from "./textarea-Dc6asypc.mjs";
import { T as Tabs, a as TabsList, b as TabsTrigger, c as TabsContent } from "./tabs-DhUNFVwZ.mjs";
import { S as SpecialtyStaffPicker } from "./SpecialtyStaffPicker-D2T1j-Rs.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { saveDesignOrder } from "./api-Bf_55NQ7.mjs";
import { u as useDesignCatalogs, D as DesignAssigneePicker } from "./DesignAssigneePicker-CgltsNn0.mjs";
import { c as designCan } from "./recordContext.server-a38MmDl0.mjs";
import "../_libs/seroval.mjs";
import { a6 as Plus, f as Search, g as SlidersHorizontal, bo as Table, i as LayoutGrid, bp as Calendar, bq as Clapperboard, a8 as UserRound, s as ChevronRight, ag as ExternalLink, ao as Pencil, ap as Trash2, aW as History, W as Palette, ad as Send, aJ as Play, q as Check, ab as RotateCcw, Q as Camera, br as Scissors, x as Package, d as CheckCheck, bj as Undo2, X, aZ as TriangleAlert } from "../_libs/lucide-react.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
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
import "./client-DfPXH9B8.mjs";
import "../_libs/supabase__supabase-js.mjs";
import "../_libs/supabase__postgrest-js.mjs";
import "../_libs/supabase__realtime-js.mjs";
import "../_libs/supabase__phoenix.mjs";
import "../_libs/supabase__storage-js.mjs";
import "../_libs/iceberg-js.mjs";
import "../_libs/supabase__auth-js.mjs";
import "tslib";
import "../_libs/supabase__functions-js.mjs";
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
import "./auth-errors-CN_iHaBn.mjs";
import "./branding-Bpuupoin.mjs";
import "../_libs/clsx.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/class-variance-authority.mjs";
import "./assistant.server-JDNLCwR7.mjs";
import "./personalContext.server-DsnLK7dc.mjs";
import "./providerKey.server-B-9Y0wNz.mjs";
import "./client.server-D5ro3rAQ.mjs";
import "./logic-DI94FmGj.mjs";
import "./catalog-BGi2Ua05.mjs";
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
import "../_libs/radix-ui__react-select.mjs";
import "../_libs/radix-ui__number.mjs";
import "../_libs/radix-ui__react-tabs.mjs";
import "./marketingSpecialties-CqUITqGr.mjs";
function emptyVideo(brandId) {
  return {
    id: uid(),
    title: "",
    brandId,
    status: "Kế hoạch",
    revisions: 0,
    history: [],
    createdAt: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
  };
}
function VideoFormFields({ value, onChange }) {
  const { brands, people, plans, topics, socialPosts } = useStore();
  const set = (x) => onChange({ ...value, ...x });
  const personSelect = (val, on) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: val || "_", onValueChange: (v) => on(v === "_" ? void 0 : v), children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "—" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "_", children: "—" }),
      people.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: p.name, children: p.name }, p.id))
    ] })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 sm:grid-cols-2 max-h-[60vh] overflow-y-auto pr-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Tên video *" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: value.title, onChange: (e) => set({ title: e.target.value }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Thương hiệu *" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: value.brandId, onValueChange: (v) => set({ brandId: v }), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: brands.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: b.id, children: b.name }, b.id)) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Loại video" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: value.videoType || "_", onValueChange: (v) => set({ videoType: v === "_" ? void 0 : v }), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "—" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "_", children: "—" }),
          VIDEO_TYPES.map((t) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: t, children: t }, t))
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Kênh sử dụng" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: value.channels || "", onChange: (e) => set({ channels: e.target.value }), placeholder: VIDEO_USE_CHANNELS.join(", ") })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Mục đích video" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: value.purpose || "", onChange: (e) => set({ purpose: e.target.value }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Chủ đề triển khai" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: value.topic || "_", onValueChange: (v) => set({ topic: v === "_" ? void 0 : v }), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "—" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "_", children: "—" }),
          topics.map((x) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: x, children: x }, x))
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Plan liên quan" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: value.plan || "_", onValueChange: (v) => set({ plan: v === "_" ? void 0 : v }), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "—" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "_", children: "—" }),
          plans.map((x) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: x, children: x }, x))
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Mô tả / brief" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { rows: 2, value: value.description || "", onChange: (e) => set({ description: e.target.value }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Người giao việc" }),
      personSelect(value.assigner, (v) => set({ assigner: v }))
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Người phụ trách" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(SpecialtyStaffPicker, { specialty: "video", value: value.owner, valueId: value.ownerId, onChange: (v, id) => set({ owner: v, ownerId: id }), people })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Người duyệt" }),
      personSelect(value.reviewer, (v) => set({ reviewer: v }))
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Deadline kịch bản" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: value.scriptDeadline || "", onChange: (e) => set({ scriptDeadline: e.target.value }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Deadline video *" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: value.deadline || "", onChange: (e) => set({ deadline: e.target.value }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Ngày dự kiến đăng" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { type: "date", value: value.scheduledPublishDate || "", onChange: (e) => set({ scheduledPublishDate: e.target.value }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2 grid gap-3 sm:grid-cols-2 border-t pt-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sm:col-span-2 text-xs font-medium text-muted-foreground", children: "Tài liệu" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Link kịch bản" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: value.scriptLink || "", onChange: (e) => set({ scriptLink: e.target.value }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Link footage" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: value.footageLink || "", onChange: (e) => set({ footageLink: e.target.value }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Link bản dựng" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: value.editLink || "", onChange: (e) => set({ editLink: e.target.value }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Link video hoàn thiện" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: value.finalLink || "", onChange: (e) => set({ finalLink: e.target.value }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Link video đã đăng" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: value.publishedLink || "", onChange: (e) => set({ publishedLink: e.target.value }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Link tài nguyên" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: value.resourcesLink || "", onChange: (e) => set({ resourcesLink: e.target.value }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2 grid gap-3 sm:grid-cols-2 border-t pt-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sm:col-span-2 text-xs font-medium text-muted-foreground", children: "Liên kết Social" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Bài social liên quan" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: value.socialPostId || "_", onValueChange: (v) => set({ socialPostId: v === "_" ? void 0 : v }), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "—" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "_", children: "—" }),
            socialPosts.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: p.id, children: p.title }, p.id))
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Kênh social sử dụng" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: value.socialChannel || "", onChange: (e) => set({ socialChannel: e.target.value }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Link bài social đã đăng" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { value: value.socialPublishedLink || "", onChange: (e) => set({ socialPublishedLink: e.target.value }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "sm:col-span-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Ghi chú nội bộ" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { rows: 2, value: value.notes || "", onChange: (e) => set({ notes: e.target.value }) })
    ] })
  ] });
}
function VideoFormDialog({
  open,
  onOpenChange,
  initial,
  onSubmit
}) {
  const { brands } = useStore();
  const [v, setV] = reactExports.useState(initial ?? emptyVideo(brands[0]?.id || ""));
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "video-mobile-dialog max-w-3xl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: initial ? "Chỉnh sửa video" : "Tạo video mới" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(VideoFormFields, { value: v, onChange: setV }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { className: "video-form-footer mt-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", onClick: () => onOpenChange(false), children: "Huỷ" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: () => {
        if (!v.title.trim()) {
          toast.error("Nhập tên video");
          return;
        }
        if (!v.brandId) {
          toast.error("Chọn thương hiệu");
          return;
        }
        onSubmit(v);
        onOpenChange(false);
      }, children: "Lưu" })
    ] })
  ] }) });
}
function VideoDetailDialog({
  open,
  onOpenChange,
  video
}) {
  const s = useStore();
  const { user, can, isAdmin } = useCurrentUser();
  const [draft, setDraft] = reactExports.useState(video);
  const [reviewNote, setReviewNote] = reactExports.useState("");
  const [forceTo, setForceTo] = reactExports.useState(video.status);
  const [forceReason, setForceReason] = reactExports.useState("");
  const [designAssignee, setDesignAssignee] = reactExports.useState("");
  const [designAssigneeId, setDesignAssigneeId] = reactExports.useState("");
  const designCatalogs = useDesignCatalogs();
  const userName = user?.fullName || user?.username || "Hệ thống";
  const isOwner = !!user && (video.ownerId === user.id || video.owner === userName);
  const canAct = (perm, byOwner = false) => isAdmin || can(perm) || byOwner && isOwner;
  function pushHistory(entry) {
    return [...video.history || [], {
      ...entry,
      at: (/* @__PURE__ */ new Date()).toISOString(),
      byId: user?.id,
      byName: userName
    }];
  }
  function transition(toStatus, action, opts) {
    const history = pushHistory({ action, fromStatus: video.status, toStatus, note: opts?.note, forced: opts?.forced });
    const patch = {
      status: toStatus,
      history,
      reviewNotes: opts?.note ?? video.reviewNotes,
      ...opts?.bumpRevisions ? { revisions: (video.revisions || 0) + 1 } : {},
      ...opts?.extra || {}
    };
    if (toStatus === "Hoàn thành" && !video.completedAt) patch.completedAt = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    s.update("videos", video.id, patch);
    toast.success(action);
    onOpenChange(false);
  }
  function saveDraft() {
    const { id, status, history, revisions, reviewNotes, ...rest } = draft;
    s.update("videos", video.id, rest);
    toast.success("Đã lưu thay đổi");
  }
  async function createDesignOrderForThumbnail() {
    if (!designCan(can, "marketing_design", "create")) {
      toast.error("Không có quyền tạo Ấn phẩm Marketing");
      return;
    }
    if (s.orders.some((o) => o.videoId === video.id && o.type === "Thumbnail video")) {
      toast.info("Video đã có yêu cầu Thumbnail");
      return;
    }
    if (!designAssignee || !designAssigneeId) {
      toast.error("Chọn nhân viên Thiết kế thực hiện.");
      return;
    }
    if (designAssignee === userName) {
      toast.error("Người duyệt phải khác người thực hiện.");
      return;
    }
    const category = designCatalogs.data?.find((c) => c.workflow_kind === "marketing_design" && c.kind === "work" && c.active && c.name === "Thumbnail Video");
    if (!category) {
      toast.error("Chưa cấu hình loại ấn phẩm Thumbnail Video.");
      return;
    }
    const brand = s.brands.find((b) => b.id === video.brandId);
    try {
      await saveDesignOrder(uid(), {
        title: `Thumbnail / ảnh cho video ${video.title}`,
        brandId: video.brandId,
        type: "Thumbnail video",
        workCategoryId: category.id,
        workCategoryName: category.name,
        source: "Video",
        workflowKind: "marketing_design",
        videoId: video.id,
        reviewer: userName,
        requester: userName,
        assignee: designAssignee,
        assigneeId: designAssigneeId,
        refLink: video.finalLink || video.editLink,
        status: "Chờ nhận việc",
        history: [{ at: (/* @__PURE__ */ new Date()).toISOString(), byId: user?.id, byName: userName, action: "Tạo Job Thumbnail từ Video", toStatus: "Chờ nhận việc" }],
        brief: `Cần thumbnail / ảnh cho video "${video.title}"${brand ? ` của ${brand.name}` : ""}.`
      });
      await s.reload();
      toast.success("Đã tạo Order Thiết Kế cho video");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Không tạo được Order");
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { className: "video-mobile-dialog max-w-3xl", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { className: "flex items-center gap-3 flex-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: video.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { value: video.status }),
      !!video.revisions && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
        "Sửa ",
        video.revisions,
        " lần"
      ] })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Tabs, { defaultValue: "info", className: "video-detail-tabs", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(TabsList, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "info", children: "Thông tin" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TabsTrigger, { value: "workflow", children: "Quy trình" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(TabsTrigger, { value: "history", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(History, { className: "h-3.5 w-3.5 mr-1" }),
          "Lịch sử"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(TabsContent, { value: "info", className: "mt-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(VideoFormFields, { value: draft, onChange: setDraft }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3 max-w-sm", children: /* @__PURE__ */ jsxRuntimeExports.jsx(DesignAssigneePicker, { flow: "marketing_design", value: designAssignee, valueId: designAssigneeId, onChange: (name, id) => {
          setDesignAssignee(name || "");
          setDesignAssigneeId(id || "");
        }, required: true }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between mt-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", disabled: !designAssigneeId, onClick: createDesignOrderForThumbnail, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Palette, { className: "h-4 w-4 mr-1" }),
            "+ Tạo Order Thiết Kế"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { onClick: saveDraft, variant: "outline", children: "Lưu thay đổi" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(TabsContent, { value: "workflow", className: "mt-3 space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-md border p-3 bg-muted/30 text-sm grid sm:grid-cols-3 gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: "Phụ trách:" }),
            " ",
            video.owner || "—"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: "Người duyệt:" }),
            " ",
            video.reviewer || "—"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: "Deadline:" }),
            " ",
            fmtDate(video.deadline)
          ] })
        ] }),
        (video.status === "Chờ duyệt kịch bản" || video.status === "Chờ duyệt video" || video.status === "Cần sửa kịch bản" || video.status === "Cần sửa video" || video.status === "Đang làm kịch bản" || video.status === "Đang dựng") && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { children: "Ghi chú duyệt / sửa" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Textarea, { rows: 2, value: reviewNote, onChange: (e) => setReviewNote(e.target.value), placeholder: "Ghi chú gửi cho người liên quan..." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
          video.status === "Kế hoạch" && canAct("video.assign") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => {
            if (!draft.owner || !draft.deadline) {
              toast.error("Cần có người phụ trách & deadline trước khi giao");
              return;
            }
            saveDraft();
            transition("Đã giao", "Giao video");
          }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "h-4 w-4 mr-1" }),
            "Giao video"
          ] }),
          video.status === "Đã giao" && canAct("video.script_start", true) && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => transition("Đang làm kịch bản", "Bắt đầu làm kịch bản"), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "h-4 w-4 mr-1" }),
            "Bắt đầu làm kịch bản"
          ] }),
          video.status === "Đang làm kịch bản" && canAct("video.script_submit", true) && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => {
            if (!draft.scriptLink) {
              toast.error("Cần nhập link kịch bản");
              return;
            }
            saveDraft();
            transition("Chờ duyệt kịch bản", "Gửi duyệt kịch bản", { note: reviewNote });
          }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "h-4 w-4 mr-1" }),
            "Gửi duyệt kịch bản"
          ] }),
          video.status === "Chờ duyệt kịch bản" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            canAct("video.script_approve") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => transition("Kịch bản đã duyệt", "Duyệt kịch bản", { note: reviewNote }), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "h-4 w-4 mr-1" }),
              "Duyệt kịch bản"
            ] }),
            canAct("video.script_reject") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: () => {
              if (!reviewNote.trim()) {
                toast.error("Nhập ghi chú yêu cầu sửa");
                return;
              }
              transition("Cần sửa kịch bản", "Yêu cầu sửa kịch bản", { note: reviewNote });
            }, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "h-4 w-4 mr-1" }),
              "Yêu cầu sửa kịch bản"
            ] })
          ] }),
          video.status === "Cần sửa kịch bản" && canAct("video.script_resubmit", true) && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => {
            saveDraft();
            transition("Chờ duyệt kịch bản", "Gửi duyệt lại kịch bản", { note: reviewNote, bumpRevisions: true });
          }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "h-4 w-4 mr-1" }),
            "Gửi duyệt lại kịch bản"
          ] }),
          video.status === "Kịch bản đã duyệt" && canAct("video.move_shooting") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => transition("Đang quay / thu tư liệu", "Chuyển sang quay / thu tư liệu"), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Camera, { className: "h-4 w-4 mr-1" }),
            "Chuyển sang quay / thu tư liệu"
          ] }),
          video.status === "Đang quay / thu tư liệu" && canAct("video.move_editing", true) && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => {
            saveDraft();
            transition("Đang dựng", "Chuyển sang đang dựng");
          }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Scissors, { className: "h-4 w-4 mr-1" }),
            "Chuyển sang đang dựng"
          ] }),
          video.status === "Đang dựng" && canAct("video.submit", true) && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => {
            if (!draft.editLink) {
              toast.error("Cần nhập link bản dựng");
              return;
            }
            saveDraft();
            transition("Chờ duyệt video", "Gửi duyệt video", { note: reviewNote });
          }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "h-4 w-4 mr-1" }),
            "Gửi duyệt video"
          ] }),
          video.status === "Chờ duyệt video" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            canAct("video.approve") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => transition("Video đã duyệt", "Duyệt video", { note: reviewNote }), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "h-4 w-4 mr-1" }),
              "Duyệt video"
            ] }),
            canAct("video.reject") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: () => {
              if (!reviewNote.trim()) {
                toast.error("Nhập ghi chú yêu cầu sửa");
                return;
              }
              transition("Cần sửa video", "Yêu cầu sửa video", { note: reviewNote });
            }, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "h-4 w-4 mr-1" }),
              "Yêu cầu sửa video"
            ] })
          ] }),
          video.status === "Cần sửa video" && canAct("video.resubmit", true) && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => {
            saveDraft();
            transition("Chờ duyệt video", "Gửi duyệt lại video", { note: reviewNote, bumpRevisions: true });
          }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { className: "h-4 w-4 mr-1" }),
            "Gửi duyệt lại video"
          ] }),
          video.status === "Video đã duyệt" && canAct("video.deliver") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => {
            if (!draft.finalLink) {
              toast.error("Cần nhập link video hoàn thiện");
              return;
            }
            saveDraft();
            transition("Đã bàn giao", "Bàn giao video");
          }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Package, { className: "h-4 w-4 mr-1" }),
            "Bàn giao video"
          ] }),
          video.status === "Đã bàn giao" && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            canAct("video.confirm_published") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => {
              saveDraft();
              transition("Đã đăng", "Xác nhận đã đăng video");
            }, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CheckCheck, { className: "h-4 w-4 mr-1" }),
              "Xác nhận đã đăng"
            ] }),
            canAct("video.complete") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "secondary", onClick: () => transition("Hoàn thành", "Hoàn thành video"), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "h-4 w-4 mr-1" }),
              "Hoàn thành"
            ] })
          ] }),
          video.status === "Đã đăng" && canAct("video.complete") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { onClick: () => transition("Hoàn thành", "Hoàn thành video"), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "h-4 w-4 mr-1" }),
            "Hoàn thành"
          ] }),
          video.status === "Đã hủy" && canAct("video.restore") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "outline", onClick: () => transition("Kế hoạch", "Khôi phục video đã hủy"), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Undo2, { className: "h-4 w-4 mr-1" }),
            "Khôi phục"
          ] }),
          video.status !== "Đã hủy" && video.status !== "Hoàn thành" && canAct("video.cancel") && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "destructive", onClick: () => {
            const earlyStages = video.status === "Kế hoạch" || video.status === "Đã giao";
            if (!earlyStages && !reviewNote.trim()) {
              toast.error("Nhập lý do hủy");
              return;
            }
            transition("Đã hủy", "Hủy video", { note: reviewNote });
          }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-4 w-4 mr-1" }),
            "Hủy video"
          ] })
        ] }),
        canAct("video.force_status") && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-lg border border-dashed p-3 space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-xs font-medium text-muted-foreground", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "h-3.5 w-3.5" }),
            "Ép chuyển trạng thái (chỉ dùng khi cần)"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: forceTo, onValueChange: (v) => setForceTo(v), children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { className: "w-[200px]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: VIDEO_STATUSES.map((s2) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: s2, children: s2 }, s2)) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { className: "flex-1 min-w-[200px]", placeholder: "Lý do bắt buộc...", value: forceReason, onChange: (e) => setForceReason(e.target.value) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "secondary", onClick: () => {
              if (!forceReason.trim()) {
                toast.error("Nhập lý do ép trạng thái");
                return;
              }
              if (forceTo === video.status) {
                toast.error("Trạng thái không thay đổi");
                return;
              }
              transition(forceTo, `Ép chuyển sang "${forceTo}"`, { note: forceReason, forced: true });
            }, children: "Ép chuyển" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(TabsContent, { value: "history", className: "mt-3", children: (video.history || []).length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm text-muted-foreground text-center py-8", children: "Chưa có lịch sử xử lý." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2 max-h-[60vh] overflow-y-auto", children: [...video.history || []].reverse().map((h, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-md border p-3 text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: h.byName || "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-muted-foreground", children: [
            "— ",
            h.action
          ] }),
          h.forced && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs px-1.5 py-0.5 rounded bg-destructive/15 text-destructive", children: "Ép" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-auto text-xs text-muted-foreground", children: fmtDate(h.at) })
        ] }),
        (h.fromStatus || h.toStatus) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1 text-xs text-muted-foreground", children: [
          h.fromStatus || "—",
          " → ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground", children: h.toStatus || "—" })
        ] }),
        h.note && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-1 text-sm", children: h.note })
      ] }, i)) }) })
    ] })
  ] }) });
}
function VideosPage() {
  const s = useStore();
  const {
    user,
    can,
    scopeList
  } = useCurrentUser();
  const canCreate = can("video.create");
  const canEdit = can("video.edit");
  const canDelete = can("video.delete");
  const ME = user?.fullName || user?.username || "";
  const [view, setView] = reactExports.useState("table");
  const [search, setSearch] = reactExports.useState("");
  const [fBrand, setFBrand] = reactExports.useState("all");
  const [fStatus, setFStatus] = reactExports.useState("all");
  const [fOwner, setFOwner] = reactExports.useState("all");
  const [filtersOpen, setFiltersOpen] = reactExports.useState(false);
  const activeFilters = [fBrand, fStatus, fOwner].filter((v) => v !== "all").length;
  const [adding, setAdding] = reactExports.useState(false);
  const [editing, setEditing] = reactExports.useState(null);
  const [openId, setOpenId] = reactExports.useState(() => readOpenParam("open"));
  const setOpened = (v) => {
    setOpenId(v?.id ?? null);
    syncOpenParam("open", v?.id ?? null);
  };
  const opened = openId ? s.videos.find((v) => v.id === openId) ?? null : null;
  const scopedVideos = reactExports.useMemo(() => scopeList(s.videos, "video.view_all", "video.view_mine", (v) => !!ME && (v.owner === ME || v.reviewer === ME)), [s.videos, scopeList, ME]);
  const filtered = reactExports.useMemo(() => scopedVideos.filter((v) => (!search || v.title.toLowerCase().includes(search.toLowerCase())) && (fBrand === "all" || v.brandId === fBrand) && (fStatus === "all" || v.status === fStatus) && (fOwner === "all" || v.owner === fOwner)), [scopedVideos, search, fBrand, fStatus, fOwner]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "videos-workspace min-w-0", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(PageHeader, { title: "Sản Xuất Video", description: "Quản lý quy trình sản xuất video — kịch bản, footage, dựng, duyệt, bàn giao.", actions: canCreate ? /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { className: "min-h-11 rounded-xl", onClick: () => setAdding(true), children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4 mr-1.5" }),
      "Thêm video"
    ] }) : void 0 }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "video-toolbar rounded-2xl border bg-card p-3 mb-4 space-y-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { "aria-hidden": "true", className: "absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Input, { "aria-label": "Tìm video", placeholder: "Tìm tên video…", value: search, onChange: (e) => setSearch(e.target.value), className: "h-11 rounded-xl pl-10 text-base" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: activeFilters ? "secondary" : "outline", className: "min-h-11 rounded-xl md:hidden", "aria-expanded": filtersOpen, "aria-controls": "video-filters", onClick: () => setFiltersOpen((v) => !v), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SlidersHorizontal, { className: "h-4 w-4" }),
          "Lọc",
          activeFilters ? ` (${activeFilters})` : ""
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { id: "video-filters", className: `${filtersOpen ? "grid" : "hidden"} grid-cols-1 gap-2 md:flex md:flex-wrap`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: fBrand, onValueChange: setFBrand, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { className: "w-full md:w-[200px] min-h-11 rounded-xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Thương hiệu" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "all", children: "Tất cả thương hiệu" }),
            s.brands.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: b.id, children: b.name }, b.id))
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: fStatus, onValueChange: setFStatus, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { className: "w-full md:w-[200px] min-h-11 rounded-xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Trạng thái" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "all", children: "Tất cả trạng thái" }),
            VIDEO_STATUSES.map((st) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: st, children: st }, st))
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Select, { value: fOwner, onValueChange: setFOwner, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { className: "w-full md:w-[180px] min-h-11 rounded-xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Người phụ trách" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectContent, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: "all", children: "Tất cả PT" }),
            s.people.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: p.name, children: p.name }, p.id))
          ] })
        ] }),
        activeFilters > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", className: "min-h-11", onClick: () => {
          setFBrand("all");
          setFStatus("all");
          setFOwner("all");
        }, children: "Xóa bộ lọc" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "video-view-switch grid grid-cols-3 gap-1 rounded-xl bg-muted/60 p-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { size: "sm", variant: view === "table" ? "secondary" : "ghost", "aria-pressed": view === "table", onClick: () => setView("table"), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Table, { className: "h-4 w-4 mr-1" }),
          "Danh sách"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { size: "sm", variant: view === "kanban" ? "secondary" : "ghost", "aria-pressed": view === "kanban", onClick: () => setView("kanban"), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(LayoutGrid, { className: "h-4 w-4 mr-1" }),
          "Tiến độ"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { size: "sm", variant: view === "calendar" ? "secondary" : "ghost", "aria-pressed": view === "calendar", onClick: () => setView("calendar"), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "h-4 w-4 mr-1" }),
          "Lịch"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex flex-wrap items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-semibold", children: [
        filtered.length,
        " video ",
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-normal text-muted-foreground", children: [
          "/ ",
          scopedVideos.length,
          " trong phạm vi của bạn"
        ] })
      ] }),
      (search || activeFilters > 0) && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "sm", onClick: () => {
        setSearch("");
        setFBrand("all");
        setFStatus("all");
        setFOwner("all");
      }, children: "Đặt lại" })
    ] }),
    filtered.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-dashed bg-card px-5 py-10 text-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Clapperboard, { className: "mx-auto mb-3 h-9 w-9 text-muted-foreground" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-semibold", children: scopedVideos.length ? "Không tìm thấy video phù hợp" : "Chưa có video trong phạm vi của bạn" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: scopedVideos.length ? "Thử từ khóa khác hoặc đặt lại bộ lọc." : "Các video được giao sẽ xuất hiện tại đây." })
    ] }),
    view === "table" && filtered.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-3 md:hidden", children: filtered.map((v) => {
      const link = v.finalLink || v.editLink || v.publishedLink;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "video-mobile-card overflow-hidden rounded-2xl border bg-card shadow-soft", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "block w-full p-4 text-left", onClick: () => setOpened(v), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "min-w-0 truncate text-xs font-medium text-muted-foreground", children: s.brands.find((b) => b.id === v.brandId)?.name || "Chưa chọn thương hiệu" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { value: v.status })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "break-words text-base font-semibold leading-6", children: v.title }),
          v.purpose && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 line-clamp-2 break-words text-sm text-muted-foreground", children: v.purpose }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3 flex flex-wrap gap-2", children: [v.channels, v.videoType].filter(Boolean).map((text, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-lg bg-muted px-2 py-1 text-xs break-words", children: text }, i)) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-[11px] text-muted-foreground", children: "Phụ trách" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "mt-1 flex items-center gap-1.5 text-xs font-medium", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(UserRound, { className: "h-3.5 w-3.5 shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-words", children: v.owner || "Chưa phân công" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-[11px] text-muted-foreground", children: "Hạn hoàn thành" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mt-1 block text-xs font-medium", children: v.deadline ? fmtDate(v.deadline) : "Chưa đặt hạn" })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex items-center justify-between gap-2 text-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0 truncate text-muted-foreground", children: [
              "Người duyệt: ",
              v.reviewer || "Chưa phân công"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex shrink-0 items-center text-primary", children: [
              "Chi tiết",
              /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "h-4 w-4" })
            ] })
          ] })
        ] }),
        (link || canEdit || canDelete) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-1 border-t px-3 py-1", children: [
          link && /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: link, target: "_blank", rel: "noreferrer", className: "inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-medium text-primary", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "h-4 w-4" }),
            "Mở video"
          ] }),
          canEdit && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "ghost", className: "min-h-11 text-xs", onClick: () => setEditing(v), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "h-4 w-4" }),
            "Sửa"
          ] }),
          canDelete && /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "ghost", className: "ml-auto min-h-11 text-xs text-destructive", "aria-label": `Xóa video ${v.title}`, onClick: () => {
            if (confirm(`Xóa video "${v.title}"?`)) s.remove("videos", v.id);
          }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-4 w-4" }),
            "Xóa"
          ] })
        ] })
      ] }, v.id);
    }) }),
    view === "table" && filtered.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "hidden md:block", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "p-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "text-xs text-muted-foreground bg-muted/40", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left font-medium px-4 py-2.5", children: "Tên video" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left font-medium px-4 py-2.5", children: "Thương hiệu" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left font-medium px-4 py-2.5", children: "Kênh" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left font-medium px-4 py-2.5", children: "Loại" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left font-medium px-4 py-2.5", children: "PT" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left font-medium px-4 py-2.5", children: "Duyệt" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left font-medium px-4 py-2.5", children: "Deadline" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left font-medium px-4 py-2.5", children: "Trạng thái" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-left font-medium px-4 py-2.5", children: "Link" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "text-right font-medium px-4 py-2.5" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { className: "divide-y", children: [
        filtered.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 10, className: "text-center py-12 text-muted-foreground", children: "Chưa có video." }) }),
        filtered.map((v) => {
          const link = v.finalLink || v.editLink || v.publishedLink;
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "hover:bg-muted/30 cursor-pointer", onClick: () => setOpened(v), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-2.5 font-medium", children: [
              v.title,
              v.purpose && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xs text-muted-foreground", children: v.purpose })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-muted-foreground", children: s.brands.find((b) => b.id === v.brandId)?.name || "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-muted-foreground text-xs", children: v.channels || "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-muted-foreground text-xs", children: v.videoType || "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-muted-foreground", children: v.owner || "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-muted-foreground", children: v.reviewer || "—" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5 text-muted-foreground", children: fmtDate(v.deadline) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { value: v.status }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-2.5", children: link ? /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: link, target: "_blank", rel: "noreferrer", onClick: (e) => e.stopPropagation(), className: "inline-flex items-center text-primary hover:underline text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "h-3 w-3 mr-1" }),
              "Mở"
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground", children: "—" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-2.5 text-right", onClick: (e) => e.stopPropagation(), children: [
              canEdit && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "icon", variant: "ghost", onClick: () => setEditing(v), children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pencil, { className: "h-3.5 w-3.5" }) }),
              canDelete && /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "icon", variant: "ghost", onClick: () => {
                if (confirm(`Xóa video "${v.title}"?`)) s.remove("videos", v.id);
              }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-3.5 w-3.5" }) })
            ] })
          ] }, v.id);
        })
      ] })
    ] }) }) }) }),
    view === "kanban" && filtered.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "video-board overflow-x-auto pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "video-board-columns flex gap-3 min-w-max", children: VIDEO_STATUSES.map((status) => {
      const items = filtered.filter((v) => v.status === status);
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "video-board-column rounded-xl bg-muted/40 p-3 w-[260px] shrink-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-3 px-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { value: status }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: items.length })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: items.map((v) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { onClick: () => setOpened(v), className: "block w-full text-left rounded-lg bg-card border p-3 hover:border-primary/40 shadow-soft", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-medium text-sm", children: v.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-muted-foreground mt-1", children: [
            s.brands.find((b) => b.id === v.brandId)?.name || "—",
            " · ",
            v.owner || "—"
          ] }),
          v.deadline && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-muted-foreground mt-0.5", children: [
            "DL: ",
            fmtDate(v.deadline)
          ] })
        ] }, v.id)) })
      ] }, status);
    }) }) }),
    view === "calendar" && filtered.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarView, { videos: filtered, brands: s.brands, onOpen: setOpened }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(VideoFormDialog, { open: adding, onOpenChange: setAdding, onSubmit: (v) => s.add("videos", v) }),
    editing && /* @__PURE__ */ jsxRuntimeExports.jsx(VideoFormDialog, { open: !!editing, onOpenChange: (o) => !o && setEditing(null), initial: editing, onSubmit: (v) => s.update("videos", v.id, v) }),
    opened && /* @__PURE__ */ jsxRuntimeExports.jsx(VideoDetailDialog, { open: !!opened, onOpenChange: (o) => !o && setOpened(null), video: opened })
  ] });
}
function CalendarView({
  videos,
  brands,
  onOpen
}) {
  const events = reactExports.useMemo(() => {
    const out = [];
    for (const v of videos) {
      if (v.scriptDeadline) out.push({
        date: v.scriptDeadline,
        label: "DL kịch bản",
        video: v,
        kind: "Kịch bản"
      });
      if (v.deadline) out.push({
        date: v.deadline,
        label: "DL video",
        video: v,
        kind: "Video"
      });
      if (v.scheduledPublishDate) out.push({
        date: v.scheduledPublishDate,
        label: "Dự kiến đăng",
        video: v,
        kind: "Đăng"
      });
    }
    return out.sort((a, b) => a.date < b.date ? -1 : 1);
  }, [videos]);
  const grouped = reactExports.useMemo(() => {
    const m = /* @__PURE__ */ new Map();
    for (const e of events) {
      if (!m.has(e.date)) m.set(e.date, []);
      m.get(e.date).push(e);
    }
    return [...m.entries()];
  }, [events]);
  const kindColor = {
    "Kịch bản": "bg-info/15 text-info border-info/30",
    "Video": "bg-warning/20 text-[oklch(0.45_0.13_75)] border-warning/40",
    "Đăng": "bg-success/15 text-success border-success/30"
  };
  if (events.length === 0) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "py-12 text-center text-muted-foreground", children: "Chưa có deadline nào được đặt." }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "p-4 space-y-3", children: grouped.map(([date, items]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border rounded-lg p-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-semibold mb-2", children: fmtDate(date) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-2 sm:grid-cols-2", children: items.map((e, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { onClick: () => onOpen(e.video), className: "text-left rounded-md border p-2.5 hover:border-primary/40 bg-card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-xs rounded-full border px-2 py-0.5 ${kindColor[e.kind]}`, children: e.label }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { value: e.video.status })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-medium text-sm", children: e.video.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-muted-foreground", children: [
        brands.find((b) => b.id === e.video.brandId)?.name || "—",
        " · ",
        e.video.owner || "—"
      ] })
    ] }, i)) })
  ] }, date)) }) });
}
const SplitComponent = () => /* @__PURE__ */ jsxRuntimeExports.jsx(RequirePermission, { perm: "video.view", children: /* @__PURE__ */ jsxRuntimeExports.jsx(VideosPage, {}) });
export {
  SplitComponent as component
};
