# FAF_DESIGN_SYSTEM.md
## Faizane Auliya Foundation — Design System, Tokens & Theme

**Phase:** 01 · **Date:** 2026-12-09 · Documentation only.

This file is the single source of truth for color, typography, spacing, grid, and the Tailwind/font configuration. All components and pages consume these tokens.

---

## SECTION 1 — Brand Color System

### 1.1 Core brand (given)
| Token | Hex | Role |
|-------|-----|------|
| Forest Green | `#123D32` | Primary — institution, trust, dark chapters |
| Muted Gold | `#D5AF70` | Secondary — refined accent only |
| Warm Ivory | `#F8F6EF` | Background — default canvas |
| Charcoal | `#222C29` | Main text |
| White | `#FFFFFF` | Pure surfaces, text on dark |

### 1.2 Primary palette — Forest Green scale
Derived around `#123D32`. Use 700 as the brand primary.
| Step | Hex | Usage |
|------|-----|-------|
| 50 | `#EAF1EE` | Tint wash, hover on ivory |
| 100 | `#CDDED7` | Subtle surface on dark-adjacent |
| 200 | `#9DBDB0` | Muted borders on green |
| 300 | `#6B9A88` | Decorative |
| 400 | `#3F7363` | Links on ivory (verify contrast), icons |
| 500 | `#1F5546` | Hover for primary buttons |
| 600 | `#17493C` | |
| **700** | **`#123D32`** | **Primary brand** (buttons, dark sections) |
| 800 | `#0D2E26` | Deep section bg, footer |
| 900 | `#081E19` | Deepest contrast |

### 1.3 Secondary palette — Muted Gold scale
Around `#D5AF70`. Accent discipline: strokes, labels, small marks — **not** large fills.
| Step | Hex | Usage |
|------|-----|-------|
| 50 | `#FBF6EC` | Faint gold wash |
| 100 | `#F3E7CF` | |
| 200 | `#E9D4A9` | Hairlines on ivory |
| 300 | `#DFC38C` | |
| **400** | **`#D5AF70`** | **Accent base** (labels, icon stroke, dividers) |
| 500 | `#C39A55` | Gold hover / focus ring |
| 600 | `#A67F3F` | Gold text on ivory (AA for large text) |
| 700 | `#846330` | Gold text that must pass AA on ivory for body |
| 800 | `#5E4722` | |
| 900 | `#3B2C15` | |

> **Contrast note:** `#D5AF70` on ivory fails AA for small text (~1.8:1). For gold *text*, use `gold-700/#846330`+ on ivory. `#D5AF70` is fine for large decorative text on dark green and for non-text strokes.

### 1.4 Neutral palette
| Step | Hex | Usage |
|------|-----|-------|
| 0 | `#FFFFFF` | White |
| 50 | `#F8F6EF` | Ivory (bg) |
| 100 | `#F1EEE4` | Raised ivory surface / cards on ivory |
| 200 | `#E5E1D4` | Borders, dividers on ivory |
| 300 | `#D2CCBC` | Disabled borders |
| 400 | `#A9A396` | Muted icons |
| 500 | `#807B70` | Caption text (AA on ivory) |
| 600 | `#5E5A52` | Secondary text |
| 700 | `#3E3B36` | Strong body |
| 800 | `#222C29` | Charcoal (main text) |
| 900 | `#161C1A` | Max contrast heading on ivory |

