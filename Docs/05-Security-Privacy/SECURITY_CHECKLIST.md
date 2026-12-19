# Security Checklist (PR & Pre-Release)

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Every Pull Request

- [ ] No secrets, API keys, passwords, tokens, or `.env` files added to code or docs.
- [ ] All new/modified backend endpoints enforce `auth` (or `requireRole` once added) and scope DB queries strictly to `req.user.id`.
- [ ] Request body/query/params validated for exact types, formats, min/max lengths, and array size caps.
- [ ] File uploads validate extension + MIME + magic bytes + size limit, and clean up temp files in `finally` (or use `memoryStorage()`).
- [ ] No raw stack traces, upstream provider errors, or internal env var names returned to clients.
- [ ] No `Math.random()` for security/OTP values (use `crypto.randomInt` / `crypto.randomBytes`).
- [ ] No `dangerouslySetInnerHTML`, `eval`, or unsanitized HTML interpolation.
- [ ] New external calls define explicit timeouts and bounded retries.
- [ ] LLM prompts sanitize user data and preserve non-diagnostic system guardrails.
- [ ] `Backend npm test`, `Frontend npm run lint`, `Frontend npm run build` pass.

## Pre-Release / Production Gate

- [ ] Historical secrets (`MONGO_URI`, `JWT_SECRET`, `EMAIL_PASS`, old OpenWeather key) confirmed rotated.
- [ ] `JWT_SECRET` ≥ 32 cryptographically random bytes in production env.
- [ ] `NODE_ENV=production` and exact HTTPS `FRONTEND_URL` allowlist configured.
- [ ] `app.set('trust proxy', 1)` configured if running behind a reverse proxy (Render/Railway/Nginx).
- [ ] `npm audit` critical/high vulnerabilities resolved or documented with risk acceptance.
- [x] Atomic `Otp.attempts`, `change-password` rate limiter, `JWT_SECRET` ≥ 32, `HS256` pin, and `tokenVersion` revocation implemented (Task 01).
- [ ] Bounded `weatherCache` deployed (deferred — outside Task 01 scope).
- [ ] Explicit image-processing consent UX live (`RS-015`).
- [ ] Automated DB backup & restore drill verified.
