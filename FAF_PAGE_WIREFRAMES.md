# FAF_PAGE_WIREFRAMES.md
## Faizane Auliya Foundation — Detailed Page Wireframes (8 Pages)

**Phase:** 01 · **Date:** 2026-12-10 · Specifications only — **do not build pages yet.**

Grid references = the 12-col system from `FAF_DESIGN_SYSTEM.md`. "Chapter" = a deliberate dark forest-green section. Every section follows the overline → Playfair H2 heading rhythm unless noted. No two sections repeat the same layout on a page (deliberate variety per `FAF_DESIGN_DIRECTION.md`).

**Content integrity across all pages:** only real Phase-00 content; placeholder testimonials omitted; corrected Education↔Women-Empowerment mapping; real photos only for real activities; registration F-0020260(NSK) shown where relevant.

**Global frame (every page):** Announcement bar (if active) → sticky Header → [page sections] → CTA band → Footer. Inner pages open with a compact hero + breadcrumbs.

---

## 1. HOME `/`

**Intent:** emotional first impression + proof of trust in one scroll; funnel to Donate & About.

| # | Section | Layout & composition | Type / media | Background |
|---|---------|----------------------|--------------|------------|
| 1 | **Hero** (editorial split, asymmetric) | Cols 1–6: overline ("Faizane Auliya Foundation · Nashik"), Playfair `display` headline (2 lines), `body-lg` support, 2 CTAs (Donate primary + "Our Work" secondary), small trust row (Est. 2019 · Reg. F-0020260). Cols 7–12: cinematic real FAF photo, bleeds to right edge, `radius-lg` left corners, subtle gold hairline frame + star-motif corner. | Real hero photo (16:9/3:2). Headline text-reveal; image mask-reveal. | Ivory; faint girih texture top-left |
| 2 | **Mission statement strip** | Centered narrow (`measure`), a single resonant line from the mission in Playfair h3, gold star divider. | Verbatim mission | Ivory |
| 3 | **Impact / Number-as-Evidence** | 4 StatBlocks in a row with gold dividers (300+ students · Rs. 25 Lakhs+ · 400+ reached · schemes enrolled). | Real Causes figures, count-up | **Chapter** (green-700), ivory+gold text |
| 4 | **About teaser** | 5/7 asymmetric: left real photo collage / single portrait; right overline + H2 "Who we are" + 3-line intro + "About us" link-button + reg. badge. | Story excerpt | Ivory |
| 5 | **Activities preview** | Bento: 1 featured large card + smaller cards (3–4 shown of 6), "All activities" link. Icons gold-stroke. | Real activity photos + corrected copy | Ivory, surface cards |
| 6 | **Government Schemes highlight** (FAF differentiator) | Horizontal scroll / 3-up of scheme chips (Sanjay Gandhi Niradhar, Bal Sangopan, Vayashree) with monthly-benefit figures. | Real scheme data | Surface panel w/ gold hairline |
| 7 | **Gallery teaser** | Justified 5–6 image strip, "View gallery" → Gallery. | Real ~Feb-2025 photos | Ivory |
| 8 | **Testimonials** *(gated)* | Pull-quote carousel — **rendered only if real testimonials supplied; otherwise section omitted.** | Real quotes | Chapter (green) if shown |
| 9 | **Donate CTA band** | Full-bleed green, headline + impact-framed line + Donate primary + secondary. Girih corner. | — | Chapter (green-700) |

**Responsive:** hero stacks (image top or below headline), stats 2×2, bento → single column, scheme row → swipe. See responsive doc.

---

## 2. ABOUT US `/about`

**Intent:** establish history, vision, mission, credibility.

1. **Inner hero** — breadcrumbs + overline + H1 "About the Foundation" + 1-line lede, small real photo band or single wide image. Ivory, gold hairline bottom.
2. **Our story** — narrow `measure` long-form: founding (registered 2019, services 2020), Bharat Nagar Nashik context. Editorial drop-cap optional (Playfair). Reg. no. called out in a gold-framed aside.
3. **Vision & Mission** — 5/7 split, two stacked cards (Vision / Mission) with star-motif marks; verbatim text. One card may invert to green chapter for rhythm.
4. **Focus areas** — 3 columns (Healthcare · Education · Social welfare) with Lucide icons + short lines.
5. **What we do (initiatives)** — list incl. Disaster relief, Charity, Parent education, and (flagged) Hadith & Sunnah / Mosque development — present only those confirmed; label clearly.
6. **Impact band** — StatBlocks (real figures), green chapter.
7. **Leadership teaser** — 3–4 team portraits + "Meet the team" → Team.
8. **CTA band** — Donate / Contact.

**Responsive:** split → stack; story stays single-column narrow throughout.

---

## 3. OUR ACTIVITIES `/activities`

**Intent:** explain the 6 programs with depth, avoid template grid.

1. **Inner hero** — H1 "Our Activities", lede, breadcrumbs.
2. **Program sections — alternating 5/7 asymmetric** (image left/text right, then reversed) for each of the 6:
   - Education · Charity & Donation · Women Empowerment · Healthcare · Parent Education · Help Orphans.
   - Each: real photo, Lucide icon chip, H3 title, corrected verbatim description, optional "how to help" link. Orphan support uses protective framing (per photography direction).
   - **Corrected mapping** (Education gets education copy, Women Empowerment gets women copy) — flagged for client confirm.