### 1.5 Semantic / text / surface / state tokens
| Semantic token | Value | Notes |
|----------------|-------|-------|
| `bg-canvas` | ivory-50 `#F8F6EF` | Page background |
| `bg-surface` | neutral-100 `#F1EEE4` | Cards on ivory |
| `bg-surface-raised` | white `#FFFFFF` | Modals, inputs |
| `bg-inverse` | green-700 `#123D32` | Dark chapter sections |
| `bg-inverse-deep` | green-800 `#0D2E26` | Footer |
| `text-primary` | charcoal `#222C29` | Body on ivory |
| `text-secondary` | neutral-600 `#5E5A52` | Supporting |
| `text-muted` | neutral-500 `#807B70` | Captions/labels |
| `text-on-dark` | ivory-50 `#F8F6EF` | Body on green |
| `text-on-dark-muted` | green-100 `#CDDED7` | Secondary on green |
| `text-accent` | gold-700 `#846330` | Gold text on ivory (AA) |
| `text-accent-on-dark` | gold-400 `#D5AF70` | Gold text/labels on green |
| `border-subtle` | neutral-200 `#E5E1D4` | Default border |
| `border-strong` | neutral-300 `#D2CCBC` | |
| `border-accent` | gold-400 `#D5AF70` | Hairline accents |
| `border-on-dark` | green-600 `#17493C` | Borders inside dark sections |
| `focus-ring` | gold-500 `#C39A55` | 2px ring + 2px offset |
| `success` | `#2E7D5B` | Green-leaning success |
| `success-bg` | `#E3F1EA` | |
| `error` | `#B23A3A` | Muted brick red (not alarmist) |
| `error-bg` | `#F7E7E5` | |
| `warning` | `#B8862F` | Amber-gold, distinct from brand gold |
| `info` | `#3F6E86` | Calm blue-slate |

### 1.6 Interaction states (rules)
- **Hover:** darken fills one step (e.g. green-700→green-500 is *lighter*; use green-600→green-800 for darken-on-hover — primary button hover = green-800). Links: gold underline grows in.
- **Active/pressed:** shift one more step + scale 0.98.
- **Focus-visible:** 2px `focus-ring` gold, 2px offset in canvas color. Always visible for keyboard.
- **Disabled:** neutral-300 border, neutral-400 text, no shadow, cursor not-allowed, 60% opacity max.
- **Selected:** gold-400 left border or gold-50 background wash.

### 1.7 Elevation / shadow (restrained, warm-tinted)
Shadows are soft and low — luxury minimalism avoids heavy drop shadows.
| Token | Value |
|-------|-------|
| `shadow-xs` | `0 1px 2px rgba(18,61,50,0.04)` |
| `shadow-sm` | `0 2px 8px rgba(18,61,50,0.06)` |
| `shadow-md` | `0 8px 24px rgba(18,61,50,0.08)` |
| `shadow-lg` | `0 18px 48px rgba(18,61,50,0.10)` |
| `shadow-gold-focus` | `0 0 0 2px #F8F6EF, 0 0 0 4px #C39A55` |

---

## SECTION 2 — Typography System

