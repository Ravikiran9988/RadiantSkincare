# Monitoring and Logging (`PLANNED`)

> **Status:** `CURRENT` (console logs + `/health`) / `PLANNED` (structured logging & alerting) | **Last Verified:** 2026-12-19

## Current Observability (`CURRENT`)

- Logging uses raw `console.log` / `console.warn` / `console.error` (no correlation IDs, no JSON structured format, no log aggregator).
- `GET /health` returns `{ status: 'healthy', service: 'radiant-skincare-api', timestamp, dbState }` — always HTTP `200`.

## Planned Improvements (`PLANNED` · WS 15 `RS-148`)

- **Structured Logger:** Adopt `pino` / `pino-http` with request IDs and strict redaction of `Authorization`, `password`, `otp`, `email`, and tokens.
- **Liveness vs Readiness:** Keep `/health` as liveness (`200`); add `/ready` returning `503` when `mongoose.connection.readyState !== 1`.
- **Error Tracking:** Sentry (or equivalent) for Backend + Frontend runtime exceptions (scrubbing PII & uploaded image data).
- **Key Operational Metrics & Alerts:**
  - 5xx error rate > 1%
  - OTP email delivery failure rate (Resend 4xx/5xx)
  - HF Router 503/timeout/fallback rate & latency
  - OpenWeatherMap error & cache hit rate
  - `weatherCache` size & MongoDB connection state
