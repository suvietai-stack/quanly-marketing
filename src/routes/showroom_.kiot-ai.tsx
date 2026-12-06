import { createFileRoute } from '@tanstack/react-router';
import { PageHeader } from '@/components/AppShell';
import { KiotAiPage } from '@/components/showroom/KiotAiPage';
import { useCurrentUser } from '@/lib/auth';

export const Route = createFileRoute('/showroom_/kiot-ai')({
  head: () => ({ meta: [
    { title: 'Kiot AI — Showroom Sứ Việt' },
    { name: 'description', content: 'Chụp ảnh và tìm mã sản phẩm tương tự cho nhân viên showroom Sứ Việt.' },
  ] }),
  component: KiotAiRoute,
});

function KiotAiRoute() {
  const { user, isSuperAdmin, can } = useCurrentUser();
  const authorized = !!user && user.status === 'Đang hoạt động' &&
    (isSuperAdmin || can('showroom.view') || can('showroom.view_unit') || can('showroom.view_all'));
  if (!authorized) return <div className="space-y-4">
    <PageHeader title="Kiot AI" description="Tra cứu sản phẩm Showroom" />
    <div role="alert" className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
      Tài khoản chưa có quyền truy cập Kiot AI. Quyền được kế thừa từ vị trí Showroom trong Cơ cấu tổ chức.
    </div>
  </div>;
  return <KiotAiPage isAdmin={isSuperAdmin} />;
}
