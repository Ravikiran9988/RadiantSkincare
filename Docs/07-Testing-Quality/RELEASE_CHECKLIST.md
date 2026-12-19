# Release Checklist

> **Status:** `PLANNED` (mandatory before tagging any production release) | **Last Verified:** 2026-12-19

- [ ] All PRs merged to `main` via reviewed pull requests (no direct pushes, no force-pushes).
- [ ] All historical credentials verified rotated (`MONGO_URI`, `JWT_SECRET`, `EMAIL_PASS`, old OpenWeatherMap key).
- [ ] `Backend/.env` and `Frontend/.env` production values verified (HTTPS `FRONTEND_URL`, `NODE_ENV=production`, `JWT_SECRET` ≥ 32 chars, verified Resend sender domain, live `HF_TOKEN` & `OPENWEATHER_API_KEY`).
- [ ] `Backend npm test` passes 100% (including DB integration tests once added).
- [ ] `Frontend npm run lint`, `npm run build`, `validateProducts.js`, `testRecommender.js` exit `0` with 0 warnings.
- [ ] Live smoke test executed: signup → OTP email delivered via Resend → verify → login → AI screening → `/products` handoff → Add to Routine → weather proxy → profile update → password change → logout.
- [ ] Accessibility check (`Modal` focus trap, keyboard nav, screen-reader labels, `390px`/`768px`/`1440px` responsive check) passes.
- [ ] `npm audit` reviewed; zero unmitigated critical/high CVEs.
- [ ] MongoDB backup verified and rollback plan documented.
- [ ] `CHANGELOG.md`, `FEATURE_STATUS.md`, `IMPLEMENTATION_TRACKER.md`, and `README.md` updated.
- [ ] Release tagged without deleting historical tag `v1.0.0`.
