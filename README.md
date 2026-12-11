# Faizane Auliya Foundation — Website & Admin Platform

Two separately-deployable applications in one repository:

```
frontend/   Next.js 15 (App Router, TypeScript) — public website, same-origin
            admin panel/BFF, CMS editors and Razorpay Checkout integration.
backend/    Express.js API — MongoDB, admin authentication/RBAC, CMS APIs,
            uploads, contact submissions and donation/webhook APIs.
```

## Status

This repository contains the full-stack foundation-management platform.
See the root-level `FAF_*.md` documents for architecture, schemas, API
contracts and production setup.

- **Phases 0–2 (done)**: repository structure, Express/MongoDB foundation, admin authentication and dashboard.
- **Phase 3 (done)**: secure uploads, CMS models/public APIs, Next.js BFF, cache invalidation and admin editors.
- **Phase 4 (implemented; gateway test blocked)**: donations, Checkout signature verification, webhook reconciliation, admin reports and receipts. Only TEST MODE Razorpay keys are accepted; no credentials are configured here.
- **Phase 5 (done)**: testimonials, impact stats, schemes, donation tiers, contact submissions and Super Admin/Editor RBAC.
- **Phase 6 (in progress)**: security fixes and production-readiness documentation. No deployment has been performed.

## Working with the frontend

```bash
cd frontend
npm install        # or: npm ci
npm run dev        # local development
npm run build      # production build
npm run typecheck  # tsc --noEmit
npm run lint       # next lint
```

Frontend env vars:

| Variable | Purpose |
|---|---|
| `BACKEND_INTERNAL_URL` | Server-only URL used by the Next.js BFF to reach Express. |
| `NEXT_PUBLIC_BACKEND_ASSET_URL` | Public backend origin for public APIs and uploaded images. |

```bash
cd backend
npm test
```

## Working with the backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in your own MONGODB_URI — never commit this file
npm run dev             # local development (auto-restarts on file changes)
npm start                # run once, no watch
```

### Environment variables (`backend/.env` — gitignored, never committed)

| Variable | Required | Default | Notes |
|---|---|---|---|
| `NODE_ENV` | no | `development` | `development` \| `test` \| `production` |
| `PORT` | no | `5000` | |
| `MONGODB_URI` | **yes** | — | Your MongoDB Atlas connection string (`mongodb+srv://...`). The server validates this at startup with Zod and **refuses to start** if it's missing or malformed — it never silently runs without a database. |
| `FRONTEND_URL` | no | `http://localhost:3000` | Exact CORS-allowed origin — never a wildcard. |
| `RAZORPAY_KEY_ID` | no | — | Optional; must start with `rzp_test_`. Live keys are rejected. |
| `RAZORPAY_KEY_SECRET` | no | — | Server-only TEST MODE secret. |
| `RAZORPAY_WEBHOOK_SECRET` | no | — | Server-only secret configured in the Razorpay TEST MODE webhook. |

Copy `backend/.env.example` as a starting point; it contains placeholders only, never real credentials. The confirmed topology is Next.js BFF: the browser's httpOnly cookie is not forwarded to Express; the BFF forwards a bearer token server-to-server.

### MongoDB Atlas setup (for reference — no credentials stored in this repo)

1. Create a free-tier (or higher) cluster in MongoDB Atlas.
2. Create a database user with a strong password.
3. Add your current IP (or `0.0.0.0/0` for local development only — tighten for production) to the cluster's Network Access list.
4. Copy the provided `mongodb+srv://...` connection string into your local `backend/.env` as `MONGODB_URI`, with your database name appended before the query string.

### Health check

```
GET /api/health
```
Returns `200` with `{"success":true,...,"data":{"server":"healthy","database":"connected"}}` when the database is reachable, or `503` with `"database":"disconnected"` otherwise. Never exposes the connection string, credentials, or internal paths.

## Documentation

All `FAF_*.md` files and `SEO_SETUP_GUIDE.md` remain at the repository root
and apply to the project as a whole, not to either app individually.
