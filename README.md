# Faizane Auliya Foundation — Website & Admin Platform

Two separately-deployable applications in one repository:

```
frontend/   Next.js 15 (App Router, TypeScript) — the public website today;
            the admin panel (/admin) will be added here in a later phase.
backend/    Express.js API — skeleton only for now. Models, routes, auth,
            MongoDB, Cloudinary and Razorpay integrations land in Phase 1+.
```

## Status

This repository is mid-restructure from a frontend-only static site into a
full-stack foundation-management platform. See the root-level `FAF_*.md`
documents for the architecture, database schema, API design, admin panel
specification, decision checklist, and phased implementation plan. Nothing
in `backend/` is functional yet — it is an agreed folder structure only.

## Working with the frontend

```bash
cd frontend
npm install        # or: npm ci
npm run dev        # local development
npm run build      # production build
npm run typecheck  # tsc --noEmit
npm run lint       # next lint
```

## Working with the backend

Not yet implemented. `backend/package.json` and the `backend/src/` folder
structure (`config/`, `models/`, `controllers/`, `routes/`, `middleware/`,
`services/`, `utils/`, `server.js`) exist as an agreed skeleton; see
`FAF_FULLSTACK_IMPLEMENTATION_PLAN.md` for the phase in which each piece is
built.

## Documentation

All `FAF_*.md` files and `SEO_SETUP_GUIDE.md` remain at the repository root
and apply to the project as a whole, not to either app individually.
