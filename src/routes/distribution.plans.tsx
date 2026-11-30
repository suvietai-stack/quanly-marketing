import { createFileRoute } from '@tanstack/react-router';
import { PageHeader } from '@/components/AppShell';
import { CenterPlans } from '@/components/centerPlans/CenterPlans';

export const Route = createFileRoute('/distribution/plans')({
  head: () => ({ meta: [
    { title: 'Kế hoạch Phân Phối — Base Sứ Việt' },
    { name: 'description', content: 'Nộp và xem kế hoạch Phân Phối theo vị trí trong Cơ cấu tổ chức.' },
  ] }),
  component: () => <div className="space-y-5">
    <PageHeader title="Kế hoạch Phân Phối" description="Cùng hệ thống Kế hoạch Base, xem và nộp theo cây tổ chức Phân Phối." />
    <CenterPlans area="distribution" />
  </div>,
});
