# Base AI Guardian — cấu trúc thống nhất

**Trạng thái: mã nguồn đang ở Draft PR #75, chưa deploy.**

## Luồng duy nhất
1. Base tự bắt lỗi JS/Promise ở `GuardianErrorCapture`.
2. POST `/api/public/guardian/report` xác thực Supabase session, băm định danh lỗi và ghi `base_guardian_errors` (RLS, không đọc trực tiếp từ client).
3. Khi phát hiện lỗi mới, Base thử báo riêng cho Admin qua **Zalo OA đang tích hợp sẵn**. Phải đáp ứng điều kiện gửi Tin Tư vấn của OA; không gửi tràn lan.
4. Một workflow `.github/workflows/base-ai-guardian-private.yml` chạy mỗi 30 phút, gọi endpoint có xác thực `/api/public/guardian/cron`.
5. Worker Base dùng **`callAiProvider` của AI Sứ Việt/Đốm**, lưu phân tích và thử gửi thông báo trạng thái từng mã lỗi qua Zalo OA.
6. Admin xem tại **Cài đặt → AI Guardian**, cùng dữ liệu với worker. Không có dashboard GitHub Issues riêng.

## Những phần KHÔNG tự nhận là đã có
- **Chưa có Agent tự sửa code**. Phiên bản này chỉ tự nhận diện, phân loại và phân tích. Việc tạo code patch/PR, chạy kiểm thử, duyệt và triển khai là giai đoạn tiếp.
- Chưa có kiểm thử build hoặc thử nghiệm end-to-end với hệ Base production.
- Chưa chạy SQL vì Supabase đang kết nối trong phiên làm việc **không phải database Base**.
- Chưa có bảo đảm tin Zalo chủ động gửi được ngoài cửa sổ tương tác OA. Cần template ZBS được duyệt nếu áp dụng.
- Không ghi log stacktrace, dữ liệu form, token, đường dẫn có query string để giảm rủi ro lộ thông tin.

## Cấu hình để chạy thực tế
1. Chạy `docs/sql/base-guardian-schema.sql` **trên đúng Supabase Base**, rà lại quyền trước khi chạy.
2. Hosting Base: thiết lập `BASE_GUARDIAN_CRON_TOKEN`, `GUARDIAN_ZALO_ADMIN_UID` và (nếu Admin đủ điều kiện nhận tin tư vấn) `GUARDIAN_ZALO_CS_ALLOWED=true`.
3. GitHub Actions secret: `BASE_GUARDIAN_CRON_TOKEN` cùng token máy chủ; variable `BASE_GUARDIAN_URL=https://base.suviet.vn`.
4. Cấu hình OpenAI và Zalo OA tiếp tục dùng kết nối có sẵn bên trong Base. Kiểm tra chức năng Đốm và OA trước khi bật.
5. Chạy CI `base-ai-guardian-validation.yml`, kiểm tra xác thực API, chống gửi trùng, báo cáo admin và gửi tin Zalo thực tế.
6. Chỉ merge và publish khi kiểm thử đạt.

## Bảo mật
- Bảng lỗi bật RLS, không cấp Data API quyền trực tiếp cho `anon`/`authenticated`; truy vấn qua server với xác thực admin.
- API thu thập lỗi chỉ nhận access token Supabase hợp lệ, dữ liệu tối giản và không đưa lỗi nhân viên ra GitHub.
- Cron xác thực bằng token máy chủ, không gọi OpenAI từ client.
- Không tự sửa cấu trúc tổ chức, Role, RLS, dữ liệu tài chính hoặc tự merge code.

## Vấn đề cần phát triển tiếp
- Bổ sung tín hiệu lỗi nghiệp vụ (API lưu thất bại, timeout).
- Cơ chế xử lý cảnh báo Zalo thất bại, retry an toàn và ZBS Template.
- Bộ Fixer tạo PR kèm test trong môi trường cách ly, không thay đổi trực tiếp `main`.

## Giai đoạn 3 — Agent tự đề xuất bản sửa và chạy kiểm thử
- Worker 30 phút phân tích lỗi bằng OpenAI sẵn có trong Base. Job `propose-fix` chạy sau đó, gọi endpoint `POST /api/public/guardian/fix` bằng cùng `BASE_GUARDIAN_CRON_TOKEN` dài tối thiểu 24 ký tự.
- Endpoint `next` chỉ trả **1 lỗi đã phân tích**; GitHub runner xác định file `src/routes/<đường dẫn>.tsx` cùng route, không đọc database trực tiếp.
- Endpoint `propose` dùng API của Đốm để trả một bản vá thống nhất cho **một file đơn lẻ**. Nếu thiếu bằng chứng hoặc bản vá không an toàn, không sửa.
- Runner kiểm tra đường dẫn, chống patch nhiều file/xóa file, chạy `bun run build` và `bunx tsc --noEmit`. Chỉ khi đạt mới push branch `guardian/fix-XXXXXXXX` và tạo **Draft PR**.
- Endpoint `result` cập nhật tình trạng lỗi thành `fixing` (đã có PR, chưa triển khai) hoặc `failed`; có thử gửi thông báo Zalo OA.
- Những route chứa `auth/permission/role/settings/finance/payment/billing/salary/admin/account/secret/security/supabase/integration/api/guardian/organization` không được sửa tự động.
- **Không tự merge hay tự deploy**; tất cả PR sửa code do AI phải được kiểm tra trước khi phát hành. Mục `Đã xử lý` chỉ dùng khi có xác minh thực tế.
- Không cần thêm API Key OpenAI trong GitHub: AI được gọi tại backend Base; GitHub chỉ giữ token cron.
- Nếu chưa cấu hình token ở Base hosting **và** GitHub Actions, chu kỳ sẽ lỗi cấu hình chứ không được ghi nhận là Agent đang chạy.
- Kiểm thử production `scripts/guardian/healthcheck.py` kiểm tra cả endpoint Fixer từ chối người không có token.
