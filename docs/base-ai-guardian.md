# Base AI Guardian — giai đoạn 1

## Đã triển khai trong nhánh này
- GitHub Actions cron mỗi 30 phút (*/30 * * * *), có chạy thủ công.
- Đọc GitHub Issues mở có nhãn `base-bug`, tổng hợp và dùng OpenAI Responses API phân tích.
- Ghi kết quả điều tra vào comment của Issue, đánh dấu tránh phân tích lặp lại.
- Tạo báo cáo đợt chạy; gửi báo cáo đến Admin qua Zalo OA *nếu đủ cấu hình và người nhận đủ điều kiện nhận tin tư vấn*.
- Không có quyền tự deploy/merge; chưa tự sửa code, chưa nhận telemetry trực tiếp từ người dùng Base.

## Cấu hình GitHub
Repository Settings > Secrets and variables > Actions:
- Secret `OPENAI_API_KEY`: dùng key dịch vụ AI hiện có của Base, cấp cho runner an toàn. Không đưa key vào code.
- Variable `GUARDIAN_OPENAI_MODEL`: model hợp lệ cho Responses API, để trống sẽ dùng mặc định `gpt-5-mini`.
- Secret `ZALO_OA_ACCESS_TOKEN`: token OA hợp lệ được cấp qua app đã ủy quyền; cần cơ chế làm mới token khi hết hạn.
- Secret `ZALO_ADMIN_UID`: user ID của Admin trong chính OA này.
- Variable `ZALO_OA_CS_ALLOWED`: chỉ bật `true` khi Admin đủ điều kiện nhận **Tin Tư vấn** theo chính sách Zalo (như trong khung 48 giờ kể từ tương tác). Không bật lâu dài một cách mù quáng.

## Điều kiện quan trọng cho Zalo OA
Từ 2026, tin nhắn thông báo chủ động qua Zalo phụ thuộc loại tin. Tin Tư vấn có điều kiện tương tác; các thông báo gửi ngoài khung có thể phải dùng ZBS Template Message đã được duyệt, cấu hình đúng UID/số điện thoại và các quy định Zalo. Không tự động gửi tin ngoài chính sách. Token cần bảo quản trong secrets. Không đưa log nhạy cảm vào Zalo.

Tham khảo:
- https://oa.zalo.me/home/documents/guides/tong-quan-cac-loai-tin-nhan-tren-zalo-official-account-_3651713298729094511
- https://docs.zaloplatforms.com/docs/OA/tin-nhan/tin-tu-van/gui-tin-tu-van-dinh-kem-anh

## Cách thử
1. Tạo Issue nhãn `base-bug` có mô tả lỗi không chứa thông tin nhạy cảm.
2. Vào GitHub Actions > Base AI Guardian > Run workflow.
3. Xem log và comment của Issue.
4. Xác nhận OA UID, token, điều kiện nhận tin rồi thử gửi tin thực tế.
5. Khi chạy ổn, merge PR vào main để cron bắt đầu hoạt động.

## Công việc tiếp theo
- Đấu nối telemetry frontend/API và phản hồi của Đốm với kho lỗi riêng, có gộp trùng và che PII.
- Tái sử dụng service OpenAI của Base (chưa xác minh được endpoint thực tế từ repository).
- Bổ sung tự động tạo nhánh, bản vá, PR và kiểm thử hồi quy; chỉ cho phép tự triển khai sau khi kiểm chứng.
- Tích hợp báo cáo trong giao diện Admin; delivery log và retry; hỗ trợ ZBS template đã duyệt cho cảnh báo chủ động.

