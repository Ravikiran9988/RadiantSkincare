# PostgreSQL Deployment Guide (Vercel + Render + Neon)

> **Status:** `CURRENT` | **Last Verified:** 2026-12-20

## 1. Environment Variables (Render Backend Only)

Set these as **secret** environment variables in Render (`radiant-skincare-api`):

| Variable | Connection Type | Purpose |
|---|---|---|
| `DATABASE_URL` | **Pooled (`-pooler`)** | Runtime Express API pool (`PG_POOL_MAX=10`) |
| `DATABASE_URL_UNPOOLED` | **Direct (non-pooled)** | Schema migrations (`npm run db:migrate`) & `pg_dump` |
| `JWT_SECRET` | Secret (32+ chars) | `HS256` JWT signing |
| `FRONTEND_URL` | Origin list | CORS allowlist |
| `MONGO_URI` | Transitional | Retain **only** until final Express route cutover PR removes `mongoose` |

**Never** expose `DATABASE_URL` or `DATABASE_URL_UNPOOLED` in Vercel (`VITE_*` variables).

## 2. Release Sequence

1. Run schema migrations against the **direct** connection (**never** on every HTTP server boot):
   ```bash
   cd Backend && npm run db:migrate
   ```
2. Seed verified reference data (idempotent — safe to re-run):
   ```bash
   cd Backend && npm run db:seed
   ```
3. Verify schema & pooled/direct health:
   ```bash
   cd Backend && npm run db:verify
   ```
4. Deploy Render backend (`node server.js`, health check `/health`, readiness check `/ready`).
5. Confirm `GET /ready` returns `200` with `"postgres": "ready"`.

## 3. Super-admin Provisioning (PostgreSQL Native)

`Backend/scripts/bootstrapSuperAdmin.js` now runs directly on **Neon PostgreSQL**:
```bash
DATABASE_URL=... SUPER_ADMIN_EMAIL=... SUPER_ADMIN_USERNAME=... SUPER_ADMIN_PASSWORD=... \
  node Backend/scripts/bootstrapSuperAdmin.js
```
