# Security & Privacy Architecture

> **Status:** `CURRENT + PROMPT 3 HARDENING` | **Verified:** 2026-12-20

## 1. Controls Already Implemented & Verified

- **Authentication:** `HS256` pinned JWT (`iss`/`aud` validated), bcrypt password hashes, atomic `token_version` revocation on logout/password change/suspension, 6-digit hashed OTP with TTL & atomic 5-attempt cap, 60s resend cooldown.
- **Authorization:** Backend-enforced `auth`, `optionalAuth`, `requireRole`, `requireOwnership`, and granular `adminPermissions[]` registry. Every user-scoped query enforces `req.user.id`.
- **Rate Limiting:** `express-rate-limit` on `/api/register`, `/api/verify-otp`, `/api/resend-otp`, `/api/login`, `/api/forgot-password`, `/api/reset-password`, `/api/user/change-password`, `/api/user/request-email-change`, `/api/user/verify-email-change`, `/api/user/account`, and `/api/ai`.
- **SQL & Input Safety:** Parameterized `pg` / Drizzle SQL everywhere; Helmet security headers; strict CORS allowlist; CSV formula-injection guard (`csvUtils.js`); CMS XSS sanitizer (`cmsSecurityService.js`).
- **AI Safety:** `safetyGuard.js` blocks prompt injection, secret-extraction attempts (including `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `MONGO_URI`, `JWT_SECRET`, `HF_TOKEN`, `RESEND_API_KEY`, `SMTP_PASS`, `OPENWEATHER_API_KEY`), severe-reaction triage escalation, and medical-diagnosis requests.
- **Image Privacy:** In-memory `multer` validation (JPEG/PNG/WebP magic bytes, 5 MB cap), explicit pre-upload consent required, retention disabled by default (`SKIN_IMAGE_RETENTION_DAYS=0`).
- **User Data Controls:** `GET /api/user/export` (redacted JSON stripping `password`, `tokenVersion`, `image.storageKey`), `DELETE /api/user/account` (password-confirmed, cascading delete across user-owned data, protects last active admin).
- **Legal Drafts:** `Docs/05-Security-Privacy/DATA_PRIVACY_POLICY.md` and `TERMS_OF_USE_DRAFT.md` (require qualified legal review before public launch).

## 2. Requirements for Prompts 3–8

- **Guest Session Isolation:** Separate `guest_sessions` table; short 24h expiry; strict rate limit on `POST /api/guest/session`; zero access to personal or admin endpoints.
- **Private Photo Storage (if photo journaling is enabled):** Object storage with signed, time-limited URLs, EXIF stripping, explicit consent, owner-only access, and deletion cascade.
- **Manual Pre-Launch Security Actions:** Confirm rotation of historical `Backend/.env` credentials (`bd8bfa8`) and old OpenWeather key; address `nodemailer` major upgrade (`1` high remaining backend vuln; `0` criticals; Frontend `0` vulns).
