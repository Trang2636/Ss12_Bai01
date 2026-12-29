# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn / tóm tắt bước) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Khởi tạo repo Git từ `starter-booking-app`, commit bản đầu và gắn tag `v0.1`, chạy `npm test` làm mốc ban đầu. | Sao chép `starter-booking-app` sang `Ss12_Bai01`, khởi tạo nhánh `main`, commit `b158ec0`, gắn tag `v0.1`, chạy `npm test` qua 8/8 test. | Kiểm tra `git tag -l` thấy `v0.1`, `npm test` xanh 8/8. Chấp nhận làm nền bản 0.1. |
| 2 | Viết tiêu chí nghiệm thu (ít nhất 4 tiêu chí, tối thiểu 2 trường hợp từ chối có ví dụ cụ thể) và kế hoạch 3 task vào `docs/plans/cancel-booking-rules.md`, commit trước khi viết code. | Tạo `docs/plans/cancel-booking-rules.md` với AC1–AC4 và 3 task TDD, commit `18316f9`. | Đọc lại từng tiêu chí và ví dụ cụ thể (ngày, giờ, mã trạng thái, thông báo lỗi). Đạt yêu cầu, cho phép sang bước Đỏ 1. |
| 3 | Vòng TDD 1 (Đỏ 1 -> Xanh 1): chỉ viết test từ chối hủy lịch đã hủy trong `tests/cancel-booking-rules.test.js`, lưu `docs/evidence/red-1.txt`, commit `test: ...`; sau đó mới sửa `server/index.js`, lưu `docs/evidence/green-1.txt`, kiểm `git diff -- tests` trống và commit `feat: ...`. | Đỏ 1 trượt 2 test mới (`200 !== 409`, commit `85d5844`). Xanh 1 sửa `server/index.js` trả `409`, 10/10 test qua (commit `59364a0`). | Xác nhận Đỏ 1 trượt đúng do thiếu hành vi; sau Xanh 1 chạy `git diff -- tests` ra trống. Chấp nhận. |
| 4 | Vòng TDD 2 (Đỏ 2 -> Xanh 2): chỉ thêm 3 test từ chối hủy lịch đã bắt đầu (quá khứ, đúng giờ bắt đầu, chuỗi `following`), lưu `docs/evidence/red-2.txt`, commit `test: ...`; sau đó cài đặt `server/booking-rules.js` và cập nhật `server/index.js`, lưu `docs/evidence/green-2.txt`, commit `feat: ...`. | Đỏ 2 trượt cả 3 test mới (`200 !== 409`, commit `c84122f`). Xanh 2 thêm `hasBookingStarted` (hỗ trợ `NOW_ISO`), 13/13 test qua (commit `2980f02`). | Xác nhận Đỏ 2 trượt đúng 3 test mới; sau Xanh 2 `git diff -- tests` trống và toàn bộ 13 test xanh. Chấp nhận. |
| 5 | Bổ sung test biên (lịch còn 1 phút nữa bắt đầu được hủy & mở lại khung giờ, lịch seed bản 0.1 không bị hủy) và sửa lỗi UX trên `src/MyBookingsView.jsx` khi API trả `409`. | Thêm 2 test hồi quy (`green-3.txt`, 15/15 qua, commit `5d597d5`) và cập nhật `src/MyBookingsView.jsx` tự đóng modal khi lỗi để hiện banner lỗi (commit `35d6284`). | Kiểm tra `npm test` (15/15 qua) và `npm run build` thành công. Ghi chú rõ 2 test này là test biên/hồi quy (xanh sẵn trên nền Xanh 2), không tính thay thế vòng Đỏ–Xanh. |
| 6 | Thử làm hỏng: cố ý bỏ quy tắc kiểm tra `hasBookingStarted` trong `server/index.js` (không commit), chạy `npm test`, lưu `docs/evidence/mutation-check.txt`, rồi khôi phục bằng `git restore`. | Khi bỏ check, `npm test` trượt 4/15 test (`pass 11, fail 4`). Sau `git restore server/index.js`, `npm test` xanh lại 15/15. | Bộ test thực sự bắt được lỗi khi quy tắc bị xóa. Chấp nhận. |
| 7 | Đóng gói phát hành `v0.2`: chạy `npm test`, `npm run build`, viết `docs/deploy.md`, `CHANGELOG.md`, `README.md`, `docs/evidence/browser-checklist.md`, `docs/delegation-log.md`, commit và gắn tag `v0.2`. | Hoàn thiện toàn bộ tài liệu, kiểm tra `npm test` và `npm run build` đều qua, gắn tag `v0.2`. | Kiểm tra `git status` sạch và tag `v0.2` trỏ đúng commit phát hành. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm (`v0.1`) | `npm test` | `tests 8, pass 8, fail 0` | Không có | `b158ec0` |
| Đỏ 1 (`docs/evidence/red-1.txt`) | `npm test` | `tests 10, pass 8, fail 2` | `AssertionError: Expected values to be strictly equal: 200 !== 409` | `85d5844` |
| Xanh 1 (`docs/evidence/green-1.txt`) | `npm test` | `tests 10, pass 10, fail 0` | Không có (`git diff -- tests` trống) | `59364a0` |
| Đỏ 2 (`docs/evidence/red-2.txt`) | `npm test` | `tests 13, pass 10, fail 3` | `AssertionError: Expected values to be strictly equal: 200 !== 409` | `c84122f` |
| Xanh 2 (`docs/evidence/green-2.txt`) | `npm test` | `tests 13, pass 13, fail 0` | Không có (`git diff -- tests` trống) | `2980f02` |
| Test biên & hồi quy (`docs/evidence/green-3.txt`) | `npm test` | `tests 15, pass 15, fail 0` | Không có | `5d597d5` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Cố ý xóa khối `if (hasBookingStarted(existing.date, existing.startTime))` trong `server/index.js` (không commit). | **Đỏ** (`tests 15, pass 11, fail 4`, lưu tại `docs/evidence/mutation-check.txt`). 4 test về lịch quá khứ, đúng giờ bắt đầu, chuỗi đã bắt đầu và lịch seed bản 0.1 đều trượt với `200 !== 409`. | Khôi phục bằng `git restore server/index.js` và chạy lại `npm test` xác nhận xanh 15/15. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- **Lệch / thiếu gì:**
  1. Ở bản giao diện gốc `src/MyBookingsView.jsx`, khi API trả lỗi `409` lúc xác nhận hủy, lệnh `setError(err.message)` ghi lỗi lên nền trang nhưng hộp thoại xác nhận (`confirmTarget`) không đóng lại, che khuất thông báo lỗi phía sau.
  2. Bước kiểm thử tự động trên trình duyệt qua Chrome DevTools MCP không chạy được do máy chưa bật `chrome://inspect/#remote-debugging` (`DevToolsActivePort` không tồn tại).
