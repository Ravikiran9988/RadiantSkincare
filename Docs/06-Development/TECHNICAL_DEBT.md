# Technical Debt Register

> **Status:** `PARTIALLY REVALIDATED` | **Last Verified:** 2026-12-30
>
> Scope note: items updated below reflect the latest PostgreSQL migration and PR #40 evidence. Other inherited issue descriptions are historical audit findings and require a fresh code-level review before being treated as open defects.

| ID | Severity | Area | Location | Debt / Defect Description | Target WS |
|---|---|---|---|---|---|
| TD-001 | Closed | Backend / Email | `Backend/utils/sendEmail.js` | **Closed in Task 01:** fixed placeholder set & added Resend→SMTP fallback | — |
| TD-002 | High | Backend / AI | `Backend/routes/ai.js:16` | Non-string `analysisType` throws `TypeError` outside `try/finally`, returning 500 and leaking temp upload | WS 1 |
| TD-003 | High | Backend / Data | `Backend/routes/dashboardRoutes.js:140` | `Number(null)` / `Number('')` coerces missing confidence to `0` | WS 1 |
| TD-004 | Closed | Backend / Security | `Backend/routes/auth.js` | **Closed in Task 01:** atomic `findOneAndUpdate` `$inc` + `$lt: 5` cap | — |
| TD-005 | Closed | Backend / Security | `Backend/routes/auth.js`, `server.js` | **Closed in Task 01:** `authLimiter` on `change-password` + `tokenVersion` revocation | — |
| TD-006 | High | Backend / DoS | `Backend/routes/weather.js:7,49-122` | Unbounded `weatherCache` Map + missing weather rate limiter + `?lat=&lon=` parses to `0,0` | WS 1 |
| TD-007 | High | Backend / AI | `Backend/services/ai/llmService.js:53` | Unverified HF Router chat-completions URL path (`/hf-inference/models/<model>/v1/chat/completions`) | WS 1 / WS 3 |
| TD-008 | Medium | Dependencies | `Backend/package-lock.json`, `Frontend/package-lock.json` | PR #40 production dependency audit passed with 0 vulnerabilities; 4 moderate development-only advisories remained in the install output and need targeted review. | WS 15 |
| TD-009 | Closed | Backend / Auth | `Backend/config/env.js`, `middleware/auth.js` | **Closed in Task 01:** `JWT_SECRET` min 32 chars, `HS256` pinned, `iss`/`aud`/`tokenVersion` enforced | — |
| TD-010 | Closed | Backend / Auth | `Backend/routes/auth.js` | **Closed in Task 01:** pending overwrite blocked (`409`), `/resend-otp` validates regex + 60s cooldown | — |
| TD-011 | Medium | Backend / DB | `Backend/models/Routine.js`, `User1.js` | Dual routine models (`Routine` vs `User1.routineChecklist`); `Routine.userId` not unique; unused `User1.otp` & `DashboardData.js` | WS 1 / WS 9 |
| TD-012 | Medium | Backend / Disk | `Backend/routes/submission.js:48,52` | Persists unserved images indefinitely; `$push` omits `$slice: 50`; legacy `Disease` key | WS 1 |
| TD-013 | Medium | Backend / Info | `Backend/services/ai/orchestrator.js`, `routes/ai.js:47-48` | Raw upstream errors in `warnings[]` and env var names in `503` response | WS 1 |
| TD-014 | Medium | Frontend / Data | `Frontend/src/data/products.js:2269-2352`, `everydayEssentials.js:108` | `PROD128`–`PROD132` store step names in `key_ingredients`; `ess-008` uses `'Lip Care'` absent from `PRODUCT_TYPES` | WS 1 / WS 6 |
| TD-015 | Medium | Frontend / Logic | `Frontend/src/pages/Products.jsx`, `skincareRecommender.js:67-79` | Selecting `Complete Routine` diverges grid vs matcher; `visibleCount` not reset on filter change; missing `Vit C + Salicylic` interaction rule | WS 1 / WS 7 |
| TD-016 | Medium | Frontend / A11y | `Modal.jsx`, `Dashboard.jsx`, `AIConsultation.jsx`, `Navbar.jsx` | Missing Tab focus trap, inline `onClose` focus bug, raw `⚠️`/`✕`, unlabelled Dashboard inputs, clickable `<img>`, missing `role="status"`/`aria-live` | WS 15 |
| TD-017 | Medium | Frontend / CSS | `tokens.css:113`, `Dashboard.css`, `AIConsultation.jsx:310` | `rgb(236,73,153)` 1-unit typo (11 lines), ~40 unused selectors in `Dashboard.css`, 13 missing JSX classes incl. `.badge-success`, 72 inline `style={{}}` usages, duplicated `.btn-light`/`.btn-on-brand` | WS 15 |
| TD-018 | Medium | Frontend / Dead Code | `Frontend/src/pages/`, `Frontend/src/services/api.js` | PR #40 removed the unused guest-session API helpers. Other inherited dead-code findings have not yet been re-audited against the current branch. | WS 1 |
| TD-019 | Medium | Docs / Hygiene | `README.md`, `Frontend/README.md`, `Docs/` | Root README and primary database/auth/role/testing/CI documents are refreshed in this branch; Frontend README and remaining dated legacy documentation still need review. | WS 1 |
| TD-020 | Low | Frontend / Copy | `skincareTips.js`, `AIConsultation.jsx:418`, `Dashboard.jsx:412,691`, `Footer.jsx:75` | Mixed UK/US spelling; hardcoded `"132"` strings; Twitter label on `xSocial` icon; `beginnerTips` 5–8 never displayed | WS 1 / WS 4 |
| TD-021 | Closed | Backend / Ops | `Backend/server.js` | **Closed in Task 01:** `TRUST_PROXY` env option, `/ready` DB probe (`503` when down), 10s force-exit shutdown timer | — |

| TD-022 | Medium | E2E / Dependency | `Frontend/package.json`, `Frontend/package-lock.json` | `@playwright/test@1.66.1` is installed temporarily by E2E CI and is not yet declared in the frontend manifest/lockfile. Add it through npm and regenerate the lockfile in an environment with registry access. | WS 15 |
| TD-023 | Low | E2E / Workflow | `.github/workflows/e2e.yml` | Playwright release gate triggers for pull requests targeting main and manual dispatch, but not on every push to main. | WS 15 |
| TD-024 | Medium | Documentation | `Docs/` | Several inherited planning/audit documents still contain legacy MongoDB, guest, Super Admin, or mandatory-OTP descriptions. The documentation index now marks the wider set as partially current; reconcile remaining files in a separate audit. | WS 1 / WS 15 |
