<p align="center">
  <img src="frontend/public/logo.svg" alt="PoolOut Logo" width="76" height="76" />
</p>

<h1 align="center">PoolOut</h1>

<p align="center">
  <strong>Pool your skills. Build what nobody could finish alone.</strong><br />
  A full-stack collaboration platform for engineering students to launch skill-matched <strong>Project Pools</strong>, connect through portfolio profiles, discover tailored milestone updates, and coordinate in real-time chat.
</p>

<p align="center">
  <a href="https://github.com/LOxwizard/PoolOut">GitHub Repository</a> •
  <a href="#features--functionality">Features</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#screenshots">Screenshots</a> •
  <a href="#setup--installation">Setup & Run</a> •
  <a href="#ai-development-experience-code0">Code0 Experience</a>
</p>

---

## Overview

Engineering students often have strong ideas or deep skills in one domain (e.g., React, Embedded C, Backend APIs, or ML) but stall when building complex multi-disciplinary projects alone. **PoolOut** helps builders pool complementary talent together based on concrete project needs—connecting students around open roles, verified skillsets, real-time progress logs, and instant team communication.

---

## Features & Functionality

### 1. Project Pools (`Pools`)
- **Launch & Manage Pools:** Create project pools specifying a title, summary, problem/vision statement, **needed roles**, **needed skills**, and **tech stack** (`/pools/new`).
- **Discovery & Filtering:** Search and filter pools by status (`Open`, `In Progress`, `Completed`), text query, or required skill (`/pools`, `/sessions` alias).
- **Lead Lifecycle Controls:** Pool leads can edit details, switch status (`Open` ↔ `In Progress` ↔ `Completed`), or **permanently delete a pool** (`DELETE /api/sessions/:id` cascades cleanup of pool updates, collaboration requests, chat room, and messages).
- **Completed Pool Prompts:** Marking a pool as completed (or opening `/pools` with existing completed pools) prompts the lead to either **Keep Pool** as a showcase record or **Delete Pool** permanently.

### 2. Collaboration Requests & Team Assembly
- **Apply to Join:** Students pitch their target role and message directly on a pool page (`/pools/:id`).
- **Review Queues:** Track outgoing applications and review incoming requests on `/collaborations`, where pool leads can **Accept** (automatically syncing membership into the Pool and its Pool Chat room) or **Decline**.

### 3. Portfolio Profiles, Mutual Connections & Network Directory
- **Student Portfolios:** Rich profiles (`/profile`, `/users/:id`) featuring headline, bio, college/branch/graduation year, skills list, connection counter, and external portfolio links (`GitHub`, `LinkedIn`, `Portfolio`, `X`).
- **LinkedIn-Style Connections:** Send, accept, decline, cancel, or remove mutual peer connections via `ConnectButton` and `/network` tabs (`Discover Students`, `My Connections`, `Pending Requests`).
- **Builder Directory:** Public search across registered builders by name, headline, college, branch, or skill (`/network` via `GET /api/users`).

### 4. Progress Updates & Personalized `For You` Feed
- **Build Milestones Feed (`/feed`):** Pool leads log build updates tagged by topic across active pools.
- **Personalized Ranking (`For You` tab):** Authenticated `/api/updates/personalized` scores and surfaces updates tied to **accepted connections**, **joined or led pools**, and **overlapping profile skills**, labeled with transparent match pills (`Connected`, `Your pool`, `Matches: <skill>`).

### 5. Real-Time Collaboration Chat & Granular Deletion
- **Pool Group Rooms & Direct Messages (`/chat`):** Automatic group rooms for each pool's lead + collaborators, plus 1-to-1 DMs started from any builder profile or pool page.
- **Socket.IO Live Messaging:** Clerk-authenticated Socket.IO connections (`room:join`, `room:leave`, `message:send`, `message:new`) backed by MongoDB persistence.
- **Per-User Chat Deletion:** Any participant can delete a whole conversation (`DELETE /api/chat/rooms/:roomId`), clearing history and hiding the room **only for themselves** while leaving other participants' chat history untouched.
- **Message Deletion (`Delete for everyone` / `Delete for me`):**
  - On messages you sent, deleting presents a choice: **Delete for everyone** (`scope=everyone`, removes the message in real time across connected clients via Socket.IO `message:deleted`) or **Delete for me** (`scope=me`, hides only from your view).
  - On messages sent by others, **Delete for me** hides them cleanly from your view.

