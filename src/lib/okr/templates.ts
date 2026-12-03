import type { OkrKrKind } from './logic';

/** Vị trí trong phòng Marketing — mẫu KG nhóm theo vị trí. */
export const MKT_ROLES = [
  { key: 'content', icon: '✍️', name: 'Content' },
  { key: 'ads', icon: '📈', name: 'Ads' },
  { key: 'seo', icon: '🔎', name: 'SEO' },
  { key: 'video', icon: '🎬', name: 'Video' },
  { key: 'design', icon: '🎨', name: 'Thiết kế' },
  { key: 'manager', icon: '🧭', name: 'Trưởng nhóm' },
] as const;
export type MktRole = (typeof MKT_ROLES)[number]['key'];

/**
 * Mẫu KG Marketing: bấm để điền sẵn KG + KF + cách đo. Số liệu chỉ là ví dụ — nhân viên đối chiếu
 * kế hoạch/dự án đang chạy rồi sửa lại. `guide` nói rõ lấy số ở đâu và KF nào cộng dồn.
 */
export interface KgTemplate {
  key: string; role: MktRole; icon: string; name: string; title: string; description: string; guide: string;
  krs: { title: string; kind: OkrKrKind; start?: number; target?: number; unit?: string; focus?: boolean; steps?: string[] }[];
}

