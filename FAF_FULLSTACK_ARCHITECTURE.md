# FAF Full-Stack Architecture & Gap Audit

Status: **Audit only — no implementation started.** This document inspects the existing repository, states what will be reused vs. added, and proposes the target architecture for a dynamic full-stack build (Next.js frontend + admin, Express backend, MongoDB, Cloudinary, Razorpay).

---

## 1. Current Repository Inventory

The existing project is a **frontend-only, statically-typed content site** — no backend, no database, no auth, no payments. Everything below is real, verified by direct inspection (not assumed).

### 1.1 Stack in use today

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router) | ^15.1.11 |
| Language | TypeScript (strict) | ^5 |
| UI | React | ^19.0.1 |
| Styling | Tailwind CSS + `@tailwindcss/forms` | ^3.4.17 |
| Motion | Framer Motion | ^11.15.0 |
| Icons | lucide-react | ^0.468.0 |
| Testing/QA | Playwright + @axe-core/playwright | ^1.65.2 / ^4.14.1 |
| Lint | ESLint (eslint-config-next) | ^8 / 15.1.6 |

No server framework, ORM, database driver, auth library, or payment SDK is present anywhere in `package.json`.

**Correction (previous audit pass incorrectly stated no git repository existed):** a git repository **is** initialized and **does** have a configured remote:

```
git remote -v → origin  https://github.com/hashimmagnus2025/Faizane-Auliya-Foundation.git
git log --oneline → bcdae8e package / 44e6fe5 font file / 2290334 first commit
git status → branch "main", up to date with origin/main, 10 modified files + 1 untracked file pending
```

This matters directly for Phase 0 safety (§13): there is already a remote history to preserve, and there are currently **uncommitted working-tree changes** (the recent navbar-color and team-photo edits) that must be committed — not discarded — before any file-moving restructure begins. No GitHub operation (push, branch creation) will be performed without being asked first; this section only reports the actual state.

### 1.2 Existing folder structure (actual, as of this audit)

```
app/
  about/page.tsx
  activities/page.tsx
  contact/page.tsx
  donate/page.tsx
  gallery/page.tsx
  team/page.tsx
  testimonials/page.tsx
  layout.tsx, template.tsx, not-found.tsx
  robots.ts, sitemap.ts, opengraph-image.tsx
  globals.css, fonts.ts
components/
  brand/     Logo, MediaFrame, StarMotif, GirihTexture
  layout/    Header, Footer, MobileMenu, AnnouncementBar, Breadcrumbs
  motion/    Reveal, CountUp
  sections/  Hero, Introduction, Activities, TeamPreview, GalleryGrid,
             MissionVision, ImpactStory, WhySupport, DonateCta, ContactForm,
             CtaBand, FinalCta, PageHero
  ui/        Button, Container, Section, SectionHeading, CopyButton, EmptyState
content/
  site.ts        foundation identity, contact, socials, nav, donation stub
  activities.ts  6 programmes (slug, title, description, icon)
  impact.ts      4 impact stats + 6 government schemes
  team.ts        7 governing-body members (name, role, bio, photo path)
  gallery.ts     21 real gallery photo entries
lib/
  seo.ts         pageMetadata() helper
public/
  images/{activities,gallery,hero,team}/   real photographs (sourced & verified)
  media/                                   real foundation logo
```

Nine `FAF_*` phase/audit markdown files already exist in the repo root (research audit, design system, component specs, SEO audit, security audit, final handover, etc.) — these are design/process documentation, not implementation, and should be left in place as project history.

### 1.3 What this means for the gap

**Every "dynamic" requirement in the new brief is currently hardcoded as TypeScript literals in `content/*.ts` and rendered directly by Server Components.** There is no concept of: a database record, an edit API, an authenticated session, a file upload pipeline, or a payment transaction. This is a from-scratch backend build sitting underneath an already-finished presentation layer — not a refactor of existing dynamic code.

---

