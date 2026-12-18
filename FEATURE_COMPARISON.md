# Feature Comparison Matrix — V1 Target vs. V2 Reference

- **Primary Target (V1):** `Ravikiran9988/RadiantSkincare` (`a8d8761`, tag `v1.0.0`)
- **Reference Only (V2):** `Ravikiran9988/RadiantSkincare-v2` (`7bd718a`)
- **Source Verification Rule:** Every classification below reflects verified source code — not README claims or commit messages.

## Classification Legend

| Status | Meaning |
|---|---|
| `Already implemented in V1` | Present in V1 (note if buggy/needs fixing); no net new feature needed from V2 |
| `Improved in V2` | Exists in V1 in partial/broken form and materially improved in V2 |
| `Missing in V1` | Not present in V1 source code; exists in V2 |
| `Available in both but implemented differently` | Solved with meaningfully different architecture/contracts across V1 & V2 |
| `Requires architectural adaptation` | Valuable capability from V2 that cannot be copy-pasted directly due to V1 telehealth/auth/visual constraints or V2 bugs |
| `Not suitable for migration` | V2 design/code/UI that should NOT be ported into V1 |

---

## 1. Telehealth, Doctor & Real-Time Chat (Must Preserve in V1)

| Feature | Classification | V1 Reality | V2 Reality | Migration Decision |
|---|---|---|---|---|
| **Doctor login & auth (`POST /api/doctor/login`, `/doctor-login`, `GET /api/doctor/me`)** | `Already implemented in V1` | Works structurally (`doctorAuth.js`, `Doctor.js`, `DoctorLogin.jsx`), but lacks `role: 'doctor'` JWT claim, lowercase/trim normalization, and has enumeration responses | Completely removed (`1a60dc4`); dead `authenticateDoctor.js` left behind with hardcoded JWT fallback | **Preserve & harden in V1** (add `role: 'doctor'`, strict audience/role check in middleware, env-driven seeding) |
| **Doctor dashboard (`/doctor/dashboard`, `GET /api/doctor/consultations`)** | `Already implemented in V1` | Present (`DoctorDashboard.jsx`, `routes/doctor.js`), but broken query (empty `Consultation`, bad `'User'` ref, `'name'` vs `'username'`, missing `res.ok` checks, `"12 years years"`) | Completely removed | **Preserve & fix in V1** (fix `ref: 'User1'`, populate `'username email'`, add error handling, align theme in Prompt 2) |
| **Consultation scheduling (`/consultation`, `POST /api/consultation/book`)** | `Already implemented in V1` | Present (`Consultation.jsx`, `routes/consultation.js`), but pushes to dropped `User1.consultations` instead of creating `Consultation` docs; redirects to `/chat/${doctor.name}` | Completely removed | **Preserve & fix in V1** (persist `Consultation` documents, add doctor list/selection endpoint `GET /api/consultation/doctors`, `GET /api/consultation/:id`, return real `consultationId`) |
| **Real-time Socket.IO chat (`/chat/:consultationId`, `sockets/chatSocket.js`)** | `Already implemented in V1` | Present, but 3-way event/REST mismatch (`ChatPage.jsx` vs `chatSocket.js` vs `routes/chat.js`), unauthenticated sockets, user-only `PrivateRoute` blocks doctors, `Message` model unused | Completely removed (`socket.io` & `socket.io-client` uninstalled) | **Preserve & fix in V1** (authenticate Socket.IO handshake with JWT + role, unify on `Consultation` + `Message` models, create shared dual-role route guard, reuse `services/socket.js`) |
| **Doctor seeding (`seedDoctors.js`)** | `Already implemented in V1` | 10 hardcoded doctors with plaintext passwords & placeholder Imgur URLs; `utils/doctorAssigner.js` has 5 conflicting doctors | `seedDoctors.js` removed; dead `doctorAssigner.js` left behind | **Preserve & secure in V1** (read seed password from env var, remove dead `doctorAssigner.js`, fix avatar assets) |

---

## 2. Authentication, User Profile & Security

