# Color, Typography, and Spacing Tokens

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19 | **Source:** `Frontend/src/styles/tokens.css` (133 lines)

## Color Palette

| Token | Hex / Value | Usage |
|---|---|---|
| `--color-lavender` | `#e6e6fa` | Gradient wash, canvas accent |
| `--color-canvas` | `#f7fafc` | Base background canvas, subtle panels |
| `--color-soft-pink` | `#fff1f2` | Hero wash, hover tint |
| `--color-blush-pink` | `#fde2e4` | Hero gradient midpoint, `theme-color` |
| `--color-primary` | `#6b46c1` | Brand purple, focus outlines, borders |
| `--color-primary-hover` | `#5a32a3` | Purple hover, active chip ink |
| `--color-primary-soft` | `#f3effc` | Soft purple pill/badge background |
| `--color-pink` | `#ec4899` | Primary pink accent, Chart.js stroke |
| `--color-pink-secondary` | `#ed64a6` | *[unused]* |
| `--color-pink-hover` | `#d53f8c` | Wordmark accent, icon highlights |
| `--color-pink-strong` | `#a63b8f` | *[unused standalone; inside `--gradient-brand`]* |
| `--color-pink-soft` | `#fdf2f8` | Soft pink wash |
| `--color-pink-ink` | `#9d2c6b` | Accessible dark pink text on pink surfaces |
| `--color-heading` | `#2d3748` | Headings, form labels |
| `--color-body` | `#4a5568` | Default body copy |
| `--color-muted` | `#6b7280` | Captions, hints, secondary copy |
| `--color-surface` | `#ffffff` | Cards, inputs, navbar, modals |
| `--color-surface-subtle` | `#fbfcfe` | Subtle alternate surface |
| `--color-border` | `#e2e8f0` | Default dividers & card borders |
| `--color-border-strong` | `#cbd5e0` | Strong borders, dashed empty states |
| `--color-overlay` | `rgba(45, 55, 72, 0.55)` | Modal backdrop |

**Status Tokens:**
- Success: `#276749` / bg `#f0fff4` / border `#9ae6b4`
- Error: `#c53030` / bg `#fff5f5` / border `#feb2b2`
- Warning: `#975a16` / bg `#fffaf0` / border `#fbd38d`
- Info: `#2b6cb0` / bg `#ebf8ff` / border `#90cdf4`

## Gradients

- `--gradient-brand`: `linear-gradient(135deg, #6b46c1 0%, #a63b8f 100%)`
- `--gradient-brand-hover`: `linear-gradient(135deg, #5a32a3 0%, #8e2f7b 100%)`
- `--gradient-hero`: `linear-gradient(155deg, #fff1f2 0%, #fde2e4 46%, #e6e6fa 100%)`
- `--gradient-canvas`: `linear-gradient(135deg, #f7fafc 0%, #e6e6fa 100%)`
- `--gradient-footer`: `linear-gradient(180deg, #fff5f7 0%, #f5f0fb 100%)`
- *Unused in `tokens.css`:* `--gradient-pink`, `--gradient-spotlight`, `--gradient-scan`.

## Typography

- **Font Family:** `--font-family-base: 'Poppins', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif` (loaded from Google Fonts weights `400;500;600;700`).
- **Scale:** `xs 0.75rem` · `sm 0.875rem` · `base 1rem` · `md 1.125rem` · `lg 1.25rem` · `xl 1.5rem` · `2xl 1.875rem` · *(unused: `3xl 2.25rem`, `4xl 2.75rem`, `5xl 3.25rem`)*.
- **Line Heights:** `tight 1.2` · `snug 1.35` *(unused)* · `base 1.6` · `relaxed 1.75`.
- **Weights:** `400` *(unused token)* · `500` · `600` · `700`.
- **Letter Spacing:** `tight -0.02em` · `wide 0.04em`.

## Spacing (4px Base), Radii, Elevation & Layout

- **Spacing:** `1 (0.25rem)` · `2 (0.5rem)` · `3 (0.75rem)` · `4 (1rem)` · `5 (1.25rem)` · `6 (1.5rem)` · `7 (1.75rem)` · `8 (2rem)` · `10 (2.5rem)` · `12 (3rem)` · *(unused: `16`, `20`, `24`)*.
- **Radii:** `xs 6px` *(unused)* · `sm 10px` · `md 14px` · `lg 18px` · `xl 24px` · `2xl 32px` · `full 9999px`.
- **Shadows:** `--shadow-xs`, `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-card`, `--shadow-float`, `--shadow-brand`, `--shadow-pink` *(unused; note RGB typo `236, 73, 153` vs `236, 72, 153` across 11 lines!)*, `--shadow-focus` (`0 0 0 4px rgba(107, 70, 193, 0.22)`).
- **Containers:** `sm 640px` *(unused)* · `md 820px` · `lg 1120px` · `xl 1200px` · `--navbar-height: 76px` (`68px` ≤560px).
- **Transitions:** `fast 150ms ease` · `base 220ms ease` · `slow 320ms ease`.
- **Z-index:** `navbar 1000` · `dropdown 1100` *(unused)* · `modal 1200` · `toast 1300` (also `.skip-link`).
