# SEO_SETUP_GUIDE.md
## Faizane Auliya Foundation — Production SEO, Search Console & Analytics Setup

**Date:** 2026-12-10
**Audience:** The website owner / maintainer. These are steps **you** perform with authorized accounts. Nothing here has been executed on your behalf — I have no access to your DNS, Search Console, or analytics accounts.

---

## 1. Canonical domain & redirects (hosting/DNS — owner action)

The site is configured with canonical domain **`https://fafnashik.com`** (set in `content/site.ts` → `siteUrl`, and consumed by metadata, sitemap, robots, and JSON-LD).

At your host/CDN, ensure **one** canonical origin by adding 301 redirects:
- `http://` → `https://` (force HTTPS).
- `www.fafnashik.com` → `fafnashik.com` (or the reverse — pick one and be consistent with `siteUrl`).
- Avoid redirect chains/loops.

> If you prefer `www`, update `siteUrl` in `content/site.ts` to `https://www.fafnashik.com` and redeploy so canonicals/sitemap match. **Do not** change DNS without verifying the deploy target.

---

## 2. What's already built (verify after deploy)

| Asset | URL | Status |
|-------|-----|--------|
| Sitemap | `https://fafnashik.com/sitemap.xml` | ✅ generated (8 indexable URLs) |
| Robots | `https://fafnashik.com/robots.txt` | ✅ allows crawl, references sitemap |
| OG share image | `https://fafnashik.com/opengraph-image` | ✅ branded 1200×630 PNG |
| Canonical tags | every page `<link rel="canonical">` | ✅ |
| Structured data | Organization(NGO) + WebSite + per-page BreadcrumbList | ✅ |

After deploying, open each URL above in a browser to confirm, then run the structured data through Google's **Rich Results Test** (https://search.google.com/test/rich-results) and the **Schema Markup Validator** (https://validator.schema.org/).

---

## 3. Google Search Console (owner action)

1. Go to https://search.google.com/search-console and **add a property**. Prefer the **Domain** property (`fafnashik.com`) to cover all subdomains/protocols.
2. **Verify ownership via DNS:** add the TXT record Google provides to your domain's DNS. (Alternatively, URL-prefix property + HTML-tag/file verification.)
3. **Submit the sitemap:** Search Console → Sitemaps → enter `sitemap.xml` → Submit.
4. **Inspect key URLs** (`/`, `/about`, `/activities`, `/donate`, `/contact`) with the URL Inspection tool → "Request indexing".
5. **Monitor Coverage/Pages** for indexing status and errors.
6. **Review Core Web Vitals** report (field data appears after real users visit).
7. **Monitor Performance** (queries, clicks, impressions) over time.

> I have **not** created or verified any Search Console property — do this with your own Google account.

---

## 4. Bing Webmaster Tools (optional)
Repeat the equivalent steps at https://www.bing.com/webmasters (you can import from Search Console). Submit the same sitemap.

---

## 5. Google Business Profile (local SEO — owner action)
- If a Google Business Profile **already exists** for the foundation: ensure the **Name, Address, Phone (NAP)** exactly match the site:
  - Name: **Faizane Auliya Foundation**
  - Address: **Lane No. 2, opposite Sarkar Medical, Bharat Nagar, Nashik, Maharashtra 422006**
  - Phone: **098818 62777** · Email: **info@fafnashik.com**
  - Website: **https://fafnashik.com**
- If one does **not** exist, consider creating/claiming it (improves local pack visibility). I have **not** verified whether a profile exists and have **not** created one.
- Keep category, hours, and photos consistent with the site once real assets/hours are available.

---

## 6. Analytics (not installed — owner decision)

**No analytics or tracking is currently installed** (verified: no GA/GTM/pixels in the codebase). This respects privacy and avoids unapproved tracking.

To add **Google Analytics 4** later (only with your approval):
1. Create a GA4 property → get a **Measurement ID** (`G-XXXXXXXXXX`). *Do not ask me to invent one.*
2. Add it as an environment variable, e.g. `NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX` in `.env.local` (git-ignored) / host env.
3. Load it with `next/script` using `strategy="afterInteractive"` (a small `components/Analytics.tsx` gated on the env var) so it never blocks rendering and is absent when the var is unset.
4. Consider a privacy/consent notice and IP anonymization per local norms; collect no unnecessary personal data.

A privacy-friendly alternative (Plausible/Umami, cookieless) is also fine — same env-var pattern.

---

## 7. Contact form delivery (needed for production)
The contact form is **frontend-only** and currently uses an honest `mailto:` fallback (it never fakes a successful send). To make it submit automatically:
- Connect a form service (Formspree, Web3Forms, Resend, or a serverless route) and store its key in an env var.
- Add loading + real success/error states (UI hooks already exist).

---

## 8. Pre-launch SEO checklist
- [ ] `siteUrl` matches the real canonical domain; host redirects enforce www/https.
- [ ] `sitemap.xml`, `robots.txt`, `opengraph-image` reachable on the live domain.
- [ ] Search Console property verified; sitemap submitted.
- [ ] Rich Results / Schema validators pass for Organization + Breadcrumb.
- [ ] Real logo in `/public/logo/` (and add `logo` to Organization schema).
- [ ] Real photos with descriptive filenames + alt added (replace placeholders).
- [ ] Verified UPI/bank on Donate; office hours on Contact.
- [ ] Analytics decision made (install only if approved).
- [ ] Re-run Lighthouse/PageSpeed on the live URL for field-accurate scores.

---

## 9. Not done here (by design / needs authorized access)
- No DNS/hosting changes made.
- No Search Console property created or sitemap submitted (requires your account).
- No analytics/tracking installed (requires your approval + Measurement ID).
- No Google Business Profile created or claimed.
