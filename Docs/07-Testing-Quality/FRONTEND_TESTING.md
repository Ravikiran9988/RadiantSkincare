# Frontend Testing

> **Status:** Frontend unit/regression, lint, build, and Playwright E2E suite are present.  
> **Last verified:** 1 January 2027 (`main` commit `4b79aa4`).

## Local frontend checks

Run from `Frontend`:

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
| `npm test` | Node.js test-runner tests in `src/utils` |
| `npm run lint` | ESLint checks |
| `node scripts/validateProducts.js` | Product catalogue integrity and schema validation |
| `node scripts/testRecommender.js` | Recommendation and ingredient-rule regression assertions |
| `npm run build` | Vite production build |

## Browser E2E tests

The Playwright suite is stored in `Frontend/e2e` and configured by `Frontend/playwright.config.js`. The runner is declared as a pinned `@playwright/test` development dependency in `Frontend/package.json` and the lockfile.

Current projects:
- Desktop Chromium: 1440 × 900.
- Tablet Chromium: 768 × 1024.
- Mobile Chromium: 390 × 844.

Coverage includes public-route behavior, navigation, signed-in skincare/haircare workflows, routine builder, journal and profile, ingredient/product flows, Admin RBAC, CMS operations, security, accessibility landmarks, control names, modal focus, and responsive overflow.

### CI execution

The [Playwright E2E Release Gate](../../.github/workflows/e2e.yml) runs on:
- Pull requests targeting `main`.
- Pushes to `main`.
- Manual workflow dispatch.

It provisions disposable PostgreSQL 16, applies migrations and deterministic seeds, bootstraps a CI-only Admin, builds and starts the frontend preview/API, installs Chromium, and executes Playwright.

### Latest verified run (1 January 2027)

At commit `4b79aa4`, [E2E workflow run 53162734850](https://github.com/Ravikiran9988/RadiantSkincare/actions/runs/53162734850) completed successfully:

- **93 tests executed** across desktop, tablet, and mobile Chromium.
- **92 passed**.
- **1 flaky test** passed on retry: Admin CMS product/ingredient create-edit-version-archive flow in `e2e/workspaces/deep-workspaces.spec.js`.

The workflow's successful conclusion includes the retry. Do not describe the run as 93 clean first-attempt passes. Track the flaky CMS archive assertion until it is stable.

### Frontend CI summary

The same `main` commit passed **19/19 frontend unit/regression tests**, ESLint, catalogue validation, recommendation regression checks, and the Vite production build. `npm audit --omit=dev` reported zero production dependency vulnerabilities.

The production-only audit excludes development tooling; it does not assert that the entire development dependency tree has no advisories.

## Coverage limits

Passing Playwright E2E tests do not imply:
- Complete WCAG 2.2 AA compliance or a full axe-core audit.
- Cross-browser coverage beyond the configured Chromium projects.
- Live Hugging Face, Groq, Resend/SMTP, or OpenWeatherMap availability.
- Production performance, backup/restore, or privacy/legal readiness.

## Backend contract

Frontend changes must preserve API behavior and role boundaries. Admin-only views must have backend authorization tests as well as UI checks; hiding an Admin tab in React is not sufficient authorization.
