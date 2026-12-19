# Design System Overview (V1 Identity)

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19  
> **Retained Baseline Spec:** [`Docs/DESIGN.md`](../DESIGN.md) | **Drift Report:** [`../09-Audit-Reports/DESIGN_AUDIT.md`](../09-Audit-Reports/DESIGN_AUDIT.md)

RadiantSkincare uses a custom, light, calming V1 design system built with **plain CSS + CSS Custom Properties** (`Frontend/src/styles/tokens.css` loaded before `Frontend/src/styles.css` in `Frontend/src/main.jsx:3-4`). No Tailwind CSS, Bootstrap, or CSS-in-JS framework is used.

## Design Pillars

- **Calm & Light Surfaces:** Pastel lavender (`#e6e6fa`), canvas (`#f7fafc`), soft pink (`#fff1f2`), and blush pink (`#fde2e4`) washes with elevated white rounded cards (`#ffffff`, `24px` radius).
- **Signature Accent Pair:** Primary purple (`#6b46c1`) and magenta/pink (`#ec4899`, `#a63b8f`, `#d53f8c`) — pill buttons use `--gradient-brand` (`135deg`, `#6b46c1` → `#a63b8f`).
- **Warm Geometric Typography:** Google Font **`Poppins`** (`400`, `500`, `600`, `700`, `display=swap`).
- **Bespoke SVG Iconography:** `BrandSparkle`, 36 stroke icons (`Icon`), and 8 cosmetic packaging illustrations (`ProductGlyph`) inside `Frontend/src/components/GlowIcon.jsx`.
- **Non-Medical Tone:** Friendly, reassuring, educational phrasing — no dark clinical/neon AI aesthetic.

## Authoritative Stylesheet Map

| Stylesheet | Lines | Scope |
|---|---|---|
| `Frontend/src/styles/tokens.css` | 133 | Colors, gradients, typography, spacing, radii, shadows, containers, transitions, z-index |
| `Frontend/src/styles.css` | 1,480 | Base reset, buttons, forms, cards, badges, chips, alerts, modals, spinners, navbar, footer, auth shell, reduced motion |
| `Frontend/src/components/HeroSection.css` | 1,237 | Landing page (`/`) hero, features, timeline, split preview, products, trust panel, CTA |
| `Frontend/src/components/AIConsultation.css` | 165 | `/ai-consultation` layout & aside cards |
| `Frontend/src/pages/ContentPages.css` | 570 | `/about` & `/products` shared shell, filters, catalog grid, CTA banner |
| `Frontend/src/pages/Dashboard.css` | 619 | `/dashboard` layout *(contains ~40 unused pre-refactor selectors — see `DESIGN_AUDIT.md`)* |
| `Frontend/src/pages/Login.css` | 4 | `.auth-card--login .alert` spacing override |
| `Frontend/src/pages/Profile.css` | 112 | `/profile` two-column grid & back link |
| `Frontend/src/components/RecommendationCard.css` | 174 | Task 03A suitability badges, 5-layer tags, conflict/notice boxes |
| `Frontend/src/pages/SkincarePlan.css` | 459 | Task 03B `/skincare-plan` (reused by Task 04B `/haircare-plan`) responsive grid, step disclosures, weather panel, education cards |
| `Frontend/src/pages/Haircare.css` | 279 | Task 04A `/haircare` education hub, profile form, guided assessment progress bar, category recommendation cards |

## Companion Design Docs

- [`BRAND_GUIDELINES.md`](./BRAND_GUIDELINES.md) · [`UI_UX_GUIDELINES.md`](./UI_UX_GUIDELINES.md) · [`COLOR_TYPOGRAPHY_SPACING.md`](./COLOR_TYPOGRAPHY_SPACING.md)
- [`COMPONENT_INVENTORY.md`](./COMPONENT_INVENTORY.md) · [`RESPONSIVE_DESIGN.md`](./RESPONSIVE_DESIGN.md) · [`ACCESSIBILITY_GUIDELINES.md`](./ACCESSIBILITY_GUIDELINES.md) · [`NAVIGATION_STRUCTURE.md`](./NAVIGATION_STRUCTURE.md)
