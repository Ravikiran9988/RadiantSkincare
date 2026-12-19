# Existing Feature Audit (End-to-End Trace)

> **Audit Date:** 2026-12-19 | **Commit Audited:** `173547e`

Every existing feature traced end-to-end across Frontend → API → Backend → Database/External Provider.

| Feature | Frontend | Backend | DB / External | Actual Status |
|---|---|---|---|---|
| Signup + OTP | `RegisterWithOTP.jsx` → `VerifyOTP.jsx` → `OTPVerification.jsx` | `auth.js` `/register`, `/verify-otp`, `/resend-otp` | `User1`, `Otp` (TTL 300s), `sendEmail.js` | `PARTIALLY_IMPLEMENTED` (placeholder bug `sendEmail.js:35`, non-atomic OTP cap, live email `UNVERIFIED`) |
| Login / Logout / Guard | `Login.jsx`, `PrivateRoute.jsx`, `Navbar.jsx`, `api.js` | `auth.js` `/login` | `User1` | `IMPLEMENTED` (live DB `UNVERIFIED`; `localStorage` JWT; no server revocation) |
| Profile & Password | `Profile.jsx` | `auth.js` `/user/me`, `/update-profile`, `/change-password` | `User1` | `PARTIALLY_IMPLEMENTED` (no rate limit on `change-password`, no email re-verify) |
| AI Skin Screening | `AIConsultation.jsx`, `Dashboard.jsx` | `routes/ai.js`, `orchestrator.js`, `hfService.js` | HF Router (or optional `MODEL1_URL`), ephemeral disk | `PARTIALLY_IMPLEMENTED` / live `UNVERIFIED` (`ai.js:16` pre-`try` crash; LLM URL unverified) |
| Product Catalog & Matcher | `Products.jsx`, `Dashboard.jsx`, `products.js`, `skincareRecommender.js` | Client-side only | Static JS (`132` items) | `IMPLEMENTED` (`Complete Routine` filter mismatch; `visibleCount` reset bug) |
| Beginner Mode | `Products.jsx`, `everydayEssentials.js`, `beginnerTips.js` | Client-side only | Static JS (`8` + `8`) | `PARTIALLY_IMPLEMENTED` (`4/8` tips shown; `Lip Care` absent from `PRODUCT_TYPES`) |
| Ingredient Guide | `Products.jsx`, `ingredientIntelligence.js` | Client-side only | Static JS (`5` actives) | `IMPLEMENTED` (missing `Vit C + Salicylic` rule & routine-wide check) |
| AM/PM Routines | `Dashboard.jsx`, `Products.jsx` | `dashboardRoutes.js` `/data`, `/update-checklist`, `/checklist/item` | `User1.routineChecklist` | `IMPLEMENTED` (`checklist/item` lacks cap; overlaps unused `Routine` model) |
| Screening History & Chart | `Dashboard.jsx`, `AIConsultation.jsx` | `dashboardRoutes.js` `/add-history`, `/data` | `User1.analysisHistory` | `PARTIALLY_IMPLEMENTED` (`Number(null) === 0` bug at `dashboardRoutes.js:140`) |
| Weather Guidance | `Dashboard.jsx` | `routes/weather.js` | OpenWeatherMap + 10m Map | `PARTIALLY_IMPLEMENTED` / live `UNVERIFIED` (unbounded Map; `?lat=&lon=` bug) |
| Legacy Telehealth / `model1` / `model2` | Removed (`b036b81`); 5 dead helpers left in `api.js:79-83` | Removed (`92036b3`) | Removed | `DEPRECATED` |
