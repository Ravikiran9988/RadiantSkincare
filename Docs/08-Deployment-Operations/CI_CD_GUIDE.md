# CI/CD Guide (`PLANNED`)

> **Status:** `PLANNED` (no `.github/workflows/` exists today) | **Last Verified:** 2026-12-19

## Proposed GitHub Actions Pipeline (`.github/workflows/ci.yml`)

Run on every pull request and push to `main`:

1. **Backend Job (Node 22):** `npm ci` → `npm test` → `npm audit --audit-level=high` (advisory initially, blocking after WS 15 upgrades).
2. **Frontend Job (Node 22):** `npm ci` → `npm run lint` → `node scripts/validateProducts.js` → `node scripts/testRecommender.js` → `npm run build` → verify `dist/` contains zero forbidden key patterns.
3. **Integration Job (`PLANNED`, WS 15):** Spin up MongoDB service container + run integration suite + Playwright E2E against built app.
4. **Docs Hygiene Check:** Verify markdown links and secret scanning (e.g., `gitleaks`).

## Deployment Policy

- Auto-deploy **preview** environments on PRs only after CI passes.
- Promote to **production** only on reviewed merges to `main` or signed release tags — never from unverified local builds.
