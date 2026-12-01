# BA ĐÌNH — Architectural Grooming Studio Web UI

An editorial luxury barbershop web experience built with **Next.js 16 (App Router + Cache Components)**, **React 19**, **Tailwind CSS v4**, **Three.js (`r160`)**, **Lenis**, and the **Web Animations API (WAAPI)**.

The UI pairs a **pinned, refractive 3D glass water spray bottle** on the homepage with a **persistent floating pill navbar** and a **mechanical "precision barber" motion system** across every inner route—engineered for `60fps` compositor smoothness, WCAG AA contrast, progressive enhancement, and instant white-label brand customization.

---

## Table of Contents

1. [Visual & Brand Design System](#1-visual--brand-design-system)
2. [Pages & UI Architecture](#2-pages--ui-architecture)
3. [Homepage 3D WebGL Experience (`/`)](#3-homepage-3d-webgl-experience-)
4. [Persistent Sticky Floating Pill Navbar](#4-persistent-sticky-floating-pill-navbar)
5. [V3 Signature Barber Motion System (Inner Pages)](#5-v3-signature-barber-motion-system-inner-pages)
6. [Accessibility, Progressive Enhancement & Performance](#6-accessibility-progressive-enhancement--performance)
7. [Project Structure](#7-project-structure)
8. [White-Label Brand Customization](#8-white-label-brand-customization)
9. [Getting Started & Commands](#9-getting-started--commands)

---

## 1. Visual & Brand Design System

Defined in `src/app/globals.css` using a three-layer CSS custom-property architecture (**Primitive → Semantic → Component tokens**) mapped into Tailwind v4 via `@theme inline`:

### Colour Palette
| Role | Token | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| **Canvas (Dark)** | `--surface-canvas` / `bg-obsidian` | `#0A0A0A` | Primary studio canvas, shear curtains, dark cards |
| **Elevated Surface** | `--surface-elevated` / `bg-surface` | `#141414` | Service rows, barber cards, booking form surface |
| **Editorial Light** | `--surface-light` / `bg-alabaster` | `#F5F5F5` | High-contrast manifesto, membership club & FAQ strips |
| **Brand Accent** | `--accent-primary` / `text-ember` | `#FF5500` | Primary CTAs, active underlines, razor lines, crosshairs |
| **Accent Hover** | `--accent-hover` / `bg-ember-hover` | `#E04800` | Interactive button hover state |
| **Primary Ink** | `--ink-primary` / `text-ink` | `#FFFFFF` | Display headlines and primary copy on obsidian |
| **Muted Ink** | `--ink-muted` / `text-muted` | `#A3A3A3` | Metadata, eyebrows, secondary body copy |
| **Hairline Rule** | `--border-hairline` / `border-hairline` | `#262626` | Architectural 1px grid borders and section dividers |

### Typography (`next/font/google` with Latin + Vietnamese subsets)
- **Display (`--font-oswald` / `font-display`):** *Oswald* (`500`, `600`, `700`) — Tight, uppercase architectural headlines, giant hero display words (`BA` / `ĐÌNH`), prices, and CTAs.
- **Body (`--font-jakarta` / `font-sans`):** *Plus Jakarta Sans* (`400`–`700`) — Clean, legible editorial paragraphs, navigation items, and form controls.
- **Technical Mono (`--font-jetbrains` / `font-mono`):** *JetBrains Mono* (`400`–`600`) — Section indices (`01 // HAIRCUTS`), coordinates, chair durations (`45 MIN`), and tabular price numerals.

---

## 2. Pages & UI Architecture

| Route | View | Key UI Modules |
| :--- | :--- | :--- |
| `/` | **Home (3D Stage)** | `PinnedBottleExperience` — 4 full-viewport scroll planes behind a refractive 3D barber spray bottle, `BA` ↔ `ĐÌNH` S-bend liquid shader wipe, floating grooming tools, and WebGL-free static fallback. |
| `/services` | **Services & Prices** | `ServicesHeader`, interactive `ServiceMenuTabs` (`All`, `Haircuts`, `Beard & Shave`, `VIP Packages`, `Add-Ons`), `#memberships` (`MembershipTiers` — *Cadence Pass* & *Unlimited Ember Club*), `ConversionBanner`. |
| `/about` | **Our Story & Roster** | `BrandStorySplit` (editorial narrative + monochrome studio triad + scroll-scrubbed House Credo), `MasterBarbersGrid` (4 senior barbers with specialty hover overlays & direct chair links), `StandardsPillars` (clinical hygiene benchmarks). |
| `/contact` | **Book & Find Us** | `BookingForm` (URL query prefill `?service=...&barber=...`, real-time validation, time-slot radio pills, instant `BE-XXXX` confirmation pass), `LocationHoursCard` (live "today" schedule indicator + dark vector SoHo street map), `FaqAccordion`. |

---

## 3. Homepage 3D WebGL Experience (`/`)

Implemented in `src/components/home/PinnedBottleExperience.tsx` + `src/components/home/bottleProceduralAssets.ts`:

- **Refractive 3D Barber Water Spray Bottle:** Custom `LatheGeometry` clear glass body, `55%` transmissive water volume (`ior: 1.33`, Fresnel rim glow), two-part axial dip tube, grooved brushed-brass collar, stem, domed pump head, side mist nozzle, and curved alpha-mapped `MIST` / `COOL` label.
- **True Optical Refraction:** Four full-screen canvas-rendered typographic planes (`z = -1100`) and floating barber tools (shears, comb, clipper, hair clippings at `z = -1092`) scroll behind the bottle and refract upside-down through the water volume, while solid `#FF5500` headlines and `BOOK NOW` pills sit in the DOM layer in front.
- **Dual-State Hero Liquid Wipe (`BA` ↔ `ĐÌNH`):** Auto-switches every `4s` at the top of the page (or on click), sliding the bottle out/in while a custom GLSL S-bend shader (`pw` wipe) warps the giant display typography and morphs the studio palette between `#0A0A0A` and `#FF5500`.
- **Resilient Fallbacks:** Includes procedural canvas fallbacks if texture sheets are absent and automatically renders a complete static editorial homepage (`HeroBanner`, `SignatureServices`, `CraftPinnedStats`, `LookbookSlider`, `ConversionBanner`) if WebGL is unavailable.

---

## 4. Persistent Sticky Floating Pill Navbar

Implemented in `src/components/layout/Navbar.tsx` and `src/components/layout/NavActiveLinks.tsx`:

- **Single Persistent Shell:** Mounted once in `src/app/layout.tsx` (`position: fixed`, `top: 16px`, `width: min(1120px, 100% - 32px)`, `height: 64px` desktop / `56px` mobile, `border-radius: 999px`, `z-index: 80`). Never unmounts or flashes during client-side route transitions.
- **Zero Layout Shift:** Inner pages render an invisible `80px` (`h-20`) in-flow spacer via `SubpageChrome.tsx` while `/` overlays Hero Section 0 (`0px` spacer). Anchor links use matching `88px` desktop / `80px` mobile `scroll-padding-top` and Lenis offsets.
- **Opacity-Only Two-State Scroll Surface (`>24px` / `<8px` Hysteresis):** Driven by shared Lenis callbacks + top-of-page `IntersectionObserver` sentinels (zero `window` scroll listeners). Crossfades frosted glass (`--nav-bg-top`) to solid obsidian (`--nav-bg-scrolled`) and low/elevated shadows purely via `opacity` (`320ms`) with a `0.985` scale settle and an inner-page bottom `2px` `#FF5500` scroll-depth hairline.
- **Gliding Hover Capsule & Scroll-Spy Underline:**
  - *Hover Capsule:* Appears in place on cold entry (`160ms` fade), glides across links in `240ms` when warm, and holds an `80ms` grace window on exit so crossing link gaps never flickers.
  - *Active Underline:* `2px` `#FF5500` bar glides across routes (`280ms --ease-expo`) and scroll-spies `#memberships` (`Prices`) on `/services` and `#location` (`Find Us`) on `/contact`.
- **Mobile Rounded Card Menu (`<820px`):** Morphing two-line → `X` button (`44×44px`) opens a `24px`-radius card `8px` below the pill via `clip-path: inset(0 0 100% 0 round 24px -> 0)` (`280ms`) with `45ms` mask-staggered links, `Escape` / backdrop close, focus restoration, and scrollbar-compensated scroll lock.

---

## 5. V3 Signature Barber Motion System (Inner Pages)

Centralized across `src/styles/inner-animations.css`, `src/components/providers/InnerAnimationsProvider.tsx`, `src/lib/inner-scroll-engine.ts`, and `src/lib/text-splitter.ts`:

1. **The Shear (Route Curtains + Destination Stamp):** Navigating to any inner page closes top and bottom obsidian blades (`380ms`) to a `2px` `#FF5500` seam, stamps the destination title (`SERVICES`, `OUR STORY`, `PRICES`, `FIND US`, `BOOK CHAIR` — `260ms` entrance + `480ms` readable hold), and shears open (`560ms --ease-expo`) underneath the persistent pill navbar. Supports mid-flight `AbortController` interruption and a `4.0s` safety watchdog.
2. **The Lock-In:**
   - **Split-Razor `<h1>`:** Top and bottom `clip-path` `aria-hidden` clones slide `±48px -> 0` (`820ms --ease-expo`) across a flashing `1.5px` `#FF5500` seam, then cleanly unmount so screen readers read the real `<h1>` once.
   - **Registration Crosshairs:** `8px` `#FF5500` L-corner ticks snap onto featured cards (`≤3` per page) and tighten on hover.
   - **Two-Stage Photo Flash-Wipe:** Hero studio and lead barber portraits sweep a `#FF5500` block across (`850ms --ease-expo`) while settling image scale `1.10 -> 1.0` after `img.decode()`; sibling photos in the same viewport use a quiet `90ms`-staggered `clip-path` uncover.
3. **The Mask Reveal:** Post-`document.fonts.ready` visual line wrapper (`[data-split-lines]`) with `150ms` debounced horizontal-resize re-splitting, plus `60ms`-offset name/price masks.
4. **Batched Single-Loop Scroll Effects (`inner-scroll-engine.ts`):** One `IntersectionObserver`-gated `requestAnimationFrame` read/write pass drives `±0.9deg` lerped velocity skew on service rows, `±24px` internal photo parallax, opposing ghost watermarks (`CRAFT`, `PRECISION`, `GROOMING` inside `contain: paint; overflow: clip`), lead barber warm sepia-bronze razor colour sweep, House Credo word-opacity scrub (`0.35 -> 1.0`), hygiene razor progress rail, and `1200ms --ease-expo` tabular count-ups.
5. **Tactile Booking Form Micro-Interactions:** `220ms` draw-in `#FF5500` focus razor line, `300ms` SVG `stroke-dashoffset` valid checkmarks, `2`-cycle `3px` invalid field shake, in-place spinner → `400ms` stroke-draw check → mask-revealed confirmation pass, and a `2`-pulse client-detected "today" dot in weekly studio hours.

---

## 6. Accessibility, Progressive Enhancement & Performance

- **No-JS & Hydration Safety:** Initial hidden reveal states are staged post-hydration via paused WAAPI animations (never plain `opacity: 0` CSS and never mutating SSR attributes during hydration), backed by a `2.6s` visibility failsafe so content is never stranded invisible.
- **`prefers-reduced-motion: reduce`:** Disables first-load drops, scale/skew/parallax/tilt transforms, shear curtains, and count-ups; collapses capsule/underline moves and mobile menu toggles into calm `≤120ms` opacity fades.
- **Touch & Keyboard Ergonomics:** Hover effects are gated behind `@media (hover: hover) and (pointer: fine)`; all interactive controls maintain `>=44px` tap targets, `:active` press feedback, skip-to-content navigation, and `2px` `#FF5500` `:focus-visible` rings.
- **Compositor Discipline:** Animates only `transform`, `opacity`, and bounded `clip-path`; caps concurrent WAAPI reveals at `12`; applies `will-change` transiently only during active animations; and sleeps the scroll `rAF` loop (`0` frames) whenever Lenis velocity settles to rest.

---

## 7. Project Structure

```text
src/
├── app/
│   ├── layout.tsx                 # Persistent <Navbar />, <SubpageChrome>, fonts & providers
│   ├── globals.css                # 3-layer design tokens, pill surface vars & Tailwind v4 @theme
│   ├── page.tsx                   # `/` Homepage entry (PinnedBottleExperience)
│   ├── services/page.tsx          # `/services` & `#memberships` (Prices)
│   ├── about/page.tsx             # `/about` Our Story, Master Barbers & Hygiene Standards
│   └── contact/page.tsx           # `/contact` Chair Booking, Location/Hours & FAQ
├── components/
│   ├── home/                      # PinnedBottleExperience, bottleProceduralAssets & static fallbacks
│   ├── layout/                    # Navbar (floating pill), NavActiveLinks, Footer, SubpageChrome
│   ├── providers/                 # SmoothScrollProvider (Lenis) & InnerAnimationsProvider (V3 motion)
│   ├── services/                  # ServicesHeader, ServiceMenuTabs, MembershipTiers
│   ├── about/                     # BrandStorySplit, MasterBarbersGrid, StandardsPillars
│   ├── contact/                   # BookingForm, LocationHoursCard, FaqAccordion
│   └── ui/                        # ButtonLink (magnetic CTA), SectionHeading, Icons
├── config/
│   └── brand.ts                   # Single-source white-label studio config (name, hours, links, stats)
├── data/
│   ├── services.ts                # Categorized chair menu & membership tiers
│   ├── barbers.ts                 # Master barber roster & hygiene pillars
│   └── faqs.ts                    # Concierge & studio etiquette FAQs
├── lib/
│   ├── lenis-store.ts             # Shared home & inner Lenis instance pub/sub store
│   ├── inner-scroll-engine.ts     # Batched read/write rAF scroll engine (skew, parallax, sweeps)
│   ├── text-splitter.ts           # Font-ready line splitter, credo word wrapper & Split-Razor H1
│   └── gsap.ts                    # GSAP + ScrollTrigger registration
└── styles/
    └── inner-animations.css       # Pill navbar layers, shear curtains, crosshairs & V3 motion tokens
```

---

## 8. White-Label Brand Customization

All studio identity strings, wordmark parts, contact details, coordinates, opening hours, and navigation labels live in one file: **`src/config/brand.ts`**.

Updating `BRAND.name`, `BRAND.wordmarkPrimary`, `BRAND.wordmarkSecondary`, `BRAND.address`, or `BRAND.hours` automatically propagates across:
- Page `<title>` templates and SEO metadata
- The floating pill navbar wordmark, mobile menu, and footer colophon
- Dynamic procedural 3D spray-bottle labels (`bottleProceduralAssets.ts`)
- Studio coordinates, hours schedule, and booking confirmation passes

---

## 9. Getting Started & Commands

### Prerequisites
- **Node.js** `>= 20`
- **pnpm** `>= 9` (`pnpm@12.23.0` configured in `package.json`)

### Install & Run Development Server
```bash
pnpm install
pnpm dev
```
Open `http://localhost:3000` in your browser.

### Lint & Production Build
```bash
# Run ESLint (React 19 + Next.js 16 rules)
pnpm lint

# Build optimized production bundle & prerender static routes
pnpm build

# Start production server
pnpm start
```
