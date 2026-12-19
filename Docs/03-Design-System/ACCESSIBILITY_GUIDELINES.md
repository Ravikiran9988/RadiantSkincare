# Accessibility Guidelines (WCAG 2.2 AA)

> **Status:** `CURRENT` (audited gaps) / `PLANNED` (WS 15 remediation) | **Last Verified:** 2026-12-19

## Implemented Patterns (`CURRENT`)

- **Landmarks & Skip Link:** `<a className="skip-link" href="#main-content">`, `<header>`, `<nav aria-label="Primary navigation">`, `<main id="main-content">`, `<footer>`, section `aria-labelledby` attributes.
- **Keyboard Focus:** Global `:focus-visible` (`3px solid #6b46c1`, `2px` offset); form controls use `4px` purple `--shadow-focus` ring.
- **Reduced Motion:** Global `@media (prefers-reduced-motion: reduce)` rule (`styles.css:1468-1480`).
- **ARIA & Toggles:** Filter chips use `role="group"` + `aria-pressed` (`Products.jsx`); password toggles expose `aria-label` + `aria-pressed` (`Login.jsx`, `RegisterWithOTP.jsx`, `Profile.jsx` new password); icons default to `aria-hidden="true"`.
- **Navbar:** Mobile menu toggle exposes `aria-expanded`, `aria-controls`, `aria-label`; both the mobile drawer and the profile account dropdown close on route change, `Escape` (with focus restored to their trigger button), and outside click. The avatar is a semantic `<button>` with `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, and an accessible name (display name + "account menu"); the dropdown implements `role="menu"` / `role="menuitem"` with ArrowUp/ArrowDown/Home/End navigation. Session helpers (`utils/navbarUi.js`) keep expired tokens from rendering authenticated navigation.
- **Modal:** Portal with `role="dialog"`, `aria-modal="true"`, body scroll lock, `Escape` close, backdrop close.

## Verified Accessibility Gaps (Fix in WS 15 · `RS-143`)

| Priority | Location | Issue | Fix |
|---|---|---|---|
| High | `Modal.jsx:14-32,44` | No Tab focus trap; uses global `document.querySelector('[data-modal-close]')`; inline `onClose` prop resets focus on parent re-render; uses `aria-label` instead of `aria-labelledby` | Add React ref, focus trap, stable `useEffect` ref for `onClose`, `useId()` + `aria-labelledby` |
| High | `Dashboard.jsx:489-496, 652-658` | Custom routine step input and city search input lack `<label>` / `aria-label` | Add visible or `sr-only` `<label htmlFor>` |
| High | `Dashboard.jsx:558-563` | Clickable `<img onClick>` preview is not keyboard-operable | Wrap inside `<button>` or rely on adjacent button |
| Medium | `AIConsultation.jsx:364`, `Dashboard.jsx:481,600` | Raw Unicode `⚠️` and `✕` used as icons | Replace with `<Icon name="alert" />` and `<Icon name="close" />` |
| Medium | `Dashboard.jsx:458,582,623,723` | Loading text lacks `role="status"`, AI result alert lacks `role="status"`/`aria-live`, product `.form-error` lacks `role="alert"` | Add proper live regions & `.loading-state` |
| Medium | `AIConsultation.jsx:189`, `Dashboard.jsx:443`, `Products.jsx:408` | Chip containers missing `role="group"` / `aria-pressed` | Add `role="group"` + `aria-label` and `aria-pressed` where toggled |
| Resolved | `Navbar.jsx` | Mobile menu didn't close on outside click or restore focus to `.menu-toggle` on Escape | **Fixed 2026-12-19 (navbar refinement):** outside-click close, `Escape` focus restore, and full avatar-menu keyboard navigation (`role="menu"`, ArrowUp/ArrowDown/Home/End) added |
| Low | `Profile.jsx:188-198` | `current-password` lacks show/hide toggle | Match `new-password` toggle |
| Low | `styles.css:355`, `HeroSection.css:504` | Placeholder `#9aa5b1` and `.feature-index` `#cbd5e0` have low contrast | Verify & darken text tokens if needed for WCAG AA |
| Low | `Footer.jsx:75` | `aria-label="Radiant Skincare on Twitter"` pairs with `xSocial` icon | Update label to `X (Twitter)` |
