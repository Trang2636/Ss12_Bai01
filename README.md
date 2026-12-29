# Đặt phòng họp (Meeting Room Booking)

> **Địa chỉ bản chạy thật (Live URL):** *(Chưa cập nhật — triển khai theo [`docs/deploy.md`](docs/deploy.md) rồi dán URL vào đây; nếu chưa triển khai lên mạng, dán link video quay bản chạy `npm start` và ghi lý do tại đây).*

Ứng dụng đặt phòng họp nội bộ xây dựng bằng React + Vite (frontend) và Node.js + `node:sqlite` (backend). Bản **v0.2** bổ sung các quy tắc từ chối khi hủy lịch theo quy trình lập kế hoạch và TDD (Đỏ -> Xanh -> Kiểm thử làm hỏng).

## Tính năng chính

- **Bản `v0.1`:** Đặt phòng đơn hoặc lặp hằng tuần (2–12 tuần), xem danh sách phòng trống theo ngày, xem `Lịch của tôi` của `Nam`, và hủy lịch bằng cách đổi trạng thái (`Đã đặt` -> `Đã hủy`).
- **Bản `v0.2`:**
  - Từ chối hủy lịch đã hủy (`409 Conflict`).
  - Từ chối hủy lịch đã bắt đầu (`409 Conflict`, giữ nguyên trạng thái `Đã đặt`).
  - Hiển thị thông báo lỗi rõ ràng trên giao diện khi yêu cầu hủy bị từ chối.

## Chạy và kiểm thử cục bộ

Yêu cầu **Node.js >= 22.13.0**.

```bash
npm install
npm test          # Chạy toàn bộ 15 test tự động (không đụng server/data.db)
npm run build     # Build giao diện vào dist/
npm start         # Chạy server production tại http://localhost:5191
```

## Tài liệu dự án

- Kế hoạch & tiêu chí nghiệm thu: [`docs/plans/cancel-booking-rules.md`](docs/plans/cancel-booking-rules.md)
- Nhật ký giao việc: [`docs/delegation-log.md`](docs/delegation-log.md)
- Bằng chứng kiểm thử (Đỏ, Xanh, Mutation, Bảng kiểm trình duyệt): [`docs/evidence/`](docs/evidence/)
- Hướng dẫn triển khai: [`docs/deploy.md`](docs/deploy.md)
- Ghi chú phát hành: [`CHANGELOG.md`](CHANGELOG.md)
