# Security Overview

> **Status:** `CURRENT` (verified controls + open risks) | **Last Verified:** 2026-12-19  
> **Current Audit:** [`../09-Audit-Reports/SECURITY_AUDIT.md`](../09-Audit-Reports/SECURITY_AUDIT.md) | **Historical Baseline:** [`../SECURITY_AUDIT.md`](../SECURITY_AUDIT.md)

## Implemented Controls (`CURRENT`)

- **No Live Secrets on Disk:** Zero `.env` files committed; no hardcoded OpenWeatherMap, Resend, Hugging Face, MongoDB, or JWT production secrets in active source.
- **HTTP Security:** `helmet()` enabled globally; strict `FRONTEND_URL` CORS allowlist (no wildcard non-prod bypass); `10mb` body limits; error messages hidden outside `development`.
- **Rate Limiting:** `authLimiter` (`60 / 15m` per IP) on `/register`, `/verify-otp`, `/resend-otp`, `/login`; `aiLimiter` (`30 / 15m` per IP) on `/api/ai/*`.
- **Authentication & RBAC:** `bcryptjs` cost `10` password & OTP hashing, `crypto.randomInt` 6-digit OTPs in 5-min TTL collection, `password: select false`, startup `JWT_SECRET` requirement (min 16 chars), `role: 'user'` JWT enforcement (`403` otherwise), protected `/ai-consultation`, `/dashboard`, `/profile`, and `/api/ai/*`, `/api/weather`.
- **Upload Safety:** Multer 2 random hex filenames, anchored extension/MIME filter, 5 MB limit, JPEG/PNG/WebP magic-byte verification, ephemeral temp-file cleanup in `finally`, no static `/uploads` exposure.
- **Private Hair Profiles & Plans (Tasks 04A & 04B):** `HairProfile` and `HaircarePlan` require `auth` and scope queries strictly to `req.user.id` (client-supplied `userId` ignored). Guest endpoints (`/api/haircare/education`, `/questionnaire`, `/catalog-status`, `/assessment/preview`) are stateless and never expose private preferences or persist records.

## Open Security Priorities (`PLANNED` · WS 1 / WS 15)

1. **Historical Credential Rotation (HIGH Operational):** `Backend/.env` from legacy commit `bd8bfa8` (`PORT`, `JWT_SECRET`, `MONGO_URI`, `EMAIL_USER`, `EMAIL_PASS`) and previously hardcoded OpenWeatherMap key must be confirmed rotated out-of-band.
2. **Dependency Remediation:** Backend `npm audit` reports **9 vulnerabilities** (3 critical, 4 high, 2 moderate); Frontend reports **23 vulnerabilities** (3 critical, 13 high, 4 moderate, 3 low).
3. **Auth Hardening:** Atomic `Otp.attempts` increment, rate-limit `PUT /api/user/change-password`, per-email cooldown on `/api/resend-otp`, protect unverified accounts from overwrite on `/register`, pin `algorithms: ['HS256']` in `jwt.verify`, raise `JWT_SECRET` minimum to `32` chars, add session revocation.
4. **DoS & Disk Hygiene:** Bound `weatherCache` Map + add weather limiter, cap `checklist/item` and `/api/submit` array lengths, move `ai.js:16` `analysisType` check inside `try/finally`, purge legacy `/api/submit` disk images.
5. **Information Disclosure:** Remove internal env names (`HF_TOKEN`, `MODEL1_URL`) and raw upstream error strings from client responses.
