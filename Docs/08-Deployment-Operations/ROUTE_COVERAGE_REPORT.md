# Route Coverage Report

**Branch:** `feat/prompt-9-final-release-gate`  
**Total frontend routes declared (`Frontend/src/App.jsx`):** `33` named routes + `*` real `NotFound` (`404`) page.

## Fixes Applied
- **Replaced wildcard homepage redirect** (`<Navigate to="/" replace />`) with a dedicated friendly `NotFound` (`404`) page (`Frontend/src/pages/NotFound.jsx`).
- **Hardened Vercel SPA rewrite** (`Frontend/vercel.json`) from `/(.*)` to `/((?!api(?:/|$)).*)` so `/api/*` paths are never accidentally rewritten to `index.html`.
- **Verified backend unknown API route behavior:** returns JSON `404` (`api.test.js`).

## Route Groups
- **Public & Auth (`11`):** `/`, `/about`, `/get-started`, `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/guest`, `/guest/dashboard`, `/discover`, `/assistant`.
- **Skin & Hair (`8`):** `/skin`, `/skin/dashboard`, `/ai-consultation`, `/skincare-plan`, `/haircare`, `/haircare/overview`, `/haircare/dashboard`, `/haircare-plan`.
- **Products & Ingredients (`5`):** `/products`, `/products/:productId`, `/intelligence`, `/ingredients`, `/ingredients/:ingredientId`.
- **Personal Care (`5`):** `/routines`, `/shelf`, `/planner`, `/journal`, `/progress`.
- **Learning Hub (`3`):** `/learn`, `/learning/courses`, `/learning/courses/:courseCode`.
- **Account & Admin (`5`):** `/onboarding`, `/dashboard`, `/profile`, `/admin`, `/super-admin`.
- **Fallback (`1`):** `*` → `NotFound` (`404`).

## Deep-Link & Refresh Status
- Automated Playwright checks covering direct navigation, reload, and `404` are authored in `Frontend/e2e/public/public-routes.spec.js` and `.github/workflows/e2e.yml`.
- Live browser execution in this local environment is **pending** CI run (Playwright Chromium not installed locally).
