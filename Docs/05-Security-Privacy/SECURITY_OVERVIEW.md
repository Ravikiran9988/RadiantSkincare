# Security Overview

> **Status:** `CURRENT` (PostgreSQL 16 controls verified + remaining operational gates) | **Last Verified:** 2026-12-30 (main CI baseline from PR #40)
> **Current Audit:** [`../09-Audit-Reports/SECURITY_AUDIT.md`](../09-Audit-Reports/SECURITY_AUDIT.md) | **Production Readiness:** [`../08-Deployment-Operations/PRODUCTION_READINESS.md`](../08-Deployment-Operations/PRODUCTION_READINESS.md)

## Implemented Controls (`CURRENT`)

- **No Live Secrets on Disk:** Zero `.env` files committed; no hardcoded OpenWeatherMap, Resend, Hugging Face, PostgreSQL, or JWT production secrets in active source.
- **HTTP Security & Rate Limiting:** `helmet()` enabled globally (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, etc.); strict `FRONTEND_URL` CORS allowlist (`403` JSON denial on untrusted origins); `10mb` body limits with safe `400` malformed-JSON error handling; `authLimiter` (`60 / 15m`) on auth & password/email/account endpoints; `aiLimiter` (`30 / 15m`) on `/api/ai/*`; `weatherLimiter` (`60 / 15m`) on `/api/weather`; `assistantLimiter` (`40 / 15m`) on assistant messaging; `adminActionLimiter` (`120 / 15m`) on `/api/admin/*`.
- **Authentication, Two-Role RBAC & Bootstrap:** `bcryptjs` cost `10` password & OTP hashing, `crypto.randomInt` 6-digit OTPs with atomic `$inc` attempt caps, `algorithms: ['HS256']` JWT verification with `issuer`/`audience` and `tokenVersion` revocation, strict two-role model (`user` | `admin`) with granular admin governance permissions, `POST /api/register` server-enforced `role: 'user'` (verified against role-escalation attempts in `phase4Security.test.js`), and `bootstrapSuperAdmin.js` aligned with the active `User1`/`AuditLog` PostgreSQL persistence store.
- **Upload Safety & Image Privacy:** `multer.memoryStorage()`, anchored extension/MIME filter, `5 MB` cap, JPEG/PNG/WebP magic-byte + format agreement checks, explicit opt-in consent requirement, `SKIN_IMAGE_RETENTION_DAYS=0` ephemeral discard default, and UUIDv4-safe owner-scoped `PrivateSkinImage` (`app_records`) storage with expiry purge & account-deletion cascade.
- **Dependency Hygiene & CI Gates:** Backend & Frontend `npm audit --omit=dev` both report `0` production vulnerabilities (`nodemailer` `^11.4.1`), enforced in `.github/workflows/ci.yml` alongside `159` Backend unit/regression tests (including PostgreSQL 16 integration), live PostgreSQL 16 integration (`5/5`), and `51/51` Playwright E2E checks (`e2e.yml`).

## Remaining Operational / Legal Items Before Public Launch

1. **Historical Credential Rotation Confirmation:** Confirm out-of-band rotation of legacy `Backend/.env` (`bd8bfa8`) credentials and the old OpenWeather key prior to opening public registration.
2. **External Error Tracking & Neon Backup/Restore Drill:** Finalize production error monitoring and execute/document a Neon PostgreSQL restore drill.
3. **Formal Legal Review & Live Integration Smoke Tests:** Complete counsel review of [`DataHandlingNotice.jsx`](../../Frontend/src/pages/DataHandlingNotice.jsx) (`/privacy`) and [`TermsOfService.jsx`](../../Frontend/src/pages/TermsOfService.jsx) (`/terms`), and verify live Resend/SMTP, Hugging Face Inference Providers, and OpenWeatherMap endpoints in staging.