### 2.1 Families
- **Display / Headings:** `Playfair Display` (primary). `Cormorant Garamond` is an approved alternate for a lighter, more literary feel — pick ONE for the build; default = Playfair Display.
- **Body / UI:** `Inter`.
- **Arabic:** `Amiri` — only for Arabic script (Bismillah, du'a, scheme names in Arabic if used). Never for Latin text.
- Fallback stacks: `Playfair Display, "Times New Roman", serif` · `Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif` · `Amiri, "Noto Naskh Arabic", serif`.

### 2.2 Type scale (fluid, 1.25 major-third-ish, clamp-based)
Base body = 18px on desktop (editorial reading comfort), 16px mobile.

| Token | Font | Size (clamp) | Line-height | Tracking | Weight |
|-------|------|--------------|-------------|----------|--------|
| `display` | Playfair | `clamp(2.75rem, 1.6rem + 5.7vw, 5.5rem)` | 1.02 | -0.02em | 600 |
| `h1` | Playfair | `clamp(2.25rem, 1.5rem + 3.7vw, 4rem)` | 1.06 | -0.015em | 600 |
| `h2` | Playfair | `clamp(1.875rem, 1.4rem + 2.4vw, 3rem)` | 1.1 | -0.01em | 600 |
| `h3` | Playfair | `clamp(1.5rem, 1.25rem + 1.2vw, 2.125rem)` | 1.15 | -0.005em | 600 |
| `h4` | Playfair | `clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)` | 1.2 | 0 | 600 |
| `body-lg` | Inter | `clamp(1.125rem, 1.05rem + 0.4vw, 1.25rem)` | 1.65 | 0 | 400 |
| `body` | Inter | `1.125rem` (1rem mobile) | 1.7 | 0 | 400 |
| `body-sm` | Inter | `0.9375rem` | 1.6 | 0 | 400 |
| `caption` | Inter | `0.8125rem` | 1.5 | 0.01em | 400 |
| `label` | Inter | `0.75rem` | 1.4 | 0.14em (UPPERCASE) | 600 |
| `nav` | Inter | `0.9375rem` | 1 | 0.02em | 500 |
| `overline` | Inter | `0.75rem` | 1.4 | 0.18em (UPPERCASE) | 600 |
| `button` | Inter | `0.9375rem` | 1 | 0.03em | 600 |
| `arabic` | Amiri | contextual, +0.1em size vs Latin | 1.9 | 0 | 400/700 |

### 2.3 Rules
- **Overline** (gold, uppercase, tracked) sits above section H2s — the signature rhythm.
- Headings use `text-wrap: balance`; body uses `text-wrap: pretty`.
- Body measure: **60–75ch** max width.
- Numerals in stat blocks: Playfair, `font-variant-numeric: lining-nums tabular-nums`.
- Never set Inter above ~`h4` size; large type is always serif.
- Letter-spacing is negative for big serif, positive for small uppercase Inter.

---

## SECTION 3 — Design Grid & Spacing

### 3.1 Containers
| Token | Value |
|-------|-------|
| `container-max` | 1280px (standard content) |
| `container-wide` | 1440px (hero / full-bleed editorial) |
| `container-narrow` | 760px (long-form reading, article measure) |
| Side gutter (mobile) | 20px |
| Side gutter (tablet) | 32px |
| Side gutter (desktop) | 48px → 64px at ≥1440 |

### 3.2 Grid
- **12 columns** on desktop/tablet; **4 columns** on mobile.
- Gutter: 24px desktop, 20px tablet, 16px mobile.
- Asymmetric patterns are encouraged (e.g. 5/7, 7/5, 4/8 splits) — see wireframes.

### 3.3 Spacing scale (4px base)
`0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120, 160` (px).
Mapped to Tailwind `space`/`gap`: 0.5=2, 1=4, 2=8, 3=12, 4=16, 5=20, 6=24, 8=32, 10=40, 12=48, 16=64, 20=80, 24=96, 30=120, 40=160.

### 3.4 Section rhythm (vertical)
| Context | Desktop | Mobile |
|---------|---------|--------|
| Section padding-Y (standard) | 96–120px | 56–64px |
| Section padding-Y (hero) | 120–160px | 72–96px |
| Gap between heading block and content | 40–48px | 28–32px |
| Card internal padding | 28–32px | 20–24px |

### 3.5 Radii & borders
| Token | Value |
|-------|-------|
| `radius-sm` | 6px (inputs, chips) |
| `radius-md` | 12px (buttons, small cards) |
| `radius-lg` | 20px (cards, media) |
| `radius-xl` | 28px (feature panels) |
| `radius-full` | 9999px (pills, avatars) |
| Hairline | 1px `border-subtle`; accent hairline 1px `border-accent` |

### 3.6 Breakpoints
| Name | Range | Tailwind |
|------|-------|----------|
| Mobile | 320–767 | (base) |
| Tablet | 768–1023 | `md` (768) |
| Desktop | 1024–1439 | `lg` (1024), `xl` (1280) |
| Large | 1440+ | `2xl` (1440) |

---

## SECTION 4 — Design Tokens (global, framework-agnostic)

```css
:root {
  /* brand */
  --faf-green: #123D32;      --faf-green-500:#1F5546; --faf-green-600:#17493C;
  --faf-green-700:#123D32;   --faf-green-800:#0D2E26; --faf-green-900:#081E19;
  --faf-green-50:#EAF1EE;    --faf-green-100:#CDDED7; --faf-green-400:#3F7363;
  --faf-gold:#D5AF70;        --faf-gold-500:#C39A55;  --faf-gold-600:#A67F3F;
  --faf-gold-700:#846330;    --faf-gold-200:#E9D4A9;  --faf-gold-50:#FBF6EC;
  --faf-ivory:#F8F6EF;       --faf-charcoal:#222C29;  --faf-white:#FFFFFF;
  /* neutrals */
  --n-100:#F1EEE4; --n-200:#E5E1D4; --n-300:#D2CCBC; --n-400:#A9A396;
  --n-500:#807B70; --n-600:#5E5A52; --n-700:#3E3B36; --n-900:#161C1A;
  /* semantic */
  --bg-canvas:var(--faf-ivory); --bg-surface:var(--n-100); --bg-raised:#fff;
  --bg-inverse:var(--faf-green-700); --bg-inverse-deep:var(--faf-green-800);
  --text-primary:var(--faf-charcoal); --text-secondary:var(--n-600);
  --text-muted:var(--n-500); --text-on-dark:var(--faf-ivory);
  --text-accent:var(--faf-gold-700); --text-accent-dark:var(--faf-gold);
  --border-subtle:var(--n-200); --border-accent:var(--faf-gold);
  --focus-ring:var(--faf-gold-500);
  --success:#2E7D5B; --error:#B23A3A; --warning:#B8862F; --info:#3F6E86;
  /* elevation */
  --shadow-sm:0 2px 8px rgba(18,61,50,.06);
  --shadow-md:0 8px 24px rgba(18,61,50,.08);
  --shadow-lg:0 18px 48px rgba(18,61,50,.10);
  /* radius */
  --r-sm:6px; --r-md:12px; --r-lg:20px; --r-xl:28px; --r-full:9999px;
  /* motion */
  --ease-standard:cubic-bezier(.22,1,.36,1);
  --ease-emphasis:cubic-bezier(.16,1,.3,1);
  --dur-fast:160ms; --dur-base:280ms; --dur-slow:520ms;
}
```

---

## SECTION 5 — Tailwind Theme Recommendation

> Target Tailwind v3.4+ (or v4 `@theme`). Below is the v3 `tailwind.config.ts` `theme.extend` shape to be implemented in Phase 2 — **not applied now.**

```ts
// tailwind.config.ts (RECOMMENDATION — do not create yet)
import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./content/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "20px", md: "32px", lg: "48px", "2xl": "64px" },
      screens: { "2xl": "1280px" } },
    extend: {
      colors: {
        green: { 50:"#EAF1EE",100:"#CDDED7",200:"#9DBDB0",300:"#6B9A88",400:"#3F7363",
                 500:"#1F5546",600:"#17493C",700:"#123D32",800:"#0D2E26",900:"#081E19",
                 DEFAULT:"#123D32" },
        gold:  { 50:"#FBF6EC",100:"#F3E7CF",200:"#E9D4A9",300:"#DFC38C",400:"#D5AF70",
                 500:"#C39A55",600:"#A67F3F",700:"#846330",800:"#5E4722",900:"#3B2C15",
                 DEFAULT:"#D5AF70" },
        ivory: "#F8F6EF",
        charcoal: "#222C29",
        neutral: { 100:"#F1EEE4",200:"#E5E1D4",300:"#D2CCBC",400:"#A9A396",
                   500:"#807B70",600:"#5E5A52",700:"#3E3B36",900:"#161C1A" },
        success:"#2E7D5B", error:"#B23A3A", warning:"#B8862F", info:"#3F6E86",
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        arabic: ["var(--font-amiri)", "serif"],
      },
      fontSize: {
        display: ["clamp(2.75rem,1.6rem + 5.7vw,5.5rem)", { lineHeight:"1.02", letterSpacing:"-0.02em" }],
        h1: ["clamp(2.25rem,1.5rem + 3.7vw,4rem)", { lineHeight:"1.06", letterSpacing:"-0.015em" }],
        h2: ["clamp(1.875rem,1.4rem + 2.4vw,3rem)", { lineHeight:"1.1", letterSpacing:"-0.01em" }],
        h3: ["clamp(1.5rem,1.25rem + 1.2vw,2.125rem)", { lineHeight:"1.15" }],
        h4: ["clamp(1.25rem,1.1rem + 0.6vw,1.5rem)", { lineHeight:"1.2" }],
        "body-lg": ["clamp(1.125rem,1.05rem + 0.4vw,1.25rem)", { lineHeight:"1.65" }],
        body: ["1.125rem", { lineHeight:"1.7" }],
        "body-sm": ["0.9375rem", { lineHeight:"1.6" }],
        caption: ["0.8125rem", { lineHeight:"1.5", letterSpacing:"0.01em" }],
        overline: ["0.75rem", { lineHeight:"1.4", letterSpacing:"0.18em" }],
      },
      maxWidth: { content:"1280px", wide:"1440px", narrow:"760px", measure:"72ch" },
      borderRadius: { sm:"6px", md:"12px", lg:"20px", xl:"28px" },
      boxShadow: {
        sm:"0 2px 8px rgba(18,61,50,.06)", md:"0 8px 24px rgba(18,61,50,.08)",
        lg:"0 18px 48px rgba(18,61,50,.10)",
      },
      transitionTimingFunction: { standard:"cubic-bezier(.22,1,.36,1)", emphasis:"cubic-bezier(.16,1,.3,1)" },
      spacing: { 18:"4.5rem", 30:"7.5rem", 40:"10rem" },
    },
  },
  plugins: [require("@tailwindcss/typography"), require("@tailwindcss/forms")],
} satisfies Config;
```

---

## SECTION 6 — Font Configuration (Next.js `next/font`)

```ts
// app/fonts.ts (RECOMMENDATION — do not create yet)
import { Playfair_Display, Inter, Amiri } from "next/font/google";

export const playfair = Playfair_Display({
  subsets: ["latin"], weight: ["500","600","700"],
  variable: "--font-playfair", display: "swap",
});
export const inter = Inter({
  subsets: ["latin"], weight: ["400","500","600","700"],
  variable: "--font-inter", display: "swap",
});
export const amiri = Amiri({
  subsets: ["arabic"], weight: ["400","700"],
  variable: "--font-amiri", display: "swap",
});
// root layout: <html className={`${playfair.variable} ${inter.variable} ${amiri.variable}`}>
```
> If Cormorant Garamond is chosen over Playfair, swap the import and `--font-playfair` → `--font-display`. Only load weights used to keep payload small.

---

## SECTION 7 — Iconography
- **Lucide React** exclusively. Stroke width 1.5–1.75 for editorial feel. Default size 20/24.
- Icon color: inherits text color; gold stroke reserved for accent/decorative icons.
- No filled/duotone icon mixing — consistent outline style sitewide.

---

## SECTION 8 — Islamic Geometry Motif (asset spec)
- One master SVG: an **8-point interlaced star / girih tessellation**, single-color, used at low opacity.
- Variants: (a) seamless tile for section background texture (~6–10% opacity gold or green), (b) a single star as a divider/bullet mark, (c) a thin corner ornament for feature panels.
- Delivered as inline SVG React components (`<StarMotif/>`, `<GirihTexture/>`) in Phase 2. Never raster.

---

*Tokens defined. Component specifications next.*