## 2. What Gets Reused (do not rebuild)

These are explicitly preserved, unchanged in visual output:

- **All visual design**: Tailwind config, color tokens, typography scale, spacing — untouched.
- **All layout/section/UI components** (`components/**`) — kept as-is. They become *consumers of API data* instead of consumers of static imports, via a thin data-fetching layer; their JSX/props contracts stay the same wherever possible.
- **`components/brand/MediaFrame`** — already has an honest "photo to be supplied" placeholder fallback when `src` is absent. This exact pattern is reused for CMS-driven media (loading/empty state), not replaced.
- **Real photographs** in `public/images/**` and `public/media/**` — reused as the *seed data* for Cloudinary migration (uploaded once, not re-sourced).
- **Verified content values** currently in `content/site.ts`, `content/activities.ts`, `content/impact.ts`, `content/team.ts`, `content/gallery.ts` — reused as the **seed/migration source** for MongoDB documents. Every verbatim fact, `VERIFY:` flag, and "pending client confirmation" note carries forward into the new system (see §11 of this doc and the audit files already in the repo).
- **SEO implementation** (`lib/seo.ts`, `app/sitemap.ts`, `app/robots.ts`, `opengraph-image.tsx`) — reused; SEO fields become admin-editable per page but the generation mechanism (Next.js Metadata API) stays.
- **Existing routes** (`/`, `/about`, `/activities`, `/team`, `/gallery`, `/testimonials`, `/donate`, `/contact`) — same URLs, same page composition; only the data source changes from `import` to `fetch`.
- **The honest "no fabrication" posture** — e.g. `testimonials/page.tsx`'s empty state when no real testimonials exist, `donate/page.tsx`'s "pending verification" UPI/bank blocks. This UX pattern is reused for *any* CMS collection that is empty, not just testimonials.

---

## 2.1 Complete Hardcoded-Content Audit (correction — closing a gap)

The first pass under-covered this. Every component rendering foundation-specific copy was re-checked directly; two content sources were previously missing from the schema entirely:

