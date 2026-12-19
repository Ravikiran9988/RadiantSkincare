# Frontend Audit

> **Audit Date:** 2026-12-19 | **Commit Audited:** `173547e` | **Files:** 24 JS/JSX/HTML/config/SVG files

## Key Findings

### High / Functional Defects
1. **`Products.jsx` + `skincareRecommender.js:67-79`:** `Complete Routine` normalizes to `''`, so top matches disagree with the filtered catalog grid (5 routines).
2. **`Products.jsx`:** `visibleCount` does not reset to `24` when filters or `searchQuery` change.
3. **`Herosection.jsx:12,28,298`:** `"AI Skin Analysis"` links to `/dashboard` while `"Weather-Aware Routines"` links to `/ai-consultation` (swapped); copy promises *"copy-ready summary"* which does not exist; fictional `PureGlow`/`NeutroCare`/`SunSafe` remain in data array (unrendered brand names).
4. **`Dashboard.jsx:273-309`:** If `addAnalysisHistory` fails after `analyzeSkin` succeeds, the catch replaces `analysisError` even though AI succeeded.
5. **`AIConsultation.jsx:345-348` & `Dashboard.jsx:628-629`:** `!== null` checks render `undefined%` / `undefined°C` if fields are `undefined` instead of `null`.

### Medium / Dead Code & UX Gaps
6. **`pages/Home.jsx`:** Unused 8-line wrapper (`App.jsx` mounts `Herosection.jsx`).
7. **`services/api.js:34,69-72,79-83`:** `/resend-otp` omitted from `isAuthRoute` in 401 handler; `submitSkinAnalysis` + 5 consultation helpers have 0 callers.
8. **`AIConsultation.jsx:30,120,382-386`:** Unreachable guest-mode branches because `/ai-consultation` is wrapped in `<PrivateRoute>` (`App.jsx:35-42`, stale `{/* Public Routes */}` comment).
9. **`Dashboard.jsx:548`:** `fileInputRef` unused (no Remove Photo button); `AIConsultation.jsx:418` & `Dashboard.jsx:412,691` hardcode `"132"`.
10. **`products.js:2269-2352`:** `PROD128`–`PROD132` store step names in `key_ingredients` (causing `PROD131` & `PROD132` to match ingredient searches).
11. **`everydayEssentials.js:108-121`:** `ess-008` uses `'Lip Care'` (absent from `PRODUCT_TYPES`).
12. **`Products.jsx:312`:** Shows `beginnerTips.slice(0, 4)` (tips 5–8 unreachable).
13. **`ingredientIntelligence.js:95-122`:** Missing `Vitamin C + Salicylic Acid` interaction rule advertised at `L67`.
14. **`OTPVerification.jsx:89,94`:** Allows non-digits in state; hint contradicts `Resend OTP` button.
15. **`Login.jsx`, `RegisterWithOTP.jsx`, `Profile.jsx`:** Missing client-side password minLength/confirm rules and forgot-password flow; `Navbar.jsx:27-36` clears user on transient network error.
16. **Unused Env & Assets:** `VITE_APP_NAME` unused; 13 unused icons in `GlowIcon.jsx`; `Herosection.jsx` vs `HeroSection.css` filename casing mismatch.
17. **Accessibility:** Detailed in [`DESIGN_AUDIT.md`](./DESIGN_AUDIT.md) (`Modal.jsx` focus trap & `onClose` re-render bug, unlabelled Dashboard inputs, clickable `<img>`, raw `⚠️`/`✕`).

## Verified Passing Checks
- `Frontend npm run lint`: **PASS** (`0` errors, `0` warnings).
- `Frontend node scripts/validateProducts.js`: **PASS** (`132` products).
- `Frontend node scripts/testRecommender.js`: **PASS** (`8` assertions).
- `Frontend npm run build`: **PASS** (4 JS chunks, max `363.32 kB`, 0 warnings).
