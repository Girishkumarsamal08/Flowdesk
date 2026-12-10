# Flowdesk — Deployment Guide

## Overview

Flowdesk is a monorepo with:
- **Backend** — Node.js/Express + Prisma + PostgreSQL (port 5001)
- **Frontend** — Next.js (port 3000)

---

## Option 0: Full-Stack on Vercel Services (Beta)

Flowdesk is configured with a root [`vercel.json`](./vercel.json) to deploy both `frontend` (Next.js) and `backend` (Express) together as a single Vercel project using [Vercel Services](https://vercel.com/docs/services) (Beta on all plans).

- **Routing**: `/api/(.*)` routes to `backend`; `/(.*)` routes to `frontend`.
- **Bindings**: `frontend` binds `backend` via `BACKEND_URL` for private server-to-server calls; browser requests use same-origin `/api/*` paths.
- **Database**: Provision an external PostgreSQL database (e.g. Neon, Supabase, or Vercel Marketplace Postgres) and set `DATABASE_URL` in the Vercel project environment variables.

### Local development with Services

```bash
npx vercel dev
```

### Deploy to Vercel

1. Push your repo to GitHub and import the **repository root** (do not set a subdirectory) in [vercel.com/new](https://vercel.com/new).
2. Add the project environment variables (`DATABASE_URL`, `JWT_SECRET`, `ADMIN_SECRET`, `GROQ_API_KEY` or `OPENAI_API_KEY`). Leave `NEXT_PUBLIC_API_URL` unset so the browser uses same-origin `/api/*` rewrites.
3. Run `npx vercel --prod` or trigger a deploy from GitHub.
4. Verify `/api/health` returns `{"status":"ok",...}` and `/company/auth` loads.

---

## Option 1: Render (Backend) + Vercel (Frontend)

Render provides free-tier managed PostgreSQL and easy Node.js deployments.

### Steps

1. **Fork / push** this repo to GitHub.

2. Go to [render.com](https://render.com) → **New → Blueprint**.

3. Connect your GitHub repo — Render will detect `render.yaml` automatically.

4. Set the following **secret env vars** in the Render dashboard (they are marked `sync: false` in `render.yaml`):
   - `GROQ_API_KEY` or `OPENAI_API_KEY`
   - `ALLOWED_ORIGIN` — set to your frontend URL after the frontend is deployed

5. Click **Apply** — Render will:
   - Provision a managed PostgreSQL database
   - Build and deploy the backend
   - Run `prisma migrate deploy` on first boot

6. **Frontend (Vercel)**: Deploy `frontend/` to [Vercel](https://vercel.com) following [Vercel Deployment](#frontend-on-vercel-recommended) below.

---

## Frontend on Vercel (Recommended)

`frontend/` is pre-configured with [`frontend/vercel.json`](./frontend/vercel.json) and uses `NEXT_PUBLIC_API_URL` via [`frontend/src/lib/api.ts`](./frontend/src/lib/api.ts).

### Option A: Vercel Dashboard (GitHub Auto-Deploy)

1. Push your latest commits to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import your `Flowdesk` repository.
3. Configure project settings:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Next.js` (auto-detected)
   - **Install Command**: `pnpm install` (or leave default)
   - **Build Command**: `pnpm run build` (or leave default)
4. Add Environment Variable (for **Production**, and optionally **Preview**):
   - `NEXT_PUBLIC_API_URL` = `https://your-backend-url` (no trailing slash, e.g. `https://flowdesk-backend.onrender.com`)
5. Click **Deploy**.
6. Update your **Backend** `ALLOWED_ORIGIN` environment variable to allow your Vercel domain(s), for example:
   ```env
   ALLOWED_ORIGIN=https://your-app.vercel.app,https://*.vercel.app
   ```
   Then restart/redeploy the backend so CORS picks up the new origin.

### Option B: Vercel CLI

```bash
cd frontend
npx vercel login
npx vercel link
npx vercel env add NEXT_PUBLIC_API_URL production
npx vercel --prod
```

### Post-Deploy Verification

1. **Backend health**: `curl https://your-backend-url/health` → `{"status":"ok",...}`
2. **Frontend & Auth**: Open `https://your-app.vercel.app/company/auth` and register/log in.
3. **Onboarding & KB upload**: Open `/company/onboarding`, upload a KB file, and save API config.
4. **Embeddable Widget**: Open `https://your-app.vercel.app/widget/<companyId>` and send a test chat message.

---

## Option 2: Railway

1. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub**.

2. Add a **PostgreSQL** service from the Railway marketplace.

3. Set env vars:

   | Key | Value |
   |-----|-------|
   | `DATABASE_URL` | From Railway PostgreSQL service (auto-linked) |
   | `JWT_SECRET` | Any long random string |
   | `ADMIN_SECRET` | Any secure string |
   | `GROQ_API_KEY` | Your key |
   | `ALLOWED_ORIGIN` | Your frontend URL |

4. Railway will run `npm run build` then `npm run start` in `backend/`.

5. For the frontend, add another Railway service or deploy to Vercel.

---

## Option 3: Local Docker (Full Stack)

Run the complete stack locally using Docker Compose.

### Prerequisites
- Docker Desktop installed and running

### Steps

```bash
# 1. Clone and navigate to project
git clone <your-repo-url> flowdesk
cd flowdesk

# 2. Copy env template
cp .env.example .env
# Edit .env — set GROQ_API_KEY or OPENAI_API_KEY at minimum

# 3. Build and start all services
docker compose up --build

# 4. Access the app
# Frontend: http://localhost:3000
# Backend:  http://localhost:5001
# Health:   http://localhost:5001/health
```

### Stop everything
```bash
docker compose down          # stop containers
docker compose down -v       # stop + delete volumes (fresh DB)
```

---

## Option 4: Manual / VPS

### Backend

```bash
cd backend
cp ../.env.example ../.env   # fill in values
npm install
npx prisma generate
npx prisma migrate deploy
npm run build
npm run start                 # runs on PORT (default 5001)
```

### Frontend

```bash
cd frontend
NEXT_PUBLIC_API_URL=https://your-backend-url npm run build
npm run start                 # runs on port 3000
```

---

## Environment Variables Reference

See [`.env.example`](./.env.example) for the full list with descriptions.

### Minimum required for production

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Random 32+ char string for JWT signing |
| `ADMIN_SECRET` | Secret for admin API routes |
| `GROQ_API_KEY` or `OPENAI_API_KEY` | AI provider key |
| `ALLOWED_ORIGIN` | Frontend URL (for CORS) |
| `NEXT_PUBLIC_API_URL` | Backend URL (used by Next.js) |

---

## Health Check

Once deployed, verify the backend is running:

```bash
curl https://your-backend-url/health
# Expected: {"status":"ok","message":"Flowdesk Backend API is running","version":"2.0.0"}
```
