# Bảng kiểm thử trên trình duyệt (v0.2)

- **Địa chỉ kiểm thử cục bộ:** `http://localhost:5191` (chạy bằng `npm run build` rồi `npm start`)
- **Trạng thái kiểm thử tự động qua Chrome DevTools:** Chưa kết nối được vì máy chưa bật Chrome Remote Debugging (`DevToolsActivePort` không tồn tại). Cần mở trực tiếp `http://localhost:5191` trên trình duyệt để bấm kiểm thủ công từng mục bên dưới trước khi nộp.

| STT | Tiêu chí | Thao tác trên trình duyệt | Kết quả mong đợi | Trạng thái |
|---|---|---|---|---|
| 1 | Dữ liệu bản `v0.1` | Mở mục **Lịch của tôi** | Vẫn thấy 2 lịch mẫu của `Nam`: `Họp nhóm tuần` (`14/12/2026 · 09:00–10:00`) và `Demo cho khách` (`15/12/2026 · 14:00–15:30`), trạng thái `Đã đặt`. | [ ] Chờ bấm kiểm |
| 2 | Xác nhận trước khi hủy (`AGENTS.md` #8) | Bấm **Hủy lịch** ở `Họp nhóm tuần`, sau đó bấm **Quay lại** | Hiện hộp thoại `Xác nhận hủy lịch`; bấm `Quay lại` thì đóng hộp thoại và lịch vẫn giữ trạng thái `Đã đặt`. | [ ] Chờ bấm kiểm |
| 3 | AC3 — Từ chối hủy lịch đã bắt đầu | Bấm **Hủy lịch** ở `Họp nhóm tuần` (`14/12/2026`, đã qua giờ bắt đầu) -> bấm **Xác nhận hủy** | Hộp thoại đóng lại, hiện thông báo lỗi `Không thể hủy lịch đã bắt đầu`, thẻ vẫn giữ nhãn `Đã đặt` (tải lại trang vẫn là `Đã đặt`). | [ ] Chờ bấm kiểm |
| 4 | AC1 — Hủy lịch hợp lệ chưa bắt đầu | Sang **Đặt phòng**, đặt `Phòng Sen`, tiêu đề `Họp kế hoạch v0.2`, ngày `10/06/2099`, `09:00–10:00`. Sang **Lịch của tôi** bấm **Hủy lịch** -> **Xác nhận hủy** | Thẻ không bị xóa, đổi nhãn thành `Đã hủy`; tải lại trang vẫn còn thẻ `Đã hủy`. | [ ] Chờ bấm kiểm |
| 5 | AC2 — Không hủy lịch đã hủy | Quan sát thẻ `Họp kế hoạch v0.2` vừa chuyển sang `Đã hủy` | Nút `Hủy lịch` không còn hiển thị trên thẻ `Đã hủy` (và nếu gọi API lại sẽ bị từ chối `409`). | [ ] Chờ bấm kiểm |
| 6 | AC1 — Mở lại khung giờ sau khi hủy | Sang **Phòng họp**, lọc ngày `10/06/2099` | `Phòng Sen` hiển thị `Còn trống cả ngày`, đặt lại khung `09:00–10:00` thành công. | [ ] Chờ bấm kiểm |
