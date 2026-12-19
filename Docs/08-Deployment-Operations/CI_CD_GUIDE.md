# CI/CD Guide

> **Status:** `CURRENT` (unit/regression and MongoDB-backed API integration checks implemented; browser E2E and deployment automation remain `PLANNED`) | **Last Verified:** 2026-12-20

## GitHub Actions workflow

The active workflow is `.github/workflows/ci.yml` (`RadiantSkincare CI`).

### Triggers

- Pushes to any branch.
- Pull requests targeting `main`.

### Backend job

Runs on Ubuntu with Node.js 22 and a disposable MongoDB 7 service container:

1. Starts MongoDB 7 and waits for its health check.
2. Sets `NODE_ENV=test`, a CI-only JWT secret, and a dedicated `radiant_skincare_test` database URI.
3. Enables the MongoDB integration suite with `RUN_MONGO_INTEGRATION=1`.
4. Installs locked dependencies with `npm ci` in `Backend/`.
5. Runs `npm test` (`node --test tests/*.test.js`).

The MongoDB integration suite (`Backend/tests/mongodb.integration.test.js`) verifies:

- The `/ready` endpoint reports a connected database.
- Dashboard reads are scoped to the authenticated account, even if a different `userId` query parameter is supplied.
- Two accounts cannot read each other's dashboard history or routine checklist.
- Checklist and screening-history changes persist in MongoDB only for the authenticated account.
- Incrementing the stored `tokenVersion` revokes the existing JWT.

The integration test is skipped during ordinary local `npm test` runs unless `RUN_MONGO_INTEGRATION=1` is set. When enabled, it requires `MONGO_URI` and refuses to run unless the database name contains a `test` segment. It creates uniquely named test users and removes only those users during cleanup.

To run it locally against a disposable test database:

```powershell
$env:RUN_MONGO_INTEGRATION = "1"
$env:MONGO_URI = "mongodb://127.0.0.1:27017/radiant_skincare_test"
npm test
```

Never point this test at a production or shared development database.

### Frontend job

Runs on Ubuntu with Node.js 22:

1. Installs locked dependencies with `npm ci` in `Frontend/`.
2. Runs ESLint with `npm run lint`.
3. Validates the product catalogue with `node scripts/validateProducts.js`.
4. Runs recommendation regression checks with `node scripts/testRecommender.js`.
5. Creates the production bundle with `npm run build`.

## Not yet included

The following are not part of the current workflow and must not be reported as automated CI coverage:

- Browser end-to-end tests (for example, Playwright).
- Automated accessibility scans.
- Dependency vulnerability blocking / `npm audit` gates.
- Markdown link checks or dedicated secret scanning.
- Preview or production deployments.
- Live verification of Resend/SMTP, Hugging Face inference, or OpenWeatherMap.

## Deployment policy

The current workflow validates code only; it does not deploy.

- Do not auto-deploy production from a branch push.
- Add preview deployment only after a separate deployment design and environment review.
- Promote to production only after a reviewed merge/release and the production readiness checklist.
