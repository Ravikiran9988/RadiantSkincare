# Frontend Testing

> **Status:** Frontend unit/regression, lint, build, and Playwright E2E suite are present.  
> **Last verified:** 30 December 2026.

## Local frontend checks

Run from Frontend:

~~~bash
npm ci
npm test
npm run lint
node scripts/validateProducts.js
node scripts/testRecommender.js
npm run build
~~~

| Command | Purpose |
|---|---|
| npm test | Node.js test-runner tests in src/utils |
| npm run lint | ESLint checks |
| node scripts/validateProducts.js | Product catalogue integrity and schema validation |
| node scripts/testRecommender.js | Recommendation and ingredient-rule regression assertions |
| npm run build | Vite production build |

## Browser E2E tests

The Playwright suite is stored in Frontend/e2e and configured by Frontend/playwright.config.js.

Current projects:
- Desktop Chromium: 1440 × 900.
- Tablet Chromium: 768 × 1024.
- Mobile Chromium: 390 × 844.

Coverage includes public-route behavior, navigation, core signed-in flows, Admin RBAC denial for ordinary users, and Admin console access for a provisioned Admin.

### CI execution

The Playwright E2E Release Gate workflow runs for pull requests targeting main and for manual workflow dispatch. It provisions PostgreSQL 16, applies migrations and deterministic data seeds, starts the API and frontend preview, and installs Chromium.

PR #40 verified **51 Playwright tests passed** across the three browser viewport projects.

### Dependency limitation

The current frontend package manifest and lockfile do not yet declare @playwright/test. The E2E workflow currently installs pinned version 1.66.1 temporarily after npm ci. Therefore a normal local npm ci does not install the Playwright runner. Add it through the package manager and regenerate the lockfile when npm registry access is available; do not manually synthesize package-lock entries.

### Coverage not implied by these tests

Passing Playwright E2E tests do not imply:
- Complete WCAG 2.2 AA compliance or a full axe-core audit.
- Cross-browser coverage beyond the configured Chromium projects.
- Live Hugging Face, Resend/SMTP, or OpenWeatherMap availability.
- Production performance, backup/restore, or privacy/legal readiness.

## Backend contract

Frontend changes should preserve API behavior and role boundaries. Admin-only views must have backend authorization tests as well as UI checks; hiding an Admin tab in React is not sufficient authorization.
