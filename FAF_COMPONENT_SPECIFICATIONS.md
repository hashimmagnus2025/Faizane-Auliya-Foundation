# FAF_COMPONENT_SPECIFICATIONS.md
## Faizane Auliya Foundation — Component Design System & Architecture

**Phase:** 01 · **Date:** 2026-12-10 · Documentation only (no components built).

All components consume tokens from `FAF_DESIGN_SYSTEM.md`. One shared design language: ivory canvas, forest-green structure, gold hairline accents, Playfair headings + Inter UI, soft warm shadows, restrained motion.

---

## PART A — Navigation System (Section 4 of brief)

### A.1 Announcement Bar
- **Purpose:** low-priority, dismissible notice (e.g. "Ramadan appeal open" or scheme deadline) — only shown when real content exists; never fabricated.
- **Look:** 36–40px tall, `bg-inverse` (green-700) or gold-700, `text-on-dark`, caption size, centered. Optional inline link (gold underline). Right-side dismiss `X` (Lucide), stores dismissal in `localStorage`.
- **Motion:** slides down on load (reduced-motion: instant). Collapses header offset when dismissed.
- **Responsive:** single line, truncates with ellipsis on mobile; link wraps below if needed.

### A.2 Desktop Header / Navigation
- **Layout:** `container-wide`, 3-zone — logo (left), nav links (center/right), Donate CTA (far right).
- **Logo:** the **original FAF logo** placed at ~44–52px height, never recreated/recolored/stretched. Protected clear-space = 0.5× logo height. Links to Home.
- **Links:** `nav` token (Inter 500, 15px, tracked 0.02em), charcoal. 8 items: Home · About Us · Our Activities · Our Team · Gallery · Donate · Testimonials · Contact Us.
  - Dropdowns where helpful (e.g. About → Story/Vision; Gallery → Photos/Videos) — optional, keep flat if cleaner.
- **Hover:** gold underline animates from left (2px, `--ease-standard`), text → green-700. Active page: persistent gold underline + green-700.
- **Donate CTA:** primary gold-outlined-on-ivory button (see B.1), always visible, slightly emphasized.
- **Sticky behaviour:** transparent/ivory over hero at top → on scroll past 80px, condenses: solid ivory, `shadow-sm`, logo shrinks to ~40px, 56px tall. Hide-on-scroll-down / show-on-scroll-up optional (gentle).
- **Divider:** 1px `border-subtle` bottom when stuck.

### A.3 Mobile Navigation (hamburger)
- **Trigger:** 44×44 tap target, animated hamburger→X (Lucide `Menu`/`X` or morphing lines).
- **Panel:** full-screen or right 85vw drawer, `bg-canvas`, large serif link list (h4 size), generous 56px row height, gold hairline dividers, subtle girih texture top-corner.
- **Donate** rendered as full-width primary button pinned near top of the sheet.
- **A11y:** focus trap, `aria-expanded`, `Esc` closes, scroll lock on body, restore focus to trigger on close, links are real `<a>`. Backdrop dims (green-900 @ 40%).
- **Motion:** drawer slides in `--dur-base` `--ease-emphasis`; links stagger-fade 20–30ms each (reduced-motion: no stagger, instant).

### A.4 Breadcrumbs (inner pages)
- Inter caption, `text-muted`, gold `/` separators or Lucide `ChevronRight` (14px). Current page not linked, `text-secondary`. Sits above inner-page hero title. `aria-label="Breadcrumb"`, ordered list.

### A.5 Footer
- **Structure:** `bg-inverse-deep` (green-800), `text-on-dark`. 4 zones on desktop:
  1. Brand: original logo (light version/placement respected) + 1-line mission + reg. no. **F-0020260(NSK)**.
  2. Quick links (the 8 pages).
  3. Programs (Education, Healthcare, Women Empowerment, Charity, Parent Education, Help Orphans).
  4. Contact: address (Bharat Nagar, Nashik 422006), phone 098818 62777, email info@fafnashik.com + social icons (FB, YouTube, LinkedIn, Instagram — real handles).
- **Accents:** gold hairline top border; girih texture at 6% opacity bottom-right; social icons gold on hover.
- **Bottom bar:** © Faizane Auliya Foundation + year, "Registered charity · F-0020260(NSK)". (Credit "Magnus Ideas" only if client wishes; otherwise omit.)
- **Responsive:** 4-col → 2-col tablet → 1-col stacked mobile (accordion optional).

---

## PART B — Core Components (Section 6 of brief)

### B.1 Buttons
Shared: `radius-md`, `button` type token, 44px min height, `--dur-fast` transitions, visible gold focus ring, `active:scale-[.98]`.

