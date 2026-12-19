# Frontend Architecture

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Stack & Build (`Frontend/package.json`, `vite.config.js`, `eslint.config.js`)

- **Runtime:** React `^19.0.0`, `react-dom ^19.0.0`, `react-router-dom ^7.5.0`, `axios ^1.8.4`, `chart.js ^4.4.8`, `react-chartjs-2 ^5.3.0`, `react-toastify ^11.0.5`.
- **Bundler:** Vite `^6.2.0` (`@vitejs/plugin-react ^4.3.4`), ES modules (`"type": "module"`). No dev server `/api` proxy is configured.
- **Manual Chunks (`Frontend/vite.config.js:10-14`):**
  - `react-vendor`: `react`, `react-dom`, `react-router-dom` (~`46.69 kB` built)
  - `skincare-catalog`: `products.js`, `skincareRecommender.js` (~`115.22 kB` built)
  - `charts-vendor`: `chart.js`, `react-chartjs-2` (~`149.12 kB` built)
  - `index`: application shell & pages (~`363.32 kB` built)
  - CSS bundle: `86.57 kB` built
- **Linting:** ESLint `^9.21.0` flat config (`**/*.{js,jsx}` browser globals; `scripts/**/*.js` Node globals; `no-unused-vars` ignoring `^[A-Z_]`).

## Directory Layers (`Frontend/src/`)

| Layer | Files | Responsibility |
|---|---|---|
| Entry & Styles | `main.jsx`, `styles/tokens.css`, `styles.css` | Imports tokens before global styles; mounts `<App />` in `StrictMode` |
| Router Shell | `App.jsx`, `Routes/PrivateRoute.jsx` | `BrowserRouter`, skip link, `<Navbar />`, `<main id="main-content">`, `<Footer />`, `<ToastContainer />`, auth guard |
| API Service | `services/api.js` | Centralized Axios instance (`VITE_API_URL`), Bearer attachment, 401 session cleanup, 62 exported helpers (6 unused) |
| Reusable UI | `components/Navbar.jsx`, `Footer.jsx`, `GlowIcon.jsx`, `Modal.jsx`, `OTPVerification.jsx`, `RecommendationCard.jsx`, `RecommendationSummaryPanel.jsx`, `SkincareStepCard.jsx`, `SeasonalGuidancePanel.jsx`, `BeginnerEducationAccordion.jsx`, `components/haircare/*` | Shell chrome, SVG icon family, dialog, OTP form, Task 03A/03B skincare components, Task 04A haircare components |
| Feature Components | `components/Herosection.jsx`, `AIConsultation.jsx` | Landing page (`/`), AI skin screening flow (`/ai-consultation`) |
| Pages | `pages/About.jsx`, `Dashboard.jsx`, `SkincarePlan.jsx`, `Haircare.jsx`, `HaircarePlan.jsx`, `Login.jsx`, `Onboarding.jsx`, `ForgotPassword.jsx`, `Products.jsx`, `Profile.jsx`, `RegisterWithOTP.jsx`, `VerifyOTP.jsx`, `Home.jsx` *(unused)* | Route-level views |
| Data & Logic | `data/products.js`, `everydayEssentials.js`, `beginnerTips.js`, `skincareTips.js`, `skincareRecommender.js`, `ingredientIntelligence.js` | Pure client-side catalog, scoring, tips, ingredient info & interaction rules |
| Verification Scripts | `scripts/validateProducts.js`, `scripts/testRecommender.js` | Standalone Node validation scripts |

## Routing Table (`Frontend/src/App.jsx:29-75`)

| Path | Component | Guard | Notes |
|---|---|---|---|
| `/` | `components/Herosection.jsx` | Public | `pages/Home.jsx` is unused |
| `/login` | `pages/Login.jsx` | Public | Redirects to `state.from || '/dashboard'` |
| `/register` | `pages/RegisterWithOTP.jsx` | Public | Writes `sessionStorage.pendingVerifyEmail` |
| `/verify-otp` | `pages/VerifyOTP.jsx` | Public | Reads `state.email \|\| sessionStorage` |
| `/forgot-password` | `pages/ForgotPassword.jsx` | Public | OTP-based password reset flow |
| `/about` | `pages/About.jsx` | Public | Static educational info |
| `/products` | `pages/Products.jsx` | Public | Reads `state.skinType` & `state.concern`; auth modal on Add-to-Routine for guests |
| `/haircare` | `pages/Haircare.jsx` | Public | Hair education hub + guest stateless self-check; auth enables saving `HairProfile` & recommendations |
| `/haircare-plan` | `pages/HaircarePlan.jsx` | `PrivateRoute` | Personalized wash-day, between-wash & weekly haircare plan, seasonal tips, 15 modules, Task 06 draft preview |
| `/onboarding` | `pages/Onboarding.jsx` | `PrivateRoute` | Optional beauty/budget/privacy onboarding setup |
| `/ai-consultation` | `components/AIConsultation.jsx` | `PrivateRoute` | Protected (note stale `{/* Public Routes */}` comment at `App.jsx:30`) |
| `/dashboard` | `pages/Dashboard.jsx` | `PrivateRoute` | Routines, Skincare Plan CTA, AI screening, weather, quick match, history chart |
| `/skincare-plan` | `pages/SkincarePlan.jsx` | `PrivateRoute` | Personalized AM/PM suggested skincare plans, customization, seasonal guidance, beginner education, Task 06 draft preview |
| `/profile` | `pages/Profile.jsx` | `PrivateRoute` | Username edit & change password |
| `*` | `<Navigate to="/" replace />` | Public | Catch-all |

## State Management Pattern

- No global state library (Redux/Zustand/Context). Uses local `useState`/`useMemo`/`useCallback` + `localStorage` (`token`, `isLoggedIn`, `username`) + `sessionStorage` (`pendingVerifyEmail`) + `window` custom events (`storage`, `profileUpdated`).
- **Known limitation:** `api.js` 401 handler clears `localStorage` and dispatches `storage`, which updates `Navbar`, but does not automatically navigate an already-mounted protected page to `/login` until the next interaction or route change.

## Planned Architecture Improvements (`PLANNED`)

- Route-level code splitting with `React.lazy()` + `Suspense`.
- React Context / AuthProvider backed by `/api/user/me` verification.
- URL query-parameter sync for `/products` filters (`RS-057`).
- Remove unused `pages/Home.jsx` and unused consultation helpers in `services/api.js:118-122`.
