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
