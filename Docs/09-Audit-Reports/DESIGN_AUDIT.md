# Design & Accessibility Audit

> **Audit Date:** 2026-12-19 | **Commit Audited:** `173547e` | **Reference:** [`Docs/DESIGN.md`](../DESIGN.md)

## Strengths
- Cohesive V1 identity preserved across all active routes (`Poppins`, pastel lavender/soft-pink/blush washes, `#6b46c1`→`#a63b8f` buttons, rounded white cards, custom `GlowIcon` SVGs, `favicon.svg`).
- Zero unscoped element-level CSS overrides (`h1`, `p`, `body`, `input`) in page/component stylesheets.
- Global `:focus-visible`, skip link, semantic landmarks, and `prefers-reduced-motion: reduce` all active.

## Verified Drift vs `Docs/DESIGN.md` & Defects

1. **Unicode/Emoji glyphs violating icon rule:** `⚠️` (`AIConsultation.jsx:364`, `Dashboard.jsx:600`), `✕` (`Dashboard.jsx:481`).
2. **Undefined / Missing JSX CSS classes (13):** `.badge-success` (`AIConsultation.jsx:310` → should be `.badge-green`), `.aside-cta`, `.aside-actions`, `.dashboard-header`, `.dashboard-header-actions`, `.empty-text`, `.routine-list`, `.routine-item`, `.routine-label`, `.done-step`, `.catalog-heading`, `.profile-section`, `.password-section`.
3. **Unused selectors & tokens:** ~40 pre-refactor selectors left in `Dashboard.css`, 10 in `styles.css`, 3 in `AIConsultation.css`, and 17 unused tokens in `tokens.css`.
4. **RGB typo (1-unit drift across 11 lines):** `rgba(236, 73, 153, ...)` instead of `#ec4899` (`rgb(236, 72, 153)`).
5. **Logo vs favicon gradient mismatch:** `.logo-mark` `#6b46c1`→`#a63b8f` vs `favicon.svg` `#6B46C1`→`#EC4899`.
6. **Duplication & cross-file coupling:** `.btn-light`/`.btn-on-brand`, `.product-thumb`/`.catalog-thumb`, and `.cta-inner`/`.page-cta` duplicated across `HeroSection.css` & `ContentPages.css`; `.brand-sparkle` & `.product-glyph` base CSS lives in `HeroSection.css` instead of `styles.css`.
7. **Inline styles:** 72 inline `style={{...}}` usages (`Products.jsx` 29, `Dashboard.jsx` 24, `AIConsultation.jsx` 13, `Herosection.jsx` 4, `Login.jsx` 2).
8. **Hardcoded hex values outside `tokens.css`:** `#fdfcff` (repeated across 5 files), `#e9e1f9`, `#9b2c2c`, `#9aa5b1`, `#e7def9`, `#fcfbff`, `#ede9fe`, `#f5f3ff`, `#d9f5e4`, `#e2e8f0`, `#ec4899`.
9. **Accessibility gaps:** See [`ACCESSIBILITY_GUIDELINES.md`](../03-Design-System/ACCESSIBILITY_GUIDELINES.md) (`Modal.jsx` focus trap/ref/`aria-labelledby`, Dashboard unlabelled inputs & clickable `<img>`, missing `role="status"`/`aria-live`/`role="alert"`, Navbar outside-click/focus-restore, `Footer.jsx:75` Twitter label on `xSocial` icon).
