# BLADE & EMBER — Brand Identity & Design Guidelines

## 1. Brand Positioning & Voice
- **Brand Name:** BLADE & EMBER *(centralized in `src/config/brand.ts` for one-line white-label swapping)*
- **Tagline:** *Precision Architecture for Modern Grooming.*
- **Archetype:** The Master Craftsman — unhurried, razor-sharp, architectural, tactile.
- **Voice Pillars:**
  1. **Direct & Editorial:** Short declarative headlines, active verbs, zero generic salon clichés.
  2. **Technical Authority:** Reference blade geometry, Japanese cobalt-steel shears, grain mapping, and multi-towel botanical steam rituals.
  3. **Respect for Time:** Transparent pricing, exact chair durations, and zero rushed 15-minute slots.

## 2. Color System (Orange, Obsidian & Alabaster)
- **Signal Orange (`#FF5500` / Hover `#E04800`):** Reserved strictly for primary CTAs, active route/tab indicators, tabular price highlights, and 1px/2px kinetic graphic accents.
- **Obsidian Canvas (`#0A0A0A`):** Primary dark editorial background.
- **Elevated Obsidian (`#141414`):** Cards, modals, inputs, and secondary panels.
- **Hairline Border (`#262626`):** Crisp `1px` structural grid lines and card dividers.
- **Alabaster Light (`#F5F5F5` with `#0A0A0A` ink):** High-contrast editorial pattern-break sections.
- **Pure White (`#FFFFFF`) & Muted Silver (`#A3A3A3`):** Primary and metadata typography on dark surfaces (WCAG AA/AAA verified).

## 3. Typography System
- **Display (`Oswald`, 500–700):** Condensed architectural uppercase headlines with tight tracking (`-0.02em`) and compact leading (`0.92`–`1.05`).
- **Body (`Plus Jakarta Sans`, 400–700):** Clean geometric sans-serif for service descriptions, editorial stories, and form controls (`16px` minimum body copy).
- **Technical Mono (`JetBrains Mono`, 400–600):** Tabular numerals (`tabular-nums`) for prices, chair durations, index numbers (`01 // 04`), and booking reference codes.

## 4. Motion & Accessibility Principles
- All animations run inside `"use client"` components via `useGSAP()` with scoped refs and automatic `ScrollTrigger` cleanup.
- GPU-only properties (`transform`, `opacity`, `clip-path`).
- Full `prefers-reduced-motion: reduce` support via `gsap.matchMedia()`.