3. **Disaster Relief** — included only if real description supplied (Phase-00 gap); else omit or mark "coming".
4. **Government Schemes deep section** — the 8 schemes as an editorial table/cards with monthly-benefit and reach figures (real data).
5. **CTA band** — "Support a programme" → Donate.

**Responsive:** alternating splits all stack image-over-text; schemes table → stacked cards.

---

## 4. OUR TEAM `/team`

**Intent:** named faces build trust; handle missing bios gracefully.

1. **Inner hero** — H1 "Our Team / Governing Body", lede, breadcrumbs.
2. **Leadership grid** — 7 real portraits, 4-up (4+3) desktop. President (Anis Halim Patel) optionally featured larger with his real bio sentence. Others: name (Playfair h4) + designation (gold overline); **no fabricated bios** — card simply shows name/role elegantly; click opens modal only where a bio exists.
3. **Governance / values** — short editorial line on how the board serves; star-motif divider.
4. **CTA band** — "Join / volunteer / contact".

**Responsive:** 4-up → 2-up tablet → 1–2-up mobile; modal full-height on mobile.

---

## 5. GALLERY `/gallery`

**Intent:** visual proof; organized, not a dump.

1. **Inner hero** — H1 "Gallery", lede.
2. **Filter tabs** — Photos / Videos / (Smile Stories if content exists). Gold active indicator.
3. **Photo grid** — masonry/justified of real ~18 images (dated ~Feb 2025), lazy-loaded, hover zoom + caption reveal. "Load more" if >18.
4. **Lightbox** — keyboard/swipe, counter, caption, focus trap.
5. **Videos** — thumbnails → modal YouTube embeds (real channel).
6. **CTA band**.

**Notes:** captions only where real; group into albums only if client supplies grouping (else single collection). Videos/Smile Stories pages were **unverified in Phase 00** — include only with confirmed content.

---

## 6. DONATE `/donate`

**Intent:** best-practice donation journey; one clear ask, impact-framed; hands off to existing external form (no backend in scope).

1. **Hero** — emotive real photo + H1 "Your support changes lives here", `body-lg` with a concrete impact line (real: "₹2,200/month supports a child via Bal Sangopan"). Primary Donate button.
2. **Impact framing / "where it goes"** — 3 tiers with real figures (e.g. student support Rs. — , monthly scheme top-ups), transparency note. Trust signals: reg. no., named board link, real numbers.
3. **Ways to give** — one-time / monthly (monthly framed as default/encouraged), plus bank/UPI details **only if client supplies** (Phase-00 gap). Clear CTA → `donate.fafnashik.com/donation/createform` (external) with impact context carried in.
4. **What your donation funds** — tie to activities/schemes (real).
5. **FAQ / tax note** — accordion, only verified info (80G etc. only if confirmed — do not assume).
6. **CTA band** — final reassurance + Donate.

**A11y/UX:** suggested amounts ascending, thumb-friendly, trust signals at decision point, no dark patterns. Make clear the actual payment happens on the external secure form.

**Responsive:** tiers stack; sticky mobile Donate bar at bottom optional.

---

## 7. TESTIMONIALS `/testimonials`

**Intent:** social proof — **but gated on real content.**

- **If real testimonials exist:** inner hero + editorial stacked pull-quotes (Playfair), attribution (name/role/optional portrait), alternating ivory/green rhythm, optional "Smile Stories" tie-in.
- **If none yet (current state):** do **not** publish Lorem ipsum. Options for client: (a) hold page unpublished, (b) replace with a "Stories of impact" page built from real Causes outcomes and real beneficiary stories once collected, or (c) fold into Gallery → Smile Stories. **Decision required (see Phase-00 checklist).**
- CTA band when shown.

---

## 8. CONTACT US `/contact`

**Intent:** make reaching FAF effortless; fill Phase-00 gaps (no form/map currently).

1. **Inner hero** — H1 "Contact Us", lede, breadcrumbs.
2. **Split layout (5/7):**
   - Left (cols 1–5): contact details card — address (Lane No. 2, opp. Sarkar Medical, Bharat Nagar, Nashik 422006), phone 098818 62777, email info@fafnashik.com, social icons, office hours **(request from client)**. Lucide icons, gold accents.
   - Right (cols 6–12): **contact form** — Name, Email, Phone, Subject, Message, submit. Validation + success/error states (B.11). Mechanism: mailto or third-party form service (no backend) — confirm in Phase 2.
3. **Map** — embedded location map of Bharat Nagar address (privacy-light embed) — confirm exact pin with client.
4. **CTA band** — "Prefer to help? Donate" / "Volunteer".

**Responsive:** split → stacked (details above form); map full-width bottom.

---

## Cross-page section-order logic
- Every page ends with a **CTA band** then **footer** for consistent conversion rhythm.
- Dark green "chapters" are spaced so no two adjacent sections are both dark; ivory breathes between them.
- Overline+H2 opens each section; at least one asymmetric composition per page; stat/impact uses real figures only.

*Wireframes complete. Responsive guidelines next.*
