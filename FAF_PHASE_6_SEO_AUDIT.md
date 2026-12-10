# FAF_PHASE_6_SEO_AUDIT.md
## Faizane Auliya Foundation — Technical SEO Audit (pre-optimization)

**Date:** 2026-12-10
**Method:** Direct inspection of the Next.js App Router source + served production build. This audit reflects the state **before** Phase 6 changes.
**Canonical domain (assumed, to confirm with owner):** `https://fafnashik.com/`

> No claims are made about current Google rankings, indexing status, or live search performance — those require Search Console access the owner must provide.

---

## 1. Routes inventory & HTTP status (verified via served build)

| Route | Status | Indexable intent | Notes |
|-------|--------|------------------|-------|
| `/` | 200 | Yes | Home |
| `/about` | 200 | Yes | |
| `/activities` | 200 | Yes | slug anchors `#education` … |
| `/team` | 200 | Yes | |
| `/gallery` | 200 | Yes | |
| `/donate` | 200 | Yes | links to external donation form |
| `/testimonials` | 200 | Yes | empty-state content (no fake reviews) |
| `/contact` | 200 | Yes | |
| unknown route | 404 | No | branded `not-found` |

All 11 build outputs are statically prerendered (SSG). URL structure is clean, lowercase, hyphen-free single words — good for SEO.

---

## 2. What already exists (good)

- **Unique metadata on all 9 entries** (root + 8 pages): distinct `title` (with `%s · FAF` template) and `description`.
- **`metadataBase`** set to `https://fafnashik.com` in the root layout.
- **OpenGraph** basics in the root (`type`, `locale: en_IN`, `siteName`, title, description).
- **`robots: { index: true, follow: true }`** in root metadata.
- **JSON-LD `NGO`** block in the root layout with verified facts (name, foundingDate 2019, address, email, phone).
- **Semantic HTML & headings:** one `<h1>` per page (PageHero/Hero), ordered `<h2>/<h3>`, landmarks (`header/main/footer/nav`), skip-link.
- **Images** via `next/image` (AVIF/WebP) with responsive `sizes` (Phase 5); fixed aspect ratios → low CLS.
- **Fonts** via `next/font` (self-hosted, `display: swap`, subset) — no render-blocking external font CSS.
- **Accessibility baseline** (Phase 5 verified): 0 console errors, focus-visible rings, lightbox focus management, reduced-motion, 0 horizontal overflow across 9 viewports.

---

## 3. Gaps / issues found (to fix in Phase 6)

| # | Issue | Severity | Fix |
|---|-------|----------|-----|
| 1 | **No `sitemap.xml`** | High | Add `app/sitemap.ts` with all 8 indexable routes |
| 2 | **No `robots.txt`** | High | Add `app/robots.ts` allowing crawl + sitemap reference |
| 3 | **No canonical URLs** (`alternates.canonical`) | High | Add per-page canonical + root |
| 4 | **No `BreadcrumbList` structured data** | Medium | Add JSON-LD breadcrumbs on inner pages (UI breadcrumbs already present) |
| 5 | **No `WebSite` schema** | Medium | Add `WebSite` JSON-LD (publisher link to Organization) |
| 6 | **No per-page OpenGraph URL / Twitter card** | Medium | Add `alternates`+`openGraph.url`+`twitter` (summary_large_image) |
| 7 | **No social/OG share image** | Medium | Add a branded `opengraph-image` (generated, no fabricated photo) |
| 8 | **Organization schema is minimal** (`NGO` only, no `url`/`sameAs`/`logo`) | Medium | Enrich with `url`, verified `sameAs` socials; `logo` deferred until real logo supplied |
| 9 | **Canonical www/https behavior** | Info | Enforced at hosting/DNS — documented in setup guide, not changed here |
| 10 | **No analytics** | Info | None installed; documented as recommendation (no Measurement ID invented) |
| 11 | **Alt text** present but generic for placeholders | Low | Keep truthful; real filenames/alt once photos supplied |

---

## 4. Crawlability & indexing assessment

- No `noindex` anywhere except the intended 404 path (framework default).
- No duplicate routes, no redirect chains in-app (www/trailing-slash handled at hosting).
- Internal linking is strong: header (7), footer (full nav + 6 program deep-links), breadcrumbs, and in-content CTAs — every page reachable within 1–2 clicks.
- No broken internal links (audited Phase 4; every `href` resolves to a real route or valid anchor).
- JS/CSS/images are not blocked (will confirm in robots.txt).

---

## 5. Duplicate content

- No duplicate titles/descriptions (all 9 unique). No paginated/filter URL duplication. External donation form lives on a separate subdomain (not our canonical scope).

---

## 6. Recommended fix order (implemented this phase)

1. `robots.ts` + `sitemap.ts` (discoverability foundation).
2. Canonical `alternates` on every page + root.
3. Structured data: enrich Organization, add `WebSite`, add `BreadcrumbList` on inner pages.
4. Per-page OpenGraph URL + Twitter card + branded OG image.
5. Verify output (sitemap XML, robots, JSON-LD) and validate.
6. Measure Core Web Vitals (lab) + run automated accessibility scan.

Items **not** changed (out of scope / needs owner): DNS/www-vs-non-www redirects, analytics install, real logo in schema, Google Business Profile — all documented in `SEO_SETUP_GUIDE.md`.