| Variant | Default | Hover | Use |
|---------|---------|-------|-----|
| **Primary** | green-700 fill, ivory text | green-800 fill | Donate, main CTA |
| **Gold** | gold-400 fill, green-900 text | gold-500 fill | High-emphasis donate moments (sparingly) |
| **Secondary/Outline** | transparent, green-700 text, 1.5px green-700 border | green-50 fill | Secondary actions |
| **Ghost** | transparent, charcoal text | neutral-100 fill | Tertiary/nav |
| **On-dark** | ivory fill, green-800 text / or gold outline | gold-400 fill | Buttons inside green sections |
| **Link** | green-700 text + animated gold underline | underline full | Inline |

- Sizes: sm (36px, 14px pad-x 14), md (44px, pad-x 20), lg (52px, pad-x 28).
- Optional leading/trailing Lucide icon (18–20px), gap 8px. Icon-only buttons need `aria-label`.
- Loading: spinner + disabled, preserve width.

### B.2 Navigation Links — see A.2/A.3.

### B.3 Cards (base)
- `bg-surface` or white, `radius-lg`, 1px `border-subtle`, `shadow-sm`, 28–32px padding.
- Hover: `shadow-md`, border → gold-200, translateY(-4px), `--dur-base`. Image children zoom 1.03 inside overflow-hidden.
- Optional gold hairline top accent or corner star motif on feature cards.

### B.4 Activity Cards
- **Variant of card, editorial.** Each of the 6 programs: real FAF photo (4:3, rounded top), Lucide icon chip (gold stroke) overlapping image/content seam, H4 title (Playfair), 2–3 line Inter description, "Learn more" link-button.
- **Layout variety:** on the Activities page use an alternating asymmetric 5/7 split (image left / text right, then reverse) rather than identical grid — avoids template feel. On Home, a refined 3-up grid with the first card featured larger (bento-ish).
- **Content note:** carry the corrected Education ↔ Women Empowerment mapping flagged in Phase 00; Disaster Relief shown only if a real description is supplied.

### B.5 Team Cards
- Real portrait (4:5), `radius-lg`, subtle green duotone lift on hover revealing full color.
- Below/overlay: Name (Playfair h4), Designation (overline gold), optional bio on hover/expand (only President has one now; others show name+role gracefully — no fake bios).
- Optional: tap/click opens a modal with larger portrait + bio if present.
- Grid: 7 members → 4-up desktop (4+3), 2-up tablet, 1–2-up mobile. President may be featured larger.

### B.6 Testimonial Blocks
- **Gated:** render only when a real testimonial exists. Until then the section is omitted (no Lorem ipsum — Phase 00 rule).
- **Design (when content exists):** large Playfair pull-quote, gold opening quotation mark / star motif, attributed name + role + optional small portrait. Carousel or editorial stacked layout. On-dark green variant for emphasis.

### B.7 Statistics / Impact Blocks ("Number-as-Evidence")
- Big Playfair number (lining tabular nums), gold hairline underline, Inter label + **one-line plain-language source** (e.g. "300+ students · Rs. 25 Lakhs+ disbursed").
- Count-up animation on scroll-in (respect reduced-motion → show final value).
- Layout: 3–4 across on ivory, or inside a green chapter band with gold dividers between stats.
- **Only real Phase-00 figures** used.

### B.8 Image Gallery
- Masonry or justified grid, lazy-loaded `next/image`, `radius-md`, hover zoom + caption reveal.
- **Lightbox modal:** keyboard arrows, `Esc`, swipe on touch, counter, caption, focus trap. Albums/categories as filter chips if client supplies grouping.
- Videos: thumbnail with gold play glyph → modal embed (YouTube handles from Phase 00).

### B.9 Section Headings (the signature rhythm)
- **Overline** (uppercase Inter, gold-700 on ivory / gold-400 on dark, tracked 0.18em) + **H2** (Playfair) + optional 1–2 line Inter intro at `measure`.
- Alignment varies by section (left-aligned editorial default; occasional centered for CTA). Small star-motif mark may precede overline.

### B.10 CTA Sections
- Full-bleed green-700 chapter band OR ivory panel with gold hairline frame + girih corner.
- Headline (Playfair h2, ivory), supporting line, 1 primary + 1 secondary button. Optional background photo with green scrim.
- Donate CTA uses gold/primary button; never more than 2 actions.

### B.11 Form Controls
- Inputs: white bg, 1px `border-subtle`, `radius-sm`, 44px height, 12–16px pad, Inter body-sm. Label above (label token), helper/caption below.
- **Focus:** gold ring (`shadow-gold-focus`) + border gold-500.
- **Error:** error border + error-bg tint + inline message w/ Lucide `AlertCircle`. **Success:** success border + `Check`.
- Textarea min 120px; select with Lucide chevron; checkbox/radio custom with gold check; required marked with gold asterisk + `aria-required`.
- Contact form fields (from Phase 00 gap): Name, Email, Phone, Subject, Message + submit. Note: "no backend" scope → form posts to a mailto/third-party or is clearly a static front-end; confirm mechanism in Phase 2.

