# PostgreSQL Migration Rollback Guide

> **Safety Principle:** MongoDB Atlas resources and `MONGO_URI` are **never** deleted automatically.

## 1. Application Rollback (Render)

If any issue occurs after deploying a PostgreSQL cutover PR:

1. In Render Dashboard → **Events / Deploys**, redeploy the previous known-good commit (`380e4da` for pre-Task 10E MongoDB runtime, or `486010e` for PR 2 hybrid state).
2. Confirm `MONGO_URI` is still present in Render Environment.
3. Verify `GET /health` returns `200` and `GET /ready` returns `200`.

## 2. Neon Schema Rollback

- **Development / staging:** Reset the Neon `dev` branch from its parent (`neon branches reset dev --parent`) or restore an instant point-in-time branch snapshot in https://console.neon.tech.
- **Production:** Never run `DROP TABLE` or `TRUNCATE` on `main`. Create a new recovery branch at the timestamp immediately before the bad migration, verify counts/data, then promote/swap connection strings cleanly.

## 3. When Is It Safe to Retire MongoDB?

Only after **all** of these pass:
1. All remaining 16 Express route files switch from Mongoose to `Backend/db/repositories/*.js`.
2. `mongoose` and `MONGO_URI` are removed from runtime & CI.
3. Full CI suite passes against `postgres:16`.
4. Live Render deployment passes `/ready` (`"postgres": "ready"`) and E2E smoke tests (register, OTP, login, skin/hair profile, routine, shelf, journal, AI assistant, admin).
