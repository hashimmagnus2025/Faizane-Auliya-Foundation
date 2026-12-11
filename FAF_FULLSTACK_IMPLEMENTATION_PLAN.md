# FAF Full-Stack Implementation Plan

Status: this file is the original historical proposal; the user has since authorized implementation. Phases 0–5 are complete, Phase 4 gateway execution remains blocked on Razorpay TEST MODE credentials/webhook secret, and Phase 6 production readiness is in progress. Some phase names and credential prerequisites below are superseded by the current implementation and `FAF_DEPLOYMENT_GUIDE.md`. No commits, pushes, merges or deployments are authorized.

---

## Phase 0 — Repository Restructure (no behavior change)

A git repo already exists with remote `origin` → `https://github.com/hashimmagnus2025/Faizane-Auliya-Foundation.git`, branch `main`, 3 existing commits, 10 modified files + 6 new docs + a new `public/images/` tree (28 files) currently sitting uncommitted in the working tree.

**Correction (second pass) — `main` must stay completely untouched, including its commit history.** The first draft proposed committing the pending changes to `main` before branching; that still writes a new commit onto `main`. The corrected sequence creates the branch *first*, while the working tree is still dirty, and the pending changes are committed only on that branch — `main` ends Phase 0 with exactly the same 3 commits it has today.