| Feature | Classification | V1 Reality | V2 Reality | Migration Decision |
|---|---|---|---|---|
| **User registration & OTP verification** | `Improved in V2` | `POST /api/register` + `/verify-otp`; `Math.random()` OTP on `User1.otp` with no expiry; strands unverified users on SMTP fail | Adds duplicate/unverified re-registration handling & uses `Otp` TTL collection (5m), **but** has case-sensitive `require('../models/Otp')`, still uses `Math.random()`, and `user.otp` bypasses TTL! | **Port + harden:** fix `otp.js` import casing, use `crypto.randomInt`, enforce TTL-only hashed OTP with attempt cap, rollback/resend on SMTP failure, do not pass plaintext password in router `state` |
| **User login & JWT response contract** | `Improved in V2` | Returns `{ token }` only (breaks `Login.jsx:36`), no `role` claim, `password` returned unless excluded | Returns `{ success, token, user: { id, username, name, email } }`, adds `role: 'user'` and `select: false` on password — **but** adds dangerous hardcoded JWT fallback | **Port contract improvements only** (never copy hardcoded JWT fallback; require `JWT_SECRET` at startup) |
| **User profile view & update (`GET /api/user/me`, `PUT /api/user/update-profile`)** | `Improved in V2` | Works for `username`/`email` (no email re-verification); `api.js` calls mismatched `/user/update` | Slightly cleaner validation & response format; still allows unverified email change & 500 on duplicate email | **Port + harden** (fix `api.js` path, block/re-verify email changes, catch `11000` → `409`) |
| **Change password (`PUT /api/user/change-password`)** | `Missing in V1` | Called by `Profile.jsx:74` & `api.js:29`, returns **404** | Implemented in `V2/Backend/routes/auth.js:192-218` (lacks password policy) | **Migrate + add password strength validation** |
| **CORS, body limits, `/uploads` `nosniff`, error handler** | `Improved in V2` | Wildcard `app.use(cors())`, no limits, no global error handler | Origin allowlist (bypassed when `NODE_ENV !== 'production'`), `10mb` JSON limit, `X-Content-Type-Options: nosniff`, env-gated stack traces | **Port + harden** (remove non-prod CORS bypass, integrate Socket.IO CORS from same `FRONTEND_URL` allowlist, add `helmet` & `express-rate-limit`) |
| **Hardcoded JWT secret fallback (`auth.js`, `authController`, `authenticateDoctor`)** | `Not suitable for migration` | Throws if `JWT_SECRET` unset | Falls back to literal string `'dev_jwt_secret_key_...'` | **REJECT** — fail fast at startup if `JWT_SECRET` is missing/short |
| **Client `localStorage` auth + `PrivateRoute` trusting `isLoggedIn` flag** | `Available in both but implemented differently` | `PrivateRoute` checks `isLoggedIn === 'true'`; `DoctorPrivateRoute` checks `Boolean(doctorToken)` | Same `isLoggedIn` weakness; `api.js` adds 401 cleanup (incomplete) | **Improve beyond both:** validate token presence/expiry (and ideally verify with `/me` or migrate toward `httpOnly` cookie in a later phase); keep `DoctorPrivateRoute` & add `AnyAuthRoute` for shared `/chat/:consultationId` |
| **Email helpers (`sendEmail.js` vs `mailer.js`)** | `Already implemented in V1` | `sendEmail.js` active (`EMAIL_USER`/`EMAIL_PASS`); `mailer.js` dead duplicate | Identical | **Consolidate to single pooled transporter in `sendEmail.js`** |
| **Upload middleware (`multer`)** | `Improved in V2` | Inline in `submission.js` with raw `file.originalname`, no filter/size limit, missing `uploads/` dir | `Backend/middleware/upload.js`: random hex filename, 5 MB limit, ext/MIME filter, `uploads/.gitkeep` (still unanchored regex & no magic-byte check) | **Migrate + harden** (anchored ext regex, MIME + magic-byte validation, private storage/auth download, `try/finally` cleanup for temp AI images) |

---

## 3. AI Skin Analysis & ML Integration