### B.12 Breadcrumbs — see A.4.

### B.13 Modals / Dialogs
- Centered, max-width 560 (content) / 960 (gallery/media), `bg-raised`, `radius-xl`, `shadow-lg`, 32px pad.
- Backdrop green-900 @ 45% + slight blur. Focus trap, `Esc`, close button top-right (44px), `role="dialog"` `aria-modal`, scroll lock, return focus.
- Motion: fade + scale 0.98→1, `--dur-base`; backdrop fade. Reduced-motion: fade only.

### B.14 Mobile Menu — see A.3.

### B.15 Supporting components
- **Badge/Chip:** pill, gold-50 bg / gold-700 text (accent) or green-50/green-700. Filter chips toggle selected state (gold border).
- **Divider:** 1px `border-subtle`, or decorative centered star-motif divider.
- **Accordion (FAQ/footer mobile):** Lucide chevron rotate, smooth height, `aria-expanded`.
- **Tabs (gallery photos/videos):** underline-style, gold active indicator slides.
- **Pagination / "Load more":** secondary button; gallery prefers "Load more".
- **Toast (form feedback):** top-right, success/error semantic, auto-dismiss, `aria-live`.
- **Skeleton/Loading:** neutral-100 shimmer for images.
- **Avatar:** `radius-full`, 1px gold ring optional.

---

## PART C — Component Architecture (recommended, build in Phase 2)

```
components/
├── layout/
│   ├── AnnouncementBar.tsx
│   ├── Header.tsx            // desktop + sticky logic
│   ├── DesktopNav.tsx
│   ├── MobileMenu.tsx        // drawer + focus trap
│   ├── Footer.tsx
│   └── Breadcrumbs.tsx
├── ui/                        // primitives, token-driven, presentational
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Badge.tsx
│   ├── Input.tsx  Textarea.tsx  Select.tsx  Checkbox.tsx  Field.tsx
│   ├── Modal.tsx  Dialog.tsx
│   ├── Accordion.tsx  Tabs.tsx
│   ├── Divider.tsx  Toast.tsx  Skeleton.tsx
│   └── Container.tsx  Section.tsx   // layout wrappers (max-width, padding-Y)
├── motion/                    // Framer Motion wrappers, reduced-motion aware
│   ├── Reveal.tsx             // fade/slide in on view
│   ├── StaggerGroup.tsx
│   ├── TextReveal.tsx
│   └── CountUp.tsx
├── brand/
│   ├── Logo.tsx               // renders ORIGINAL asset, never recreated
│   ├── StarMotif.tsx          // single girih star (divider/mark)
│   └── GirihTexture.tsx       // seamless low-opacity background
├── sections/                  // composed, page-level blocks
│   ├── Hero.tsx
│   ├── MissionVision.tsx
│   ├── ActivityGrid.tsx  ActivityCard.tsx
│   ├── ImpactStats.tsx   StatBlock.tsx
│   ├── TeamGrid.tsx      TeamCard.tsx
│   ├── Testimonials.tsx  (gated)
│   ├── Gallery.tsx       Lightbox.tsx
│   ├── CausesSchemes.tsx
│   ├── CtaBand.tsx
│   └── ContactSection.tsx  ContactForm.tsx
└── seo/
    ├── JsonLd.tsx            // NGO/Organization schema
    └── metadata helpers
content/                       // typed single-source-of-truth (verbatim, no invented data)
  foundation.ts  activities.ts  team.ts  causes.ts  gallery.ts  contact.ts  nav.ts
```

**Principles**
- `ui/*` are pure/presentational and token-driven; `sections/*` compose `ui` + `content`.
- All copy/data flows from `content/*.ts` — components never hardcode content.
- Server Components by default; `"use client"` only for interactivity (menu, modal, carousel, motion wrappers, form).
- Every interactive primitive ships with its a11y contract (roles, labels, keyboard) from day one.
- Motion wrappers centralize `prefers-reduced-motion` handling so no section re-implements it.

---

## PART D — Component Quality Bar
- [ ] Uses only design-system tokens (no magic hex/px).
- [ ] Has hover, focus-visible, active, disabled states where interactive.
- [ ] Keyboard operable + correct ARIA; visible gold focus ring.
- [ ] Responsive across all 4 breakpoints; 44px min touch targets.
- [ ] Respects `prefers-reduced-motion`.
- [ ] No fabricated content; gracefully handles missing data (e.g. no bio, no testimonial).

*Components specified. Page wireframes next.*
