# RadiantSkincare — Design System (Prompt 4)

> **Status:** `CURRENT` | **Last Verified:** 2026-12-20

## 1. Brand Identity
- **Tagline:** *"Glow with AI"*
- **Hero Headline:** *"Care made simple"*
- **Typography:** `Poppins` (fallback sans-serif)
- **Icons:** `GlowIcon.jsx` stroke SVG system + `BrandSparkle`
- **Default Theme:** Light (`:root` in `Frontend/src/styles/tokens.css`)
- **Dark Theme:** Opt-in `[data-theme="dark"]` via `ThemeToggle.jsx` (persisted in `localStorage.theme`)

## 2. Shared Tokens (`Frontend/src/styles/tokens.css`)
- **Light palette:** Lavender (`#e6e6fa`), canvas (`#f7fafc`), soft pink (`#fff1f2`), blush (`#fde2e4`), primary purple (`#6b46c1`), accent pink (`#ec4899`).
- **Dark palette:** Deep plum/indigo surfaces (`#13111c`, `#1b1828`, `#221e33`) paired with accessible soft lavender (`#a78bfa`) and pink (`#f472b6`).
- **Browser surfaces:** Palette-matched `::selection`, `caret-color`, `text-underline-offset`, `:focus-visible`, `.tabular-nums`, and `prefers-reduced-motion` support.

## 3. Shared UI Components (`Frontend/src/components/ui/`)
- `ThemeToggle.jsx` — Accessible light/dark toggle.
- `Breadcrumbs.jsx` — Semantic `<nav aria-label="Breadcrumb">` for nested pages.
- `HelpTooltip.jsx` — Plain-language jargon helper popover (`aria-expanded`, Escape/outside-click close).
- `EmptyState.jsx` — Reusable empty-state guidance card.
- `BeginnerUI.css` — Shared quick-start grid, glossary strip, tooltip & empty-state styles.