| Feature | Classification | V1 Reality | V2 Reality | Migration Decision |
|---|---|---|---|---|
| **Image-based skin disease/type/signals AI** | `Available in both but implemented differently` | Local Flask/PyTorch ResNet50 (`model1`, port 5003, 94.5 MB `.pth`) called directly from browser | Node backend `routes/ai.js` + `services/hfService.js` + 3 HF vision models (`Raveem/SkinSight`, `LaurianeMD/vit-skin-disease`, `mufasabrownie/glowlytics-skin-models`) | **Requires architectural adaptation:** bring V2's backend orchestrator into Node, fix legacy HF endpoint/timeouts/retries/sorting/no-`Math.random()` fabrication, require auth + rate limit, and optionally preserve `model1` behind an adapter flag (`MODEL1_URL`) if offline/local inference is desired |
| **AI explanation / LLM narrative (`llmService.js`)** | `Missing in V1` | None | `POST /api/ai/explain-results` calling `Meta-Llama-3-8B-Instruct` via HF with static fallback (prompt injection risk, unauthenticated, broken fallback property access) | **Migrate with hardening** (auth + rate limit, server-side schema validation of structured inputs to prevent prompt injection, fix `recommendedProducts[0].product?.product_name`) |
| **Skin Health Signals random fallback (`skinSignalsService.js:36-39`)** | `Not suitable for migration` | N/A | Generates random `Math.random()` integers when HF labels don't match | **REJECT** — return explicit `null` / `unavailable` status instead of fabricated medical-looking numbers |
| **AI Consultation page (`/ai-consultation`, `AIConsultation.jsx`)** | `Improved in V2` | Placeholder text (`"AI response coming soon!"`) | Full interactive screening flow + guest access + post-result auth prompt (but broken handoff to `/products`, no history save, `URL.createObjectURL` leak) | **Migrate logic into V1 visual identity** (fix label-to-concern mapping, save result to history for authenticated users, wire `/products` prefill via `location.state`, revoke object URLs) |
| **Submission endpoint (`POST /api/submit`)** | `Improved in V2` | Mounted erroneously at `POST /api/`; rule-based tips; crashes if `skinIssues` missing | Properly mounted at `POST /api/submit`, uses `upload.js`, writes `UserSubmission` + `User1.analysisHistory` (still rule-based & unused by V2 UI) | **Migrate route fix + unify with AI orchestrator** (fix `ref: 'User1'`, lowercase `disease`, avoid duplicate endpoints) |

---

## 4. Product Catalog, Recommendations & Ingredient Intelligence

