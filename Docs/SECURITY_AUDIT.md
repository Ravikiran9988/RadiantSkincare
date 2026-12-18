# Security Audit — RadiantSkincare (V1 Target & V2 Reference)

- **Audit Date:** 2026-12-18
- **Target:** `Ravikiran9988/RadiantSkincare` (`a8d8761`, tag `v1.0.0`)
- **Reference:** `Ravikiran9988/RadiantSkincare-v2` (`7bd718a`)
- **Policy:** All secret values, passwords, emails, URIs, and API keys are **REDACTED**. Only key names, file paths, commit SHAs, lengths, and line numbers are reported.

---

## 1. Executive Risk Summary

| Severity | Count (V1) | Highlights |
|---|---|---|
| **CRITICAL** | 5 | Live/historical credentials in Git history (`Backend/.env`), hardcoded OpenWeatherMap API key in client code, unauthenticated Socket.IO chat spoofing, shared JWT secret without role claim (user/doctor token interchangeability), medically unsafe synthetic disease→product pairings (`model2/test.csv`) |
| **HIGH** | 8 | Hardcoded plaintext doctor passwords in `seedDoctors.js`, path traversal & unrestricted uploads (`model1/app.py`, `submission.js`), weak non-expiring OTP (`Math.random()`, no rate limit), email change without re-verification, JWT forwarded to Flask ML server, missing Helmet/rate-limiting/CORS restriction, vulnerable npm packages (4 critical + 11 high Backend; 4 critical + 17 high Frontend), unauthenticated public `/uploads` |
| **MEDIUM** | 5 | Plaintext password passed in React Router navigation state, auth enumeration (`403` vs `400`, doctor login messages), Flask `debug=True` + weak `SECRET_KEY`, `localStorage` JWT storage + client-only route guards, missing input type validation (NoSQL / Express 5 `TypeError` risks) |
| **LOW** | 3 | Committed `model1/uploads/222.jpg` sample image, missing root/`.gitignore` in Backend, committed `model2/venv/` (13,018 third-party files increasing attack/audit surface) |

---

## 2. Committed Credentials & Git History Exposure

### 2.1 `Backend/.env` Committed in Git History (BOTH V1 & V2) — **CRITICAL**
- **V1 commits:** Added in `bd8bfa8` (*"updated ai model"*); deleted in `e0dad27` (*"Delete Backend/.env"*). **Still fully recoverable in Git history and tag `v1.0.0`.**
- **V2 commits:** Added in `76bf00e`; deleted in `ac14d5a`. **Still recoverable in V2 Git history.**
- **Exposed keys (values redacted):**
  - `PORT` (length 4)
  - `JWT_SECRET` (length 22 — short/low entropy AND exposed)
  - `MONGO_URI` (length 113 — Atlas/remote MongoDB connection string with embedded credentials)
  - `EMAIL_USER` (length 24 — SMTP/Gmail account)
  - `EMAIL_PASS` (length 16 — Gmail App Password format)
- **Required Action:**
  1. **Immediately rotate ALL 4 secrets:** MongoDB database user password (and review IP allowlist/audit logs), Gmail App Password, and generate a new cryptographically random `JWT_SECRET` (≥ 64 bytes / `openssl rand -hex 64`).
  2. Do **not** rewrite `master` or delete tag `v1.0.0` automatically (violates Git safety policy). After rotation, decide separately whether to purge `Backend/.env` via `git filter-repo` in a coordinated maintainer step (and note that GitHub caches old PR/commit views until garbage-collected).

### 2.2 Hardcoded OpenWeatherMap API Key in Client Source (BOTH V1 & V2) — **CRITICAL**
- **V1:** `Frontend/src/pages/Dashboard.jsx:67` (32-char hex API key, `[REDACTED]`).
- **V2:** `Frontend/src/pages/Dashboard.jsx:84` — **verified identical key** via SHA-256 comparison (`SameKey=True`).
- Because it sits in React client source, every browser build (`Frontend/dist/assets/*.js`) leaks it publicly to all users.
- **Required Action:** Revoke/rotate the key in OpenWeatherMap immediately, remove from Frontend source completely, and proxy weather requests through an authenticated Backend endpoint (`GET /api/weather`) reading `process.env.OPENWEATHER_API_KEY`.

