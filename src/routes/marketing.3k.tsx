import { createFileRoute } from '@tanstack/react-router';
import { K3CommonWorkspace } from '@/components/k3Hub/K3CommonWorkspace';

// @ts-ignore Route types are generated at build time; some CI jobs typecheck first.
export const Route = createFileRoute('/marketing/3k')({
  head: () => ({ meta: [
    { title: '3K Marketing — Base Sứ Việt' },
    { name: 'description', content: '3K Marketing theo phân công và chính sách 3K của Khối Marketing, dùng chung dữ liệu 3K Sứ Việt.' },
  ] }),
  component: () => <K3CommonWorkspace
    title="3K Marketing"
    initialUnit="b5e00000-0000-4000-8000-000000000001"
    restrictToArea
  />,
});
