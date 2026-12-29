# Changelog

Tất cả thay đổi đáng chú ý của dự án **Đặt phòng họp** được ghi nhận tại đây.

## [v0.2] - 2026-12-29

### Thêm mới
- Quy tắc từ chối hủy lịch đã hủy trước đó: `PATCH /api/bookings/:id/cancel` trả về `409 Conflict` với thông báo `"Lịch đặt này đã được hủy trước đó"` (áp dụng cho cả `scope: "single"` và `scope: "following"`).
- Quy tắc từ chối hủy lịch đã bắt đầu (`date + startTime <= hiện tại`): thêm mô-đun `server/booking-rules.js` (hỗ trợ `NOW_ISO` để kiểm thử xác định thời gian), trả về `409 Conflict` với thông báo `"Không thể hủy lịch đã bắt đầu"` và giữ nguyên trạng thái `booked`.
- Bộ test TDD `tests/cancel-booking-rules.test.js` (7 test mới, tổng 15 test) cùng bằng chứng Đỏ/Xanh và kiểm thử làm hỏng (`docs/evidence/`).
- Tài liệu kế hoạch `docs/plans/cancel-booking-rules.md`, hướng dẫn triển khai `docs/deploy.md`, và nhật ký giao việc `docs/delegation-log.md`.

### Cải thiện
- Giao diện `Lịch của tôi` (`src/MyBookingsView.jsx`): tự đóng hộp thoại xác nhận khi API từ chối hủy (`409`) và hiển thị thông báo lỗi rõ ràng (`role="alert"`) trong khi giữ nguyên trạng thái `Đã đặt` của thẻ lịch.

## [v0.1] - 2026-12-29

### Bản phát hành đầu tiên
- Khởi tạo ứng dụng Đặt phòng họp từ `starter-booking-app` với 3 màn hình (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`), đặt lịch đơn/lặp hằng tuần, hủy lịch đổi trạng thái, và 8 test cơ bản (`tests/booking-basics.test.js`).
