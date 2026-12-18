<p align="center">
  <img src="frontend/public/logo.svg" alt="PoolOut Logo" width="72" height="72" />
</p>

# PoolOut

A web platform for engineering students to launch projects as **Pools**, log updates to a shared **Feed**, build **portfolio profiles & mutual connections**, discover peers via the **Network directory**, and collaborate in **real-time chat**.

## Repository Layout

- `frontend/` — Vite + React + Strict TypeScript + Tailwind CSS + shadcn/ui (dark theme) + Clerk + TanStack Query + Socket.IO client (includes `vercel.json` SPA rewrites)
- `backend/` — Node.js + Express + Strict TypeScript + Mongoose + Clerk (`@clerk/express`) + Zod + Socket.IO server (`render.yaml` configured at repo root)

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
In `frontend/`, also run:
```powershell
npm run lint
```

---

## Public Hosting Guide (Vercel + Render + Free MongoDB Atlas)

Because PoolOut uses **Socket.IO WebSockets** for real-time chat, deploy the React frontend on **Vercel** and the Express + Socket.IO backend on a persistent Node host (**Render**), backed by a free **MongoDB Atlas M0** cluster.

### 1. Create a Free MongoDB Atlas Cluster (M0)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and sign in or create a free account.
2. Click **Create** -> select the **M0 (Free)** tier (`512 MB` storage, shared RAM), choose your preferred cloud provider & region close to your backend host, and click **Create Deployment**.
3. Under **Create Database User**, enter a username and strong password (avoid `@`, `:`, `/` or URL-encode special characters), and click **Create Database User**.
4. Under **Network Access** -> **Add IP Address**, click **Allow Access from Anywhere** (`0.0.0.0/0`) and confirm. *(Render free services use dynamic outbound IPs unless configured with static IP ranges.)*
5. Click **Database** -> **Connect** -> **Drivers** -> copy the connection string and set the database name to `poolout` before the query string:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/poolout?retryWrites=true&w=majority
   ```
   Save this value for `MONGODB_URI` on your backend host.

### 2. Prepare Clerk Keys & Origins
1. Open your [Clerk Dashboard](https://dashboard.clerk.com/) and copy:
   - `CLERK_PUBLISHABLE_KEY` / `VITE_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
2. Note: Clerk Development keys work on localhost and Vercel preview/test URLs for quick testing, while a custom production domain should use a Clerk Production instance and add your Vercel domain under Clerk's authorized origins/paths.

### 3. Deploy the Backend on Render (Express + Socket.IO)
1. Push your repository to GitHub/GitLab.
2. In [Render](https://render.com/), either choose **New -> Blueprint** (auto-reads root `render.yaml`) or **New -> Web Service** with:
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
3. Add the backend environment variables in Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-mongodb-atlas-uri>`
   - `FRONTEND_ORIGIN=https://<your-project>.vercel.app,http://localhost:5173` *(supports comma-separated origins; update with your exact Vercel URL after step 4)*
   - `CLERK_PUBLISHABLE_KEY=<your-clerk-publishable-key>`
   - `CLERK_SECRET_KEY=<your-clerk-secret-key>`
4. Deploy and confirm `https://<your-backend>.onrender.com/health` returns `{ "success": true, "data": { "status": "ok", ... } }`.

> Note: Render's Free plan spins down web services after inactivity, so the first request after idle may take 30–50 seconds to wake up.

### 4. Deploy the Frontend on Vercel
1. In [Vercel](https://vercel.com/), click **Add New -> Project** and import your Git repository.
2. Set **Root Directory** to `frontend` *(important: do not leave at repo root)*.
3. Keep Framework Preset as **Vite** (`Build Command: npm run build`, `Output Directory: dist`). `frontend/vercel.json` is already included to rewrite client routes (`/feed`, `/network`, `/sessions/:id`, etc.) to `/index.html`.
4. Add the frontend environment variables in Vercel:
   - `VITE_CLERK_PUBLISHABLE_KEY=<your-clerk-publishable-key>`
   - `VITE_API_BASE_URL=https://<your-backend>.onrender.com`
   - `VITE_SOCKET_URL=https://<your-backend>.onrender.com`
5. Click **Deploy**.
6. Once Vercel gives you the live URL (`https://<your-app>.vercel.app`), make sure that exact URL (without a trailing slash) is included in Render's `FRONTEND_ORIGIN` env var, and redeploy Render if changed.
