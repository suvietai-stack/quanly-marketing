import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { a as useQuery } from "../_libs/tanstack__react-query.mjs";
import { F as useAuth, aR as centerPlanAccessQuery, P as PageHeader } from "./router-Cpr2cZYi.mjs";
import { C as CenterPlans } from "./CenterPlans-DIA41Nt5.mjs";
import { B as BizDocuments } from "./BizDocuments-DlGLmAuT.mjs";
import { R as RequirePermission } from "./PermissionGate-C8mADefS.mjs";
import "../_libs/seroval.mjs";
import "../_libs/sonner.mjs";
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
import "./server-Dwnw4wW8.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
import "node:http";
import "node:stream/promises";
import "node:https";
import "node:http2";
import "./auth-middleware-ikcB6SSx.mjs";
import "./auth-errors-CN_iHaBn.mjs";
import "./branding-Bpuupoin.mjs";
import "../_libs/clsx.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/class-variance-authority.mjs";
import "./assistant.server-B6TJirw1.mjs";
import "./personalContext.server-DsnLK7dc.mjs";
import "./recordContext.server-a38MmDl0.mjs";
import "./logic-DI94FmGj.mjs";
import "./catalog-BGi2Ua05.mjs";
import "./providerKey.server-B-9Y0wNz.mjs";
import "./client.server-D5ro3rAQ.mjs";
import "../_libs/lucide-react.mjs";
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
import "./documents-RNnMLtSC.mjs";
import "./queries-D_iIARlF.mjs";
import "./BizDeadlineEditor-G15dvIJn.mjs";
import "./deadline-DdRMfM6b.mjs";
import "./select-B0wwUqsx.mjs";
import "../_libs/radix-ui__react-select.mjs";
import "../_libs/radix-ui__number.mjs";
import "./tabs-8tsykodE.mjs";
import "../_libs/radix-ui__react-tabs.mjs";
import "./textarea-BcOE_AJa.mjs";
import "./documentQueries-DwupbLdd.mjs";
import "./goals-CPMRtvZ0.mjs";
import "./BizLateRequest-Cz4NCmT7.mjs";
import "./types-BHEh0rVV.mjs";
function BusinessPlansPage() {
  const uid = useAuth((s) => s.currentUserId) ?? "";
  const access = useQuery({
    ...centerPlanAccessQuery(uid),
    enabled: !!uid,
    retry: 0
  });
  if (access.data?.b2b) return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(PageHeader, { title: "Kế hoạch Kinh doanh B2B", description: "Kế hoạch chung theo cơ cấu tổ chức B2B, Phân Phối và Showroom." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(CenterPlans, { area: "b2b" })
  ] });
  if (access.isPending) return /* @__PURE__ */ jsxRuntimeExports.jsx("p", { role: "status", className: "p-6 text-sm text-muted-foreground", children: "Đang xác minh hệ thống kế hoạch…" });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(RequirePermission, { perm: ["biz.plan_submit", "biz.plan_request_revision", "biz.plan_approve", "biz.view_dept", "biz.view_all"], children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(PageHeader, { title: "Kế hoạch kinh doanh", description: "Nộp và quản lý kế hoạch Tháng / Quý / Năm bằng đường dẫn Google Docs." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(BizDocuments, { kind: "plan" })
  ] }) });
}
export {
  BusinessPlansPage as component
};
