import { createFileRoute } from '@tanstack/react-router';
import { PageHeader } from '@/components/AppShell';

// 3K Marketing được tách khỏi luồng 3K hằng ngày chung (quyết định chủ sở hữu 03/12/2026) — sẽ thiết kế riêng.
// @ts-ignore Route types are generated at build time; some CI jobs typecheck first.
export const Route = createFileRoute('/marketing/3k')({
  head: () => ({ meta: [
    { title: '3K Marketing — Base Sứ Việt' },
    { name: 'description', content: '3K Marketing đang được thiết kế riêng.' },
  ] }),
  component: () => <div className="space-y-5">
    <PageHeader title="3K Marketing" description="Đang được thiết kế riêng cho Khối Marketing." />
    <div className="rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
      3K Marketing đang được thiết kế lại cho phù hợp với cách làm việc của Marketing.<br />
      Trong thời gian này, vui lòng dùng <b>Mục tiêu OKR</b> và <b>Kế hoạch Marketing</b>.
    </div>
  </div>,
});
