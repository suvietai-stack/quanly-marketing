import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { centerPlanAccessQuery } from "@/lib/centerPlans/queries";
import { CenterPlans } from "@/components/centerPlans/CenterPlans";
import { BizDocuments } from "@/components/biz/BizDocuments";
import { PageHeader } from "@/components/AppShell";
import { RequirePermission } from "@/components/PermissionGate";

export const Route = createFileRoute("/biz/plans")({
  head: () => ({ meta: [
    { title: "Kế hoạch kinh doanh — Quản trị Kinh doanh" },
    { name: "description", content: "Nộp và quản lý kế hoạch kinh doanh Tháng / Quý / Năm bằng đường dẫn Google Docs." },
    { property: "og:title", content: "Kế hoạch kinh doanh — Quản trị Kinh doanh" },
    { property: "og:description", content: "Nộp và quản lý kế hoạch kinh doanh Tháng / Quý / Năm." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: BusinessPlansPage,
});

/** Keep the original B2B submission workflow available until the unified RPC
 * has been applied on the production database. Never lose historic submissions. */
function BusinessPlansPage() {
  const uid = useAuth(s => s.currentUserId) ?? '';
  const access = useQuery({ ...centerPlanAccessQuery(uid), enabled: !!uid, retry: 0 });
  if (access.data?.b2b) return <div className="space-y-5">
    <PageHeader title="Kế hoạch Kinh doanh B2B" description="Kế hoạch chung theo cơ cấu tổ chức B2B, Phân Phối và Showroom." />
    <CenterPlans area="b2b" />
  </div>;
  if (access.isPending) return <p role="status" className="p-6 text-sm text-muted-foreground">Đang xác minh hệ thống kế hoạch…</p>;
  // Compatibility while production migrations are being applied: the original
  // RPCs still enforce their legacy server-side permissions and deadlines.
  return <RequirePermission perm={["biz.plan_submit", "biz.plan_request_revision", "biz.plan_approve", "biz.view_dept", "biz.view_all"]}>
    <div>
      <PageHeader title="Kế hoạch kinh doanh" description="Nộp và quản lý kế hoạch Tháng / Quý / Năm bằng đường dẫn Google Docs." />
      <BizDocuments kind="plan" />
    </div>
  </RequirePermission>;
}