### 2.3 Hardcoded Plaintext Doctor Passwords — **HIGH**
- **V1:** `Backend/seedDoctors.js` lines `14, 24, 34, 44, 54, 64, 74, 84, 94, 104` (10 seeded doctor accounts, `email: <name>@radiantskin.in`, `password: '[REDACTED]'`).
- **Required Action:** Replace hardcoded passwords with required `SEED_DOCTOR_PASSWORD` (or per-doctor random password generation printed once in dev only) and refuse to run with weak defaults in production.

### 2.4 Hardcoded Flask Secret Key — **MEDIUM**
- **V1:** `model1/app.py:12` (`app.config['SECRET_KEY'] = '[REDACTED]'` — weak default placeholder).
- **Required Action:** Load from `os.environ['FLASK_SECRET_KEY']` if `model1` is kept operational.

### 2.5 V2 Anti-Pattern: Hardcoded JWT Fallback Secret — **DO NOT COPY**
- **V2:** `Backend/middleware/auth.js:13`, `Backend/middleware/authenticateDoctor.js:12`, `Backend/routes/auth.js:129` fall back to a hardcoded string (`[REDACTED_JWT_FALLBACK]`) whenever `JWT_SECRET` is unset. Anyone reading the repo can forge arbitrary user/doctor JWTs!
- **Required Action:** Never introduce a fallback in V1. Validate `process.env.JWT_SECRET` (length ≥ 32 chars) at server startup and exit non-zero if missing.

---

## 3. Application & API Security Findings (V1)

