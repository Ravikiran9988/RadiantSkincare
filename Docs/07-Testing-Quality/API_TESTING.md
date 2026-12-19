# API Testing Reference

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Running Existing API Tests

```bash
cd Backend
npm test
```

Runs `node --test tests/*.test.js` against an ephemeral `127.0.0.1:0` Express server (no MongoDB connection required).

## Verified Passing Tests (`Backend/tests/api.test.js`, 12 subtests)

1. `GET /health` → `200 healthy` JSON
2. `GET /api/dashboard/data` (no token) → `401`
3. `GET /api/dashboard/data` (`role: 'doctor'` token) → `403`
4. `GET /api/weather` (no token) → `401`
5. `GET /api/weather` (auth, key unset) → `503`
6. `POST /api/ai/analyze-skin` (no token) → `401`
7. `POST /api/ai/analyze-skin` (auth, no image) → `400`
8. `POST /api/ai/explain-results` (no token) → `401`
9. `POST /api/ai/explain-results` (auth, `HF_TOKEN` unset) → `200` non-diagnostic fallback mentioning product name
10. `POST /api/register` (invalid email) → `400`
11. `POST /api/verify-otp` (non-6-digit OTP) → `400`
12. `GET /api/does-not-exist` → `404`

## Uncovered API Scenarios (`PLANNED`)

- Full auth/OTP/resend/change-password/profile flows against ephemeral MongoDB (`mongodb-memory-server`).
- CORS allow vs deny (`403`), Helmet response headers, rate-limit `429` triggers.
- Expired/malformed/wrong-algorithm/missing-role JWT tests.
- Upload tests: valid JPEG/PNG/WebP, spoofed bytes, >5 MB, non-string `analysisType`.
- Weather tests: empty `?lat=&lon=`, out-of-range coords, cache hit, mocked upstream 200/404/502.
- Mocked HF inference: 200, 503 retry, timeout, partial failure, `MODEL1_URL` fallback.
- Routine & history CRUD + cross-user ownership checks.
