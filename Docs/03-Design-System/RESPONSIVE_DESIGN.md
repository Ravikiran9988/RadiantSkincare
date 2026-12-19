# Responsive Design Specification

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

Breakpoints are currently written as literal pixel values in CSS (no breakpoint tokens exist in `tokens.css`).

## Verified `@media` Breakpoints (All Stylesheets)

| Max Width | File(s) | Layout Changes |
|---|---|---|
| `1024px` | `Dashboard.css` | `.dashboard-grid` → 1 column (`.stats-grid` → 2 cols, `.dashboard-side` → 2 cols; unused in current JSX) |
| `1060px` | `styles.css` | Shows `.menu-toggle` (44×44px); `.nav-links` switches to full-width dropdown drawer (`.open`, scrollable, `nav-drop` animation); nav links become full-width rows with ≥44px touch targets; guest `Sign in`/`Sign up` stretch equally; `Dashboard` button and avatar (44×44px) sit in a wrapped action row below a divider; account dropdown constrained to viewport (`min(250px, 100vw - 2rem)`) |
| `940px` | `HeroSection.css` | `.hero-inner` & `.split` collapse to 1 centered column; `.hero-visual` max `460px` |
| `900px` | `AIConsultation.css`, `ContentPages.css` | `.consultation-layout`, `.about-highlights`, `.value-grid`, `.about-split` → 1 col; `.page-cta` stacks |
| `820px` | `styles.css` | `.footer-grid` → 2 cols (`.footer-brand` spans full width) |
| `760px` | `HeroSection.css`, `Profile.css` | `.steps-grid` → vertical timeline; `.profile-grid` → 1 col |
| `720px` | `Dashboard.css` | `.dashboard-hero`, `.stats-grid`, `.dashboard-side`, `.form-row` stack *(unused selectors)* |
| `560px` | `styles.css`, `AIConsultation.css`, `HeroSection.css`, `ContentPages.css` | `--navbar-height: 68px`; `.logo` `1.2rem` (navbar logo compacts to `1.25rem` with `32px` logo-mark); `.footer-grid`/`.feature-grid`/`.product-grid`/`.catalog-grid` → 1 col; `.btn` wraps; `.card-header` stacks; hero card untitled; thumbnails `150px` |
| `480px` | `Dashboard.css`, `Profile.css` | Form submit buttons stretch full width (`100%`) |
| `prefers-reduced-motion: reduce` | `styles.css:1468-1480` | Disables smooth scrolling and collapses animations/transitions to `0.01ms` |

## Testing Viewports (`PLANNED` for Playwright E2E)

Verify zero horizontal overflow, legible text, and ≥ 44×44px touch targets at **`390×844`**, **`768×1024`**, and **`1440×900`** (plus `320px` stress check). Note `background-attachment: fixed` on `body` (`styles.css:28`) can cause jank on iOS Safari.