| Feature | Classification | V1 Reality | V2 Reality | Migration Decision |
|---|---|---|---|---|
| **Non-branded product catalog (`products.js`, 132 formulations)** | `Missing in V1` | `Products.jsx` is a 2-sentence placeholder; `model2/test.csv` has 10 products paired dangerously with random diseases | **132** validated non-branded products across 9 categories, 12-field schema, `validateProducts.js` passes (note: `Complete Routine` stores step names in `key_ingredients`) | **Migrate data + `validateProducts.js`** (lazy-load/code-split to avoid >500 kB bundle; fix `Complete Routine` ingredient metadata) |
| **Product recommendation engine (`skincareRecommender.js`)** | `Available in both but implemented differently` | `model2` Flask RandomForest trained on medically unsafe synthetic `test.csv` (called directly at `:5004`) | Deterministic client-side weighted scorer (concern +40, skinType +30, productType +15/+5, ingredient +10, routine +5; threshold 50; top 6). Has edge-case bugs (skin-type-only returns 0, soft productType filter, no alias normalization) | **Replace `model2` runtime dependency with adapted `skincareRecommender.js`** (fix skin-type-only fallback, make explicit `productType` a hard filter, add label normalization for AI output, retire unsafe `model2/test.csv` from recommendations) |
| **Everyday Essentials (`everydayEssentials.js`, 8 items) & Beginner Tips (`beginnerTips.js`, 8 items)** | `Missing in V1` | None | Exists, but `everydayEssentials` lacks `skin_types` & `concerns` → crashes `Products.jsx`! | **Migrate with schema normalization** (add safe arrays/optional chaining before rendering) |
| **Ingredient intelligence (conflict/pairing/layering rules)** | `Missing in V1` | None | **Also missing in V2!** Only flat `CONCERN_INGREDIENT_MAP` keyword bonus exists (no retinoid/AHA/BHA/benzoyl peroxide conflict checks or layering order) | **Roadmap enhancement (post-V2 parity):** build real conflict/pairing dataset & helper on top of the 117 unique `key_ingredients` |
| **Profile-specific skincare tips (`skincareTips.js`)** | `Missing in V1` | None | 27 keys + 5 defaults — **13 of 27 keys are dead** due to renamed concern labels | **Migrate & fix all 13 mismatched keys** so all 60 `SKIN_TYPES × SKIN_CONCERNS` combos resolve properly |
| **Catalog scripts (`validateProducts.js`, `testRecommender.js`, `mergeProducts.js`)** | `Missing in V1` | None | `validateProducts.js` & `testRecommender.js` pass; `mergeProducts.js` is broken (missing `productsExpansion.js`) | **Migrate `validateProducts.js` & expanded `testRecommender.js`** (update ESLint config for Node globals in `scripts/`); **do NOT migrate broken `mergeProducts.js`** |
| **Products page functionality (search, filter, detail modal, Add to Routine)** | `Missing in V1` | Static 2-sentence placeholder | Full interactive catalog UI (but ignores `location.state`, omits `Eye Care` meta, `"Body Cares"` typo, routine-wipe bug on GET fail) | **Requires architectural adaptation:** migrate functional state/logic into V1 visual design system (Prompt 2), fix bugs listed above |

---

## 5. Routine Management, Dashboard, History & Weather

| Feature | Classification | V1 Reality | V2 Reality | Migration Decision |
|---|---|---|---|---|
| **Dashboard data API (`GET /api/dashboard/data`)** | `Improved in V2` | Stub returning `{ welcomeMessage, userId }` | Auto-seeds 5 default checklist steps; returns `{ success, user, routineChecklist, analysisHistory, consultations }` | **Migrate + fix** (include actual `Consultation` records for V1 telehealth!) |
| **Routine checklist (`POST /api/dashboard/update-checklist`)** | `Missing in V1` | Called by `Dashboard.jsx:133`, returns **404** | Implemented (unvalidated full overwrite; `Products.jsx` wipes list if GET fails; `Dashboard.jsx` mutates state) | **Migrate with atomic add/toggle endpoints** (`POST /api/dashboard/checklist/item`, `PATCH`) + Joi/Zod validation + immutable React state updates |
| **Structured AM/PM Routine (`models/Routine.js`, `routes/routine.js`)** | `Already implemented in V1` | Files exist unmounted; broken `ref: 'User'` | Mounted in V2 `server.js`, still **unused by Frontend** | **Decide in Phase 3:** mount & connect to UI with fixed `ref: 'User1'` OR unify with `routineChecklist` to eliminate dual-source-of-truth |
| **Screening history persistence (`POST /api/dashboard/add-history`)** | `Missing in V1` | Called by `Dashboard.jsx:189`, returns **404** | Implemented, **but** drops `confidence` & `skinType`, reverses order on reload, splits on legacy `'suggests'` string, not wired to `AIConsultation.jsx` | **Migrate + fix schema** (add `confidence: Number`, `source`, `recommendedProducts`, return newest-first via sort or `$position: 0`, wire `AIConsultation.jsx`) |
| **Weather-based skincare recommendations** | `Available in both but implemented differently` | `Dashboard.jsx:67` calls OpenWeatherMap directly with **hardcoded API key** | Same logic + same hardcoded fallback key (`Dashboard.jsx:84`), adds `VITE_WEATHER_API_KEY` env lookup, still lacks error handling/caching/disclosure | **Requires architectural adaptation:** proxy OpenWeatherMap through authenticated Backend `GET /api/weather?lat=...&lon=...` using `OPENWEATHER_API_KEY`, cache briefly, display real weather metadata, remove key from frontend completely |
| **Hardcoded demo/fake metrics (`Home.jsx:432-453`, `Herosection.jsx:128,153`, `Dashboard.jsx:209,296,350`)** | `Not suitable for migration` | N/A | Static fake confidence percentages & screening dates | **REJECT** — display real persisted user data or honest empty states |

