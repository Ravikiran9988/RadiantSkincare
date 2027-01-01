# Release Checklist

> **Status:** Active pre-release checklist.  
> **Last updated:** 1 January 2027 (`main` commit `4b79aa4`).

Use this checklist for each release candidate. CI completion is necessary but does not close live-service or operational gates.

## Verified code and CI baseline

- [x] Current `main` commit `4b79aa4` has a successful RadiantSkincare CI run.
- [x] Backend suite passed **206/206**, including PostgreSQL 16 integration tests (0 skipped) on a disposable CI database.
- [x] Frontend suite passed **19/19**; lint, catalogue validation, recommender checks, and production build passed.
- [x] Backend and frontend `npm audit --omit=dev` checks passed with 0 production dependency vulnerabilities.
- [x] Playwright E2E release gate completed on desktop, tablet, and mobile Chromium: 92 passed; one Admin CMS test was flaky and passed on retry.
- [x] Neon migration, pooled/direct connectivity, catalog parity, and current RAG ingestion were verified on 1 January 2027.

## Required before public production

- [ ] Investigate and stabilize the flaky Admin CMS archive assertion in `Frontend/e2e/workspaces/deep-workspaces.spec.js`.
- [ ] Confirm historical credentials have been rotated (database, JWT, email, and weather credentials); verify old values are rejected.
- [ ] Verify Render environment configuration: `NODE_ENV=production`, strong `JWT_SECRET`, HTTPS `FRONTEND_URL`, proxy trust, pooled runtime URL, and direct migration URL.
- [ ] Verify the Vercel frontend uses the intended production API origin and the live Render `/ready` endpoint returns HTTP 200 with PostgreSQL ready.
- [ ] Run a staging smoke test with a dedicated test account: registration, login/logout, password recovery, profile, skincare/haircare plans, routines, journal, products/ingredients, Admin RBAC/CMS, export, and account deletion.
- [ ] Verify live Groq assistant responses, Hugging Face image inference/model labels and failure behavior, Resend/SMTP delivery, and OpenWeatherMap responses.
- [ ] Verify image consent and the effective zero-day default image-retention policy in the deployed environment.
- [ ] Verify Neon backup/PITR configuration and complete a restore drill into a separate target.
- [ ] Configure and test external error monitoring, alert delivery, and an incident-response runbook.
- [ ] Complete a manual accessibility review and formal legal review of privacy, image consent, retention, and terms.
- [ ] Review full dependency advisories; the CI production-only audit excludes development dependencies.
- [ ] Update this checklist, the root README, and the release notes with evidence and any accepted residual risk.

## Database release procedure

For a release that includes schema or canonical seed changes, follow [Production Readiness](../08-Deployment-Operations/PRODUCTION_READINESS.md). Do not run production integration tests, resets, or ad hoc seeds against live user data.

The Render blueprint keeps `autoDeploy: false`; promotion must be an explicit reviewed release action.