- **Phát hiện bằng cách nào:**
  1. Đọc trực tiếp hàm `handleConfirmCancel` trong `src/MyBookingsView.jsx` trước khi kiểm thử giao diện.
  2. Subagent trình duyệt báo lỗi kết nối `ENOENT ... DevToolsActivePort`.
- **Đã xử lý và kiểm lại ra sao:**
  1. Sửa `src/MyBookingsView.jsx` để đóng modal (`setConfirmTarget(null)`) trong khối `catch`, gắn `role="alert"` cho thông báo lỗi, và chạy `npm run build` xác nhận biên dịch sạch (commit `35d6284`).
  2. Lập bảng kiểm thủ công chi tiết tại `docs/evidence/browser-checklist.md` và khởi chạy sẵn server tại `http://localhost:5191` để người dùng bấm kiểm trực tiếp từng tiêu chí trên trình duyệt.

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  - Nhóm test `từ chối hủy lịch đã hủy` gửi hai lần `PATCH /api/bookings/:id/cancel` (lần 1 hợp lệ trả `200`, lần 2 với `scope: "single"` hoặc `"following"` phải trả `409` kèm thông báo lỗi tiếng Việt và giữ nguyên trạng thái các lịch liên quan).
  - Nhóm test `từ chối hủy lịch đã bắt đầu` khởi động server test với biến môi trường `NOW_ISO=2026-12-29T10:00:00`, tạo lịch lúc `09:00` (đã qua), `10:00` (đúng giờ bắt đầu), chuỗi lặp bắt đầu lúc `08:00`, và dùng lại lịch seed bản `0.1` (`2026-12-14`), sau đó gửi `PATCH /api/bookings/:id/cancel` và kiểm tra server trả `409` đồng thời trạng thái trong CSDL vẫn là `booked`.
  - Test biên tạo lịch lúc `10:01` (còn 1 phút nữa mới bắt đầu), gửi hủy phải trả `200`, đổi sang `cancelled`, và đặt lại đúng khung giờ đó phải trả `201`.
- **Bộ test còn chưa canh điều gì?**
  - Bộ test hiện tại gọi trực tiếp HTTP API nên chưa tự động bấm nút trên giao diện React (hộp thoại xác nhận, ẩn nút `Hủy lịch` ở thẻ `Đã hủy`, hiển thị banner lỗi). Phần này cần kiểm thủ công trên trình duyệt theo `docs/evidence/browser-checklist.md`.
  - Chưa kiểm thử trường hợp chênh lệch múi giờ giữa trình duyệt người dùng và máy chủ khi triển khai lên cloud (ví dụ server đặt ở UTC trong khi người dùng đặt giờ Việt Nam `UTC+7`).
