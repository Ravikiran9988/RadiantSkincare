# Backend Testing Plan

> **Status:** `CURRENT` (12 unit/route tests) / `PLANNED` (DB integration tests) | **Last Verified:** 2026-12-19

## Current Runner (`Backend/package.json`)

- Uses Node.js built-in `node --test` + `node:assert/strict`.
- Test file: `Backend/tests/api.test.js` (`13/13` passing including suite, ~13s including module load).
- Test server uses `createApp()` from `Backend/server.js` bound to ephemeral `127.0.0.1:0`.

## Planned Expansion (`PLANNED`)

1. **DB Integration Suite** using `mongodb-memory-server` (or dedicated CI MongoDB service container) testing `auth.js`, `dashboardRoutes.js`, `routine.js`, `submission.js`.
2. **External Provider Mocks** (`nock` / `msw` / stubbing `axios.post` & `axios.get`) for Resend API, SMTP fallback, Hugging Face Router (incl. 503 retry + timeout), and OpenWeatherMap.
3. **Concurrency / Race Tests** for atomic `Otp.attempts` cap and `Routine` upsert uniqueness.
4. **Code Coverage** via `node --test --experimental-test-coverage` with target ≥ 70% lines/branches on routes, middleware, and services.
