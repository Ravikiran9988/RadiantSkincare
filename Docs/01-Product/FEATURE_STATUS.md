# Feature Status Matrix

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19 (Branch `feature/task-04b-haircare-plans`)  
> **Classification Values:** `IMPLEMENTED` · `PARTIALLY_IMPLEMENTED` · `BROKEN` · `MISSING` · `UNVERIFIED` · `DEPRECATED`

## Summary Counts (Current Active Codebase)

- **Fully `IMPLEMENTED` (verified in source & unit tests):** Core auth/OTP/password-reset/email-change/onboarding (Task 01), JWT route guards & RBAC, 132-product catalog & matcher, 5-active ingredient guide, Task 03A deterministic recommendation engine (`/api/recommendations/*`), Task 03B personalized AM/PM skincare plans (`/api/skincare-plan/*`, `/skincare-plan`), usage education & 10 beginner modules, AM/PM checklist persistence, history chart, navigation.
- **`PARTIALLY_IMPLEMENTED`:** AI Screening (consent & `analysisType` guard added in `9414c3c`; live HF `UNVERIFIED`), Weather Proxy (`weatherCache` bounded to 100, `updatedAt`, `uvIndex: null`, empty `lat`/`lon` fixed; live OpenWeather `UNVERIFIED`), Skin Profile & Assessment models/services (`9414c3c`; full API/UI integration ongoing), Legacy Beginner Mode on `/products` (`4/8` `beginnerTips`), `Modal` (no Tab focus trap).
- **`BROKEN` / Defective Items Verified in Source:**
  1. `Backend/routes/dashboardRoutes.js:140` `Number(null)` coerces missing confidence to `0`.
  2. `Frontend/src/pages/Products.jsx` selecting `Complete Routine` causes `filteredCatalog` (5 routines) to diverge from `recommendedMatches` (normalizes `'Complete Routine'` to `''`).
  3. `Frontend/src/components/AIConsultation.jsx:310` uses undefined `.badge-success` class.
  4. `Frontend/src/components/Herosection.jsx:12,28` swaps destination links for AI Skin Analysis (`/dashboard`) and Weather-Aware Routines (`/ai-consultation`), and L298 promises a copy button that does not exist.
- **`UNVERIFIED` (No live credentials on disk):** Live MongoDB Atlas/local persistence, Resend API delivery, Gmail SMTP fallback, Hugging Face Router Inference (all 4 models), OpenWeatherMap API responses.
- **`DEPRECATED` (Removed from active tree; historical in tag `v1.0.0`):** Doctor login, Doctor dashboard, Consultation booking, Real-time Socket.IO chat, Python Flask `model1/` (ResNet50), Python Flask `model2/` (RandomForest + unsafe `test.csv`).

## Feature-by-Feature Status Table

