# Technical Debt Register

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

| ID | Severity | Area | Location | Debt / Defect Description | Target WS |
|---|---|---|---|---|---|
| TD-001 | High | Backend / Email | `Backend/utils/sendEmail.js:35` | Placeholder check `'your_resend_api_key'` mismatches `.env.example:9` (`'re_your_resend_api_key'`); no Resend→SMTP fallback on error | WS 1 |
| TD-002 | High | Backend / AI | `Backend/routes/ai.js:16` | Non-string `analysisType` throws `TypeError` outside `try/finally`, returning 500 and leaking temp upload | WS 1 |
| TD-003 | High | Backend / Data | `Backend/routes/dashboardRoutes.js:140` | `Number(null)` / `Number('')` coerces missing confidence to `0` | WS 1 |
| TD-004 | High | Backend / Security | `Backend/routes/auth.js:146-154` | Non-atomic `Otp.attempts` increment allows concurrent race past 5 attempts | WS 1 |
| TD-005 | High | Backend / Security | `Backend/routes/auth.js:315-348`, `server.js:78-81` | `PUT /api/user/change-password` lacks `authLimiter` and doesn't revoke existing JWTs | WS 1 / WS 2 |
| TD-006 | High | Backend / DoS | `Backend/routes/weather.js:7,49-122` | Unbounded `weatherCache` Map + missing weather rate limiter + `?lat=&lon=` parses to `0,0` | WS 1 |
| TD-007 | High | Backend / AI | `Backend/services/ai/llmService.js:53` | Unverified HF Router chat-completions URL path (`/hf-inference/models/<model>/v1/chat/completions`) | WS 1 / WS 3 |
| TD-008 | High | Dependencies | `Backend/package-lock.json`, `Frontend/package-lock.json` | Backend: 9 vulns (3 crit, 4 high); Frontend: 23 vulns (3 crit, 13 high) | WS 15 |
| TD-009 | Medium | Backend / Auth | `Backend/server.js:116`, `middleware/auth.js:18` | `JWT_SECRET` min length 16 (vs 32 in `.env.example`); `algorithms: ['HS256']` not pinned; lacks `aud`/`iss` | WS 1 |
| TD-010 | Medium | Backend / Auth | `Backend/routes/auth.js:68-72,171-202` | Unverified account overwrite on `/register`; `/resend-otp` missing `EMAIL_REGEX` & per-email cooldown | WS 1 / WS 2 |
| TD-011 | Medium | Backend / DB | `Backend/models/Routine.js`, `User1.js` | Dual routine models (`Routine` vs `User1.routineChecklist`); `Routine.userId` not unique; unused `User1.otp` & `DashboardData.js` | WS 1 / WS 9 |
| TD-012 | Medium | Backend / Disk | `Backend/routes/submission.js:48,52` | Persists unserved images indefinitely; `$push` omits `$slice: 50`; legacy `Disease` key | WS 1 |
| TD-013 | Medium | Backend / Info | `Backend/services/ai/orchestrator.js`, `routes/ai.js:47-48` | Raw upstream errors in `warnings[]` and env var names in `503` response | WS 1 |
| TD-014 | Medium | Frontend / Data | `Frontend/src/data/products.js:2269-2352`, `everydayEssentials.js:108` | `PROD128`–`PROD132` store step names in `key_ingredients`; `ess-008` uses `'Lip Care'` absent from `PRODUCT_TYPES` | WS 1 / WS 6 |
| TD-015 | Medium | Frontend / Logic | `Frontend/src/pages/Products.jsx`, `skincareRecommender.js:67-79` | Selecting `Complete Routine` diverges grid vs matcher; `visibleCount` not reset on filter change; missing `Vit C + Salicylic` interaction rule | WS 1 / WS 7 |
| TD-016 | Medium | Frontend / A11y | `Modal.jsx`, `Dashboard.jsx`, `AIConsultation.jsx`, `Navbar.jsx` | Missing Tab focus trap, inline `onClose` focus bug, raw `⚠️`/`✕`, unlabelled Dashboard inputs, clickable `<img>`, missing `role="status"`/`aria-live` | WS 15 |
| TD-017 | Medium | Frontend / CSS | `tokens.css:113`, `Dashboard.css`, `AIConsultation.jsx:310` | `rgb(236,73,153)` 1-unit typo (11 lines), ~40 unused selectors in `Dashboard.css`, 13 missing JSX classes incl. `.badge-success`, 72 inline `style={{}}` usages, duplicated `.btn-light`/`.btn-on-brand` | WS 15 |
| TD-018 | Medium | Frontend / Dead Code | `pages/Home.jsx`, `services/api.js:69-72,79-83`, `Herosection.jsx:12,28,298` | Unused `Home.jsx`, 6 unused API helpers, swapped feature-card links, promised copy button absent, dead guest branches in `AIConsultation.jsx:30,382-386`, `Herosection.jsx` vs `HeroSection.css` casing mismatch | WS 1 |
| TD-019 | Medium | Docs / Hygiene | `README.md`, `.gitignore`, `Backend/.env.example`, `Frontend/README.md` | Stale `README.md` references `model1`/`model2`/`npm start`/checkout; missing `HF_INFERENCE_BASE_URL` in `.env.example`; unused `VITE_APP_NAME`; empty `Backend/controllers/` | WS 1 |
| TD-020 | Low | Frontend / Copy | `skincareTips.js`, `AIConsultation.jsx:418`, `Dashboard.jsx:412,691`, `Footer.jsx:75` | Mixed UK/US spelling; hardcoded `"132"` strings; Twitter label on `xSocial` icon; `beginnerTips` 5–8 never displayed | WS 1 / WS 4 |
| TD-021 | Low | Backend / Ops | `Backend/server.js:68-75,130-142` | No `trust proxy`; `/health` returns 200 when DB disconnected; shutdown lacks force timeout | WS 15 |
