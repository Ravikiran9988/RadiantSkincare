# Brand Guidelines

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Brand Identity

- **Name:** `RadiantSkincare` (wordmark renders `Radiant` in dark heading ink + `Skincare` in `--color-pink-hover` `#d53f8c`, bold `Poppins`).
- **Tagline:** *Understand your skin. Care for your hair. Build your beauty routine.*
- **Legacy Hero Hook:** *Glow with AI* (preserved in `Herosection.jsx:120-123`).
- **Logo Mark:** Rounded square (`36×36px` desktop, `30×30px` at ≤560px; `12px` radius) with `BrandSparkle` double 4-point star in white on purple-to-magenta gradient.
  - *Minor Drift Noted:* CSS `.logo-mark` uses `--gradient-brand` (`#6b46c1` → `#a63b8f`), whereas `Frontend/public/favicon.svg:4-5` uses `#6B46C1` → `#EC4899`. Align in WS 15.

## Voice & Copy Standards

- **Warm, calm, encouraging, clear:** Avoid fear-mongering, shame, urgency dark patterns, or dense clinical jargon.
- **Educational, never diagnostic:** Use phrases like *"visual features associated with"*, *"suggested focus"*, *"commonly used in routines for"*, *"consult a dermatologist for persistent or severe concerns"*. Never say *"diagnose"*, *"cure"*, *"treat disease"*, or *"prescribe"*.
- **Sentence case** for headings, labels, alerts, and descriptions (consistent with `Docs/DESIGN.md`).
- **Spelling consistency:** Standardize on American English (`moisturizer`, `minimize`, `fragrance-free`) — `skincareTips.js` currently mixes British (`moisturiser`/`minimise`) and American forms.
- **Meta & Theme:** `<meta name="theme-color" content="#FDE2E4" />`, `<title>Radiant Skincare</title>`.
