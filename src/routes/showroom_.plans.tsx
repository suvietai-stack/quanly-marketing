import { createFileRoute } from '@tanstack/react-router';
import { PageHeader } from '@/components/AppShell';
import { CenterPlans } from '@/components/centerPlans/CenterPlans';

export const Route = createFileRoute('/showroom_/plans')({
  head: () => ({ meta: [
    { title: 'Kế hoạch Showroom — Base Sứ Việt' },
    { name: 'description', content: 'Nộp và xem kế hoạch Showroom theo vị trí trong Cơ cấu tổ chức.' },
  ] }),
  component: () => <div className="space-y-5">
    <PageHeader title="Kế hoạch Showroom" description="Cùng hệ thống Kế hoạch Base, xem và nộp theo cây tổ chức Showroom." />
    <CenterPlans area="showroom" />
  </div>,
});
