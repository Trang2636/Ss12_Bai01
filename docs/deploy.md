# Hướng dẫn triển khai (`docs/deploy.md`)

Ứng dụng **Đặt phòng họp** chạy bằng một tiến trình Node.js duy nhất (`server/index.js`) phục vụ cả REST API (`/api/*`) và giao diện tĩnh đã build trong thư mục `dist/`.

## Yêu cầu môi trường

- **Node.js:** `>= 22.13.0` (sử dụng `node:sqlite` tích hợp sẵn).
- **Biến môi trường hỗ trợ:**
  - `PORT`: cổng lắng nghe HTTP (mặc định `5191`; nền tảng cloud như Render/Railway sẽ tự cấp).
  - `DB_PATH`: đường dẫn tệp SQLite (mặc định `server/data.db`; có thể trỏ vào persistent disk nếu nền tảng hỗ trợ).
  - Không lưu khóa API, mật khẩu hay tệp `.env` trong repository.

## 1. Chạy bản production cục bộ

```bash
npm install
npm test
npm run build
npm start
```

Mở trình duyệt tại `http://localhost:5191` và kiểm tra health check tại `http://localhost:5191/api/health` (trả về `{"ok":true}`).

## 2. Đưa lên mạng bằng Render.com (Web Service)

1. Đẩy mã nguồn (kèm tag `v0.2`) lên GitHub.
2. Đăng nhập [Render](https://render.com), chọn **New + -> Web Service** và kết nối tới repo GitHub (`Trang2636/Ss12_Bai01`).
3. Cấu hình dịch vụ:
   - **Runtime:** `Node`
   - **Branch:** `main`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
   - **Environment Variable:** `NODE_VERSION=22.18.0`
4. Bấm **Create Web Service**, chờ build xong và mở URL công khai để kiểm tra:
   - `GET /api/health` trả về `{"ok":true}`.
   - Giao diện 3 màn hình (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`) tải bình thường.
   - Dữ liệu mẫu (`Họp nhóm tuần`, `Demo cho khách`) hiển thị ở `Lịch của tôi` và bị từ chối khi bấm hủy vì đã bắt đầu.
5. Ghi địa chỉ bản chạy thật lên đầu `README.md`.

## 3. Khắc phục nhanh sự cố thường gặp

- **Lỗi `ERR_UNKNOWN_BUILTIN_MODULE: node:sqlite`:** Kiểm tra lại phiên bản Node.js trên máy chủ triển khai phải từ `22.13.0` trở lên (`NODE_VERSION=22.18.0`).
- **Trang trắng sau khi deploy:** Đảm bảo bước Build Command đã chạy `npm run build` để sinh thư mục `dist/`.
- **Đặt lại dữ liệu mẫu cục bộ:** Dừng server, xóa `server/data.db`, rồi chạy lại `npm start`.
