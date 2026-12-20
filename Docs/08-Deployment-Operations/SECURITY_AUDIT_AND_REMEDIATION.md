# Security Audit & Remediation Summary

**Branch:** `feat/prompt-9-final-release-gate`

## Verified Controls
- Backend `auth`, `requireRole`, `requirePermission`, and `req.user.id` ownership checks verified across `142` passing backend tests.
- Learning Hub `GET /api/learning/courses/:courseCode` strips `correctOptionIndex` before sending quiz payloads (`answerLeaked=false` verified live on Neon PostgreSQL).
- Unauthenticated `GET /api/learning/progress` returns `401`.
- Unknown `/api/*` routes return JSON `404`.
- `Frontend/vercel.json` excludes `/api` from SPA HTML rewrites and sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.
- Wildcard `*` route now renders `NotFound` (`404`) rather than silently redirecting to `/`.
- Secrets remain strictly server-side (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `JWT_SECRET`, AI provider keys never leaked to frontend).

## Production Dependency Audit (`npm audit --omit=dev --audit-level=high`)
- **Frontend:** **`0` vulnerabilities** (`exit 0`).
- **Backend:** **`1` high severity vulnerability** — `nodemailer <=10.1.3` (fix requires breaking upgrade to `nodemailer@10.6.8`; intentionally NOT force-upgraded blindly without testing email OTP delivery).

## Open Pre-Launch Security & Infrastructure Items
1. Evaluate and safely upgrade `nodemailer` to `>=10.6.8` in a dedicated PR with Resend/SMTP verification.
2. Configure private cloud object storage for permanent user photos (journal/skin/hair attachments).
3. Run `.github/workflows/e2e.yml` on GitHub Actions to execute full Playwright E2E + Chromium checks in an isolated `postgres:16` environment.
