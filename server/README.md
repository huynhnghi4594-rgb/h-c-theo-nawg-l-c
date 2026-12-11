# Adaptive Learning Backend (Express + Prisma + PostgreSQL)

Backend API server for the `Doan2` Adaptive Learning mobile application.

## Prerequisites

- Node.js 18+ (LTS recommended)
- PostgreSQL / Supabase database connection string
- Windows PowerShell: use `npm.cmd` and `npx.cmd`

## 1. Configure Environment Variables

Open `server/.env` and replace `[YOUR-DATABASE-PASSWORD]` in `DATABASE_URL` (and `DIRECT_URL` if present) with your actual database password.

Example:

```env
DATABASE_URL="postgresql://postgres:YOUR_REAL_PASSWORD@db.example.supabase.co:5432/postgres"
JWT_SECRET="change-this-to-a-long-random-secret"
PORT=3000
```

## 2. Install Dependencies

```powershell
cd server
npm.cmd install
```

## 3. Push Prisma Schema & Seed Initial Data

```powershell
npx.cmd prisma db push
npm.cmd run seed
```

If you only need to regenerate the Prisma Client without pushing schema changes:

```powershell
npx.cmd prisma generate
```

## 4. Start the Development Server

```powershell
npm.cmd run dev
```

The server listens on `http://0.0.0.0:3000` (API base: `/api`, health check: `/api/health`).

## 5. Connect the Expo Frontend

1. Copy `.env.example` to `.env` in `Tốt nghiệp/Doan2/`:

```powershell
Copy-Item .env.example .env
```

2. Update `EXPO_PUBLIC_API_URL` in `.env` to match your machine's LAN IP (use `ipconfig` to check; avoid `localhost` when testing on a physical device):

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000/api
```

3. Restart Expo with a clean cache so the new environment variable is picked up:

```powershell
npx.cmd expo start -c
```

> **Note:** When `EXPO_PUBLIC_API_URL` is unset or empty, the frontend automatically falls back to local `AsyncStorage` mode.