## Cảnh báo từng lỗi ngay khi phát hiện (qua GitHub Issues)
- Workflow `.github/workflows/base-ai-guardian-alert.yml` kích hoạt khi Issue có nhãn `base-bug` được mở/gắn nhãn, mở lại hoặc đóng.
- Mỗi lỗi gửi **một thông báo độc lập** đến Admin qua Zalo OA, gồm mã Issue, tiêu đề, mức độ, trạng thái và liên kết chi tiết.
- Sau khi phân tích, chu kỳ 30 phút gửi một cập nhật riêng của lỗi đó: `Đã phân tích, chưa fix`. Báo cáo tổng hợp vẫn gửi riêng.
- Trạng thái Issue đóng **không** được coi là đã fix thành công nếu chưa có kiểm thử xác nhận.
- Mới triển khai trên nhánh PR. Chưa nhận sự kiện lỗi trực tiếp từ ứng dụng Base; việc bắt lỗi thời gian thực tại trình duyệt/API cần kết nối hệ thống telemetry với luồng ghi nhận Issue.
- Tin Zalo OA bị ràng buộc điều kiện nhận tin và cấu hình OA; không thể bảo đảm gửi được đến Admin khi chưa có token, UID, điều kiện hợp lệ và thử nghiệm thực tế.

## Giai đoạn 2 — code tích hợp trực tiếp vào Base (trên nhánh PR, chưa deploy)
- `GuardianErrorCapture` trong root: lắng nghe lỗi JavaScript và promise bị reject, chỉ gửi mã loại lỗi + pathname. Không gửi stack trace, query string, nội dung biểu mẫu.
- `POST /api/public/guardian/report`: xác thực Supabase JWT, gộp chữ ký lỗi, giảm lặp trong 60 giây; ghi kho lỗi riêng, thử thông báo Zalo OA ngay khi ghi nhận lỗi mới.
- `docs/sql/base-guardian-schema.sql`: schema `base_guardian_errors` riêng tư; RLS bật, không cấp quyền client; phải chạy trên **đúng Supabase Base** sau khi rà soát.
- Cài đặt → `AI Guardian` (quản trị viên): xem danh sách từng lỗi, số lượt, phân hệ, mức độ, kết quả phân tích từ bảng riêng tư. Dữ liệu chỉ đọc qua server function có xác thực.
- `POST /api/public/guardian/cron`: endpoint có token riêng. Gọi AI qua `callAiProvider` có sẵn trong Base/Đốm, ghi phân tích; thử gửi kết quả riêng từng lỗi qua Zalo OA.
- `.github/workflows/base-ai-guardian-private.yml`: lịch 30 phút gọi endpoint Base; chỉ hoạt động sau khi merge vào nhánh main và cấu hình bí mật.
- Workflow GitHub Issue analyzer cũ đã chuyển sang chạy thủ công để tránh trùng lịch.
- `.github/workflows/base-ai-guardian-validation.yml`: build dự án trên PR.

### Cấu hình triển khai bổ sung
Trên hosting Base:
- `BASE_GUARDIAN_CRON_TOKEN`: token dài ngẫu nhiên; chỉ server đọc.
- `GUARDIAN_ZALO_ADMIN_UID`: UID Admin đã tương tác với OA hiện có.
- `GUARDIAN_ZALO_CS_ALLOWED`: chỉ đặt `true` khi điều kiện nhận tin tư vấn thực tế được bảo đảm; nếu muốn nhắn chủ động bất cứ lúc nào, cần tích hợp template Zalo hợp lệ.
- Không cần OpenAI key thứ hai: worker gọi `callAiProvider` và `providerKey()` sẵn có.
Trên GitHub Actions:
- Secret `BASE_GUARDIAN_CRON_TOKEN`: cùng giá trị token máy chủ.
- Variable `BASE_GUARDIAN_URL`: `https://base.suviet.vn`.

### Hạn chế và bước còn thiếu
- Chưa chạy schema trên database Base vì kết nối Supabase trong phiên triển khai này không phải dự án Base.
- Chưa có môi trường CI/preview và bí mật runtime để thử gửi thật đến OA hay chạy cron thật.
- **Chưa tự sửa code**. Đang tự thu thập, phân tích và lưu kết quả. Tự sửa cần agent có sandbox và quyền tạo PR kiểm thử; không được coi `analyzed` là `resolved`.
- Chưa có cảnh báo mạnh ngoài cửa sổ tương tác OA (ZBS template cần phê duyệt).
- Không cam kết phản ứng tức thì nếu backend/OA/network không hoạt động. Khi OA thất bại, sự kiện vẫn được lưu trong cơ sở dữ liệu.

