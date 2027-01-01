# Complete Route & Module Map

> **Status:** `CURRENT` | **Verified against `main` (`1bd30077`):** 2027-01-01  
> **Roles:** Strictly `user` and `admin` (no `super_admin` route or guest accounts/guest chat).

## 1. Active Frontend Routes (`Frontend/src/App.jsx` — `45` `<Route>` entries)

`18` public rendered routes + `22` protected rendered routes + `4` redirects + `1` catch-all (`*`).

| Route | Component / Target | Access | Module |
|---|---|---|---|
| `/` | `Herosection.jsx` | Public | Landing (WS 16 deferred) |
| `/login` | `Login.jsx` | Public | Auth |
| `/register` | `RegisterWithOTP.jsx` | Public | Auth |
| `/verify-otp` | `VerifyOTP.jsx` | Public | Auth (optional email verification) |
| `/forgot-password` | `ForgotPassword.jsx` | Public | Auth |
| `/about` | `About.jsx` | Public | Info |
| `/privacy` | `DataHandlingNotice.jsx` | Public | Legal / Privacy |
| `/privacy-policy` | `<Navigate to="/privacy" />` | Redirect | Legal alias |
| `/terms` | `TermsOfService.jsx` | Public | Legal / Terms |
| `/terms-of-service` | `<Navigate to="/terms" />` | Redirect | Legal alias |
| `/products` | `Products.jsx` | Public | Product Explorer (`318` refs) |
| `/products/:productId` | `ProductDetail.jsx` | Public | Product Detail (12 sections) |
| `/ingredients` | `IngredientsDashboard.jsx` | Public | Ingredient Explorer (`231` KB) |
| `/ingredients/:ingredientId` | `IngredientDetail.jsx` | Public | Ingredient Detail (19 sections) |
| `/intelligence` | `ProductIntelligence.jsx` | Public | Analyzer / Compatibility / Compare |
| `/discover` | `DiscoverHub.jsx` | Public (auth to save/track) | Discover, Tips & Collections |
| `/learn` | `LearningHub.jsx` | Public | Learning Hub |
| `/learn/dashboard` | `LearningHub.jsx` | Protected (`PrivateRoute`) | Learner Dashboard |
| `/learning/courses` | `LearningHub.jsx` | Public | Course Catalog |
| `/learning/courses/:courseCode` | `LearningCourseDetail.jsx` | Public (auth to track) | Course & Lesson Reader |
| `/haircare` | `Haircare.jsx` | Public | Haircare Hub & Education |
| `/haircare/overview` | `<Navigate to="/haircare/dashboard" />` | Redirect | Haircare alias |
| `/skin` | `<Navigate to="/skin/dashboard" />` | Redirect | Skin alias |
| `/onboarding` | `Onboarding.jsx` | Protected | Optional Onboarding |
| `/dashboard` | `Dashboard.jsx` | Protected | Main User Dashboard |
| `/skin/dashboard` | `SkinDashboard.jsx` | Protected | Skin Workspace |
| `/skin/assessment` | `SkinTypeAssessment.jsx` | Protected | Skin Assessment Hub |
| `/skin/assessment/manual` | `ManualSkinAssessment.jsx` | Protected | Manual Skin Assessment |
| `/skin/assessment/ai` | `AIConsultation.jsx` | Protected | AI Skin Screening |
| `/ai-consultation` | `AIConsultation.jsx` | Protected | AI Skin Screening (alias) |
| `/skincare-plan` | `SkincarePlan.jsx` | Protected | Skincare Plan |
| `/haircare/dashboard` | `HairDashboard.jsx` | Protected | Hair Workspace |
| `/haircare/assessment` | `HairTypeAssessment.jsx` | Protected | Hair Assessment (6-attribute manual) |
| `/haircare/assessment/manual` | `ManualHairAssessment.jsx` | Protected | Manual Hair Assessment |
| `/haircare-plan` | `HaircarePlan.jsx` | Protected | Haircare Plan |
| `/routines` | `RoutineHub.jsx` | Protected | Routine Studio |
| `/shelf` | `RoutineHub.jsx` (`defaultTab="shelf"`) | Protected | Personal Product Shelf |
| `/planner` | `PersonalCarePlanner.jsx` | Protected | Personal Care Planner |
| `/journal` | `JournalHub.jsx` | Protected | Beauty Journal |
| `/progress` | `JournalHub.jsx` (`defaultTab="insights"`) | Protected | Progress Insights |
| `/assistant` | `BeautyAssistant.jsx` | Protected (`guest-chat` returns `404`) | AI Beauty / Skin / Hair Assistant |
| `/notifications` | `Notifications.jsx` | Protected | Notification Center |
| `/profile` | `Profile.jsx` | Protected | Profile, Security & Exports |
| `/admin` | `AdminConsole.jsx` | Protected (Admin RBAC server-side) | Admin & CMS Console |
| `*` | `NotFound.jsx` | Public | 404 Fallback |

## 2. Active Backend Route Modules (`Backend/routes/` — `19` Files, `280` Handlers)

| File | Handlers | Notes |
|---|---|---|
| `adminCms.js` | 59 | Content, Products, Ingredients, Challenges, Learning Hub, Versions, Analytics, Audit, Settings (no collections CRUD yet) |
| `productIntelligence.js` | 35 | Unified catalog, ingredients, suggestions, preferences, compare, INCI analyzer, saved/recently-viewed |
| `learning.js` | 32 | Academies, paths, courses, lessons, quizzes (paginated), flashcards, badges, dashboard |
| `routineManagement.js` | 29 | Tracked routines, logs, calendar, shelf, patch tests, notifications |
| `engagement.js` | 19 | Feed, content, 8 collections, dual daily tips, challenges, saved, achievements |
| `auth.js` | 16 | Register, login, optional verify OTP, password reset, email change, profile, export, delete |
| `journalHub.js` | 16 | Entries, daily check-ins (incl. hair fields), goals, product experiences, insights, export |
| `admin.js` | 14 | Users, admin governance, roles/permissions |
| `haircare.js` | 12 | Hair profile, assessment, recommendations |
| `assistant.js` | 11 | Status (`streamingSupported: false`), conversations, RAG messages, feedback (`guest-chat` → `404`) |
| `dashboardRoutes.js` | 8 | Data, activity, checklist, history add/export/delete-one/clear-all |
| `haircarePlan.js` | 8 | Weekly haircare plan |
| `skincarePlan.js` | 8 | AM/PM skincare plan & beginner education |
| `recommendations.js` | 6 | Skincare tips & recommendations |
| `ai.js` | 2 | AI skin-type screening |
| `routine.js` | 2 | Legacy routine compatibility route |
| `routineTemplates.js` | 1 | Starter routine templates |
| `submission.js` | 1 | Legacy upload/submission handler |
| `weather.js` | 1 | OpenWeatherMap proxy |

Plus `Backend/server.js` root/health routes (`/`, `/health`, `/ready`).
