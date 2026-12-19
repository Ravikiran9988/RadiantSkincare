# Frontend Testing Plan

> **Status:** `CURRENT` (scripts + lint) / `PLANNED` (Vitest + Playwright) | **Last Verified:** 2026-12-19

## Existing Checks (`CURRENT`)

- `cd Frontend && npm run lint` — ESLint 9 (`0` errors, `0` warnings verified).
- `cd Frontend && node scripts/validateProducts.js` — validates 132 catalog entries (`PASS`).
- `cd Frontend && node scripts/testRecommender.js` — 8 strict assertions on recommender, `everydayEssentials`, `skincareTips` (0 dead keys), and `ingredientIntelligence` (`PASS`).
- `cd Frontend && npm run build` — Vite production build check (`PASS`, 0 chunk warnings).

## Missing Checks (`PLANNED` · WS 15)

- **Vitest + React Testing Library:** Unit/component tests for `PrivateRoute`, `Navbar`, `Modal` (focus trap), `OTPVerification`, `Products` (including `Complete Routine` & `visibleCount` reset), `Dashboard` (routine rollback, chart threshold), `AIConsultation`.
- **Playwright E2E:** Signup/verify (mocked API), login redirect (`state.from`), AI screening → `/products` handoff → Add to Routine, mobile menu drawer (`390×844`), desktop/tablet (`1440×900`, `768×1024`), zero console errors, axe-core a11y scan.
