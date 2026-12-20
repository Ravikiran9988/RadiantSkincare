# Complete Route & Module Map

> **Status:** `CURRENT + PROPOSED` | **Verified against `Frontend/src/App.jsx`:** 2026-12-20

## 1. Existing Active Frontend Routes (`21` Routes + `*` Fallback)

| Route | Component | Current Access | Module |
|---|---|---|---|
| `/` | `Herosection.jsx` | Public | Landing |
| `/about` | `About.jsx` | Public | Info |
| `/login` | `Login.jsx` | Public | Auth |
| `/register` | `RegisterWithOTP.jsx` | Public | Auth |
| `/verify-otp` | `VerifyOTP.jsx` | Public | Auth |
| `/forgot-password` | `ForgotPassword.jsx` | Public | Auth |
| `/products` | `Products.jsx` | Public | Product Explorer |
| `/intelligence` | `ProductIntelligence.jsx` | Public | Ingredient Intelligence |
| `/haircare` | `Haircare.jsx` | Public (auth for save) | Hair Care |
| `/discover` | `DiscoverHub.jsx` | Public (auth for save/progress) | Learning / Discover |
| `/assistant` | `BeautyAssistant.jsx` | Public (guest-chat) / Auth (full) | AI Assistant |
| `/onboarding` | `Onboarding.jsx` | Protected (`PrivateRoute`) | Onboarding |
| `/ai-consultation` | `AIConsultation.jsx` | Protected | Skin Analysis |
| `/dashboard` | `Dashboard.jsx` | Protected | Main User Dashboard |
| `/skincare-plan` | `SkincarePlan.jsx` | Protected | Skin Care |
| `/haircare-plan` | `HaircarePlan.jsx` | Protected | Hair Care |
| `/routines` | `RoutineHub.jsx` | Protected | Routine Studio & My Shelf |
| `/journal` | `JournalHub.jsx` | Protected | Journal & Progress |
| `/profile` | `Profile.jsx` | Protected | Profile, Export & Delete |
| `/admin` | `AdminConsole.jsx` | Protected (Admin RBAC server-side) | Admin Portal |
| `/super-admin` | `SuperAdminConsole.jsx` | Protected (Super-admin RBAC server-side) | Super-admin Control Plane |

*(Unused legacy page file: `Frontend/src/pages/Home.jsx` — safe to remove in Prompt 4 cleanup.)*

## 2. Proposed New Module Routes (Prompts 3–8)

| Route | Purpose | Access | Prompt |
|---|---|---|---|
| `/guest` & `/guest/dashboard` | Username-only guest entry & Guest Dashboard | Public / Guest | 3 & 5 |
| `/skin` & `/skin/dashboard` | Skin Care public overview & dedicated Skin Dashboard | Public / User | 5 & 6 |
| `/haircare/overview` & `/haircare/dashboard` | Hair Care public overview & dedicated Hair Dashboard | Public / User | 5 & 6 |
| `/routines/overview` | Public Routine Studio overview + example templates | Public | 4 & 7 |
| `/planner` | Combined Personal Care Planner (skin + hair calendar) | User | 7 |
| `/learn`, `/learn/skincare`, `/learn/haircare`, `/learn/ingredients`, `/learn/courses/:id` | Dedicated Learning Hub (Academies, courses, lessons, quizzes, progress) | Public (browse) / User (track) | 8 |
| `/notifications` | Dedicated Notification Center & preferences | User | 7 |

## 3. Existing Backend Route Modules (`17` Files, `186` Handlers + `3` Root/Health)

`auth.js` (`16`), `dashboardRoutes.js` (`7`), `ai.js` (`2`), `submission.js` (`1`), `weather.js` (`1`), `recommendations.js` (`6`), `skincarePlan.js` (`8`), `haircare.js` (`12`), `haircarePlan.js` (`8`), `productIntelligence.js` (`19`), `routine.js` (`2`), `routineManagement.js` (`28`), `journalHub.js` (`16`), `engagement.js` (`18`), `admin.js` (`14`), `adminCms.js` (`17`), `assistant.js` (`11`), plus `server.js` (`/`, `/health`, `/ready`).
