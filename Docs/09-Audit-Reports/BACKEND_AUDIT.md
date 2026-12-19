# Backend Audit

> **Audit Date:** 2026-12-19 | **Commit Audited:** `173547e` | **Files:** 27 files in `Backend/` (+ empty `controllers/`)

## Summary

Backend structure is markedly improved over legacy V1: `helmet`, strict `FRONTEND_URL` CORS, `authLimiter`/`aiLimiter`, `10mb` limits, startup `JWT_SECRET` check, Resend API integration, HF Router orchestrator, weather proxy, magic-byte upload validation, and `node --test` suite are all active. Zero live `.env` files or hardcoded production credentials exist on disk.

## Verified Bugs & Edge Cases

| Severity | File:Line | Finding |
|---|---|---|
| High | `utils/sendEmail.js:35` | Guard checks `'your_resend_api_key'`, mismatching `.env.example:9` (`'re_your_resend_api_key'`); no Resend→SMTP error fallback |
| High | `routes/ai.js:16` | Non-string `analysisType` triggers `TypeError` before `try/finally`, returning `500` and leaking uploaded temp file |
| High | `routes/dashboardRoutes.js:140` | `Number(null)` / `Number('')` evaluates to `0`, corrupting missing confidence as `0%` |
| High | `routes/auth.js:146-154` | Non-atomic `Otp.attempts` increment allows concurrent brute-force race past 5 attempts |
| High | `routes/auth.js:315-348`, `server.js:78-81` | `PUT /api/user/change-password` lacks `authLimiter` and does not revoke existing 7-day JWTs |
| High | `routes/weather.js:7,49-122` | Unbounded `weatherCache` Map (memory DoS), no weather rate limiter, `?lat=&lon=` parses to `(0, 0)` |
| Medium | `routes/auth.js:68-72,98-100` | Unauthenticated `/register` overwrites pending unverified user's username/password without proof |
| Medium | `routes/auth.js:171-202` | `/resend-otp` missing `EMAIL_REGEX`, per-email cooldown, and leaks existence on email fail (`500` vs `200`) |
| Medium | `routes/dashboardRoutes.js:86-128`, `submission.js:52-59` | Unbounded array growth (`checklist/item` has no 50-item cap; `/submit` omits `$slice: 50`) |
| Medium | `routes/submission.js:48` | Persists images to `Backend/uploads/` with no read route or cleanup job |
| Medium | `server.js:116`, `middleware/auth.js:18` | `JWT_SECRET` min length 16 (vs 32 in `.env.example`); `algorithms: ['HS256']` not pinned |
| Medium | `services/ai/orchestrator.js`, `routes/ai.js:47-48` | Raw upstream error strings in `warnings[]` and internal env var names in `503` body |
| Low | `server.js:68-75,130-142` | No `trust proxy`; `/health` returns 200 when DB disconnected; shutdown lacks force-exit timeout & swallows close errors |
| Low | `routes/dashboardRoutes.js:22-25` | `GET /data` mutates DB to re-seed defaults whenever checklist is empty |
| Low | `routes/routine.js:24` | Silently coerces invalid `timeOfDay` (including `'AM'`/`'PM'`) to `'morning'` |
