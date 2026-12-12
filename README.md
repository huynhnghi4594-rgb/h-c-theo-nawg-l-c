# h-c-theo-nawg-l-c

Ứng dụng học tập thích ứng **Adaptive Learning Path** (Expo SDK 58 + Node.js/Express + Prisma + Supabase PostgreSQL).

## 1. Cấu hình môi trường

1. **Backend:** Kiểm tra `server/.env` (từ `server/.env.example`) và điền `DATABASE_URL`, `DIRECT_URL` (nếu dùng Supabase) cùng `JWT_SECRET`.
2. **Frontend:** Tạo `.env` ở thư mục gốc từ `.env.example` và cấu hình `EXPO_PUBLIC_API_URL=http://<LAN_IP>:3000/api` (hoặc `http://localhost:3000/api` khi chạy Web).

## 2. Cài thư viện & khởi tạo Database

Chạy trực tiếp từ thư mục gốc dự án:

- Cài toàn bộ thư viện Frontend + Backend:
  ```powershell
  npm run install:all
  ```
- Khởi tạo database (đẩy Prisma schema + nạp dữ liệu mẫu):
  ```powershell
  npm run db:setup
  ```
- Hoặc gộp cả cài thư viện và khởi tạo database trong 1 lệnh:
  ```powershell
  npm run setup
  ```

## 3. Khởi động dự án

- **Chạy cả Backend + Frontend cùng lúc (khuyên dùng):**
  ```powershell
  npm run dev
  ```
- **Chạy riêng lẻ khi cần:**
  - `npm run server` — Chạy Backend chế độ dev (`nodemon`)
  - `npm run server:start` — Chạy Backend chế độ thường (`node`)
  - `npm run frontend` — Chạy Expo (tự xóa cache `-c`)
  - `npm run web` / `npm run android` / `npm run ios` — Mở trực tiếp trên Web, Android hoặc iOS
  - `npm run db:push` / `npm run db:seed` — Đẩy schema hoặc seed dữ liệu riêng lẻ

> **Lưu ý trên Windows PowerShell:** Nếu gặp lỗi `ExecutionPolicy` khi gõ `npm`, hãy thay `npm` bằng `npm.cmd` (ví dụ `npm.cmd run dev`).