1. **Create the branch first, before anything is staged or committed**: `git checkout -b restructure/fullstack-foundation`. Git carries uncommitted working-tree changes onto the new branch automatically (`checkout -b` doesn't discard or stash anything) — `main` is never checked out again during Phase 0, so it cannot receive a commit by accident.
2. **Verify the branch now holds everything it should**, before touching any file: `git status` should list the same 10 modified files, the same 6 untracked `FAF_*.md` docs, and `public/images/` (28 files) — all still present, nothing dropped by the branch switch. This is a checkpoint, not an assumption.
3. **Review the complete staged diff before committing** — `git add -A`, then `git status` (confirm the file list matches exactly: 10 modified + 6 docs + 28 images, nothing extra like a stray `.env` or build artifact), then `git diff --cached --stat` for a final sanity check of the size/shape of the change, only then `git commit`. This commit exists only on `restructure/fullstack-foundation` — `main` is unaffected because it was never checked out.
4. **Then, and only then, move the existing app into `frontend/`** using `git mv` (preserves per-file rename history, not a delete+recreate) — `app/`, `components/`, `content/`, `lib/`, `public/`, `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`, `tsconfig.json`, `package.json`, `package-lock.json`, `.eslintrc.json`, etc. Every existing page, component, asset, design document (all 24 `FAF_*.md`/`SEO_SETUP_GUIDE.md` files, which stay at the repo root, not inside `frontend/`, since they're project-wide) and configuration file must exist afterward — none deleted, only relocated.
5. **Create the `backend/` skeleton — structure only, zero business logic**: `package.json`, `src/server.js` as a bare placeholder (no Mongoose connection, no routes, no middleware wired in — those are Phase 1+). Directories only: `src/config/`, `src/models/`, `src/controllers/`, `src/routes/`, `src/middleware/`, `src/services/`, `src/utils/`.
6. **Root-level additions**: new root `README.md` describing the two-app layout; extend the existing root `.gitignore` (already excludes `.env*`, `node_modules`, `.next`) to also cover `backend/node_modules`, `backend/.env*`.
7. **Frontend verification — corrected to not clobber your live dev server**:
   - Prefer `npm ci` over `npm install` inside `frontend/` when `package-lock.json` is present and valid (deterministic install from the lockfile, matching what the restructure actually shipped) — fall back to `npm install` only if `npm ci` reports a lockfile mismatch.
   - **Do not run `npm run build` while the existing `next dev` process is still running** — they race over the same `.next` directory (this exact project has hit that before). Before building: confirm with you that it's OK to stop the active dev server, stop it, run `npm run build && npm run typecheck && npm run lint`, then restart `npm run dev` afterward if you want it running again.
   - Manual check that all 8 routes (Home, About, Activities, Team, Gallery, Testimonials, Donate, Contact) render identically to pre-restructure.
   - Only once all of the above is clean is Phase 0 considered done, and only then does Phase 1 begin.
8. **No push, no PR, no remote operation of any kind** — the branch stays local until you separately ask for it to go to `origin`.

## Phase 1 — Backend Foundation

- `backend/` Express app: `server.js`, `config/db.js` (Mongoose connect), `middleware/errorHandler.js`, health-check route (`GET /api/health`).
- `helmet`, `cors` (locked to frontend origin), `express-rate-limit`, `express-mongo-sanitize` wired globally.
- MongoDB Atlas cluster created (needs credentials from user — see §Credentials Needed).
- **Verification**: backend boots, connects to Atlas, `/api/health` returns 200 locally.

## Phase 2 — Auth & Admin Bootstrap

**Blocked on one decision (correction — added gate)**: Option A (custom subdomains) vs. Option B (Next.js BFF proxy) from `FAF_FULLSTACK_ARCHITECTURE.md` §4.6 must be chosen before this phase's cookie/CORS code is written, since the two options set cookies from different places (Express directly vs. the Next.js Route Handler). Default to Option B if no DNS access is confirmed by the time this phase starts — it has no external dependency and can be swapped to Option A later without touching Express's actual auth logic.

- `Admin` model, bcrypt hashing, JWT issuance, httpOnly cookie, `/auth/login|logout|me`.
- **Bootstrap script** (`backend/src/scripts/createFirstAdmin.js`): reads `ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD` from environment variables, run once manually (`node src/scripts/createFirstAdmin.js`), creates the first `superadmin`. The script refuses to run if any Admin already exists — prevents accidental duplicate/overwrite.
- Rate limiting on `/auth/login`.
- `/admin/login` page in frontend, middleware-protected `/admin/*`.
- **Verification**: can log in, protected routes 401 without session, rate limit triggers after N attempts.

## Phase 3 — Content Models & Public Read APIs

- Build `Page`, `Activity`, `TeamMember`, `Gallery`, `Testimonial`, `Setting`, and (correction — added) `ImpactStat`, `Scheme` models (schema doc).
- Build all `/public/*` GET endpoints, including the corrected additions `/public/impact-stats` and `/public/schemes`.
- Run the seed script (schema doc §11) migrating today's `content/*.ts` values + the previously-hardcoded `Hero.tsx`/`WhySupport.tsx`/`DonateCta.tsx` copy + Cloudinary-uploaded images into MongoDB — closing the content-coverage gap identified in the architecture doc §2.1.
- Repoint existing frontend pages from static `content/*.ts` imports to fetch calls against the new `/public/*` endpoints — **this is the step where visual output must stay pixel-identical** to today, since the same data is now served dynamically.
- **Verification**: side-by-side screenshot diff of every public page (Home, About, Activities, Team, Gallery, Testimonials, Donate's static sections, Contact's static sections) before/after — same Playwright approach already used in Phase 7 QA.

## Phase 4 — Admin CRUD for Content

- Build `/admin/*` CRUD endpoints for Activities, Team, Gallery, Testimonials, Pages, Settings.
- Build the corresponding `/admin/*` UI screens (admin spec doc).
- Cloudinary upload endpoint + admin media-upload UI.
- **Verification**: full create/edit/delete/reorder/publish cycle for each content type, confirmed against the public pages updating correctly.

## Phase 5 — Contact Form (real backend)

- `ContactMessage` model, `/contact` POST endpoint, `/admin/messages` CRUD.
- Update `components/sections/ContactForm.tsx` to POST to the real endpoint instead of the current `mailto:` fallback; keep the same field set and validation UX, just swap the submit handler and success state copy (no longer "your email app should have opened" — instead "your message has been received").
- **Verification**: submission appears in MongoDB and in the admin inbox; validation errors match today's client-side rules.

## Phase 6 — Razorpay Donations

- Razorpay test-mode account + API keys (needed from user — see Credentials).
- `Donation` model (incl. `statusHistory` and `webhookEventIds` per the corrected schema), `/donations/initiate`, `/donations/verify` (client-confirmation only, never writes `status: "paid"`), `/webhooks/razorpay` (the sole writer of financial state, raw-body signature verification, dedup by event id — see API doc §7.1/§7.2 for the exact division of responsibility).
- Donate page: add an on-site donation form (name/email/phone/amount/message/consent) alongside the existing "Donate via official form" external link — **do not remove the existing external-link option** unless the foundation decides to retire `donate.fafnashik.com`, since that's a foundation decision, not a technical one.
- Razorpay webhook configured in the Razorpay dashboard pointing at `{BACKEND_URL}/api/webhooks/razorpay`, subscribed to at minimum `payment.captured`, `payment.failed`, and `refund.processed`/`payment.refunded` events (manual dashboard step, needs backend already deployed — see Phase 8).
- `/admin/donations` list, detail (with status timeline), CSV export, dashboard summary — admin write access limited to an internal `note` field only; no code path accepts a client-supplied `status`.
- **Verification (test mode only)**:
  - Full payment cycle with Razorpay's test card numbers → confirm `status` reaches `"paid"` only after the webhook fires, not merely after `/verify` returns.
  - Webhook delivery confirmed via Razorpay's dashboard "webhook logs".
  - **Duplicate webhook delivery manually replayed** (resend the same event from Razorpay's dashboard, or curl the same payload+signature twice) → confirm the second delivery is a no-op (checked against `webhookEventIds`) and `statusHistory` gains no duplicate entry.
  - Failed-payment path confirmed (`payment.failed` test scenario) → `status: "failed"`, `failureReason` populated.
  - Refund path confirmed by issuing a test refund from the Razorpay dashboard → `refund.processed` webhook received → `status: "refunded"`, and confirm there is no UI control anywhere in `/admin` that could have set this manually.
  - Confirm donor PII (`donorName`/`email`/`phone`/`message`) never appears in any `/public/*` response or in server logs.
- **Do not switch to live Razorpay keys until the foundation explicitly approves going live with real payments.**

## Phase 7 — Hardening & Final QA

- Re-run the existing Phase 7 QA toolkit (Playwright + axe-core) against the full dynamic site + admin panel.
- Load-test basic admin list endpoints with realistic data volumes (even 100s of rows) to confirm pagination works.
- Security pass: confirm no secret ever appears in frontend bundle (`grep` build output for key names), confirm CORS only allows the real frontend origin, confirm rate limits are active, confirm admin routes 401/403 correctly for both roles.
- Update the existing `FAF_SECURITY_AUDIT.md` with the new backend surface.

## Phase 8 — Deployment (held until explicit approval)

- **Frontend**: continues on Vercel (existing project) — add new env vars (`NEXT_PUBLIC_BACKEND_URL`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`), redeploy.
- **Backend**: needs a Node-friendly host that isn't Vercel's serverless model (Express + persistent MongoDB connections + raw-body webhook route are easier on a long-running server). Recommended options to decide between: **Render** (simple, free tier available, easy env var UI) or **Railway** (similarly simple) — both support a persistent Express process and are a reasonable fit; a full VPS (DigitalOcean/AWS EC2) is more control but more operational burden than this project needs. Recommendation: **Render**, unless the user has an existing preference.
- **MongoDB Atlas**: production cluster (can be the same cluster as development with a separate database name, or a separate cluster — Atlas free tier M0 is sufficient to start).
- **Cloudinary**: single account, no separate prod/dev split strictly required at this scale, but a `faf-dev`/`faf-prod` folder prefix convention keeps them tidy.
- **Razorpay**: switch from test keys to live keys only after Phase 6 verification and explicit foundation sign-off; live webhook URL re-registered in Razorpay dashboard.
- **This phase makes no changes until the user explicitly says to deploy** — matches the brief's instruction not to deploy or modify the current production website during this audit, and carries that caution into actual go-live too.

---

## Credentials & External Services Needed From You

Nothing below is assumed or faked — implementation of the relevant phase is blocked until each is supplied:

| Needed for | Credential / decision | When required |
|---|---|---|
| Phase 1 | MongoDB Atlas connection string (`MONGODB_URI`) — create a free Atlas cluster, or tell me to help you create one | Before Phase 1 |
| Phase 2 | Desired first-admin email + a strong initial password (used once via bootstrap script, then changeable) | Before Phase 2 |
| Phase 2 | A `JWT_SECRET` value (I can generate a random one; you just need to store it securely) | Before Phase 2 |
| Phase 4 | Cloudinary account (cloud name, API key, API secret) | Before Phase 4 |
| Phase 6 | Razorpay account in **test mode** (Key ID + Key Secret) to build/verify the flow | Before Phase 6 |
| Phase 6 | Razorpay **webhook secret** (generated in Razorpay dashboard once the backend has a public URL) | After backend is deployed, before webhook testing |
| Phase 6 (go-live only) | Razorpay **live** Key ID/Secret + explicit approval to accept real payments | Only when foundation is ready to go live |
| Phase 8 | Decision: Render vs. Railway vs. other host for the backend (or your preference) | Before Phase 8 |
| Phase 8 | Explicit approval to deploy/change the live production site | Before Phase 8 |
| Ongoing | Any real values for currently-`null` fields: office hours, UPI ID, bank details — only if/when the foundation wants them published | Optional, anytime |

Until these are provided, each phase after Phase 0 can be built and tested with placeholder/local values (e.g. a local MongoDB, Cloudinary's free tier sandbox, Razorpay's publicly documented test keys structure) but **cannot be considered verified or production-ready**.

---

## Explanation in Plain Language

Right now the FAF website is a well-built but entirely static site — every piece of text, every team photo, every activity description is typed directly into code files. There's no database, no login, no way for anyone at the foundation to change anything without a developer editing code and redeploying. There's also no real donation processing — the Donate page currently just links out to a separate external form, and the Contact form just opens the visitor's own email app instead of actually sending anything to the foundation.

To make this a real, dynamic foundation-management system, we need to build, from scratch: a separate backend server (Express + MongoDB) that stores all this content and can be changed without touching code; a secure admin panel where foundation staff can log in and edit pages, activities, team members, gallery photos, and testimonials, and see donations and contact messages; and a genuine Razorpay payment integration that creates real orders, verifies real payments, and never just pretends a payment succeeded.

The good news: everything already built — the design, the layout, the components, the real photos, the verified facts about the foundation — stays exactly as it is. This is additive work underneath the existing site, not a rebuild of it. The plan above sequences that work safely (backend first, then content APIs with a pixel-for-pixel check that nothing visually changed, then the admin panel, then the contact form, then payments in test mode, and only then — with your explicit go-ahead — a real deployment).

Nothing starts until you approve this plan and we agree on the credentials/decisions listed above.
