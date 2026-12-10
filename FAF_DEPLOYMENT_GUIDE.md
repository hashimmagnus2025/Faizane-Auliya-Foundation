# FAF_DEPLOYMENT_GUIDE.md
## Faizane Auliya Foundation — Deployment Preparation

**Date:** 2026-12-10
**Status: no hosting provider configured, and none assumed.** Per the brief, I inspected the repository rather than guessing — findings and options below. **No deployment has been performed.** I have not deployed to a preview/staging environment because no hosting account/access was available to me in this environment, and production deployment requires your explicit approval regardless.

---

## 1. What was inspected

| Item | Finding |
|------|---------|
| Git repository | **None** — `git status` reports "not a git repository". No remote, no commit history. |
| Hosting config files | **None found** — no `vercel.json`, `netlify.toml`, `Dockerfile`, `.github/workflows/`, `render.yaml`, `fly.toml`, or similar. |
| `package.json` build command | `npm run build` → `next build` |
| Start command | `npm run start` → `next start` (serves the build; needs a Node runtime) |
| Output mode | Default Next.js output (`.next/` — **not** `output: "export"**). The app is **not** configured for static HTML export. |
| Environment variables | **None required or referenced anywhere** in the codebase (`process.env` search found no usage). Nothing to configure. |
| Domain | `https://fafnashik.com` is referenced as the canonical URL in `content/site.ts` (`siteUrl`) for metadata/sitemap/robots — this assumes that domain stays the production domain; update it there if that changes. |

**Conclusion: the hosting provider is unknown/undetermined.** I am not assuming Vercel, Netlify, or anything else.

---

## 2. A fact that affects which hosts will work

`app/opengraph-image.tsx` declares `export const runtime = "edge"`. This generates the social-share image **dynamically at request time** rather than at build time. This means:

- ✅ Works on: **Vercel** (zero config — Next.js's native platform, edge runtime supported out of the box), or any **Node.js/Edge-capable host** that runs `next start` as a long-lived server/serverless function (e.g. a VPS, Render, Railway, Fly.io, AWS Amplify/App Runner, self-hosted Node + reverse proxy).
- ❌ Does **not** work on: a **pure static file host** (plain Netlify "static" mode without their Next.js runtime adapter, GitHub Pages, a plain S3+CloudFront bucket, or `next export`) — those can't execute the edge function that generates the OG image on demand.
- If you need a purely static deploy, the fix is simple (replace the dynamic OG image with a single pre-generated static PNG) — tell me and I'll do it, but **I have not made that change**, since it would be a product decision about hosting, not a QA fix.

---

## 3. Deployment options (you choose; I deploy once you confirm)

### Option A — Vercel (simplest for Next.js, recommended if no preference)
1. Push this repo to GitHub/GitLab/Bitbucket (see §5 for initializing git).
2. Import the repo at vercel.com → it auto-detects Next.js. Build command `next build`, output handled automatically. No env vars needed.
3. Point your domain (`fafnashik.com`) at the Vercel-assigned nameservers/CNAME per their dashboard instructions.
4. Every push to `main` (or your chosen branch) auto-deploys; PRs get preview URLs for free — useful for staging review before promoting to production.

### Option B — Netlify (with the Next.js runtime, not plain static)
1. Push to git as above.
2. Connect the repo in Netlify; ensure the **Next.js Runtime** plugin is enabled (handles SSR/edge functions like our OG image). Build command `next build`.
3. Point DNS per Netlify's instructions.

### Option C — Self-managed Node host (VPS, Railway, Render, Fly.io, etc.)
1. `npm ci && npm run build`
2. `npm run start` (or a process manager like `pm2 start npm --name faf -- start`) behind a reverse proxy (Nginx/Caddy) terminating HTTPS.
3. Ensure Node 18.18+ (project uses Next 15/React 19 — confirm host Node version compatibility; this machine ran Node v22).

### Option D — Static export (only if you don't need the dynamic OG image)
Requires one small code change (see §2) before `next export`/`output: "export"` becomes viable — not done yet.

**→ Please confirm which option (or another provider entirely) you want, and I'll prepare the exact steps/config for that specific target.**

---

## 4. Build verification (already done, reusable in CI)

```bash
npm ci                # clean install
npm run typecheck     # tsc --noEmit — passed
npm run lint          # next lint — passed, 0 warnings
npm run build         # next build — passed, 13 routes generated
```
No environment variables are required for the build to succeed.

---

## 5. Before any deploy — recommended prep steps (not yet done)

1. **Initialize git** (`git init`, add a sensible `.gitignore`-respecting first commit) so the host can pull from a real repo. `.gitignore` is already correctly configured (excludes `node_modules`, `.next/`, `.env*`, etc.).
2. **Confirm the canonical domain** matches `siteUrl` in `content/site.ts` (currently `https://fafnashik.com`).
3. **Decide on www vs non-www** and set up the corresponding redirect at the host/DNS level (see `SEO_SETUP_GUIDE.md` §1).
4. **Re-run the build on the actual target Node version** the host provides, to rule out environment differences.

---

## 6. Rollback plan (once deployed)

- **Vercel/Netlify:** both keep immutable deployments — rolling back is "promote a previous deployment" in their dashboard, no code changes needed. This is the safest option and why Option A/B are recommended.
- **Self-managed (Option C):** keep the previous build's `.next/` directory (or a tagged git commit) and redeploy it; or run two versions behind the reverse proxy and switch the upstream pointer back.
- In all cases: **never delete the previous working deployment until the new one is confirmed healthy** (check all 8 routes + sitemap + robots respond correctly post-deploy).

---

## 7. Explicit confirmations required before I proceed further

- [ ] **Confirm the hosting provider** (Vercel / Netlify / self-managed / other) — I will not guess or default to one.
- [ ] **Confirm whether the dynamic OG image is acceptable**, or whether you want it swapped for a static PNG to support a plain-static host.
- [ ] **Explicit approval** before any production deployment or DNS change — none will be made without it.

No DNS, hosting account, or production environment has been touched in this phase.