export const MKT_TEMPLATES: KgTemplate[] = [
  { key: 'content-fanpage', role: 'content', icon: '✍️', name: 'Fanpage & thương hiệu', title: 'Phủ nội dung thương hiệu Sứ Việt đều mỗi ngày', description: '',
    guide: 'Số lấy từ Meta Business Suite → Thông tin chi tiết. Bài đăng, reach, follower cộng dồn từ 3K hằng ngày; tỷ lệ tương tác nhập số mới nhất.',
    krs: [
      { title: 'Bài đăng fanpage', kind: 'increase', target: 40, unit: 'bài', focus: true },
      { title: 'Lượt tiếp cận (reach)', kind: 'increase', target: 200000, unit: 'lượt' },
      { title: 'Tỷ lệ tương tác', kind: 'percent', target: 5 },
      { title: 'Người theo dõi mới', kind: 'increase', target: 1000, unit: 'follower' },
    ] },
  { key: 'content-sale', role: 'content', icon: '🛒', name: 'Content bán hàng', title: 'Nội dung kéo khách nhắn tin hỏi mua', description: 'Bài/video có kêu gọi nhắn tin, dẫn về Kinh doanh.',
    guide: 'Tin nhắn mới lấy từ hộp thư fanpage; lead chuyển Kinh doanh đếm theo số đã bàn giao. Đối chiếu sản phẩm đang đẩy trong kế hoạch tháng.',
    krs: [
      { title: 'Bài bán hàng có kêu gọi nhắn tin', kind: 'increase', target: 20, unit: 'bài', focus: true },
      { title: 'Tin nhắn mới hỏi sản phẩm', kind: 'increase', target: 400, unit: 'tin nhắn' },
      { title: 'Lead chuyển Kinh doanh', kind: 'increase', target: 150, unit: 'lead' },
    ] },
  { key: 'ads-lead', role: 'ads', icon: '🎯', name: 'Kéo lead', title: 'Kéo lead quảng cáo đủ chất lượng cho Kinh doanh', description: '',
    guide: 'Số lấy từ Meta Ads Manager / Google Ads. Lead và ngân sách cộng dồn từ 3K; CPL và tỷ lệ lead → đơn nhập số mới nhất (không cộng dồn).',
    krs: [
      { title: 'Lead mới từ quảng cáo', kind: 'increase', target: 300, unit: 'lead', focus: true },
      { title: 'Chi phí mỗi lead (CPL)', kind: 'max', target: 45000, unit: 'đ' },
      { title: 'Ngân sách quảng cáo', kind: 'budget', target: 30000000 },
      { title: 'Tỷ lệ lead → đơn', kind: 'percent', target: 12 },
    ] },
  { key: 'ads-roas', role: 'ads', icon: '📈', name: 'Tối ưu ROAS', title: 'Tối ưu hiệu quả ngân sách quảng cáo', description: '',
    guide: 'ROAS = doanh thu từ quảng cáo ÷ chi phí quảng cáo. Doanh thu đối chiếu báo cáo Kinh doanh; chi phí lấy từ Ads Manager.',
    krs: [
      { title: 'ROAS', kind: 'ratio', target: 4, focus: true },
      { title: 'Chi phí mỗi đơn', kind: 'max', target: 100000, unit: 'đ' },
      { title: 'CTR quảng cáo', kind: 'percent', target: 2 },
      { title: 'Ngân sách quảng cáo', kind: 'budget', target: 50000000 },
      { title: 'Doanh thu từ quảng cáo', kind: 'money', target: 200000000 },
    ] },
  { key: 'seo', role: 'seo', icon: '🔎', name: 'Traffic Google', title: 'Tăng traffic tự nhiên từ Google', description: 'Website suviet.vn lên top các từ khoá sản phẩm chính.',
    guide: 'Số lấy từ Google Search Console & Google Analytics. Traffic và số từ khoá top 10 cập nhật số cuối tháng bằng “Cập nhật số”; bài SEO cộng dồn từ 3K.',
    krs: [
      { title: 'Bài chuẩn SEO xuất bản', kind: 'increase', target: 20, unit: 'bài', focus: true },
      { title: 'Lượt truy cập tự nhiên', kind: 'increase', target: 15000, unit: 'lượt' },
      { title: 'Từ khoá vào top 10', kind: 'increase', target: 30, unit: 'từ khoá' },
      { title: 'CTR tìm kiếm', kind: 'percent', target: 3 },
      { title: 'Sửa lỗi kỹ thuật website', kind: 'checklist', steps: ['Tốc độ tải trang', 'Lỗi 404 & chuyển hướng', 'Sitemap & index'] },
    ] },
  { key: 'video', role: 'video', icon: '🎬', name: 'Video ngắn', title: 'Phủ video ngắn TikTok / Reels', description: '',
    guide: 'Số lấy từ TikTok Studio và Meta Insights. Video và lượt xem cộng dồn từ 3K; tỷ lệ xem hết nhập số mới nhất.',
    krs: [
      { title: 'Video đăng TikTok / Reels', kind: 'increase', target: 20, unit: 'video', focus: true },
      { title: 'Lượt xem', kind: 'increase', target: 300000, unit: 'lượt' },
      { title: 'Tỷ lệ xem hết video', kind: 'percent', target: 30 },
      { title: 'Video trên 10.000 lượt xem', kind: 'increase', target: 3, unit: 'video' },
    ] },
  { key: 'design', role: 'design', icon: '🎨', name: 'Đơn thiết kế', title: 'Đáp ứng đơn thiết kế đúng hạn, đúng chất lượng', description: '',
    guide: 'Số lấy từ danh sách đơn thiết kế trong tháng. Số lần sửa trung bình nhập số mới nhất; bộ nhận diện tích từng bước khi xong.',
    krs: [
      { title: 'Ấn phẩm hoàn thành', kind: 'increase', target: 60, unit: 'ấn phẩm', focus: true },
      { title: 'Tỷ lệ duyệt ngay lần đầu', kind: 'percent', target: 80 },
      { title: 'Số lần sửa trung bình mỗi ấn phẩm', kind: 'max', target: 2, unit: 'lần' },
      { title: 'Bộ nhận diện sản phẩm mới', kind: 'checklist', steps: ['Moodboard', 'Nhãn & bao bì', 'Bộ ảnh mẫu', 'Bàn giao file'] },
    ] },
  { key: 'manager-campaign', role: 'manager', icon: '🚀', name: 'Chiến dịch mùa vụ', title: 'Chạy chiến dịch quà Tết', description: 'Từ chuẩn bị hình ảnh đến ra đơn trong mùa Tết.',
    guide: 'Bám kế hoạch chiến dịch đã duyệt. Đơn và doanh thu đối chiếu báo cáo Kinh doanh; ngân sách là tổng chi của cả chiến dịch.',
    krs: [
      { title: 'Chuẩn bị chiến dịch', kind: 'checklist', focus: true, steps: ['Brief & ý tưởng', 'Key visual', 'Bài & video teaser', 'Landing page', 'Lên lịch đăng & ads'] },
      { title: 'Đơn hàng từ chiến dịch', kind: 'increase', target: 150, unit: 'đơn' },
      { title: 'Doanh thu chiến dịch', kind: 'money', target: 500000000 },
      { title: 'Ngân sách chiến dịch', kind: 'budget', target: 80000000 },
    ] },
  { key: 'manager-channel', role: 'manager', icon: '🧭', name: 'Hiệu quả kênh online', title: 'Tăng doanh thu kênh online của phòng Marketing', description: '',
    guide: 'Tổng hợp từ KG của cả nhóm: lead, doanh thu theo báo cáo Kinh doanh, ROAS và ngân sách theo Ads Manager.',
    krs: [
      { title: 'Doanh thu kênh online', kind: 'money', target: 1000000000, focus: true },
      { title: 'Lead chuyển Kinh doanh', kind: 'increase', target: 600, unit: 'lead' },
      { title: 'ROAS toàn kênh', kind: 'ratio', target: 4 },
      { title: 'Ngân sách marketing', kind: 'budget', target: 100000000 },
    ] },
];

export const MKT_UNITS = ['lead', 'bài', 'video', 'lượt', 'follower', 'tin nhắn', 'đơn', 'khách', 'ấn phẩm', 'từ khoá', 'đ', 'lần', 'chiến dịch', 'landing page'];
