# Backend Architecture

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Stack (`Backend/package.json`)

- **Runtime:** Node.js (CommonJS; audited on `v22.12.0`).
- **Dependencies:** `express ^5.1.0`, `mongoose ^8.13.2`, `helmet ^8.1.0`, `cors ^2.8.5`, `express-rate-limit ^7.5.0`, `multer ^2.0.2`, `bcryptjs ^3.0.2`, `jsonwebtoken ^9.0.2`, `axios ^1.13.2`, `nodemailer ^6.10.0`, `dotenv ^16.4.7`.
- **Scripts:** `npm start` (`node server.js`), `npm test` (`node --test tests/*.test.js`). No `devDependencies` (no nodemon/eslint/prettier configured).

## Request Pipeline (`Backend/server.js:27-113`)

1. `dotenv.config()` (`L9`) runs before importing routes.
2. `helmet()` (`L31`) — default security headers.
3. `cors({ origin, credentials: true })` (`L32-43`) — strict `FRONTEND_URL` comma-separated allowlist (defaults to `http://localhost:5173`, `http://127.0.0.1:5173`); allows requests with no `Origin` header (curl/tests/server-to-server). No `NODE_ENV` wildcard bypass.
4. `express.json({ limit: '10mb' })` & `express.urlencoded({ extended: true, limit: '10mb' })` (`L44-45`).
5. Root & health handlers: `GET /` (`L64-66`), `GET /health` (`L68-75`).
6. Rate limiters:
   - `authLimiter` (`15m`, `max: 60`) on `/api/register`, `/api/verify-otp`, `/api/resend-otp`, `/api/login` (`L47-53, 78-81`). *(Not yet on `/api/user/change-password` or `/api/weather`.)*
   - `aiLimiter` (`15m`, `max: 30`) on `/api/ai` (`L55-61, 87`).
7. Route mounts:
   - `/api` → `routes/auth.js`
   - `/api/dashboard` → `routes/dashboardRoutes.js`
   - `/api/submit` → `routes/submission.js`
   - `/api/routine` → `routes/routine.js`
   - `/api/ai` → `routes/ai.js`
   - `/api/weather` → `routes/weather.js`
8. 404 fallback (`L91-93`) → `404 { message: 'API route not found' }`.
9. Global error handler (`L96-110`) → CORS denial `403`, Multer/file filter `400`, else `err.status || 500` hiding error message outside `development`.

> Note: `Backend/uploads/` is intentionally **not** mounted via `express.static`. `Backend/controllers/` exists as an empty legacy directory.

## Startup & Graceful Shutdown (`server.js:115-150`)

- Fails fast (`process.exit(1)`) if `JWT_SECRET` missing or `< 16` chars (`L116-119` — should be tightened to `>= 32` to match `.env.example`).
- Awaits `connectDB()` (`config/db.js`, throws if `MONGO_URI` missing).
- Listens on `process.env.PORT || 5000`.
- On `SIGINT` / `SIGTERM`: closes HTTP server and `await mongoose.connection.close()`, exits `0`. *(Needs a force-exit timeout and error logging in WS 1.)*
- Exports `{ createApp, buildAllowedOrigins }` guarded by `if (require.main === module)` so `Backend/tests/api.test.js` mounts the Express app cleanly without starting MongoDB.

## Middleware & Service Modules

- **`middleware/auth.js`:** Verifies `Bearer` JWT, enforces `decoded.role === 'user'` (`403` otherwise), attaches `req.user = { id, role }`.
- **`middleware/upload.js`:** Multer 2 disk storage (`Backend/uploads/`), random hex filename, 5 MB limit, anchored extension/MIME filter, exported `hasValidImageMagicBytes(buffer)`.
- **`utils/sendEmail.js`:** Primary Resend REST API (`POST https://api.resend.com/emails`, 10s timeout) + Nodemailer Gmail SMTP pooled fallback.
- **`services/hfService.js` & `services/ai/*`:** Hugging Face Router client + orchestrator + 3 vision services + LLM summary service + optional `MODEL1_URL` adapter.
