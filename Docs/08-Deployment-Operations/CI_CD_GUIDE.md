# CI/CD Guide

> **Status:** `CURRENT` (validation workflow implemented; E2E, database integration, and deployment automation remain `PLANNED`) | **Last Verified:** 2026-12-20

## GitHub Actions workflow

The active workflow is `.github/workflows/ci.yml` (`RadiantSkincare CI`).

### Triggers

- Pushes to any branch.
- Pull requests targeting `main`.

### Backend job

Runs on Ubuntu with Node.js 22:

1. Checkout source.
2. Install dependencies with `npm ci` in `Backend/`.
3. Run `npm test` (`node --test tests/*.test.js`).

### Frontend job

Runs on Ubuntu with Node.js 22:

1. Checkout source.
2. Install dependencies with `npm ci` in `Frontend/`.
3. Run ESLint with `npm run lint`.
4. Validate the product catalogue with `node scripts/validateProducts.js`.
5. Run recommendation and ingredient regression checks with `node scripts/testRecommender.js`.
6. Create the production bundle with `npm run build`.

The two jobs run independently. No production secrets are required for these checks.

## Not yet included

The following are not part of the current workflow and must not be reported as automated CI coverage:

- MongoDB service-container integration tests.
- Browser end-to-end tests (for example, Playwright).
- Automated accessibility scans.
- Dependency vulnerability blocking / `npm audit` gates.
- Markdown link checks or secret scanning.
- Preview or production deployments.

## Deployment policy

The current workflow validates code only; it does not deploy.

- Do not auto-deploy production from a branch push.
- Add preview deployment only after a separate deployment design and environment review.
- Promote to production only after a reviewed merge/release and the production readiness checklist.
