# API Audit

> **Audit Date:** 2026-12-19 | **Commit Audited:** `173547e` | **Total Mounted Routes:** 19 (`/` + `/health` + 17 under `/api`)

## Audit Findings

- **Auth Protection:** All user-data, AI, and weather endpoints correctly require `auth` (`role: 'user'`). Zero unintended public AI/weather routes remain.
- **Rate Limiting Coverage:**
  - Covered: `/api/register`, `/api/verify-otp`, `/api/resend-otp`, `/api/login` (`60/15m`), `/api/ai/*` (`30/15m`).
  - **Uncovered:** `PUT /api/user/change-password` (brute-force risk on `currentPassword`), `GET /api/weather` (OpenWeatherMap quota risk), `/api/dashboard/*`, `/api/submit`, `/api/routine`.
- **Input Validation:** Manual `typeof` checks exist; no centralized schema validator (`zod`/`joi`). Notable gaps:
  - `POST /api/resend-otp` misses `EMAIL_REGEX`.
  - `POST /api/ai/analyze-skin` misses `typeof analysisType === 'string'` check inside `try/finally`.
  - `GET /api/weather` accepts `?lat=&lon=` (`Number('') === 0`).
  - `POST /api/dashboard/add-history` coerces `confidence: null` → `0` and accepts arbitrary `source` strings.
  - `POST /api/register` / `PUT /api/user/update-profile` / `PUT /api/user/change-password` lack max-length bounds (bcrypt 72-byte truncation).
- **Response Consistency:** Error format `{ message }` is consistent; success shapes vary slightly (`GET /api/user/me` flat vs `POST /api/login` nested `user`; `POST /api/submit` returns both `Disease` and `disease`).
- **Frontend Client Alignment:** All active helpers in `Frontend/src/services/api.js` match live backend routes (`6` helpers unused: `submitSkinAnalysis` + 5 legacy consultation functions).
- **CORS:** Strict `FRONTEND_URL` allowlist active (no wildcard bypass).
