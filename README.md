# PoolOut

A web platform for engineering students to host projects as **Sessions**, log updates to a shared **Feed**, connect to collaborate, and communicate via **real-time chat**.

## Repository Layout

- `frontend/` — Vite + React + Strict TypeScript + Tailwind CSS + shadcn/ui (dark theme primary) + Clerk + TanStack Query + Socket.IO client
- `backend/` — Node.js + Express + Strict TypeScript + Mongoose + Clerk (`@clerk/express`) + Zod + Socket.IO server

## Local Development

### Backend (`http://localhost:5000`)
```powershell
cd backend
copy .env.example .env
npm install
npm run dev
```

### Frontend (`http://localhost:5173`)
```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

## Baseline Checks
Run in both `frontend/` and `backend/`:
```powershell
npm run typecheck
npm run build
```
