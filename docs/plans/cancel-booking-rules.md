# Kế hoạch: Quy tắc từ chối khi hủy lịch đặt phòng (`cancel-booking-rules`)

## 1. Bối cảnh và phạm vi

- **Ứng dụng nền:** `starter-booking-app` (bản `v0.1`, ứng dụng Đặt phòng họp).
- **Tính năng cần bổ sung cho bản `v0.2`:** Thêm quy tắc từ chối khi hủy lịch:
  1. **Không hủy lịch đã hủy.**
  2. **Không hủy lịch đã bắt đầu** (thời điểm bắt đầu của lịch `<=` thời điểm hiện tại).
- **Lý do chọn:** Bản `v0.1` đã có API `PATCH /api/bookings/:id/cancel` nhưng hiện tại cho phép hủy lại lịch đã `cancelled` (trả `200` với `cancelledIds: []`) và cho phép hủy cả lịch đã bắt đầu hoặc trong quá khứ.

## 2. Tiêu chí nghiệm thu (Acceptance Criteria)

### AC1 — Hủy thành công lịch hợp lệ chưa bắt đầu (Happy path)
- **Thao tác:** Tạo lịch `Họp kế hoạch` tại `Phòng Sen` vào ngày `2099-06-10`, khung giờ `09:00–10:00` (trạng thái `Đã đặt`). Gọi `PATCH /api/bookings/:id/cancel` với `{ scope: "single" }` (hoặc bấm `Hủy lịch` -> `Xác nhận hủy` trên màn hình `Lịch của tôi`).
- **Kết quả mong đợi:**
  - API trả về `200 OK` với `{ ok: true, id, status: "cancelled", cancelledIds: [id] }`.
  - Lịch vẫn còn trong danh sách (không bị xóa dòng), trạng thái đổi thành `Đã hủy` (`cancelled`).
  - Khung giờ `09:00–10:00` ngày `2099-06-10` tại `Phòng Sen` được mở lại để đặt mới.

### AC2 — Từ chối hủy lịch đã hủy (Rejection 1)
- **Thao tác:** Với lịch `Họp kế hoạch` đã có trạng thái `cancelled` từ trước, gọi lại `PATCH /api/bookings/:id/cancel` với `{ scope: "single" }` (hoặc `{ scope: "following" }`).
- **Kết quả mong đợi:**
  - API trả về `409 Conflict` với thông báo lỗi tiếng Việt rõ ràng: `{ error: "Lịch đặt này đã được hủy trước đó" }`.
  - Trạng thái lịch trong CSDL vẫn giữ `cancelled`.
  - Trên giao diện `Lịch của tôi`, thẻ có trạng thái `Đã hủy` không hiển thị nút `Hủy lịch`.

### AC3 — Từ chối hủy lịch đã bắt đầu (Rejection 2)
- **Thao tác:** Giả sử thời điểm hiện tại là `2026-12-29T10:00:00` (hoặc đồng hồ hệ thống). Có lịch `Họp sáng` vào ngày `2026-12-29`, khung giờ `09:00–10:00` (đã bắt đầu trước hiện tại) hoặc `10:00–11:00` (đúng thời điểm bắt đầu). Gọi `PATCH /api/bookings/:id/cancel` (hoặc bấm `Hủy lịch` -> `Xác nhận hủy` trên giao diện).
- **Kết quả mong đợi:**
  - API trả về `409 Conflict` với thông báo lỗi tiếng Việt: `{ error: "Không thể hủy lịch đã bắt đầu" }`.
  - Dữ liệu trong CSDL không đổi: lịch vẫn giữ trạng thái `booked` (`Đã đặt`).
  - Trên giao diện `Lịch của tôi`, hộp thoại xác nhận đóng lại (hoặc báo lỗi rõ ràng), hiển thị thông báo lỗi `Không thể hủy lịch đã bắt đầu`, và thẻ lịch vẫn giữ nhãn `Đã đặt`.

### AC4 — Ranh giới thời gian & hủy chuỗi lặp `following` (Boundary & Regression)
- **Thao tác:**
  - Khi hiện tại là `2026-12-29T09:59:00`, hủy lịch bắt đầu lúc `2026-12-29 10:00` (còn 1 phút nữa mới bắt đầu).
  - Với chuỗi lặp hằng tuần gồm 3 buổi (`2099-07-06`, `2099-07-13`, `2099-07-20`), gọi hủy `scope: "following"` từ buổi thứ nhất (chưa bắt đầu, đang `booked`).
  - Dữ liệu seed từ bản `v0.1` (`Họp nhóm tuần`, `Demo cho khách`) vẫn tồn tại trong CSDL.