---

## Technologies Used

### Frontend (`poolout/frontend`)
- **Core:** React 19 (`react@^19.3.1`), TypeScript (`~7.0.2`, strict mode), Vite (`^8.4.3`)
- **Routing & State:** React Router (`react-router-dom@^7.18.8`), TanStack Query (`@tanstack/react-query@^5.108.8`)
- **UI & Styling:** Tailwind CSS v4 (`@tailwindcss/vite@^4.3.5`), shadcn/ui dark zinc palette + Radix UI primitives (`@radix-ui/react-dialog`, `@radix-ui/react-slot`), Lucide Icons (`lucide-react@^1.94.0`)
- **Forms & Validation:** React Hook Form (`react-hook-form@^7.93.0`), Zod (`^4.6.7`), `@hookform/resolvers`
- **Auth & Real-Time:** Clerk React SDK (`@clerk/react@^6.22.3`), Socket.IO Client (`socket.io-client@^4.8.4`)
- **Linting:** `oxlint` (`^1.97.0`)

### Backend (`poolout/backend`)
- **Core:** Node.js, Express v5 (`express@^5.3.0`), TypeScript (`^7.1.2`, strict mode + `noUncheckedIndexedAccess`), `tsx`
- **Database:** MongoDB + Mongoose (`mongoose@^9.13.6`)
- **Auth & Security:** Clerk Express (`@clerk/express@^2.1.111`), `helmet@^9.0.0`, `cors@^2.8.6` (multi-origin `FRONTEND_ORIGIN` support)
- **Validation & Real-Time:** Zod (`^4.6.7`), Socket.IO Server (`socket.io@^4.8.4`)

---

## Application Architecture

PoolOut is structured as a decoupled **monorepo** separating the React SPA client and Express/Socket.IO API server cleanly behind shared REST envelopes (`{ success: true, data, meta? }` and `{ success: false, error: { code, message, details? } }`).

```text
PoolOut/
├── frontend/                  # Vite + React + Strict TS SPA (Vercel-ready via vercel.json)
│   ├── public/                # Custom SVG favicon & PoolOut brand logo
│   └── src/
│       ├── components/        # AppShell navigation, PoolOutLogo, dark UI primitives
│       ├── features/          # Feature slices: auth, profile, sessions (pools), collaborations, connections, updates, chat
│       ├── lib/               # API client (Clerk Bearer token resolution & retry), Socket.IO client, QueryClient
│       ├── pages/             # Route views: HomePage, SessionsPage (/pools), FeedPage, NetworkPage, ChatPage, ProfilePage
│       └── routes/            # AppRouter (/pools/* + backward-compatible /sessions/* aliases)
├── backend/                   # Modular Express + Mongoose + Socket.IO server (Render-ready via render.yaml)
│   └── src/
│       ├── config/            # Zod env validation, multi-origin CORS parser, MongoDB connection
│       ├── middleware/        # Clerk auth middleware + requireAuth Bearer fallback, Zod validate, AppError handler
│       ├── modules/           # Domain modules: users, sessions, collaborations, connections, updates, chat
│       └── socket/            # Clerk-verified Socket.IO handshake & room/message handlers
├── render.yaml                # Persistent Node Web Service blueprint for Render
└── README.md
```

### Data & Real-Time Flow
1. **Authentication:** Clerk authenticates users in React (`@clerk/react`) and attaches short-lived Bearer JWTs to REST calls (`apiRequest`) and Socket.IO handshakes (`socket.auth.token`), verified server-side via `@clerk/express` + automatic `User` document provisioning.
2. **Persistence (`MongoDB` via Mongoose):** Models cover `User`, `ProjectSession` (Pools), `CollaborationRequest`, `Connection` (canonical `pairKey`), `ProjectUpdate`, `ChatRoom` (per-participant `userStates` for `clearedAt` & `hidden`), and `Message` (`deletedForUserIds`).
3. **Production Deployment Topology:** Because Socket.IO requires persistent stateful WebSockets, `frontend/` deploys as a static SPA on **Vercel** (`frontend/vercel.json`) while `backend/` deploys as a persistent Node service on **Render** (`render.yaml`) connected to **MongoDB Atlas**.

---

## Screenshots

