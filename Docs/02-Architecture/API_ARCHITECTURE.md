# API Architecture

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Conventions (`CURRENT`)

- **Protocol & Format:** REST over HTTP/HTTPS, JSON request/response (`multipart/form-data` for image upload endpoints).
- **Base Prefix:** `/api` (except `/` and `/health`). No API versioning (`/api/v1`) is currently used (`PROPOSED` for future breaking changes).
- **Body Limits:** `10mb` JSON and URL-encoded (`server.js:44-45`); `5 MB` file upload limit (`middleware/upload.js:33`).
- **Authentication:** `Authorization: Bearer <jwt>` verified by `Backend/middleware/auth.js`. Enforces `decoded.role === 'user'` (`403` on wrong role, `401` on missing/expired/invalid token).
- **Standard Error Shape:** `{ "message": "<human-readable reason>" }`. Stack traces are never returned; raw `err.message` is only returned when `NODE_ENV === 'development'`.
- **Success Shapes:** Most endpoints return `{ "success": true, ... }`; `GET /` returns plain text; `GET /health` returns `{ status, service, timestamp, dbState }`.

## CORS & Rate Limiting

- **CORS (`server.js:18-43`):** Strict allowlist parsed from `FRONTEND_URL` (comma-separated). Defaults to `http://localhost:5173, http://127.0.0.1:5173`. Requests without an `Origin` header are allowed. Denied origins receive `403 { message: 'CORS origin denied' }`.
- **Rate Limits:**
  - `authLimiter`: `60` req / `15 min` per IP on `/api/register`, `/api/verify-otp`, `/api/resend-otp`, `/api/login`.
  - `aiLimiter`: `30` req / `15 min` per IP on `/api/ai/*`.
  - *Gap:* `/api/user/change-password` and `/api/weather` have no rate limiter yet (`PLANNED` in WS 1).

## Planned Standards (`PLANNED`)

- Request schema validation (e.g., Zod) across all routes.
- Consistent `{ success, data, error: { code, message } }` envelope (non-breaking migration).
- Dedicated `/api/admin/*` router with `requireRole('admin', 'super_admin')`.
- Shared rate-limit store (Redis) for multi-instance production hosting.
- OpenAPI 3.1 spec generation.
