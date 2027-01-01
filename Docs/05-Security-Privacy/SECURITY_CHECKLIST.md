# Security Checklist (PR & Pre-Release)

> **Status:** Current implementation checklist and open launch gates.  
> **Last verified:** 1 January 2027 (`main` commit `4b79aa4`).

Use this checklist for every code change and again before a public production launch. A passing CI run is evidence for the checks it executes; it is not evidence that external production services or operational recovery have been tested.

## Every pull request

- [ ] No secrets, API keys, passwords, tokens, production data, private images, or `.env` files are added to code, fixtures, logs, or docs.
- [ ] New and modified endpoints enforce authentication and the correct role/permission. User-owned reads and writes are scoped to the authenticated `req.user.id`.
- [ ] Request body, query, and path parameters are validated for type, format, length, numeric bounds, and collection-size limits.
- [ ] File uploads validate allowed extension, MIME type, magic bytes, and maximum size; use memory buffering or guaranteed cleanup.
- [ ] Responses do not expose raw stack traces, database errors, upstream provider bodies, internal environment names, or secrets.
- [ ] Security-sensitive tokens and OTPs use cryptographically secure randomness and hashed-at-rest storage where applicable.
- [ ] No unsafe HTML rendering, `eval`, unsanitized interpolation, or user-controlled SQL.
- [ ] External requests have explicit timeouts, bounded retries, and controlled error handling.
- [ ] AI prompts retain cosmetic-only boundaries, handle prompt injection, and do not mix public RAG data with another user's private context.
- [ ] Admin mutations enforce backend permissions and create sanitized audit events.
- [ ] Add regression tests for security-sensitive behavior; do not rely on hiding UI controls as authorization.

## Implemented controls in the current codebase

The following controls are present in the current `main` implementation and have automated coverage in the repository:

- JWT verification pins HS256 and validates issuer, audience, expiry, account role, suspension state, and token version against the PostgreSQL-backed account.
- Startup configuration requires a JWT secret of at least 32 characters.
- Only `user` and `admin` are accepted application roles; the database role is authoritative.
- Authentication, AI, assistant, and weather endpoints use rate limits.
- Helmet security headers and a strict configured CORS origin allowlist are applied by the Express server.
- Skin-image uploads use content validation and in-memory handling; explicit consent is required, and the default retention is immediate discard after inference.
- Admin CMS, RBAC, account lifecycle, privacy, and audit behavior have regression/E2E tests.

## Current CI evidence (1 January 2027)

At commit `4b79aa4`:

- Backend: **206/206 tests passed**, including the PostgreSQL 16 full repository integration suite; 0 skipped.
- Frontend: **19/19 tests passed**; ESLint, catalogue checks, recommendation checks, and production build passed.
- Backend and frontend `npm audit --omit=dev`: **0 production dependency vulnerabilities**.
- Playwright: 93 tests executed; 92 passed and one Admin CMS test was flaky before passing on retry.

This is code/CI evidence using disposable CI infrastructure. It does not confirm live Render/Vercel settings, credential rotation, provider availability, or production recovery.

## Pre-release / production gate

- [ ] Confirm all previously committed credentials have been rotated, including any historical backend database, JWT, email, and weather credentials. Removing a secret from the current tree does not invalidate copies in Git history.
- [ ] Confirm production `JWT_SECRET` is unique, random, and at least 32 characters.
- [ ] Confirm `NODE_ENV=production`, HTTPS frontend origin allowlisting, and correct Render proxy trust.
- [ ] Confirm production `DATABASE_URL` is pooled and `DATABASE_URL_UNPOOLED` is direct; never print credentials when debugging.
- [ ] Verify live Resend/SMTP delivery, password recovery, Hugging Face inference, Groq assistant generation, and OpenWeatherMap responses.
- [ ] Verify the deployed skin-image retention policy and storage behavior; default `SKIN_IMAGE_RETENTION_DAYS=0` should discard the upload after inference.
- [ ] Verify Neon automated backup/PITR settings and complete a documented restore drill.
- [ ] Add and test external error monitoring/alerting and an incident-response contact/runbook.
- [ ] Complete formal legal review of privacy, image-processing consent, retention, and terms before public launch.
- [ ] Complete a live staging smoke test and accessibility/security review.

## Release notes

Production dependency audit results use `npm audit --omit=dev`; they do not represent a clean full audit of development tooling. Review full dependency advisories separately and document any accepted risk before release.