### Redesigned PoolOut Homepage (`/` — Dynamic Hero, Live Telemetry & Pools Preview)
![PoolOut Homepage](docs/screenshots/homepage.png)

### Project Pools Discovery & Filtering (`/pools`)
![PoolOut Project Pools](docs/screenshots/pools.png)

### Student Network & Portfolio Directory (`/network`)
![PoolOut Student Network](docs/screenshots/network.png)

---

## Setup & Installation

### Prerequisites
- **Node.js** (v20+ LTS recommended) and **npm**
- **MongoDB** (local MongoDB Community Server on `mongodb://localhost:27017` or a free **MongoDB Atlas M0** URI)
- A **Clerk** application ([dashboard.clerk.com](https://dashboard.clerk.com/)) with a Publishable Key and Secret Key

### 1. Clone the Repository
```bash
git clone https://github.com/LOxwizard/PoolOut.git
cd PoolOut
```

### 2. Configure Backend (`backend/.env`)
```powershell
cd backend
copy .env.example .env
npm install
```
Edit `backend/.env` and fill in your credentials:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/poolout
FRONTEND_ORIGIN=http://localhost:5173
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

### 3. Configure Frontend (`frontend/.env`)
```powershell
cd ../frontend
copy .env.example .env
npm install
```
Edit `frontend/.env`:
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_BASE_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

---

## Instructions to Run the Application

Open two terminals from the repository root (`PoolOut/`):

**Terminal 1 — Start Backend (`http://localhost:5000`):**
```powershell
cd backend
npm run dev
```
Verify health at `http://localhost:5000/health`.

**Terminal 2 — Start Frontend (`http://localhost:5173`):**
```powershell
cd frontend
npm run dev
```
Open **`http://localhost:5173/`** in your browser.

### Verification & Build Checks
Run in `backend/`:
```powershell
npm run typecheck
npm run build
```
Run in `frontend/`:
```powershell
npm run typecheck
npm run lint
npm run build
```

---

## Short Demonstration Walkthrough

1. **Explore or Sign In:** Visit `/` to inspect live open pools, registered builders, and recent milestones, then sign in via Clerk (`/sign-in`).
2. **Build Your Portfolio Profile:** Open `/profile` to add your headline, skills, college/branch, and GitHub/LinkedIn/Portfolio links.
3. **Launch or Join a Pool:** Create a pool under `/pools/new` listing needed roles & skills, or apply to join an open pool on `/pools/:id`.
4. **Connect & Personalize Your Feed:** Discover peers on `/network`, send LinkedIn-style connection requests, and open `/feed` (`For You` tab) to see skill- and connection-ranked updates.
5. **Collaborate in Real-Time Chat:** Message leads or teammates under `/chat`, clear/delete chats per user, or remove sent messages with **Delete for me** / **Delete for everyone**.

---

## AI Development Experience (`Code0`)

PoolOut was architected and built end-to-end using **Code0** paired with a structured orchestration & living documentation workspace (`AI-WorkOS`):

- **Contract-First Planning & Guardrails:** Before implementing backend or frontend modules, Code0 proposed plans covering REST envelopes, Zod validation rules, Mongoose indexes, and Clerk authorization checks—preventing schema drift between Express and React Query hooks.
- **Persistent Living Knowledge Base:** Architectural specs (`KB-BE-001`, `KB-FE-001`, `KB-CROSS-001`), task registry records (`TASK-2026-001` through `TASK-2026-012`), and session logs kept context accurate across multi-step feature development without losing prior design decisions.
- **Continuous Verification Loop:** Every feature branch ran strict TypeScript checks (`tsc --noEmit` / `tsc -b --noEmit`), `oxlint` static analysis (`0 warnings, 0 errors`), Vite/Node production builds, and browser verification before merging into `main`.

### Specific Tasks Built with Code0
1. **Monorepo Scaffolding & Typed Contracts (`TASK-2026-001`):** Scaffolded strict-TypeScript Express + Mongoose + Clerk + Socket.IO backend alongside Vite + React 19 + Tailwind v4 + shadcn/ui dark theme frontend with a unified `/health` check and error envelope.
2. **Real-Time Collaboration Chat (`TASK-2026-006`):** Built persisted `ChatRoom` (automatic Pool group chats + canonical DM keys) and `Message` schemas, authenticated Socket.IO handshake & handlers (`room:join`, `message:send`, `message:new`), and the responsive `/chat` interface.
3. **Clerk SDK Migration & Auth Token Hardening (`TASK-2026-007`):** Upgraded the frontend to `@clerk/react@^6.22.3`, resolved `CLIENT_TOKEN_MISSING` race conditions with `resolveBearerToken` retry logic, and added backend `verifyToken` Bearer header fallback.
4. **Portfolio Profiles, Mutual Connections & `For You` Feed (`TASK-2026-008`):** Implemented LinkedIn-style mutual `ConnectionModel` requests (`/api/connections/*`), public `/network` student portfolio search, and `GET /api/updates/personalized` ranking milestones by connections, joined pools, and overlapping skills.
5. **Pools UX Overhaul, Brand Logo & Granular Deletion (`TASK-2026-010` & `TASK-2026-011`):** Redesigned the homepage with custom **PoolOut** SVG branding, converted user-facing copy to **Pools** (`/pools/*`), implemented cascading lead pool deletion with completed-pool Keep/Delete prompts, per-user whole chat clearing (`userStates`), and real-time `Delete for everyone` / `Delete for me` message controls.

---

## Repository & Links

- **Public GitHub Repository:** [https://github.com/LOxwizard/PoolOut](https://github.com/LOxwizard/PoolOut)
- **Live Demo (Production Hosting):** Deploy in minutes using [Vercel (`frontend/`)](#4-deploy-the-frontend-on-vercel) + [Render (`backend/`)](#3-deploy-the-backend-on-render-express--socketio) below *(local dev preview runs at `http://localhost:5173` and `http://localhost:5000`)*.

---

## Public Hosting Guide (Vercel + Render + Free MongoDB Atlas)

Because PoolOut uses **Socket.IO WebSockets** for real-time chat, deploy the React frontend on **Vercel** and the Express + Socket.IO backend on a persistent Node host (**Render**), backed by a free **MongoDB Atlas M0** cluster.

### 1. Create a Free MongoDB Atlas Cluster (M0)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and sign in or create a free account.
2. Click **Create** -> select the **M0 (Free)** tier (`512 MB` storage, shared RAM), choose a region close to your backend host, and click **Create Deployment**.
3. Under **Create Database User**, enter a username and strong password (avoid `@`, `:`, `/` or URL-encode special characters), and click **Create Database User**.
4. Under **Network Access** -> **Add IP Address**, click **Allow Access from Anywhere** (`0.0.0.0/0`) and confirm.
5. Click **Database** -> **Connect** -> **Drivers** -> copy the connection string and include `/poolout` before the query string:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/poolout?retryWrites=true&w=majority
   ```

### 2. Prepare Clerk Keys & Origins
1. Open your [Clerk Dashboard](https://dashboard.clerk.com/) and copy `CLERK_PUBLISHABLE_KEY` / `VITE_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
2. Add your production Vercel URL under Clerk's authorized origins/paths when using a Production instance.

### 3. Deploy the Backend on Render (Express + Socket.IO)
1. In [Render](https://render.com/), choose **New -> Blueprint** (auto-reads root `render.yaml`) or **New -> Web Service** with:
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
2. Add backend environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-mongodb-atlas-uri>`
   - `FRONTEND_ORIGIN=https://<your-project>.vercel.app,http://localhost:5173`
   - `CLERK_PUBLISHABLE_KEY=<your-clerk-publishable-key>`
   - `CLERK_SECRET_KEY=<your-clerk-secret-key>`
3. Verify `https://<your-backend>.onrender.com/health` returns `{"success":true,"data":{"status":"ok",...}}`.

### 4. Deploy the Frontend on Vercel
1. In [Vercel](https://vercel.com/), click **Add New -> Project** and import `LOxwizard/PoolOut`.
2. Set **Root Directory** to `frontend` (`frontend/vercel.json` handles SPA routing).
3. Add frontend environment variables:
   - `VITE_CLERK_PUBLISHABLE_KEY=<your-clerk-publishable-key>`
   - `VITE_API_BASE_URL=https://<your-backend>.onrender.com`
   - `VITE_SOCKET_URL=https://<your-backend>.onrender.com`
4. Deploy and confirm your exact `https://<your-app>.vercel.app` URL is listed in Render's `FRONTEND_ORIGIN` variable.