---

## 6. UI, Styling, Tooling, Hygiene & Tests

| Feature | Classification | V1 Reality | V2 Reality | Migration Decision |
|---|---|---|---|---|
| **V2 CSS, typography (`Plus Jakarta Sans`), Homepage layout, Icon design system** | `Not suitable for migration` | V1 pastel pink/lavender/purple identity (`styles.css`, `Herosection.jsx`) | Completely redesigned V2 SaaS marketing UI | **REJECT** — Prompt 1 rule: **V1 is the visual authority**; Prompt 2 refines V1 visually |
| **Centralized Axios client (`VITE_API_URL`)** | `Improved in V2` | Hardcoded `localhost:5000` in 15+ files; `VITE_API_URL` unused | Uses `import.meta.env.VITE_API_URL` with fallback; 401 interceptor (incomplete) | **Migrate + extend** (add Socket.IO base URL from `VITE_SOCKET_URL`, handle doctor vs user tokens cleanly, sync logout events on 401) |
| **Root `.gitignore`, `Backend/.gitignore`, `Backend/uploads/.gitkeep`** | `Missing in V1` | Only `Frontend/.gitignore` exists; `model2/venv/` (13,018 files) committed | Root `.gitignore`, `Backend/.gitignore`, `Backend/uploads/.gitkeep` present | **Migrate immediately** + untrack `model2/venv/` (in dedicated cleanup commit, without rewriting `master`/tags) |
| **Consistent `.env.example` files** | `Improved in V2` | Stale/unused keys in `Backend/.env.example` & `Frontend/.env.example` | Adds root `.env.example` (still drifted: `SMTP_*` vs `EMAIL_*`, missing `HF_SKIN_*_MODEL` & `NODE_ENV`) | **Create accurate `.env.example` templates** matching every real env var in code |
| **Automated tests (`Backend/tests/api.test.js`)** | `Improved in V2` | Zero tests | 28-line `/health` smoke script that swallows failures (always exits 0) | **Requires architectural adaptation:** build real tests (Node built-in test runner / Supertest / Vitest) wired to `npm test` with non-zero exit codes |
| **Graceful shutdown (`SIGTERM`/`SIGINT` in `V2/Backend/server.js:104`)** | `Improved in V2` | No graceful shutdown | Added, **but** uses callback `close(false, cb)` removed in Mongoose 8 | **Port fixed async/await version** (close HTTP server, Socket.IO, and `await mongoose.connection.close()`) |
| **Health endpoint (`GET /health`)** | `Missing in V1` | Only `GET /` text | `GET /health` returning JSON with `status`, `service`, `timestamp`, `dbState` | **Migrate** (also report safe readiness status without leaking internals) |
| **Unused/misplaced packages (`express`/`cors`/`multer` in Frontend; `bcrypt`/`crypto` in Backend)** | `Available in both but implemented differently` | Present in V1 | Still present in V2 | **Clean up in V1** (removes unnecessary CVEs from Frontend lockfile) |
| **`Backend/routes/ai.js` open unauthenticated access + `Frontend/scripts/mergeProducts.js`** | `Not suitable for migration` | N/A | Security flaw & broken script | **REJECT** |
| **V1 `Frontend/src/pages/skincare.css` (corrupted LLM XML) & duplicate `public/index.html`** | `Already implemented in V1` (defect) | Corrupted unused file | Removed in V2 | **Remove during V1 cleanup phase** |
| **V1 `model2/test.csv` synthetic disease-product pairings** | `Already implemented in V1` (defect) | Unsafe random pairings | Removed in V2 | **Retire from runtime recommendations** (keep historical git tag `v1.0.0` untouched) |
