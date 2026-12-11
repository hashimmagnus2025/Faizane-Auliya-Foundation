# FAF Full-Stack Build — Decision Checklist

Status: architecture corrected per your review. Nothing below has been implemented. Implementation starts only after you approve this checklist.

## ✅ Approved (architecture, no further input needed to proceed)

- [x] Overall structure: `frontend/` (Next.js, public site + `/admin`) + `backend/` (Express) as two deployables.
- [x] Reuse existing design system, components, real photos, and verified content — no redesign.
- [x] MongoDB + Mongoose for all collections (`Admin`, `Page`, `Activity`, `TeamMember`, `Gallery`, `Testimonial`, `Donation`, `ContactMessage`, `Setting`, plus the two corrections: `ImpactStat`, `Scheme`).
- [x] Cloudinary for all images; no binary storage in MongoDB.
- [x] bcrypt + JWT auth, httpOnly/secure cookies, login rate limiting, no hardcoded admin password — bootstrap via one-time env-var-driven script.
- [x] Razorpay order → checkout → client-verify (display-only) → webhook (authoritative) flow, with signature verification on both the checkout callback and the webhook.
- [x] Donation `status` is write-only from verified webhook events — no admin UI path to manually mark a donation paid or refunded.
- [x] Full content-coverage audit completed — every hardcoded text/number block identified and mapped to a collection or `Page`/`Setting` field (see `FAF_FULLSTACK_ARCHITECTURE.md` §2.1).
- [x] No fabricated data, ever, in seed data or UI copy; all existing `VERIFY:`/pending-verification flags carry forward as `null` fields with the existing honest-placeholder UI pattern.
- [x] Git repository confirmed to exist with a configured GitHub remote (`origin` → `hashimmagnus2025/Faizane-Auliya-Foundation`, branch `main`) — Phase 0 will commit current pending changes first, then restructure on a new branch, never directly rewriting `main` history.
- [x] No production deployment, DNS change, or remote push/PR without being asked first.

## ⬜ Needs your input before the relevant phase can start

| # | Decision | Why it's yours to make | Blocks |
|---|---|---|---|
| 1 | **Cross-origin auth topology**: Option A (custom domain `api.fafnashik.com` + `www.fafnashik.com`, requires DNS access) vs. Option B (Next.js BFF proxy, no DNS dependency, slightly more backend boilerplate) — see `FAF_FULLSTACK_ARCHITECTURE.md` §4.6 for the full tradeoff | Depends on whether you/the foundation control DNS for `fafnashik.com` and want to commit to that now | Phase 2 (Auth) |
| 2 | MongoDB Atlas connection string, or confirmation to help you create a free-tier cluster | Needs an account only you can create/own | Phase 1 |
| 3 | First-admin email + a strong initial password | Only you should choose/know this | Phase 2 |
| 4 | Cloudinary account credentials (cloud name, API key, API secret) | Needs an account only you can create/own | Phase 4 |
| 5 | Razorpay **test-mode** Key ID + Key Secret | Needs an account only you can create/own | Phase 6 |
| 6 | Razorpay webhook secret (generated after the backend has a public URL) | Depends on Phase 8 deployment happening first | Phase 6 verification |
| 7 | Backend host choice: Render (recommended) vs. Railway vs. other | Operational/cost preference | Phase 8 |
| 8 | Explicit go-ahead to deploy anything, at all | Standing instruction — no deploy without approval | Phase 8 |
| 9 | Razorpay **live** keys + go-live approval | Real-money decision | Post-Phase 6, before accepting real payments |
| 10 | Any real values for currently-`null` fields (office hours, UPI ID, bank details) | Only the foundation can supply/verify these | Optional, anytime |

## Recommended defaults (will be used unless you say otherwise)

- Auth topology: **Option B (BFF proxy)** until/unless you confirm DNS access for Option A.
- Backend host: **Render**.
- Role model: two roles (`editor`, `superadmin`) — Settings/Admin-management restricted to `superadmin`.

## What happens next

Once you reply with approval (and any answers to the items above you're ready to give now — the rest can come later, phase by phase), Phase 0 (repository restructure, zero behavior change) begins. Credentials for later phases (Cloudinary, Razorpay, hosting) can be supplied when their phase is reached rather than all at once.
