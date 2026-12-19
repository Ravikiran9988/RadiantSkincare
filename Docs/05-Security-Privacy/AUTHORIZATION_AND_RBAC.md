# Authorization and RBAC

> **Status:** `CURRENT` (`user` only) / `PLANNED` (`admin`, `super_admin`) | **Last Verified:** 2026-12-19

## Current Enforcement (`Backend/middleware/auth.js`)

- Extracts `Bearer <token>` from `Authorization` header (`401` if missing/malformed).
- Verifies signature with `process.env.JWT_SECRET` (`500` if server misconfigured, `401` if expired/invalid).
- Requires `decoded.role` and `decoded.id` (`401` if missing).
- Rejects any `decoded.role !== 'user'` with HTTP **`403 Forbidden: user access required`** (verified by `Backend/tests/api.test.js:42-47`).
- Attaches `req.user = { id: decoded.id, role: decoded.role }`.

## Data Ownership Rule

Every protected data endpoint derives the owner strictly from `req.user.id`:
- `GET /api/user/me`, `PUT /api/user/update-profile`, `PUT /api/user/change-password`
- `GET /api/dashboard/data`, `POST /api/dashboard/update-checklist`, `POST /api/dashboard/checklist/item`, `POST /api/dashboard/add-history`
- `GET /api/routine`, `POST /api/routine`
- `POST /api/submit`

## Planned Multi-Role RBAC (`PLANNED` · WS 13 `RS-123`)

- Add `requireRole(...allowedRoles)` middleware supporting `'user'`, `'admin'`, `'super_admin'`.
- Store `role` on `User1` (default `'user'`, immutable via public `/register` or `/update-profile` — mass-assignment protected!).
- Add `AdminAuditLog` recording every mutating admin/super-admin action.
- Separate admin routes under `/api/admin/*` and super-admin role management under `/api/super-admin/*`.
- Never re-introduce `doctor` or clinic roles.
