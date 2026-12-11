# h-c-theo-nawg-l-c

Ứng dụng học tập thích ứng **Adaptive Learning Path** (Expo SDK 58 + Node.js/Express + Prisma + Supabase PostgreSQL).

## Chạy Backend (`server/`)
1. Tạo `server/.env` từ `server/.env.example` và điền thông tin Supabase PostgreSQL + `JWT_SECRET`.
2. Cài đặt & khởi tạo DB:
   ```powershell
   cd server
   npm.cmd install
   npx.cmd prisma db push
   npm.cmd run seed
   npm.cmd run dev
   ```

## Chạy Frontend (Expo)
1. Tạo `.env` từ `.env.example` (`EXPO_PUBLIC_API_URL=http://<LAN_IP>:3000/api`).
2. Cài đặt & chạy:
   ```powershell
   npm.cmd install
   npx.cmd expo start -c
   ```
