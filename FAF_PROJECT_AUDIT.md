# FAF_PROJECT_AUDIT.md
## Faizane Auliya Foundation — Phase 00: Research & Technical Audit

**Prepared for:** Complete frontend redesign (Next.js App Router + TypeScript + Tailwind + Framer Motion/GSAP + Lucide React)
**Existing website:** https://fafnashik.com/
**Audit date:** 2026-12-09
**Status:** Research & audit only — no code written, no content invented.

---

## 1. Executive Summary

Faizane Auliya Foundation (FAF) is a Nashik-based charitable organization (Registration No. **F-0020260(NSK)**), officially registered in **2019** and operational with welfare services since **2020**. It works across healthcare, education, and social welfare, with a strong practical emphasis on connecting beneficiaries to Indian government welfare schemes.

The existing website (built by Magnus Ideas Pvt. Ltd.) contains **solid, authentic foundational content** — a clear vision/mission, seven named governing-body members, well-defined activity categories, and genuinely impressive real-world impact figures on the Causes page (300+ students supported, Rs. 25 Lakhs+ disbursed, multiple government-scheme enrollments). However, the current implementation has **material content-quality defects**:

- **Testimonials are 100% placeholder** ("Lorem ipsum", "Name", "Position") across the whole site.
- **Activity descriptions for "Education" and "Women Empowerment" are swapped** (each carries the other's text).
- A **donation total renders as "$20,46"** — a broken/truncated currency value (intended ~$20,460 / INR figure).
- **Activity count is inconsistent** — the homepage lists 7 activities (adds "Disaster Relief"), the Activities page lists 6.
- Team bios are **absent for 6 of 7 members** (only the President has a sentence).
- Currency is **mixed** ($ vs ₹ vs "Rs.") with no consistent locale.

**The local working directory is empty** — there is no existing Next.js project, package.json, components, assets, or logo present. This is a **greenfield build**; every asset referenced below lives only on the live site and must be exported/collected separately before Phase 1 can use it.

**Recommendation:** Proceed to Phase 1 with a clean Next.js App Router build. Preserve all authentic content exactly as-is, treat every flagged defect as a *correction to confirm with the client* (not a silent edit), and gather real assets (logo, photos, team portraits) from the live site / client before development.

---

## 2. Existing Website Analysis

### 2.1 Technology & ownership
- Built and maintained by **Magnus Ideas Pvt. Ltd.** (footer credit).
- Appears to be a CMS/template-driven marketing site (WordPress-style structure inferred from URL patterns like `/aboutpage/`, `/teampage/`).
- Separate donation subdomain: **donate.fafnashik.com** (`/donation/createform`) — an external donation form flow, not integrated into the main site design.

### 2.2 Information architecture (current)
Navigation (header):
- **Home**
- **About** → About Us · Testimonials · Our Team
- **Activities**
- **Fundraise** → Causes · Regular Donation · Press Release
- **Ramadan**
- **Gallery** → Photos · Videos · Smile Stories
- **Contact Us**
- **Donate** (CTA button → external donation subdomain)

### 2.3 Homepage structure (observed)
1. Header + primary navigation + Donate CTA
2. Hero / introduction (registration + founding story)
3. Vision & mission statements
4. Focus areas (healthcare, education, social welfare)
5. Activities grid (7 items on homepage)
6. Impact / donation-raised figure (**renders broken: "$20,46"**)
7. Team section (7 members)
8. Testimonials (**placeholder only**)
9. Gallery preview
10. Footer (description, social links, developer credit)

### 2.4 Accessibility / page-reachability notes
All of the following internal pages were reachable and parsed during this audit:

| Page | URL | Status |
|------|-----|--------|
| Home | `https://fafnashik.com/` | ✅ Accessible |
| About | `https://fafnashik.com/aboutpage/` | ✅ Accessible |
| Testimonials | `https://fafnashik.com/testimonialpage/` | ✅ Accessible (placeholder content) |
| Our Team | `https://fafnashik.com/teampage/` | ✅ Accessible |
| Activities | `https://fafnashik.com/activitypage/` | ✅ Accessible |
| Causes | `https://fafnashik.com/causes/` | ✅ Accessible (rich real data) |
| Contact | `https://fafnashik.com/contactpage/` | ✅ Accessible |
| Photos | `https://fafnashik.com/photos/` | ✅ Accessible (~18 photos) |
| Regular Donation | `donate.fafnashik.com/donation/createform` | ⚠️ External subdomain — not deep-audited (donation form; out of redesign scope per "no backend") |
| Press Release | `https://fafnashik.com/press-release/` | ⚠️ Not individually fetched this pass — **content unverified; do not assume** |
| Ramadan | `https://fafnashik.com/ramadan/` | ⚠️ Not individually fetched this pass — **content unverified; do not assume** |
| Videos | `https://fafnashik.com/videos/` | ⚠️ Not individually fetched this pass — **content unverified; do not assume** |
| Smile Stories | `https://fafnashik.com/smile-stories/` | ⚠️ Not individually fetched this pass — **content unverified; do not assume** |

> **Limitation (documented, not assumed):** Press Release, Ramadan, Videos, and Smile Stories were discovered as navigation links but not individually extracted in this pass. Their content must be captured before Phase 1 if they are to be included. Do not fabricate their contents.

---

## 3. Page-by-Page Content Inventory

### 3.1 Foundation identity (sitewide)
- **Name:** Faizane Auliya Foundation (FAF)
- **Registration No.:** F-0020260(NSK)
- **Registered:** 2019 · **Services began:** 2020
- **Tagline:** None explicitly stated on site.

### 3.2 Vision (verbatim)
> "Empowering individuals through education and access to government schemes, ensuring a sustainable, educated, and healthier society."

### 3.3 Mission (verbatim)
> "Our mission is to uplift communities by providing holistic welfare services that promote education, skill development, and access to essential resources."

### 3.4 Focus areas
Healthcare · Education · Social welfare

### 3.5 About page
- Founding story (registration 2019, services 2020).
- Key initiatives named: Disaster relief, Charity & donation, Parent education, **Hadith & Sunnah**, **Mosque development** (these two appear on About but are **not** in the main Activities grid — flag for IA decision).
- Impact: "hundreds of individuals" (vague) + the broken "$20,46" figure.
- Testimonial block on About page is **placeholder**.

### 3.6 Causes page (richest real content — preserve exactly)
Listed under "Government Schemes":

1. **Education Support: Monetary Support** — "Over 300 students supported with a total of Rs. 25 Lakhs+"; ~70% girl-child recipients.
2. **Education Support: Educational Awareness Program** — "Over 400 children and their families have been reached"; volunteer-led outreach in slum areas.
3. **Sanjay Gandhi Niradhar Yojana** — 60+ individuals; ₹1,000–₹1,500/month; destitute, widows, disabled.
4. **Bal Sangopan Yojana** — 300 children; Rs. 2,200/month; orphan support.
5. **Vayashree Yojana** — 300+ senior citizens; Rs. 3,000 one-time grant.
6. **Income Certificate & PAN Card Assistance** — 300+ beneficiaries.
7. **Gharelu Kamgar Registration** — 200+ domestic workers.
8. **Handicap Certificate & Government Aid** — 25+ cases processed.

> No donation goal/target amounts, no bank details, and no inline donation link are present on the Causes page itself.

### 3.7 Gallery / Photos
- ~18 photos, grid layout, dated around **February 24, 2025**.
- No albums, categories, or per-photo captions.

### 3.8 Contact page
- **Phone:** 098818 62777 (also shown as "98818 62777")
- **Email:** info@fafnashik.com
- **Address:** Lane No. 2, opposite Sarkar Medical, Bharat Nagar, Nashik, Maharashtra 422006, India
- No office hours, no embedded map, no functional contact form fields detected.

### 3.9 Social media
- Facebook
- YouTube — @faizaneauliyafoundationnas138
- LinkedIn — faizane-auliya-foundation-b96812223
- Instagram — @faizane_auliya_foundation_in

### 3.10 Footer (verbatim fragment)
> "Faizane Auliya Foundation is a charitable organization dedicated to supporting vulnerable communities. With a focus on humanitarian aid, the foundation actively works in the areas of relief, rehabilitation, and education…"
> Designed & Developed by: Magnus Ideas Pvt. Ltd.

---

## 4. Team Information (Task 3 Audit)

Website matches the master-prompt reference list **exactly** — no spelling or ordering discrepancies found:

| # | Name | Designation | Bio on site? |
|---|------|-------------|--------------|
| 1 | Anis Halim Patel | President | ✅ "He is the president of the organization and oversees all administrative decisions while providing leadership." |
| 2 | Riyazuddin Mohiyuddin Shaikh | Vice President | ❌ None |
| 3 | Nazimuddin Husnoddin Kazi | Secretary | ❌ None |
| 4 | Fakir Muhammad Shaikh | Joint Secretary | ❌ None |
| 5 | Sadiq Husain Mohammad Patel | Treasurer | ❌ None |
| 6 | Abdul Ghaffar Ali Mohammad | Assistant Treasurer | ❌ None |
| 7 | Razzak Hasham Sayyed | Member | ❌ None |

- **Discrepancies vs. master list:** None. All 7 names and designations align.
- **Gaps:** 6 of 7 members have no bio. Profile photos are referenced on the page (must be exported as real assets — never generate fake portraits).

---

## 5. Activities Inventory (Task 4 Audit)

Master prompt specifies **6** activities. Homepage shows **7** (adds Disaster Relief). Activities page shows **6**.

| Activity | Description on site (verbatim) | Flag |
|----------|-------------------------------|------|
| **Education** | "We are dedicated to empowering women by providing them with skills, education, and opportunities to become self-reliant…" | ⚠️ **WRONG — this is the Women Empowerment description** |
| **Charity & Donation** | "We strive to support underprivileged communities by providing financial aid, food, and essential resources to those in need." | ✅ OK |
| **Women Empowerment** | "Our mission is to ensure that every child has access to quality education, fostering a brighter future through knowledge, values, and skill development." | ⚠️ **WRONG — this is the Education description** |
| **Healthcare** | "We believe healthcare is a fundamental right. Our efforts focus on providing medical aid, awareness, and accessible healthcare services to all communities." | ✅ OK |
| **Parent Education** | "We empower parents with Islamic and modern education to help them raise righteous and knowledgeable children." | ✅ OK |
| **Help Orphans** | "We provide shelter, education, and basic necessities to orphaned children, ensuring a brighter future for them." | ✅ OK |
| **Disaster Relief** | (Homepage only; "Immediate community aid" — no full description) | ⚠️ Missing full description; inconsistent presence |

> **Key correction to confirm with client:** The Education ↔ Women Empowerment description swap. Do not silently fix in content extraction — carry both and confirm the intended mapping.

Additional initiatives mentioned on About but absent from Activities grid: **Hadith & Sunnah**, **Mosque development**. Decide in Phase 1 whether these become activity cards.

---

## 6. Asset Inventory (Task 6)

> **Critical:** The local working directory is **empty**. None of the assets below exist locally yet. All must be exported from the live site or supplied by the client before Phase 1 uses them. **Never recreate the original foundation logo; never generate fake team photographs.**

| Asset type | Exists on live site? | Local? | Action needed |
|------------|---------------------|--------|---------------|
| Foundation logo | ✅ (in header) | ❌ | Export original at highest resolution from live site / request vector from client |
| Hero image(s) | ✅ | ❌ | Export; assess resolution/quality |
| Activity images (×6–7) | ✅ | ❌ | Export each |
| Team portraits (×7) | ✅ referenced | ❌ | Export real photos — do not generate |
| Gallery photos (~18) | ✅ | ❌ | Export full-resolution set (dated ~Feb 2025) |
| Icons | Likely theme icon font | ❌ | Replace with **Lucide React** in redesign |
| Fonts | Unknown (template default) | ❌ | Choose premium editorial pairing in Phase 1 |
| Documents (registration cert, etc.) | Not surfaced | ❌ | Request from client if trust/legitimacy section wanted |
| Videos | ✅ (Videos page + YouTube) | ❌ | Collect YouTube links / embeds |

---

## 7. Technical Project Audit (Task 5)

**Working directory:** `d:\NEXT.JS\Faizane Auliya Foundation`

| Check | Finding |
|-------|---------|
| `package.json` | ❌ Not present |
| Next.js version | ❌ Not installed — no project |
| Dependencies | ❌ None |
| App Router structure | ❌ None (greenfield) |
| Existing pages | ❌ None |
| Existing components | ❌ None |
| Global CSS | ❌ None |
| Tailwind config | ❌ None |
| TypeScript config | ❌ None |
| Fonts | ❌ None local |
| Images / logo / public assets | ❌ None |
| Environment variables | ❌ No `.env*` files present (nothing to expose) |
| Git repository | ❌ Not a git repo |

**Conclusion:** This is a **clean greenfield build**. There is no existing code to preserve or avoid breaking locally. The "preserve existing content" mandate applies to the **live website's content**, not local files. Phase 1 should scaffold a fresh Next.js (App Router) + TypeScript + Tailwind project.

---

## 8. Design Opportunities

Grounded in 2026 nonprofit design research (sources in §13):

1. **Lead with real impact, not placeholders.** FAF's Causes page holds genuinely strong, specific numbers (300+ students, Rs. 25 Lakhs+, 70% girl-child). Surface these as hero-level impact stats — award-winning nonprofit sites prominently display verifiable impact metrics and financial transparency.
2. **Trust architecture.** Named leadership with real faces, registration number displayed, specific verifiable numbers, transparent "where funds go." FAF already has the raw material (reg. no., named board, scheme data).
3. **Editorial hero** with mission-forward copy + authentic photography (the Humane Society / Rockefeller model) rather than a template carousel.
4. **Streamlined donation journey** — one clear ask, suggested amounts, impact framing ("₹X = Y students' supplies") at the point of decision. Current site punts to a bare external form with no impact context.
5. **Government-schemes as a differentiator.** FAF's niche (navigating Indian welfare schemes for beneficiaries) is unusual and credible — give it a dedicated, well-structured section.
6. **Scroll-based motion** (Framer Motion / GSAP) used sparingly for storytelling, not decoration — mobile-first and accessibility-respecting (`prefers-reduced-motion`).
7. **Consistent locale & currency** (₹ INR, Indian numbering — Lakhs) across the whole site.
8. **Gallery upgrade** — albums/categories, captions, lightbox, lazy-loaded responsive images.

---

## 9. Content Inconsistencies (Task 2 findings)

| # | Issue | Location | Severity | Handling |
|---|-------|----------|----------|----------|
| 1 | Education ↔ Women Empowerment descriptions swapped | Activities page | High | Confirm correct mapping with client; do not silently edit |
| 2 | Testimonials are all "Lorem ipsum" / "Name" / "Position" | Testimonials, About, Home | High | Request real testimonials; otherwise omit section (don't invent) |
| 3 | Broken donation figure "$20,46" | Home, About | High | Confirm true figure & currency (likely ₹/truncated) with client |
| 4 | Activity count mismatch (7 on Home vs 6 on Activities) | Home vs Activities | Medium | Decide canonical set; resolve Disaster Relief inclusion |
| 5 | Missing Disaster Relief full description | Home | Medium | Request copy from client |
| 6 | Currency mixing ($, ₹, "Rs.", "Lakhs") | Causes, Home | Medium | Standardize to ₹ / Indian format |
| 7 | 6 of 7 team bios missing | Team page | Medium | Request bios; otherwise show name+role only |
| 8 | Phone shown two ways (098818 62777 / 98818 62777) | Home vs Contact | Low | Standardize format (+91) |
| 9 | Vague impact ("hundreds of individuals") alongside precise Causes data | About | Low | Replace vague claims with specific Causes figures |
| 10 | About lists Hadith & Sunnah / Mosque development not in Activities | About vs Activities | Low | Decide whether these are activities |
| 11 | No per-photo captions in gallery | Photos | Low | Request captions/dates |

---

## 10. Missing Information Checklist (must gather before/with Phase 1)

- [ ] Original **logo** source file (vector/high-res) — never recreate
- [ ] Real **team portraits** (×7) — never generate
- [ ] Real **testimonials** (name, role, text) or decision to omit
- [ ] Correct **donation/impact total** and currency
- [ ] Correct **Education vs Women Empowerment** description mapping
- [ ] **Disaster Relief** full description + canonical activity list
- [ ] Team **bios** for members 2–7
- [ ] Full-resolution **gallery images** + captions
- [ ] Content for **Press Release, Ramadan, Videos, Smile Stories** pages (not yet verified — do not assume)
- [ ] **Donation mechanism** decision — keep external `donate.fafnashik.com`, or embed/link; (no backend per scope)
- [ ] **Bank / payment** details if any on-site giving is wanted
- [ ] Office **hours** and whether to embed a **map**
- [ ] Registration **certificate/document** if a legitimacy section is desired
- [ ] Preferred **brand colors / fonts** (or latitude to define them)
- [ ] Confirmation of the **8-page** sitemap (see §11)

---

## 11. Recommended Architecture

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Framer Motion (+ GSAP where justified) · Lucide React. No admin panel, no database, no backend beyond what Next.js static/SSG needs.

### Proposed 8 pages (per scope)
1. **Home** `/`
2. **About** `/about` (story, vision, mission, registration, focus areas)
3. **Activities** `/activities` (6–7 program cards + detail)
4. **Causes / Government Schemes** `/causes` (the real impact data)
5. **Team** `/team`
6. **Gallery** `/gallery` (photos; videos/smile-stories as sub-sections or tabs)
7. **Contact** `/contact`
8. **Donate** `/donate` (impact-framed journey → external donation subdomain)

> Testimonials, Ramadan, and Press Release fold into existing pages (About/Home) or become optional sub-routes rather than consuming top-level slots, keeping the count at 8. Confirm this mapping with the client.

### Suggested structure (greenfield)
```
app/
  layout.tsx            # root layout, fonts, metadata
  page.tsx              # Home
  about/page.tsx
  activities/page.tsx
  causes/page.tsx
  team/page.tsx
  gallery/page.tsx
  contact/page.tsx
  donate/page.tsx
components/
  layout/ (Header, Footer, Nav, MobileMenu)
  ui/ (Button, Card, Section, Stat, ...)
  sections/ (Hero, Mission, Activities, Impact, Team, Gallery, CTA)
  motion/ (Framer Motion wrappers, reduced-motion aware)
content/
  foundation.ts         # single source of truth for all verbatim content
  team.ts activities.ts causes.ts contact.ts
public/
  logo/ images/ team/ gallery/ activities/
lib/ (seo, utils)
```

- **Content layer:** All verbatim content in typed `content/*.ts` files — single source of truth, no invented data.
- **SEO:** Next Metadata API, per-page metadata, Open Graph, JSON-LD `NGO`/`Organization` schema, sitemap, robots.
- **Performance:** `next/image`, `next/font`, SSG for all pages (content is static).
- **Accessibility:** semantic HTML, focus states, `prefers-reduced-motion`, alt text, AA contrast.
- **i18n-ready** structure (English now; Urdu/Hindi possible later given audience).

---

## 12. Risks & Dependencies

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Assets locked on live site at low resolution | Design quality ceiling | Export early; request originals from client/Magnus Ideas |
| Placeholder testimonials → temptation to invent | Integrity / trust violation | Never fabricate; gate section on real content |
| Content corrections (swap, totals) need client sign-off | Launch delay | Front-load the §10 checklist for client review |
| Donation flow is external (`donate.fafnashik.com`) | UX seam; outside "no backend" scope | Design impact-framed hand-off page; keep external form |
| Unverified pages (Ramadan, Press, Videos, Smile Stories) | Scope creep / missing content | Capture before Phase 1 or explicitly descope |
| Currency/locale inconsistency | Credibility | Standardize to ₹ Indian numbering |
| Logo only available as raster | Crisp rendering at scale | Request vector; otherwise clean raster at 2–3× |
| Original dev (Magnus Ideas) owns current content/assets | Access/permission | Confirm client has rights to all assets handed over |

---

## 13. Research Sources (Competitive Design — Task 7)

- [50 Best Nonprofit Website Examples (2026) — Elevation](https://www.elevationweb.org/best-nonprofit-websites/)
- [10 Best Nonprofit Website Designs of 2026 — Azuro Digital](https://azurodigital.com/nonprofit-website-examples/)
- [The best non-profit websites 2026 — Numiko](https://numiko.com/insights/the-best-non-profit-websites-2026)
- [35+ Best Nonprofit Websites for 2026 — Kanopi](https://kanopi.com/blog/best-nonprofit-websites/)
- [7 Nonprofit Website Best Practices (2026) — DesignRush](https://www.designrush.com/agency/website-design-development/trends/nonprofit-website-design-best-practices)
- [Nonprofit Website Design Trends 2026 — Advanced Systemics](https://www.advancedsystemics.com/nonprofit-website-design-trends-2026/)
- [How UX Drives More Donations — AddWeb Solution](https://www.addwebsolution.com/blog/designing-for-generosity-psychology-of-ux)
- [Smart UX Can Boost Nonprofit Donations by 126% — DesignRush News](https://news.designrush.com/how-smart-ux-can-deliver-126-more-donations-for-nonprofits)
- [Eight tips to design online donation journeys — William Joseph](https://www.williamjoseph.co.uk/blog/designing-online-donation-journeys)
- [Best Donation Page Designs — Wandr Studio](https://www.wandr.studio/blog/best-donation-page-designs)

**Reference exemplars noted:** charity: water, The Humane Society (visual storytelling), The Rockefeller Foundation (cinematic/editorial), Obama Foundation (2025 Webby), Farm Africa (scroll interaction), WWF (trust signals). *No design will be copied — these inform patterns only.*

---

*End of Phase 00 audit. Awaiting approval before Phase 1.*
