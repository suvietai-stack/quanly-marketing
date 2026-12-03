import type { OkrKrKind } from './logic';

/** Mẫu KG Marketing: bấm để điền sẵn KG + KF + cách đo; số liệu chỉ là ví dụ, nhân viên sửa theo thực tế. */
export interface KgTemplate {
  key: string; icon: string; name: string; title: string; description: string;
  krs: { title: string; kind: OkrKrKind; start?: number; target?: number; unit?: string; focus?: boolean }[];
}

export const MKT_TEMPLATES: KgTemplate[] = [
  { key: 'lead', icon: '🎯', name: 'Kéo lead', title: 'Tăng lead online từ fanpage & website', description: 'Lead đủ chất lượng để Kinh doanh chốt đơn.',
    krs: [
      { title: 'Lead mới từ quảng cáo', kind: 'increase', target: 300, unit: 'lead', focus: true },
      { title: 'Chi phí mỗi lead', kind: 'decrease', start: 60000, target: 45000 },
      { title: 'Tỷ lệ lead → đơn', kind: 'percent', start: 8, target: 12 },
      { title: 'Doanh thu từ lead online', kind: 'money', target: 300000000 },
    ] },
  { key: 'content', icon: '✍️', name: 'Nội dung & thương hiệu', title: 'Phủ nội dung thương hiệu Sứ Việt đều mỗi ngày', description: '',
    krs: [
      { title: 'Bài đăng fanpage', kind: 'increase', target: 40, unit: 'bài', focus: true },
      { title: 'Video ngắn TikTok / Reels', kind: 'increase', target: 12, unit: 'video' },
      { title: 'Lượt tiếp cận (reach)', kind: 'increase', target: 200000, unit: 'lượt' },
      { title: 'Người theo dõi mới', kind: 'increase', target: 1000, unit: 'follower' },
    ] },
  { key: 'campaign', icon: '🚀', name: 'Chiến dịch mùa vụ', title: 'Chạy chiến dịch quà Tết', description: 'Từ chuẩn bị hình ảnh đến ra đơn trong mùa Tết.',
    krs: [
      { title: 'Ra mắt bộ ảnh & key visual chiến dịch', kind: 'done', focus: true },
      { title: 'Landing page chiến dịch chạy ổn định', kind: 'done' },
      { title: 'Đơn hàng từ chiến dịch', kind: 'increase', target: 150, unit: 'đơn' },
      { title: 'Doanh thu chiến dịch', kind: 'money', target: 500000000 },
    ] },
  { key: 'ads', icon: '📈', name: 'Tối ưu quảng cáo', title: 'Tối ưu hiệu quả ngân sách quảng cáo', description: '',
    krs: [
      { title: 'ROAS (doanh thu / chi phí quảng cáo)', kind: 'percent', start: 250, target: 400, focus: true },
      { title: 'Chi phí mỗi đơn', kind: 'decrease', start: 150000, target: 100000 },
      { title: 'Tỷ lệ chuyển đổi landing page', kind: 'percent', start: 2, target: 4 },
    ] },
  { key: 'design', icon: '🎨', name: 'Thiết kế', title: 'Đáp ứng đơn thiết kế đúng hạn, đúng chất lượng', description: '',
    krs: [
      { title: 'Đơn thiết kế hoàn thành', kind: 'increase', target: 60, unit: 'đơn', focus: true },
      { title: 'Tỷ lệ duyệt ngay lần đầu', kind: 'percent', start: 60, target: 80 },
      { title: 'Hoàn thiện bộ nhận diện sản phẩm mới', kind: 'done' },
    ] },
];

export const MKT_UNITS = ['lead', 'bài', 'video', 'lượt', 'follower', 'đơn', 'khách', 'ảnh', 'chiến dịch', 'landing page'];