| Feature ID(s) | Feature Area | Status | Evidence / Notes |
|---|---|---|---|
| `RS-001` | Registration | `IMPLEMENTED` *(live DB/email `UNVERIFIED`)* | Task 01: rejects pending overwrite (`409`), enforces 2–80 username / 6–72B password, forces `role: 'user'`. |
| `RS-002` | 6-digit OTP verification | `IMPLEMENTED` *(live DB `UNVERIFIED`)* | Task 01: atomic `$inc` 5-attempt cap, hashed TTL `Otp`, digit-only client input. |
| `RS-003` | Resend OTP (Resend API / SMTP) | `IMPLEMENTED` *(live delivery `UNVERIFIED`)* | Task 01: fixed placeholder guard, Resend→SMTP fallback, `EMAIL_REGEX`, 60s per-email cooldown. |
| `RS-004` | Refresh-safe VerifyOTP page | `IMPLEMENTED` | `sessionStorage.pendingVerifyEmail` + 60s countdown timer. |
| `RS-005` | Login & JWT + unverified recovery | `IMPLEMENTED` *(live DB `UNVERIFIED`)* | `HS256` pinned, `iss`/`aud`, `tokenVersion`, dummy bcrypt compare, `403` recovery button. |
| `RS-006` | Protected route guards | `IMPLEMENTED` | `PrivateRoute.jsx` listens to `storage` & `auth:expired`, redirects with `state.from`. |
| `RS-007` | Logout & 401 session cleanup | `IMPLEMENTED` | `POST /api/logout` increments `tokenVersion` server-side; `api.js` handles 401 cleanly. |
| `RS-008` | View & update profile | `IMPLEMENTED` | Username, display name, focus areas, routine complexity, fragrance, budget, climate. |
| `RS-009` | Change password | `IMPLEMENTED` | Behind `authLimiter`, confirm password, toggle on current/new, revokes other sessions, returns rotated token. |
| `RS-010` | Forgot-password reset | `IMPLEMENTED` *(live email `UNVERIFIED`)* | `/forgot-password` + `POST /api/forgot-password` & `/api/reset-password` (revokes sessions). |
| `RS-011` | Email re-verification flow | `IMPLEMENTED` *(live email `UNVERIFIED`)* | `POST /api/user/request-email-change` & `/api/user/verify-email-change` in `Profile.jsx`. |
| `RS-012` | Onboarding quiz & beauty prefs | `IMPLEMENTED` | Optional/skippable `/onboarding` saving general beauty/budget/privacy prefs (skin/hair modules deferred). |
| `RS-013` | Skin Profile model | `PARTIALLY_IMPLEMENTED` | Task 02 models `SkinProfile.js`, `SkinAssessment.js`, and `services/skin/*` exist on branch; API routes still in progress in Task 02. |
| `RS-014` | Image upload validation | `IMPLEMENTED` | Anchored ext/MIME regex, 5 MB cap, JPEG/PNG/WebP magic bytes (`upload.js`, routes). Ext↔magic-byte match not enforced. |
| `RS-015` | Photo consent & disclosure | `PARTIALLY_IMPLEMENTED` | Backend `POST /api/ai/analyze-skin` enforces explicit `consentGiven`/`consent`/`consentAccepted` (`ai.js:75-85`, `9414c3c`); verify frontend consent UI in Task 02. |
| `RS-016` | Image preview & remove control | `PARTIALLY_IMPLEMENTED` | Remove exists in `AIConsultation.jsx`; missing in `Dashboard.jsx` (`fileInputRef` unused); `<img>` click not keyboard-operable. |
| `RS-017`–`RS-018` | AI skin screening (HF Router) | `PARTIALLY_IMPLEMENTED` / `UNVERIFIED` | Code hardened (`finally` cleanup, retry, no `Math.random()`, `analysisType` type guard fixed at `ai.js:66-72`); live HF endpoint path/models `UNVERIFIED`. |
| `RS-019` | AI explanation summary | `PARTIALLY_IMPLEMENTED` | Safe fallback tested & passes (`api.test.js:89-112`); live LLM endpoint `UNVERIFIED`; `AIConsultation.jsx` swallows errors silently. |
| `RS-020` | Non-diagnostic disclaimer | `IMPLEMENTED` | Present in `AIConsultation.jsx`, `Dashboard.jsx`, `Products.jsx`, `About.jsx`, `Herosection.jsx`, `llmService.js`. |
| `RS-022` | Screening → Products handoff | `IMPLEMENTED` | `location.state` passed from `AIConsultation.jsx:372` & `Dashboard.jsx:728`, read in `Products.jsx:54-61`. |
| `RS-023`–`RS-024` | Summary export & delete history | `MISSING` | Copy-ready summary advertised at `Herosection.jsx:298` but absent. |
| `RS-025` | Profile skincare tips (`29` + `5`), recommendation engine & personalized AM/PM skincare plan | `IMPLEMENTED` *(live DB/weather `UNVERIFIED`)* | Task 03A (`Backend/services/recommendations/*`, `/api/recommendations/*`) + Task 03B (`SkincarePlan`, `Backend/services/skincarePlan/*`, `/api/skincare-plan/*`, `/skincare-plan` UI, usage education, 10 beginner modules, Task 06 contract `skincare-plan-to-routine-v1`). 66/66 backend tests pass (mock DB). |
| `RS-027` | Beginner mode (`8` essentials + tips) & 10 beginner skincare education modules | `IMPLEMENTED` | Task 03B added expandable 10-topic `BeginnerEducationAccordion` on `/skincare-plan` (`GET /api/skincare-plan/education`). Legacy `/products` still shows `4/8` `beginnerTips`. |
| `RS-028`–`RS-030` | Weather proxy, city, manual & seasonal fallback | `PARTIALLY_IMPLEMENTED` / `UNVERIFIED` | Task 03B bounded `weatherCache` (`MAX_CACHE_ENTRIES = 100`), fixed empty `?lat=&lon=`, added `dry` humidity detection, real `updatedAt`, explicit `uvIndex: null`, and `seasonalGuidanceService.js`. Live OpenWeather remains `UNVERIFIED`. |
| `RS-035`–`RS-043` | Hair Intelligence, Profile, Assessment, Weekly Plan & Seasonal Guidance | `IMPLEMENTED` *(live DB/weather `UNVERIFIED`; `0` haircare SKUs)* | Task 04A (`HairProfile.js`, `services/haircare/*`, `/api/haircare/*`, `/haircare` public edu + guest preview + auth profile/recs) + Task 04B (`HaircarePlan.js`, `services/haircarePlan/*`, `/api/haircare-plan/*`, `/haircare-plan` UI, 15 beginner modules, Task 06 contract `haircare-plan-to-routine-v1`). 93/93 backend tests pass (mock DB). |
| `RS-044`–`RS-046` | Full haircare catalog, advanced hair ingredient analyzer & hair progress log | `MISSING` | Current catalog is skincare-only (0 verified haircare items). Reserved for Tasks 05–07. |
| `RS-047`–`RS-052` | 132-product catalog, search, filter, matcher, modal, pagination | `IMPLEMENTED` | Validated via `validateProducts.js` & `testRecommender.js`. Minor bugs: `Complete Routine` matcher mismatch, `visibleCount` reset on filter change. |
| `RS-053`–`RS-058` | Catalog DB backend, third-party refs, bookmarks, URL filters | `MISSING` | Static JS file only. |
| `RS-059`–`RS-061` | 5-active ingredient guide, lookup, basic warnings | `IMPLEMENTED` | Verified in `testRecommender.js`. Missing `Vit C + Salicylic` rule & routine-wide check. |
| `RS-062`–`RS-080` | Full INCI, routine checker, smart tools | `MISSING` | Planned in WS 7–8. |
| `RS-081`–`RS-084` | AM/PM checklist, tabs, completion %, atomic add | `IMPLEMENTED` | `User1.routineChecklist` + `dashboardRoutes.js`. Visual progress bar missing (`Dashboard.jsx`). |
| `RS-085`–`RS-092` | Unified routine model, cycling, schedules, templates | `MISSING` | Legacy `models/Routine.js` overlaps `User1.routineChecklist` (unused by UI). |
| `RS-093`–`RS-102` | Product Shelf & PAO tracking | `MISSING` | Planned in WS 10. |
| `RS-103`–`RS-105` | Screening history, filter, confidence Chart.js chart | `IMPLEMENTED` | Renders chart only with `>= 2` numeric confidence records (`Dashboard.jsx:375-395`). |
| `RS-106` | `Number(null)` confidence bug & `$slice: 50` | `BROKEN` | `dashboardRoutes.js:140` stores `0` for `null`; `submission.js:52` omits `$slice: 50`. |
| `RS-107`–`RS-140` | Journal, Content, Admin/Super Admin, AI Beauty Assistant | `MISSING` | Planned in WS 11–14. |
| `RS-141`–`RS-150` | Full hardening, privacy lifecycle, a11y fixes, CI/CD, E2E, launch | `PARTIALLY_IMPLEMENTED` | Helmet/CORS/rate-limit/tests partially present; CI/CD, E2E, account deletion, `Modal` focus trap absent. |
| *(Legacy V1)* | Doctor login/dashboard, booking, Socket.IO chat, `model1/`, `model2/` | `DEPRECATED` | Removed from active tree (`92036b3`–`5470449`). Unused consultation stubs remain in `Frontend/src/services/api.js:118-122`. |