| ID | Severity | Location | Vulnerability | Remediation |
|---|---|---|---|---|
| S-01 | CRITICAL | `Backend/sockets/chatSocket.js:5-38` | Unauthenticated Socket.IO connection; any user can join any room ID and emit `sendMessage` with spoofed `from`/`to`, persisted to MongoDB | Add `io.use(...)` JWT handshake auth (`role` + ID verification); derive `from` from `socket.user`; verify sender belongs to the `Consultation` before joining/emitting |
| S-02 | CRITICAL | `Backend/routes/auth.js:98`, `doctorAuth.js:21`, `middleware/auth.js:13`, `authenticateDoctor.js:9` | Shared `JWT_SECRET` with **no `role`/`aud` claim**; user and doctor JWTs are interchangeable across middlewares | Add explicit `role: 'user'` / `role: 'doctor'` (and distinct `aud` claims or separate secrets); verify strictly in each middleware |
| S-03 | CRITICAL | `model2/test.csv` (e.g., rows 3, 7, 9, 20, 28) | Synthetic/randomized pairings recommend inappropriate actives for serious medical conditions (`Basal Cell Carcinoma` → Retinol/Glycolic, `Scabies` → Vitamin C/Hydrocortisone, `Melanoma` → Retinol/Lavender Oil) | Retire `model2/test.csv` from recommendation flow; replace with V2's non-branded cosmetic catalog + explicit medical disclaimer ("not a medical diagnosis — consult a dermatologist") |
| S-04 | HIGH | `model1/app.py:93, 123`; `Backend/routes/submission.js:12`; `routes/submit.js:12` | Path traversal & unrestricted file uploads (`file.filename` / `file.originalname` unsanitized; no size cap; `model1` `/` route lacks extension check) | Use V2-style random hex filenames + anchored extension/MIME allowlist + magic-byte check (`file-type` or header sniffing) + 5 MB cap; in Python use `werkzeug.utils.secure_filename` + UUID |
| S-05 | HIGH | `Backend/routes/auth.js:24, 51-73` | OTP uses `Math.random()`, stored plaintext on `User1.otp`, zero expiry check, zero attempt limit, zero rate limiting (6-digit code brute-forceable in seconds) | Use `crypto.randomInt(100000, 1000000)`, store SHA-256/bcrypt hash in TTL `Otp` doc (5–10 min), enforce max 5 attempts + `express-rate-limit`, remove fallback check against `User1.otp` |
| S-06 | HIGH | `Backend/routes/auth.js:123-149` | `PUT /api/user/update-profile` changes `email` immediately with no re-verification, enabling account hijacking / email spoofing | Require OTP re-verification (store `pendingEmail` until confirmed) and handle Mongo duplicate key `11000` with `409 Conflict` |
| S-07 | HIGH | `Frontend/src/pages/Dashboard.jsx:175` | Sends user's backend `Authorization: Bearer <token>` directly to `http://localhost:5003/api/submit` (third/untrusted ML server) | Proxy all ML/AI inference through Node Backend; never forward backend JWTs to external or separate services |
| S-08 | HIGH | `Backend/server.js:34-36` | Wildcard CORS, no `helmet`, no `express-rate-limit`, no payload size limits; `/uploads` served publicly without authentication | Strict `FRONTEND_URL` allowlist (no non-prod bypass), add `helmet`, add route-specific rate limiters (auth, OTP, AI, uploads), serve uploaded skin images via authenticated route checks or avoid persisting them |
| S-09 | MEDIUM | `Frontend/src/pages/RegisterWithOTP.jsx:25` | Passes plaintext `password` inside React Router navigation `state` to `/verify-otp` (persisted in browser history state!) | Pass only `{ email }` in router state |
| S-10 | MEDIUM | `Backend/routes/auth.js:89`, `doctorAuth.js:13, 18` | User login leaks unverified status via `403`; doctor login distinguishes `"Doctor not found"` vs `"Invalid password"` (account enumeration) | Return generic `401 Invalid credentials` on auth mismatch; offer separate resend-verification endpoint |
| S-11 | MEDIUM | `model1/app.py:147`, `model2/app.py:91`, `model2/app.py:7` | Flask `debug=True` (exposes interactive Werkzeug debugger / RCE risk if bound externally) + wildcard CORS | Set `debug=False`, run under WSGI (`gunicorn`/waitress), bind to `127.0.0.1`/private network, restrict CORS |
| S-12 | MEDIUM | `Frontend/src/Routes/PrivateRoute.jsx:5`, `DoctorPrivateRoute.jsx:5`, `localStorage` | JWTs stored in `localStorage` (XSS exposure); route guards only check boolean flag/string truthiness without checking expiry or server validity | At minimum decode/check `exp` and validate via `/me` on app boot; plan `httpOnly; Secure; SameSite=Lax` cookie auth in hardening pass; add strict CSP via Helmet/meta |
| S-13 | MEDIUM | `Backend/routes/*.js` | Missing `typeof === 'string'` / schema validation (Express 5 leaves `req.body` `undefined` when missing, throwing `500 TypeError`; risk of NoSQL operator objects if passed directly to Mongoose) | Validate every request body/params with Zod/Joi or explicit type guards; enforce strict Mongoose sanitization |
| S-14 | LOW | `model1/uploads/222.jpg`, `model2/venv/`, missing `.gitignore` | Committed user/sample image, 13,018 committed Python library files, no root/`.gitignore` | Add root & `Backend/.gitignore`, untrack `model2/venv/` and `model1/uploads/222.jpg`, keep `uploads/.gitkeep` |

### Additional V2 Security Gaps to Prevent During Migration
When adapting V2 code into V1, make sure **not** to import these V2 vulnerabilities:
- **Unauthenticated AI routes** (`V2/Backend/routes/ai.js:8, 48`) — must require JWT auth (or strict guest rate-limit + CAPTCHA/quotas if guest demo kept) and IP/user rate limits to prevent `HF_TOKEN` billing abuse.
- **Prompt injection** (`V2/Backend/services/ai/llmService.js:31-34`) — sanitize and schema-validate structured JSON fields (`skinProfile`, `recommendedProducts`, `routineTips`) instead of concatenating raw `req.body` into the LLM prompt.
- **Temp file disk leak** (`V2/Backend/routes/ai.js:31-35`) — delete uploaded temp files inside a `finally` block.
- **Raw error leakage** (`V2/Backend/server.js:89`, `routes/ai.js:43, 68`, `routes/submission.js:64`) — return generic messages in production and log details server-side.
- **Non-production CORS bypass** (`V2/Backend/server.js:33`) — never allow arbitrary origins with `credentials: true` merely because `NODE_ENV` is unset.
- **Non-anchored upload regex & missing magic-byte check** (`V2/Backend/middleware/upload.js:24-26`).

