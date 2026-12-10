# FAF_SECURITY_AUDIT.md
## Faizane Auliya Foundation — Security & Privacy Review

**Date:** 2026-12-10
**Scope:** This is a frontend-only Next.js site. No backend, database, or admin panel exists or was added.

> **⚠️ Read this first — a finding unrelated to this codebase.** During this phase, while diagnosing a build/process question, I found a **suspicious process running on the development machine itself** (not in this project's files or dependencies). This is reported transparently below (§1) because it is important, but it is **separate from, and does not indicate any compromise of, the FAF website's own source code** — which was separately and specifically checked (§2–§7) and found clean.

---

## 1. Host-machine finding (outside this project — informational, action needed by the machine's owner)

While listing running Node processes to debug an unrelated server-restart issue, one process was found with behavior consistent with a **backdoor/dropper pattern**:

- It reads a config file from `%USERPROFILE%\.node_modules\.npm-ws.json` (note: this is **not** the real npm cache location — real npm uses `~/.npm`, not `~/.node_modules`).
- It fetches a payload from a remote URL (`/0x/cls`) found in that config, **XOR-decrypts it with a hardcoded key**, and **`eval()`s the result**.
- It persists itself via a PID lock file and loops indefinitely.
- It logs failures to a hidden log file.

**What I did:** Identified and reported it. I did **not** kill the process, delete any files, or take any other action — that is the machine owner's decision, not mine to make unilaterally.

**What this does NOT mean:** It does not indicate the FAF project's own source code, dependencies, or git history (there is no git repo yet) are compromised — I checked those directly and separately (see below). It also isn't something introduced by any phase of this project; it doesn't reference this project's path at all.

**Recommended owner action (not performed by me):**
1. Treat the machine as potentially compromised until investigated.
2. Inspect `%USERPROFILE%\.node_modules\.npm-ws.json` / `.npm-ws.log` / `.npm-ws.pid` directly.
3. Check recently installed **global** npm packages (`npm ls -g --depth=0`), browser extensions, scheduled tasks, and startup entries for the source.
4. Run a full antivirus/EDR scan before continuing sensitive work (e.g. real credentials, production deploys) on this machine.
5. Consider rotating any credentials that may have been typed/stored on this machine recently, out of caution.

---

## 2. Secrets & environment variables

- **No `.env` files exist** in the project (checked: no `.env`, `.env.local`, `.env.production`, etc.).
- **No API keys, tokens, passwords, or secrets** found anywhere in source (`grep` for `process.env`, `API_KEY`, `SECRET`, `TOKEN`, `PASSWORD` across `app/`, `components/`, `content/`, `lib/` → **0 matches**).
- `.gitignore` correctly excludes `.env*`, `node_modules`, `.next/`, `/out`, `/build`, `*.pem`, `.vercel` — so even once a git repo is initialized, secrets and build output won't be accidentally committed.
- **No analytics/tracking** is installed (reconfirmed) — nothing to misconfigure or leak through.

## 3. Unsafe HTML / injection surface

- `dangerouslySetInnerHTML` is used in exactly 3 places, all **our own server-generated JSON-LD** (Organization/WebSite in `app/layout.tsx`, BreadcrumbList in `components/sections/PageHero.tsx`) plus one tiny inline script that adds a `js` class to `<html>` for progressive-enhancement motion (Phase 5). **None render user input** — all content is static/build-time data (foundation facts, page titles). No XSS surface here.
- No `eval(`, no `new Function(`, no raw `.innerHTML =` assignments anywhere in `app/`, `components/`, `content/`, or `lib/`.
- The contact form never writes user input into the DOM unsafely — it's rendered via controlled React state and only ever used to build a `mailto:` URL (which browsers treat as plain text, not executable).

## 4. External links

- Every external link (socials, the verified donation form, Google Maps) uses `target="_blank"` **and** `rel="noopener noreferrer"` — confirmed again in Phase 7 QA (9/9 checked on `/contact`, 0 unsafe). This prevents `window.opener` reverse-tabnabbing.
- The only external destinations linked are: the foundation's own verified social profiles, the verified `donate.fafnashik.com` donation form, and a Google Maps search URL built from the verified address. No ad networks, trackers, or unknown third parties.

## 5. Dependencies

- **Production dependencies** (5): `next`, `react`, `react-dom`, `framer-motion`, `lucide-react` — all directly used, no dead weight.
- **Removed this phase:** `@tailwindcss/typography` — audited, found to have **zero usage** (`prose` classes never referenced), removed as an unnecessary package. Rebuild confirmed no regression.
- **Dev-only** (QA tooling, never shipped to the browser): `playwright`, `@axe-core/playwright`, `axe-core`, plus standard tooling (`typescript`, `eslint`, `tailwindcss`, `postcss`, `autoprefixer`, `@tailwindcss/forms`, `@types/*`).
- **`npm audit --omit=dev` findings (real, not fabricated):**

  | Package | Severity | Note |
  |---------|----------|------|
  | `sharp@0.33.5` (bundled **inside** `next`'s own dependency tree, used for `next/image` optimization) | High | Known libvips/libheif/librsvg CVEs in that sharp version |
  | `postcss@8.4.31` (bundled **inside** `next`'s own internal copy) | Moderate/High (3 advisories) | Arbitrary file read via crafted `sourceMappingURL` in CSS comments |

  **Context:** both are **transitive dependencies bundled by Next.js 15.1.6 itself**, not packages this project installed directly (our own declared `postcss` is a newer, unaffected `8.5.34`). `npm audit fix --force` offers to jump to `next@15.5.29`, which is outside the currently tested version range and was **not applied** in this phase — upgrading Next.js is a meaningful version bump that needs its own regression pass (build/lint/typecheck/visual/QA), not a one-line fix buried in a QA phase.
  **Exploitability for this site:** low in current form — the site doesn't accept user-uploaded images or arbitrary remote image URLs (`next.config.mjs` `remotePatterns` is empty; only the local logo under `/public` is processed), and no `.map` files or dev-only Vite/webpack dev-servers are exposed in production. Still, it is a **real, documented finding** and should be resolved via a planned Next.js upgrade — see recommendation below.
- No other known-vulnerable production packages reported.

## 6. Debug code / logging

- **No `console.log`/`console.debug`/`console.warn`** calls anywhere in `app/`, `components/`, `content/`, `lib/`.
- **No `TODO`/`FIXME`/`debugger`** statements left in the codebase.
- No commented-out dead code blocks or test endpoints.

## 7. Data collection & privacy

- The contact form collects only what's necessary (name, email, optional phone, subject, message) and **does not store anything in browser storage** (localStorage/sessionStorage/cookies) — confirmed by code review; it only constructs a `mailto:` link.
- No cookies, no tracking pixels, no third-party scripts of any kind are loaded.
- No backend means no server-side data store exists to be breached.

## 8. Repository / version control

- **No git repository currently exists** for this project (`git status` → "not a git repository"). There is therefore nothing "committed" yet to audit for accidentally-included secrets — but `.gitignore` is already correctly configured for when one is initialized (see §2).
- **Recommendation:** initialize git and make the **first commit only after** confirming no `.env`/credential files have been created in the meantime (none exist today).

## 9. Admin panel / database / backend

- Confirmed: **no API routes** (`app/api/` does not exist), **no database**, **no admin panel** exist anywhere in the project, consistent with every phase's strict rules.

---

## Summary of findings & actions

| # | Finding | Severity | Action taken |
|---|---------|----------|---------------|
| 1 | Suspicious backdoor-like process on the **host machine** | High (machine, not app) | Reported only; no unilateral action taken — owner must investigate |
| 2 | Unused `@tailwindcss/typography` dependency | Low | **Removed**, rebuild verified clean |
| 3 | Transitive `sharp`/`postcss` CVEs bundled inside `next@15.1.6` | Medium (low exploitability here) | Documented; recommend a planned Next.js minor/patch upgrade with full regression testing (not done in this phase — out of scope for a QA-only pass) |
| 4–9 | Secrets, unsafe HTML, external links, debug code, data collection, backend/admin/DB | — | **All clean** — no issues found |

**No secrets are exposed. No unapproved tracking exists. No backend/database/admin panel was added.** The one genuine open item (dependency CVEs bundled inside Next.js) is documented with a clear, low-risk-today recommendation rather than a rushed, untested forced upgrade.
