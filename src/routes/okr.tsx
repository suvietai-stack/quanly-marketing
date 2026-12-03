import { createFileRoute } from '@tanstack/react-router';
import { OkrPage } from '@/components/okr/OkrPage';

// @ts-ignore Route types are generated at build time; some CI jobs typecheck first.
export const Route = createFileRoute('/okr')({
  head: () => ({ meta: [
    { title: 'Mục tiêu OKR — Base Sứ Việt' },
    { name: 'description', content: 'Nhân viên Marketing tự đặt OKR tháng, check-in hằng tuần trước 20:00 Chủ nhật và chốt cuối tháng.' },
  ] }),
  component: OkrPage,
});
