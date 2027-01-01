# RadiantSkincare — Frontend

React 19 + Vite 6 + React Router 7 + Chart.js 4 web client for **RadiantSkincare**, a beginner-friendly personal skincare, haircare, ingredient intelligence, routine, shelf, journal, Learning Hub, and AI-assisted companion backed by Express 5 and Neon PostgreSQL.

## Local Development

```bash
npm install
npm run dev
```

Set `VITE_API_URL` (e.g. `http://localhost:5000/api`) when pointing at a separate backend origin.

## Quality & Validation Commands

```bash
npm run lint                       # ESLint checks
npm test                           # Frontend unit tests (node --test src/utils/*.test.mjs)
node scripts/validateProducts.js   # Verify 318 non-branded catalog references
node scripts/testRecommender.js    # Verify recommendation & tip logic
npm run build                      # Production Vite bundle -> dist/
npm audit --omit=dev               # Production dependency security audit
npx playwright test                # Cross-viewport E2E release gate (desktop/tablet/mobile)
```

`@playwright/test` (`1.66.1`) is locked in `devDependencies` for reproducible CI and local runs.

## Design & Scope Guardrails

- Preserves V1 RadiantSkincare identity (`Poppins`, `#6B46C1`, `#EC4899`, lavender/blush washes, `tokens.css`, `GlowIcon` SVGs).
- Strictly two roles: `user` and `admin`. Public browsing requires no account and never creates guest sessions or dashboards.
- Non-diagnostic cosmetic education only — no disease detection, doctor booking/telehealth, online store/checkout, certificates, or video lessons.
- Authoritative docs live under [`../Docs/00-Project-Brain/BRAIN.md`](../Docs/00-Project-Brain/BRAIN.md) and [`../Docs/DESIGN.md`](../Docs/DESIGN.md).