---

## 4. Dependency Vulnerability Audit (`npm audit --package-lock-only`)

Audited `2026-12-18`.

### 4.1 V1 Backend (`Backend/package-lock.json`) — **20 Total**
- **Critical (4):** `mongodb`, `mongoose`, `proxy-addr`, `tar`
- **High (11):** `@mapbox/node-pre-gyp`, `bcrypt` *(unused!)*, `body-parser`, `brace-expansion`, `engine.io`, `jws`, `minimatch`, `nodemailer`, `path-to-regexp`, `socket.io-parser`, `ws`
- **Moderate (5)**
- Note: Removing unused `bcrypt` (which pulls `@mapbox/node-pre-gyp` and `tar`) and unused deprecated `crypto` package immediately eliminates several critical/high findings. All reported vulnerabilities show `fixAvailable: true` (verify major-version compatibility when upgrading `mongoose`, `nodemailer`, `express`, `socket.io`).

### 4.2 V1 Frontend (`Frontend/package-lock.json`) — **30 Total**
- **Critical (4):** `cross-spawn`, `form-data`, `proxy-addr`, `vite`
- **High (17):** `axios`, `body-parser`, `brace-expansion`, `browserslist`, `flatted`, `js-yaml`, `minimatch`, `nanoid`, `path-to-regexp`, `postcss`, `react-router`, `react-router-dom`, `rollup`, `socket.io-parser`, `source-map-js`, `turbo-stream`, `ws`
- **Moderate (6), Low (3)**
- Note: Removing the accidentally installed backend dependencies (`express`, `cors`, `multer`) from `Frontend/package.json` immediately drops Express-transitive vulns (`proxy-addr`, `body-parser`, `path-to-regexp`).

### 4.3 V2 Comparison (Reference)
- V2 Backend: **18 total** (4 critical, 10 high, 4 moderate) — only slightly lower because `socket.io` was removed.
- V2 Frontend: **30 total** (4 critical, 17 high, 6 moderate, 3 low) — identical unpatched lockfile.

### 4.4 Python Dependencies (`model1/requirements.txt`, `model2/requirements.txt`)
- All packages are **unpinned** (no version constraints, no lockfile, no hash checking).
- `model2/requirements.txt` contains unused heavy deps (`torch`, `torchvision`, `Pillow`, `flask_socketio`).
- Pin exact tested versions if Python services remain supported.

---

## 5. Remediation Priority Checklist

1. **Immediate (Before Any Deployment):** Rotate `MONGO_URI`, `EMAIL_PASS`, `JWT_SECRET`, and `OPENWEATHER_API_KEY`; add startup env validation (fail fast without `JWT_SECRET` / `MONGO_URI`).
2. **Phase 1 Security Baseline:** Add root/`Backend/.gitignore`, untrack `model2/venv/` & `model1/uploads/222.jpg`, remove unused `bcrypt`/`crypto` (Backend) and `express`/`cors`/`multer` (Frontend), run targeted dependency upgrades + re-audit.
3. **Phase 2 Auth & Telehealth Security:** Separate `role: 'user'` / `role: 'doctor'` JWT claims, CSPRNG hashed TTL OTP with rate limit & attempt cap, authenticated Socket.IO handshake, fix email re-verification, replace hardcoded passwords in `seedDoctors.js`, remove plaintext password from router state, add `helmet` + `express-rate-limit` + strict CORS + Zod/Joi validation.
4. **Phase 3 AI/Upload/Weather Hardening:** Move OpenWeatherMap & all AI calls behind authenticated rate-limited Backend routes, fix upload middleware (anchored regex + magic bytes + `finally` cleanup + private serving), sanitize LLM prompt inputs, eliminate `Math.random()` health signals, retire unsafe `model2/test.csv`.
5. **Post-Rotation Governance:** Decide whether to purge historical `Backend/.env` from Git remotes via `git filter-repo` (outside this migration branch, without disturbing `v1.0.0` release integrity until explicitly approved).