| Content | Where it lives today | Covered in original schema? | Fix |
|---|---|---|---|
| Hero heading/description/stat strip | `Hero.tsx` (hardcoded JSX text) + `foundation` object | Partial — only mentioned, no field list | `Page("home").sections` — explicit fields, see schema doc update |
| Impact statistics (4 figures) | `content/impact.ts` → `ImpactStory.tsx` + `app/testimonials/page.tsx` | **Missing** — no model proposed | New `ImpactStat` collection (schema doc update) |
| Government schemes (6 items) | `content/impact.ts` → `WhySupport.tsx` + `app/activities/page.tsx` | **Missing** — no model proposed | New `Scheme` collection (schema doc update) |
| "Why support us" trust pillars (4 cards) | hardcoded array inside `WhySupport.tsx` | **Missing** | Folded into `Page("home").sections.trustPillars` |
| Donation suggested-amount tiers | hardcoded, **duplicated** in both `DonateCta.tsx` and `app/donate/page.tsx` | Partial — brief mentions "suggested amounts" but no field given | `Setting.donation.suggestedTiers[]` (schema doc update), single source removes the existing duplication too |
| Mission / Vision text | `foundation.mission`/`.vision` in `content/site.ts` | ✅ already in Page/Setting proposal | No change |
| About / Introduction story copy | `Introduction.tsx` paragraph + `foundation.description` | ✅ already covered | No change |
| All 6 Activities | `content/activities.ts` | ✅ `Activity` model | No change |
| Team members | `content/team.ts` | ✅ `TeamMember` model | No change |
| Gallery images/captions | `content/gallery.ts` | ✅ `Gallery` model | No change |
| Testimonials | none exist yet (honest empty state) | ✅ `Testimonial` model | No change |
| Contact details, hours | `content/site.ts` | ✅ `Setting` | No change |
| Footer description, nav, socials | `Footer.tsx` consuming `content/site.ts` + `content/activities.ts` | ✅ `Setting.socials` + `navLinks`; footer "Our Work" column derives from `Activity` automatically (no separate field needed, it's a live list, not separate footer copy) | No change |
| Social media links | `content/site.ts` → `socials` | ✅ `Setting.socials` | No change |
| Per-page SEO metadata | `lib/seo.ts` + per-page `metadata` export, verbatim strings in each `app/**/page.tsx` | ✅ `Page.seo` / needs one `seo` sub-object per route, not only the 5 CMS-editable slugs — **correction**: Activities/Team/Gallery/Testimonials/Donate/Contact pages all currently hardcode their own `pageMetadata({...})` call and are not in the original 5-slug `Page` enum | Extend `Page.slug` enum to include every route (`activities`, `team`, `gallery`, `testimonials`, `donate`, `contact`), each with only an `seo` sub-object editable (no `sections`, since those pages' body content is driven by their own collections, not free-form page sections) |

This closes the specific gap named in the correction request ("verify no important content remains unintentionally hardcoded"). See the updated `FAF_DATABASE_SCHEMA.md` for the two new collections and the extended `Page`/`Setting` shapes.

## 3. What Is Missing (net-new work)

| Area | Status today | Required |
|---|---|---|
| Backend server | None | Express.js app, separate deployable |
| Database | None | MongoDB + Mongoose |
| Admin panel | None | `/admin` in the Next.js app, auth-protected |
| Authentication | None | bcrypt + JWT/session, protected routes, rate limiting |
| Image storage | Static files in `public/` | Cloudinary (or equivalent), URLs in MongoDB |
| Donations | External link only (`donation.externalFormUrl` to `donate.fafnashik.com`) | Real Razorpay order/verify/webhook flow, stored transactions |
| Contact form | `mailto:` fallback only, explicitly documented as "NO BACKEND" in `ContactForm.tsx` | Real POST to backend, stored in MongoDB, admin inbox |
| Content editing | Edit TypeScript files directly | Admin CRUD UI + REST API for every collection |
| CORS / security headers | N/A (single app) | Explicit CORS policy between frontend and backend origins |

---

## 4. Target Architecture

### 4.1 Repository layout (proposed)

```
faf-foundation/
  frontend/                      # existing Next.js app, moved here as-is
    src/
      app/
        (website)/               # existing public routes, regrouped
          about/ activities/ contact/ donate/ gallery/ team/ testimonials/ page.tsx
        admin/                   # new: admin panel route group
          login/
          dashboard/
          pages/ activities/ team/ gallery/ testimonials/ donations/ messages/ settings/
      components/                # unchanged (brand/layout/motion/sections/ui)
      lib/
        api.ts                   # new: typed fetch client to backend
        auth.ts                  # new: admin session helpers (client-side)
        seo.ts                   # existing, now takes dynamic SEO data
    public/
    package.json

  backend/                       # new: separate Express app
    src/
      config/
        db.js                    # Mongoose connection
        cloudinary.js
        razorpay.js
      models/
        Admin.js Page.js Activity.js TeamMember.js Gallery.js
        Testimonial.js Donation.js ContactMessage.js Setting.js
      controllers/
      routes/
      middleware/
        auth.js  rateLimit.js  validate.js  errorHandler.js
      services/
        razorpayService.js  cloudinaryService.js  csvExport.js
      utils/
      server.js
    package.json

  README.md
  .gitignore
```

This matches the brief's requested structure exactly, with the Next.js `(website)` route group added so public pages and `/admin` can share the Next.js app without URL collisions, while the App Router still code-splits them independently.

### 4.2 Why Next.js keeps the admin panel (not a separate SPA)

- Reuses the existing design system, Tailwind config, and UI primitives (`Button`, `Section`, `Container`, etc.) directly — zero duplication of styling.
- Server Components can call the backend with server-side fetch (hiding the backend URL and any server-only secrets from the browser where appropriate) while client components handle interactive admin forms.
- One Vercel deployment continues to serve the public site; the backend is the only new deployable.

### 4.3 Request flow (example: public Activities page)

```
Browser → GET /activities (Next.js, SSR/ISR)
  → Next.js server fetches GET {BACKEND_URL}/api/public/activities
    → Express → Mongoose → MongoDB (published activities, ordered)
  ← JSON → rendered into existing Activities section components
```

### 4.4 Request flow (example: donation)

```
Browser → Donate form (client component)
  → POST {BACKEND_URL}/api/donations/initiate  (name, email, phone, amount, message)
    → Express validates input → creates Donation{status:"created"} in MongoDB
    → Express calls Razorpay Orders API → returns order_id
  ← order_id, key_id → browser opens Razorpay Checkout
  → User pays → Razorpay returns payment_id, order_id, signature to browser
  → Browser → POST /api/donations/verify {payment_id, order_id, signature}
    → Express recomputes HMAC signature server-side → only trusts this check
    → Updates Donation.status = "paid"
  (parallel, authoritative) Razorpay → POST {BACKEND_URL}/api/webhooks/razorpay
    → Express verifies webhook signature (RAZORPAY_WEBHOOK_SECRET)
    → Idempotently updates Donation.status from event payload (dedup by event id)
```

The webhook is the source of truth; the browser-driven `verify` call only improves UX (instant "thank you" feedback) and is never trusted alone, per the brief's explicit requirement.

### 4.5 Environment separation

- **Frontend (Vercel)**: `NEXT_PUBLIC_BACKEND_URL`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` (publishable key only), admin-session cookie domain config.
- **Backend (Render/Railway/Fly — see §10 of implementation plan)**: `MONGODB_URI`, `JWT_SECRET`, `ADMIN_BOOTSTRAP_EMAIL`/`ADMIN_BOOTSTRAP_PASSWORD` (one-time setup only), `CLOUDINARY_*`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `CORS_ORIGIN`, `SMTP_*` (optional, for contact-message notifications).

No secret ever ships to the frontend bundle except the Razorpay **publishable** key id, which is safe by design (Razorpay's own model).

---

## 4.6 Cross-Origin Authentication Architecture (correction)

The original audit under-specified this and must not assume `SameSite=Strict` (or even `SameSite=Lax`) cookies will survive a Vercel frontend talking to a separately-hosted Render/Railway backend — those are two unrelated **registrable domains** (`*.vercel.app` and `*.onrender.com`/`*.up.railway.app`), which browsers treat as fully cross-site. A cross-site cookie only works at all with `SameSite=None; Secure`, and `SameSite=None` cookies are sent on every cross-site request to that domain — a materially larger CSRF surface that then requires its own mitigation (double-submit CSRF token, `Origin` header checks). This needs a deliberate choice, not a default.

**Two viable options, both documented; one recommended as the default build target:**

### Option A — Same-origin via custom domains (the brief's preferred option)
Frontend on `www.fafnashik.com` (or `fafnashik.com`), backend on `api.fafnashik.com`. Both share the registrable domain `fafnashik.com`, so a cookie set with `Domain=.fafnashik.com` is sent on requests to **either** subdomain — this is "same-site" per browser cookie rules (same-site ≠ same-origin; subdomains of one registrable domain are same-site), so `SameSite=Lax` (or even `Strict`) works normally, with none of `None`'s CSRF exposure.

- Cookie: `Set-Cookie: faf_session=<jwt>; Domain=.fafnashik.com; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400`
- CORS on Express: `origin: "https://www.fafnashik.com"`, `credentials: true`.
- Frontend `fetch` calls to `https://api.fafnashik.com/api/...` use `credentials: "include"`.
- Next.js middleware reads the same cookie (it's visible to both subdomains) to gate `/admin/*` client-side; Express independently re-verifies the JWT on every request (the real boundary).
- **Blocking dependency**: this requires DNS control over `fafnashik.com` (or whatever domain the foundation owns) and attaching both a Vercel custom domain and a Render/Railway custom domain under it. **This is a decision/access item needed from the user — see the checklist.** Until confirmed, Option B is the safe default to build against.

### Option B — Same-origin via Next.js BFF proxy (works today, no DNS dependency)
The browser only ever talks to the Next.js app's own origin (whatever it is — a `vercel.app` subdomain today, a custom domain later, it doesn't matter). Next.js Route Handlers under `frontend/src/app/api/**` forward requests server-to-server to the real Express backend using a server-only env var (`BACKEND_INTERNAL_URL`), never exposed to the browser.

```
Browser → POST /api/auth/login (same origin as the site itself)
  → Next.js Route Handler → fetch(`${BACKEND_INTERNAL_URL}/api/auth/login`, { ... })
    → Express validates, issues JWT
  ← Route Handler sets the cookie itself on the *frontend's* origin (Set-Cookie on the Next.js response)
Browser now holds a cookie scoped to the frontend's own domain — zero cross-site cookie problem.
```

- Cookie: `Set-Cookie: faf_session=<jwt>; Path=/; HttpOnly; Secure; SameSite=Lax` — set by the **Next.js** response, domain defaults to the frontend's own host.
- CORS on Express can be tightened further: only the Next.js server's outbound IP/the internal URL needs to reach it; **the browser never calls Express directly**, so Express's CORS policy can, in principle, reject all browser-origin requests entirely and only serve the Next.js server-to-server caller — meaningfully smaller attack surface than Option A.
- Downside: every admin API call adds one extra network hop (Next.js server → Express) and the Route Handlers need to be written as thin pass-throughs for each backend endpoint (or a single generic proxy handler with a path allow-list) — more boilerplate, slightly higher latency, no DNS dependency.
- Public (non-admin) read endpoints can skip the proxy and be fetched directly server-side in React Server Components at render time anyway (no cookie involved, no CORS issue, no browser round-trip at all) — the proxy is only needed for authenticated admin calls and the donation/contact POSTs that need CORS+credentials from a client component.

### Recommendation
Build against **Option B (BFF proxy)** as the default, since it has no external dependency and is strictly more secure (no `SameSite=None`, smaller Express CORS surface, no DNS prerequisite). If the foundation confirms DNS access to `fafnashik.com` and wants `api.fafnashik.com` as a permanent subdomain, migrate to **Option A** later — it's a config change (CORS origin + cookie domain + removing the proxy layer), not a rearchitecture, since Express's actual route logic is identical either way. **This choice is listed as open in the final checklist — needs your decision before Phase 2.**

### Login/logout flow to be tested before "authentication complete" (either option)
1. Fresh browser, no cookie → `GET /admin/dashboard` → redirected to `/admin/login` (frontend middleware) and a direct API call independently returns `401` (backend boundary, not just UI gating).
2. Submit correct credentials → cookie set → redirected to dashboard → `GET /auth/me` returns the admin profile.
3. Submit 11 consecutive wrong-password attempts within the rate-limit window → `429` on the 11th (or configured threshold).
4. Click Logout → cookie cleared (`Max-Age=0`) → subsequent `GET /admin/dashboard` redirects to login again.
5. Expired JWT (simulate with a short `exp` in a test build) → `401` from Express → frontend clears local state and redirects to login rather than showing a broken dashboard.
6. Confirm the cookie is `HttpOnly` (not readable via `document.cookie` in devtools) and `Secure` (rejected over plain HTTP in production).

This test sequence is the actual Phase 2 "done" gate — not just "the endpoints exist."

## 5. Non-Negotiable Constraints Carried Forward

These apply to the backend/admin build exactly as they applied to the frontend phases already completed:

1. No fabricated statistics, testimonials, team data, registration numbers, donation totals, or payment credentials — ever, in seed data or placeholder copy.
2. The original logo (`public/media/faizane-auliya-foundation-logo.jpeg`) is never altered or regenerated.
3. Nothing in `content/site.ts` marked `VERIFY:`/"pending client confirmation" (office hours, UPI ID, QR image, bank details) is presented as fact in the admin seed data — these stay `null`/empty in MongoDB until the foundation supplies real values, and the UI's existing "pending verification" empty-state pattern is reused to display that honestly.
4. No production deployment or DNS change without explicit approval — this audit makes no deployment changes.
5. Real Razorpay credentials, if unavailable, mean the integration is built structurally correct and documented as "awaiting credentials" rather than faked with dummy keys or simulated success.

---

## 13. Implementation Safety (Phase 0 gate — twice-corrected)

Confirmed facts (not assumptions) that govern how Phase 0 must run:

- Git repo **and** remote exist (`origin` → the GitHub repo above, branch `main`, 3 commits). No "initialize git" step is needed; what's needed is discipline around the *existing* history.
- There are currently **10 modified files + 6 untracked `.md` docs + a new 28-file `public/images/` tree** in the working tree, not yet committed.
- **`main` must stay completely untouched — including its commit history, not just its file contents.** The correct order is: create `restructure/fullstack-foundation` *first* (while the tree is still dirty — `git checkout -b` carries uncommitted changes onto the new branch automatically, it does not stash or discard them), verify the branch holds every pending file, review the full staged diff, and only then commit — **on the branch**. `main` is never checked out again during Phase 0, so it cannot receive a commit by accident. (An earlier pass of this plan proposed committing to `main` before branching — that was wrong and has been corrected in `FAF_FULLSTACK_IMPLEMENTATION_PLAN.md` Phase 0.)
- The restructure step itself must be a **pure move** (`git mv`), not a copy-then-delete, so git's rename detection keeps file history attached to each moved file.
- Nothing under `public/images/**`, `public/media/**`, or any `FAF_*.md`/`SEO_SETUP_GUIDE.md` doc is deleted during the restructure — they move with the rest of `frontend/` (the docs stay at the repo root instead, since they're project-wide, not frontend-specific).
- Frontend verification after the move: prefer `npm ci` over `npm install` when `package-lock.json` is valid. **Never run `npm run build` while the user's own `next dev` process is active** — they contend for the same `.next` directory; coordinate stopping the dev server first, build/typecheck/lint, then restart it if wanted. This is the literal gate for calling Phase 0 done, not an optional nice-to-have.
- Backend skeleton is structure only — `server.js` as a bare placeholder, empty subdirectories — zero business logic (no DB connection, no routes, no middleware) until Phase 1.
- No GitHub remote operation (push, force-push, branch deletion, PR merge) happens without being asked first, in line with the standing instruction to confirm before actions that touch shared/remote state.

## 6. Summary Table — Reuse vs. Build

| Component | Action |
|---|---|
| Design system, Tailwind, typography | Reuse unchanged |
| Page components & sections | Reuse, repoint data source |
| `content/*.ts` | Convert to MongoDB seed scripts |
| Real images | Reuse, migrate to Cloudinary |
| SEO plumbing | Reuse, make fields dynamic |
| Donate page UI | Reuse layout, add live Razorpay checkout |
| Contact form UI | Reuse layout, wire real POST |
| Admin panel | Build new (`/admin` in same Next.js app) |
| Backend API | Build new (`backend/`, Express) |
| Database | Build new (MongoDB Atlas + Mongoose) |
| Auth | Build new (bcrypt + JWT, rate-limited) |
| Payments | Build new (Razorpay order/verify/webhook) |
| Image storage | Build new (Cloudinary) |

See `FAF_DATABASE_SCHEMA.md`, `FAF_API_DOCUMENTATION.md`, `FAF_ADMIN_PANEL_SPECIFICATION.md`, and `FAF_FULLSTACK_IMPLEMENTATION_PLAN.md` for the detailed proposals.
