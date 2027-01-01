# CI/CD Guide

> **Status:** Active GitHub Actions validation workflows.  
> **Last verified:** 1 January 2027 (`main` commit `4b79aa4`).

## 1. RadiantSkincare CI — `.github/workflows/ci.yml`

**Triggers**
- Push to any branch (including `main`).
- Pull request targeting `main`.

**Backend job**
- Runs on Node.js 22 with a disposable PostgreSQL 16 service.
- Installs locked dependencies with `npm ci`.
- Sets `RUN_POSTGRES_INTEGRATION=1`.
- Applies Drizzle migrations and deterministic reference/Learning Hub seeds.
- Verifies PostgreSQL pool/readiness behavior.
- Runs `npm audit --omit=dev`.
- Runs backend unit, regression, and full PostgreSQL repository integration tests.

**Frontend job**
- Installs locked dependencies with `npm ci`.
- Runs Frontend `npm test`.
- Runs `npm audit --omit=dev`.
- Runs ESLint.
- Validates the product catalogue.
- Runs recommendation regression checks.
- Builds the production frontend bundle.

## 2. Playwright E2E Release Gate — `.github/workflows/e2e.yml`

**Triggers**
- Pull request targeting `main`.
- Push to `main`.
- Manual workflow dispatch.

The workflow provisions disposable PostgreSQL 16, installs backend and frontend dependencies, applies migrations and deterministic seeds, bootstraps a CI-only Admin account, starts the backend and Vite preview, installs Chromium, and runs the browser suite.

The Playwright runner is declared in `Frontend/package.json` and the lockfile as pinned `@playwright/test` development tooling.

The configured Playwright projects cover:
- Desktop Chromium: 1440 × 900.
- Tablet Chromium: 768 × 1024.
- Mobile Chromium: 390 × 844.

Reports and traces are uploaded when the E2E workflow fails.

## 3. Latest verified evidence (1 January 2027)

The latest runs were triggered by push of `4b79aa438d51e3c172ba26d658289020c811b3a1` to `main`.

| Workflow | Result | Evidence |
|---|---|---|
| RadiantSkincare CI — Backend | **Passed** | 206/206 tests, 0 failed, 0 skipped; full PostgreSQL 16 integration executed |
| RadiantSkincare CI — Frontend | **Passed** | 19/19 tests; lint, catalog validation, recommender checks, and production build passed |
| Production dependency audits | **Passed** | Backend and frontend `npm audit --omit=dev`: 0 vulnerabilities |
| Playwright E2E | **Passed with one flaky test** | 93 tests executed: 92 passed; one Admin CMS archive test passed on retry |

Links:
- [CI run 53162734726](https://github.com/Ravikiran9988/RadiantSkincare/actions/runs/53162734726)
- [Playwright run 53162734850](https://github.com/Ravikiran9988/RadiantSkincare/actions/runs/53162734850)

The flaky case is the Admin CMS product/ingredient create-edit-version-archive journey in `Frontend/e2e/workspaces/deep-workspaces.spec.js`. Its archive-state assertion timed out on the first attempt; Playwright retry passed. Keep this visible as a stability item rather than counting it as a clean first-attempt pass.

## 4. What CI does and does not prove

CI uses disposable PostgreSQL and ephemeral credentials. The PostgreSQL integration suite in CI passed; local execution against a developer's Neon production database is not required and should be avoided. Use a disposable local database or dedicated Neon branch for manual integration work.

A green pipeline validates the checked-in code against CI fixtures. It does not prove:
- The live Neon production database has a recent restore point or a tested recovery path.
- Render and Vercel are deployed to the current `main` commit.
- Live Groq/Hugging Face inference, Resend/SMTP delivery, or OpenWeatherMap access works.
- Historical credentials have been rotated.
- External error monitoring and alerts work.
- Formal legal/privacy review is complete.

## 5. Deployment policy

- The Render blueprint in `render.yaml` uses `healthCheckPath: /ready` and `autoDeploy: false`.
- Do not put production secrets in workflow YAML, logs, frontend environment variables, or repository docs.
- Apply database migrations through the reviewed release procedure before promoting schema-dependent backend code.
- Promote Render/Vercel deployments explicitly after reviewing the CI and E2E checks.
- Before public launch, close the gates in [Production Readiness](./PRODUCTION_READINESS.md).
