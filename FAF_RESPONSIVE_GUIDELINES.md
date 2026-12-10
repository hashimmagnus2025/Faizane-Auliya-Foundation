# FAF_RESPONSIVE_GUIDELINES.md
## Faizane Auliya Foundation — Responsive Design System

**Phase:** 01 · **Date:** 2026-12-10 · Documentation only.
Mobile-first. Breakpoints and tokens per `FAF_DESIGN_SYSTEM.md`.

---

## 1. Breakpoint map

| Tier | Range | Container | Columns | Gutter | Side gutter | Base font |
|------|-------|-----------|---------|--------|-------------|-----------|
| **Mobile** | 320–767 | fluid | 4 | 16px | 20px | 16px |
| **Tablet** | 768–1023 (`md`) | fluid→768 | 8–12 | 20px | 32px | 17px |
| **Desktop** | 1024–1439 (`lg`/`xl`) | 1280 | 12 | 24px | 48px | 18px |
| **Large** | 1440+ (`2xl`) | 1280 content / 1440 wide | 12 | 24px | 64px | 18px |

- Content never exceeds `container-max` (1280); only hero/full-bleed uses `container-wide` (1440). On ultra-wide (>1600) the canvas stays centered with ivory margins — no stretched line-lengths.
- Test explicitly at 320, 375, 390, 768, 834, 1024, 1280, 1440, 1920.

---

## 2. Navigation behaviour

| Tier | Behaviour |
|------|-----------|
| Mobile | Logo + hamburger only. Full-screen/drawer menu, large serif links, full-width Donate button, focus-trapped, body scroll-locked. Sticky header 56px. |
| Tablet | Either condensed horizontal nav (if 8 items fit) or hamburger if cramped — prefer hamburger ≤900px. Donate button visible. |
| Desktop | Full horizontal nav, dropdowns on hover/focus, Donate CTA, sticky-condense on scroll. |
| Large | Same as desktop, wider gutters, logo may sit at full size. |

Announcement bar: single line all tiers; truncates on mobile.

---

## 3. Content grid adaptation

| Pattern | Mobile | Tablet | Desktop/Large |
|---------|--------|--------|---------------|
| Hero split (5–6 / 6–7) | Stack: headline block → image (or image → headline per section) | 2-col if room, else stack | Asymmetric split |
| Impact stats (4) | 2×2 | 2×2 or 4×1 | 4×1 with dividers |
| Activity bento | 1 col (featured first) | 2 col | bento / 3-up featured |
| Activities alternating 5/7 | Always image-over-text stack | Reduced split or stack | Alternating asymmetric |
| Team (7) | 1–2 col | 2 col | 4-up (4+3) |
| Gallery | 1–2 col masonry | 2–3 col | 3–4 col justified |
| Footer (4 zones) | 1 col stacked (accordion optional) | 2 col | 4 col |
| Donate tiers (3) | stacked | 2–3 | 3 across |

Asymmetric compositions gracefully collapse to a sensible vertical order (lead with the human/photo or the headline — decided per section in wireframes).

---

## 4. Typography scaling
- All heading tokens are `clamp()`-fluid (see system doc) — scale continuously, no jarring jumps.
- Body: 16px mobile → 18px desktop. Line-height slightly tighter on large headings at small sizes (handled by clamp pairing).
- Measure capped at 72ch; on mobile natural single-column width governs.
- Overlines keep 0.18em tracking at all sizes but may drop one step in size on mobile.
- Prevent orphans on headlines with `text-wrap: balance`.

---

## 5. Image cropping & art direction
- Use `next/image` with `sizes` tuned per layout; serve AVIF/WebP.
- **Art-directed crops** via `<picture>`/aspect swaps:
  - Hero: 3:2 or 16:9 desktop → 4:5 or 1:1 focal crop on mobile (keep the human subject centered).
  - Activity cards: 4:3 → 16:9 on narrow.
  - Team: fixed 4:5 all tiers (consistency).
  - Gallery: preserve native ratios in masonry; thumbnails lazy-loaded.
- Define focal points so faces are never cropped out at mobile. Always meaningful `alt`.
- Decorative girih textures scale/responsively hide on small screens if they add noise.

---

## 6. Spacing & vertical rhythm
| Token | Mobile | Tablet | Desktop |
|-------|--------|--------|---------|
| Section padding-Y | 56–64px | 72–88px | 96–120px |
| Hero padding-Y | 72–96px | 96–120px | 120–160px |
| Card padding | 20–24px | 24–28px | 28–32px |
| Heading→content gap | 28–32px | 36–40px | 40–48px |
Maintain consistent rhythm; don't let mobile sections collapse so tight they lose the "luxury space" feel.

---

## 7. Touch & interaction
- Min tap target **44×44px**; spacing ≥8px between targets.
- Hover-only affordances must have a touch/focus equivalent (e.g. caption reveal → always-visible on touch, or tap-to-open).
- Carousels/galleries: native swipe + visible controls + dots; momentum scroll for scheme row.
- Sticky mobile Donate bar (optional) on Donate page; never covers content or footer actions.
- Forms: correct `inputmode`/`type` (tel, email), large fields, labels always visible, errors inline, no zoom-trap (16px+ inputs).
- Disable custom hover transforms on coarse pointers (`@media (hover:hover)` gates lift/zoom).

---

## 8. Performance (responsive budget)
- LCP image (hero) priority-loaded, properly sized per tier; everything else lazy.
- Avoid loading desktop-weight imagery on mobile.
- Fonts: only used weights, `display:swap`, preconnect; subset Arabic separately.
- Motion disabled/simplified on reduced-motion and low-end (see animation doc).
- Target: mobile Lighthouse Perf ≥90, CLS <0.1, no layout shift from font swap (size-adjust fallbacks).

---

## 9. Responsive QA checklist
- [ ] No horizontal scroll at 320px.
- [ ] Nav → hamburger works, focus-trapped, scroll-locked, Esc closes.
- [ ] All asymmetric sections collapse in a sensible reading order.
- [ ] Faces not cropped out at any breakpoint.
- [ ] Tap targets ≥44px; hover features have touch equivalents.
- [ ] Type remains ≥16px for inputs; headings scale smoothly.
- [ ] Stats/cards reflow (4→2→1 etc.) without breaking rhythm.
- [ ] Footer accordion/stack correct on mobile.
- [ ] Tested at 320/375/768/1024/1280/1440.

*Responsive defined. Animation guidelines next.*
