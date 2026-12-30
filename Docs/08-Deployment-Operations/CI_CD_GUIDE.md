# CI/CD Guide

> **Status:** Active GitHub Actions validation workflows.  
> **Last verified:** 30 December 2026.

## Workflows

### 1. RadiantSkincare CI — .github/workflows/ci.yml

**Triggers**
- Push to any branch.
- Pull request targeting main.

**Backend job**
- Runs on Node.js 22 with an ephemeral PostgreSQL 16 service.
- Installs locked dependencies with npm ci.
- Applies Drizzle migrations.
- Seeds deterministic reference data.
- Verifies PostgreSQL pool/readiness behavior.
- Runs npm audit --omit=dev.
- Runs backend unit, regression, and PostgreSQL integration tests.

**Frontend job**
- Installs locked dependencies with npm ci.
- Runs Frontend npm test.
- Runs npm audit --omit=dev.
- Runs ESLint.
- Validates the product catalogue.
- Runs recommendation regression checks.
- Builds the production frontend bundle.

### 2. Playwright E2E Release Gate — .github/workflows/e2e.yml

**Triggers**
- Pull request targeting main.
- Manual workflow dispatch.

The workflow provisions PostgreSQL 16, installs backend and frontend dependencies, applies migrations and deterministic seeds, bootstraps a CI-only Admin, starts the backend and Vite preview, installs Chromium, and runs the Playwright suite.

The Playwright projects cover:
- Desktop Chromium: 1440 × 900.
- Tablet Chromium: 768 × 1024.
- Mobile Chromium: 390 × 844.

The workflow uploads Playwright reports and traces when a run fails.

**Known automation gap:** the E2E workflow does not currently run on every push to main. The CI workflow does run on main pushes. A proposed trigger-only workflow change was not included; do not assume post-merge main pushes automatically re-run the E2E suite.

**Known dependency gap:** @playwright/test is currently installed in the workflow as a pinned temporary dependency (1.66.1). It is not yet declared in Frontend/package.json and Frontend/package-lock.json. This should be corrected by a normal package-manager install and lockfile update in an environment with npm registry access; do not hand-edit the lockfile.

## Latest verified PR evidence

On PR #40, merged into main on 30 December 2026:
- Backend unit/regression and PostgreSQL 16 integration tests: 159 passed, 0 failed, 0 skipped.
- Playwright E2E: 51 passed across desktop, tablet, and mobile projects.
- Frontend tests, lint, catalogue validation, recommendation checks, and build: passed.
- Production backend dependency audit: 0 vulnerabilities.
- Vercel check for the PR head commit: success.

These are results from the PR validation run, not a claim that every production integration has been smoke-tested.

## Security and deployment policy

- The workflow uses ephemeral CI credentials and disposable test data only.
- Do not put production secrets in workflow YAML, logs, or frontend environment variables.
- The CI workflow validates code; it does not itself prove production readiness.
- The Render blueprint sets autoDeploy to false. Deployment promotion must remain an explicit, reviewed release action.
- Before public launch, verify production database connectivity, email, AI inference, weather, image retention, CORS, monitoring, accessibility, legal content, backups, and restore procedures.
