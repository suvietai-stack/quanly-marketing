import { createFileRoute } from '@tanstack/react-router';
import { K3CommonWorkspace } from '@/components/k3Hub/K3CommonWorkspace';

// @ts-ignore Route types are generated at build time; some CI jobs typecheck first.
export const Route = createFileRoute('/marketing/3k')({
  head: () => ({ meta: [
    { title: '3K Marketing — Base Sứ Việt' },
    { name: 'description', content: '3K hằng ngày của Khối Marketing, gắn với KF trong Mục tiêu KG.' },
  ] }),
  component: () => <K3CommonWorkspace
    title="3K Marketing"
    initialUnit="b5e00000-0000-4000-8000-000000000001"
    restrictToArea
  />,
});
