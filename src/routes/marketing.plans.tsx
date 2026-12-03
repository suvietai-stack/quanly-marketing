import { createFileRoute } from '@tanstack/react-router';
import { PageHeader } from '@/components/AppShell';
import { CenterPlans } from '@/components/centerPlans/CenterPlans';

// @ts-ignore Route types are generated at build time; some CI jobs typecheck first.
export const Route = createFileRoute('/marketing/plans')({
  head: () => ({ meta: [
    { title: 'Kế hoạch Marketing — Base Sứ Việt' },
    { name: 'description', content: 'Nộp và xem kế hoạch Marketing theo vị trí trong Cơ cấu tổ chức.' },
  ] }),
  component: () => <div className="space-y-5">
    <PageHeader title="Kế hoạch Marketing" description="Cùng hệ thống Kế hoạch Base, xem và nộp theo cây tổ chức Khối Marketing." />
    <CenterPlans area="marketing" />
  </div>,
});
