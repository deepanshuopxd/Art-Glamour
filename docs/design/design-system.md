# Design System — Art Glamour

> **Document Status:** Phase 01 — Implemented Directly in `apps/web/src/styles/tokens.css` & `tailwind.config.ts`  
> **Last Updated:** 2026-12-14

---

## 1. Visual Direction & Resin Color Story

Art Glamour's visual identity combines **Warm Resin Cream**, **Pure Gloss White**, and **Amber Resin Orange**—directly inspired by the real handmade resin crafts found in `Assests/`:
- **Milky Cream & Ivory Resin Bases** (observed in the Shiva home nameplate `1000158087.jpg`, Ganesha ring platter `1000158086.jpg`, and Pooja thali `1000158088.jpg`)
- **Clear Gloss White Highlights** (specular resin shine and linen backdrops)
- **Translucent Amber & Tangerine Resin Tones** (observed in the amber gold-flake bangles `1000158084.jpg`, orange-amber crystal ring in `1000158088.jpg`, and warm peach nameplate `1000158083.jpg`)
- **Champagne Gold Leaf Accents** (present across every handmade piece and the gold `AG` mandala crest in `1000158026.jpg`)

---

## 2. Color Palette Tokens

| Token Name | Hex | Role & Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FFFDF9` | Pure warm gloss white — primary page background |
| `--bg-cream` | `#FAF3E8` | Warm resin cream — storytelling bands, secondary surfaces, footer |
| `--bg-cream-deep` | `#F2E3CD` | Soft honey-cream — hover states, callout containers, badges |
| `--surface-card` | `#FFFFFF` | Elevated product & dashboard cards with subtle warm border |
| `--accent-orange` | `#BF5012` | Primary Brand Amber-Orange — primary CTAs, active indicators (4.81:1 WCAG AA contrast with white) |
| `--accent-orange-bright` | `#E0742B` | Luminous tangerine-amber — decorative highlights, gradients, warm accents |
| `--accent-orange-hover` | `#9F400C` | Deep terracotta-amber — button hover/active & strong emphasis |
| `--accent-apricot` | `#FCEADF` | Translucent peach-orange wash — subtle status pills & highlights |
| `--accent-gold` | `#C89B3C` | Champagne gold foil — thin luxury hairlines, crest trim, star ratings |
| `--ink-primary` | `#241C16` | Deep warm espresso charcoal — headings & body copy (high contrast on cream/white) |
| `--ink-secondary` | `#5C4D42` | Warm walnut taupe — captions, metadata, form labels |
| `--border-warm` | `#E8D8C3` | Subtle cream border for cards, tables, and form inputs |
| `--status-success` | `#2E7D4F` | Verified / Delivered / Approved |
| `--status-warning` | `#C97A16` | Pending / In Production |
| `--status-danger` | `#B83B2E` | Error / Rejected / Out of Stock |

### Light & Dark Theme Switcher (`ThemeProvider` + `ThemeToggle`)
- **Light Mode (Default):** Warm Gloss White (`#FFFDF9`), Resin Cream (`#FAF3E8`), Amber Orange (`#BF5012`).
- **Dark Mode (`html.dark`):** Deep Velvet Onyx (`#0B0A0D`), Elevated Obsidian (`#131116` / `#17141B`), Radiant Amber Text (`#FF9852`), Champagne Gold (`#E7C16B`), and Warm Silk Cream Ink (`#FAF6EF`), toggled from the header and persisted in `localStorage`.

> **Accessibility Rule:** All body text on `#FFFDF9` or `#FAF3E8` uses `#241C16` or `#5C4D42` (>7:1 / >4.5:1 contrast). White text on primary orange CTAs uses `#B85318` or dark-enough amber `#C85A17` / `#D96B27` checked against WCAG AA contrast guidelines (`>= 4.5:1` for small button text or `#241C16` on light apricot pills).

---

## 3. Logo Treatment (`1000158026.jpg`)

- The existing brand logo features a gold-embossed mandala crest with intertwined `AG` monogram, butterfly, resin droplets, and *"ART GLAMOUR — Crafting Memories in Resin"* on a solid black circular seal.
- On our **Orange + White + Cream** layout, placing a harsh square black box would clash. Therefore:
  - Render the crest inside a **refined circular medallion badge** bordered by `--accent-gold` (`#C89B3C`) and a subtle warm cream outer ring in the navbar/hero/footer, OR provide an SVG/transparent gold-on-espresso companion wordmark alongside the original circular seal so the brand mark looks intentional and premium.

---

## 4. Typography System

- **Display / Editorial Headings:** `Cormorant Garamond` or `Playfair Display` (serif conveying luxury craftsmanship, wedding heritage, and bespoke artistry).
- **UI & Body Text:** `Plus Jakarta Sans` or `DM Sans` (clean, legible modern sans-serif for navigation, product specs, prices, forms, and admin tables).
- **Monospace (Order IDs / SKUs / Timestamps):** `JetBrains Mono` (`tabular-nums` for order numbers and currency alignment).

### Scale Targets
- Hero Display: `clamp(2.25rem, 4.5vw, 4rem)` (`font-weight: 600`, tight leading `1.1`)
- Section Heading (`h2`): `clamp(1.75rem, 3vw, 2.5rem)`
- Product Title (`h3`/card): `1.125rem` – `1.25rem`
- Body Copy: `1rem` (`16px`, line-height `1.65`)
- Price Display: `1.125rem` – `1.5rem`, `font-weight: 600`, `tabular-nums`
- Micro Labels / Badges: `0.75rem` uppercase tracking `0.08em`

---

## 5. Spacing, Radii & Elevation

- **Spacing Scale:** `4px` base grid (`4, 8, 12, 16, 24, 32, 48, 64, 96, 128`).
- **Border Radius:**
  - Cards & media containers: `16px` (`rounded-2xl`) — soft resin-molded edge feel
  - Buttons & inputs: `10px` (`rounded-xl`) or pill (`9999px`) for editorial CTAs
  - Modals & drawers: `20px`
- **Elevation:** Soft warm ambient shadows (`0 10px 30px -12px rgba(36, 28, 22, 0.08)`) rather than cold gray drop shadows.
