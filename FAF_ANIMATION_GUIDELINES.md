# FAF_ANIMATION_GUIDELINES.md
## Faizane Auliya Foundation — Motion & Animation Direction

**Phase:** 01 · **Date:** 2026-12-10 · Documentation only.

**Guiding principle:** *motion with restraint.* Animation serves storytelling, hierarchy, and feedback — never spectacle. The site should f.eel calm, confident, and premium. If in doubt, less.

---

## 1. Motion principles
1. **Purposeful** — every animation answers "what does this help the user understand?" (arrival, relationship, feedback, focus).
2. **Subtle & slow-ish** — short distances (8–24px), gentle easing; nothing bouncy or flashy. Luxury = understatement.
3. **Consistent** — shared durations and easings (tokens below) across all components.
4. **Accessible** — `prefers-reduced-motion: reduce` honored everywhere; content is fully usable with zero motion.
5. **Performant** — animate only `transform` and `opacity`; never layout-affecting properties. 60fps.
6. **No scroll-hijacking, no forced parallax, no autoplay audio/video** (brief mandate).

---

## 2. Motion tokens
```
--dur-fast: 160ms     // hovers, button press, small state
--dur-base: 280ms     // reveals, menu, modal
--dur-slow: 520ms     // hero/text reveal, large transitions
--ease-standard: cubic-bezier(.22,1,.36,1)   // most UI
--ease-emphasis: cubic-bezier(.16,1,.3,1)    // entrances, hero
--ease-out-soft: cubic-bezier(.33,1,.68,1)
stagger: 40–70ms between siblings (lists/cards)
reveal distance: 16–24px (Y) / 0.98→1 (scale)
```

---

## 3. Library strategy
| Library | Use for | Notes |
|---------|---------|-------|
| **Framer Motion** | Default for 95% — reveals, hover, menu, modal, stagger, layout, shared-element, `AnimatePresence` page/route transitions. | `useReducedMotion()` gates everything. Centralize in `components/motion/*`. |
| **GSAP** (+ ScrollTrigger) | Only complex timeline sequences that Framer handles poorly — e.g. a multi-step hero text+image choreography, SVG girih line-draw, a pinned impact-reveal (if truly warranted). | Add only if a specific effect needs it; don't default to it. Kill triggers on reduced-motion. |
| **Lenis** (smooth scroll) | Optional, only if it adds clear value. | Must remain accessible: preserve native keyboard scroll, anchor jumps, no inertia that breaks focus. Disable on reduced-motion & touch if it feels off. **Default recommendation: ship without Lenis unless review requests it.** |

---

## 4. Effect catalogue (what & how)

### 4.1 Page / route transitions
- Subtle cross-fade + 8px rise on route change via `AnimatePresence` (template.tsx wrapper). `--dur-base`.
- No full-screen wipe/curtain unless client specifically wants a signature loader (keep optional, fast <600ms).

### 4.2 Section reveal (on scroll into view)
- `opacity 0→1`, `y 20px→0`, `--dur-slow` `--ease-emphasis`, triggered once at ~15% in view (`whileInView`, `viewport={{ once:true, margin:"-10%" }}`).
- Children stagger 50ms for grids/lists.

### 4.3 Text reveal
- Headlines: line-by-line mask/clip rise (overflow-hidden lines, translateY 100%→0), `--dur-slow`. Use for hero H1/section H2 only — not body.
- Overlines: simple fade + slight letter-spacing settle.

### 4.4 Image reveal
- Clip/scale-in: image starts `scale 1.06` inside a mask that wipes open (or simple fade+scale→1), `--dur-slow`. One elegant reveal, not repeated zooming.

### 4.5 Buttons & links
- Hover: color shift `--dur-fast`; primary subtle `shadow` grow; link gold underline draws in from left.
- Press: `scale .98`, `--dur-fast`.
- Focus-visible: gold ring appears instantly (no delay — accessibility).

### 4.6 Cards
- Hover (pointer-fine only): `translateY(-4px)`, `shadow-sm→md`, inner image `scale 1.03`, border→gold-200. `--dur-base`.
- Tap (touch): quick press feedback, no persistent lift.

### 4.7 Stats / counters
- Count-up from 0 to real value on scroll-in, `--dur-slow`, ease-out, tabular nums (no layout shift). Reduced-motion: render final value immediately.

### 4.8 Navigation
- Sticky condense: height/logo size/shadow transition `--dur-base`.
- Dropdown: fade + 6px drop, `--dur-fast`.
- Mobile drawer: slide-in `--dur-base` `--ease-emphasis`; links stagger 30ms; backdrop fade. Hamburger↔X morph.

### 4.9 Modals / lightbox
- Backdrop fade; dialog `opacity+scale .98→1` `--dur-base`. Exit reverses. Focus moves in on open.

### 4.10 Decorative
- Girih texture: static (no spin). At most a very slow, optional opacity breathe on a single hero ornament — skip if it distracts.
- Gold star divider: may draw-in once via GSAP SVG stroke on first view (optional).

---

## 5. Reduced-motion contract
When `prefers-reduced-motion: reduce`:
- Disable all translate/scale/clip reveals → content appears at final state immediately (opacity may still fade ≤120ms, or none).
- Counters show final numbers instantly.
- Disable Lenis, parallax, hero choreography, stagger.
- Keep essential feedback (focus ring, pressed, error shake→replace with static highlight).
- Implement once in `motion/` wrappers (`useReducedMotion`) and a global CSS guard:
```css
@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;
    transition-duration:.001ms!important;scroll-behavior:auto!important}
}
```

---

## 6. Performance & implementation rules
- Only `transform`/`opacity`; promote with `will-change` sparingly, remove after.
- `viewport={{ once:true }}` so reveals don't re-fire on scroll-up (calmer + cheaper).
- Lazy-mount heavy motion (GSAP/ScrollTrigger) and tear down on unmount.
- No animation blocking LCP; hero text can reveal but hero image loads immediately.
- Respect battery/low-end: keep concurrent animations minimal.

---

## 7. Motion QA checklist
- [ ] `prefers-reduced-motion` fully honored (content usable, no motion).
- [ ] No scroll-hijack, no forced parallax, no autoplay audio.
- [ ] Only transform/opacity animated; 60fps on mid-range mobile.
- [ ] Reveals fire once; no jank on scroll-up.
- [ ] Focus states never delayed by animation.
- [ ] GSAP used only where justified; Lenis only if approved.
- [ ] Durations/easings come from tokens (no ad-hoc values).
- [ ] Counters have no layout shift (tabular nums).

*Animation defined. All six Phase-01 documents complete.*