- **Kết quả mong đợi:**
  - Lịch còn 1 phút nữa mới bắt đầu được phép hủy (`200 OK`, đổi sang `cancelled`).
  - Hủy `scope: "following"` trên chuỗi hợp lệ chuyển cả 3 buổi sang `cancelled` (`200 OK`, `cancelledIds` có 3 phần tử).
  - Nếu buổi gốc của `scope: "following"` đã bắt đầu hoặc đã hủy thì bị từ chối `409 Conflict` và không buổi nào bị thay đổi thêm.
  - Dữ liệu tạo từ bản `v0.1` vẫn hiển thị bình thường trên giao diện.

## 3. Các task triển khai theo quy trình TDD

### Task 1: Từ chối hủy lịch đã hủy
- **Tệp test:** `tests/cancel-booking-rules.test.js`
- **Các test sẽ viết (Đỏ 1):**
  - `từ chối hủy lịch đã hủy (single) với mã 409`
  - `từ chối hủy chuỗi (following) khi lịch gốc đã hủy với mã 409`
- **Cài đặt (Xanh 1):** Cập nhật `server/index.js` trong handler `/api/bookings/:id/cancel` để kiểm tra `existing.status === 'cancelled'` và trả `409` với `{ error: 'Lịch đặt này đã được hủy trước đó' }`.
- **Cách kiểm:** Chạy `npm test`, lưu `docs/evidence/red-1.txt` (khi chưa sửa code) và `docs/evidence/green-1.txt` (sau khi sửa code). Kiểm `git diff -- tests` trống sau bước Xanh.

### Task 2: Từ chối hủy lịch đã bắt đầu (kèm ranh giới thời gian)
- **Tệp test:** `tests/cancel-booking-rules.test.js`
- **Các test sẽ viết (Đỏ 2):**
  - `từ chối hủy lịch trong quá khứ (đã bắt đầu) với mã 409 và giữ nguyên trạng thái booked`
  - `từ chối hủy lịch bắt đầu đúng thời điểm hiện tại với mã 409`
  - `từ chối hủy chuỗi (following) khi buổi gốc đã bắt đầu với mã 409 và không đổi các buổi sau`
  - `cho phép hủy lịch còn 1 phút nữa mới bắt đầu và mở lại khung giờ để đặt mới`
- **Cài đặt (Xanh 2):**
  - Thêm hàm kiểm tra thời gian `hasBookingStarted(date, startTime, now)` trong `server/booking-rules.js` (hỗ trợ `process.env.NOW_ISO` để test xác định thời gian chuẩn xác, mặc định dùng `new Date()`).
  - Gọi hàm kiểm tra trong `server/index.js` trước khi cập nhật trạng thái hủy, trả `409` với `{ error: 'Không thể hủy lịch đã bắt đầu' }`.
- **Cách kiểm:** Chạy `npm test`, lưu `docs/evidence/red-2.txt` và `docs/evidence/green-2.txt`. Kiểm `git diff -- tests` trống sau bước Xanh.

### Task 3: Xử lý hiển thị lỗi từ chối trên giao diện & kiểm thử đầu-cuối
- **Tệp test:** `tests/cancel-booking-rules.test.js`
- **Các test sẽ viết (Đỏ 3):**
  - `hủy chuỗi (following) từ buổi chưa bắt đầu chỉ hủy các buổi còn booked và trả đúng cancelledIds`
  - `dữ liệu lịch cũ từ bản 0.1 đã qua giờ bắt đầu không bị hủy qua API`
- **Cài đặt (Xanh 3):**
  - Đảm bảo `server/index.js` lọc an toàn khi hủy `following` (chỉ hủy các buổi chưa bắt đầu và đang `booked`).
  - Cập nhật `src/MyBookingsView.jsx` để khi API trả lỗi `409` lúc hủy, hộp thoại xác nhận đóng lại (hoặc hiển thị lỗi ngay rõ ràng trên trang) và giữ nguyên trạng thái `Đã đặt` của thẻ lịch.
- **Cách kiểm:** Chạy `npm test` (lưu `docs/evidence/red-3.txt` và `docs/evidence/green-3.txt`), chạy `npm run build`, kiểm thử mutation (cố ý bỏ 1 quy tắc từ chối), và kiểm trực tiếp trên trình duyệt theo từng tiêu chí AC1–AC4.
