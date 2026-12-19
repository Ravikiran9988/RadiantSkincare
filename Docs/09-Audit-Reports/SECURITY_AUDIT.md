# Security Audit (Current State)

> **Audit Date:** 2026-12-19 | **Commit Audited:** `173547e`  
> **Supersedes (for current code):** [`Docs/SECURITY_AUDIT.md`](../SECURITY_AUDIT.md) (`2026-12-18`, pre-upgrade snapshot)  
> **Policy:** Zero raw secret values or keys included.

## Resolved Since Pre-Upgrade Baseline (`2026-12-18`)
- Removed hardcoded OpenWeatherMap API key from frontend source & built bundle (`Dashboard.jsx`).
- Removed unauthenticated AI routes, Socket.IO spoofing surface, legacy doctor seed passwords, and `model1/`/`model2/` Flask `debug=True` servers.
- Added `helmet`, strict `FRONTEND_URL` CORS, `authLimiter`/`aiLimiter`, `10mb` body limit, `JWT_SECRET` startup check, `role: 'user'` JWT enforcement, CSPRNG bcrypt-hashed TTL OTP (5-attempt cap), magic-byte upload validation, non-static `/uploads`, and `finally` temp cleanup.
- Reduced `npm audit` counts: Backend **20 → 9**, Frontend **30 → 23**.

## Current Dependency Vulnerabilities (`npm audit --package-lock-only`, `2026-12-19`)

| Package | Total | Critical | High | Moderate | Low | Notable Packages (`fixAvailable: true`) |
|---|---:|---:|---:|---:|---:|---|
| **`Backend/`** | **9** | **3** | **4** | **2** | 0 | Critical: `mongodb`, `mongoose`, `proxy-addr`; High: `body-parser`, `jws`, `nodemailer`, `path-to-regexp` |
| **`Frontend/`** | **23** | **3** | **13** | **4** | **3** | Critical: `cross-spawn`, `form-data`, `vite`; High: `axios`, `react-router`, `react-router-dom`, `rollup`, `postcss`, `minimatch`, etc. |

## Open Application & Operational Security Findings

| Severity | Item | Location / Reference |
|---|---|---|
| **HIGH (Operational)** | Historical `Backend/.env` in Git history (`bd8bfa8`) & historical OpenWeatherMap key — confirm rotation | `Docs/SECURITY_AUDIT.md:23-41` |
| **MEDIUM** | Pending signup overwrite on `/register` without ownership proof | `Backend/routes/auth.js:68-72,98-100` |
| **MEDIUM** | Non-atomic `Otp.attempts` race condition | `Backend/routes/auth.js:146-154` |
| **MEDIUM** | `PUT /api/user/change-password` unthrottled & no JWT revocation | `Backend/routes/auth.js:315-348`, `server.js:78-81` |
| **MEDIUM** | `/resend-otp` no per-email cooldown & email-failure enumeration | `Backend/routes/auth.js:171-202` |
| **MEDIUM** | Unbounded `weatherCache` Map & no weather limiter | `Backend/routes/weather.js:7,49-122` |
| **MEDIUM** | Unbounded `checklist/item` & `/submit` array growth + persisted unserved images | `dashboardRoutes.js:86-128`, `submission.js:48,52` |
| **MEDIUM** | `JWT_SECRET` min length 16 (vs 32); `HS256` alg not pinned; `localStorage` XSS exposure | `server.js:116`, `middleware/auth.js:18` |
| **MEDIUM** | `ai.js:16` temp file leak + raw error/`HF_TOKEN` text returned | `routes/ai.js:16,47-48`, `orchestrator.js` |
| **LOW** | No `trust proxy`, minor auth timing/state enumeration, no max lengths, ext vs magic-byte mismatch, unused `User1.otp` not `select: false`, `sendEmail.js:35` placeholder mismatch, `MODEL1_URL` unsanitized `originalName` | See [`BACKEND_AUDIT.md`](./BACKEND_AUDIT.md) |

*(Note: test-only default `JWT_SECRET` exists in `Backend/tests/api.test.js:6` — `[REDACTED]`, non-production.)*
