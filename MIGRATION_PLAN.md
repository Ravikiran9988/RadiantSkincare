# Migration Plan — RadiantSkincare V1 Functional Upgrade

- **Target Repository:** `https://github.com/Ravikiran9988/RadiantSkincare`
- **Base Ref:** `master` / tag `v1.0.0` (`a8d8761048ed7ac5a26dd06a0e28b3e668d18066`)
- **Working Branch:** `feature/radiant-v2-functional-upgrade-v1-identity`
- **Reference Repo:** `https://github.com/Ravikiran9988/RadiantSkincare-v2` (`7bd718a`)
- **Visual Authority:** **V1** — do NOT copy V2's CSS, typography (`Plus Jakarta Sans`), homepage layout, or design tokens. Visual refinement happens exclusively in **Prompt 2**.

---

## 1. Non-Negotiable Constraints

1. **Preserve V1 Telehealth:** Keep and repair doctor login, doctor dashboard, consultation scheduling, and real-time Socket.IO chat.
2. **Preserve V1 Visual Identity:** Port functional modules, APIs, data catalogs, and algorithms only. Wire them into V1's existing UI/components minimally during functional migration so Prompt 2 can refine the V1 design system cleanly.
3. **Git Safety:** All work stays on `feature/radiant-v2-functional-upgrade-v1-identity`. Never overwrite `master`, never delete tag/release `v1.0.0`, never force-push, never merge into `master`.
4. **Zero Regressions / Security First:** Never port V2's hardcoded JWT fallback, hardcoded OpenWeatherMap key, `Math.random()` skin signals, unauthenticated AI routes, non-prod CORS bypass, or `everydayEssentials` crash.
5. **Medical Safety:** Retire `model2/test.csv` from active recommendations immediately (unsafe random disease→product pairings) and include clear non-diagnostic disclaimers on AI screening outputs.

---

## 2. Recommended Phased Implementation Sequence

### Phase 0 — Credential Rotation & Repository Hygiene (Immediate)
**Goal:** Stop active credential risk and make the repo clean and installable without polluting Git.

- **Owner action (out-of-band):** Rotate exposed `MONGO_URI`, `EMAIL_PASS`, `JWT_SECRET`, and `OPENWEATHER_API_KEY` (see [SECURITY_AUDIT.md](./SECURITY_AUDIT.md)).
- Add root `.gitignore` and `Backend/.gitignore` (adapted from V2; include `node_modules/`, `dist/`, `.env`, `Backend/uploads/*`, `!Backend/uploads/.gitkeep`, `__pycache__/`, `venv/`).
- Add accurate `.env.example` files (root, `Backend/.env.example`, `Frontend/.env.example`) documenting every **actually used** variable:
  - Backend: `PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, `EMAIL_USER`, `EMAIL_PASS`, `OPENWEATHER_API_KEY`, `HF_TOKEN`, `HF_SKIN_TYPE_MODEL`, `HF_SKIN_CONCERN_MODEL`, `HF_SKIN_SIGNALS_MODEL`, `HF_LLM_MODEL`, `MODEL1_URL` (optional fallback), `SEED_DOCTOR_PASSWORD`.
  - Frontend: `VITE_API_URL`, `VITE_SOCKET_URL`, `VITE_APP_NAME`. (NO `VITE_WEATHER_API_KEY` — weather moves server-side!)
- Untrack committed `model2/venv/` (13,018 files) and `model1/uploads/222.jpg` (`git rm -r --cached` in feature branch — preserves tag `v1.0.0`).
- Remove corrupted/dead files: `Frontend/src/pages/skincare.css`, `Frontend/public/index.html`, `Frontend/src/pages/Home.jsx` (broken import), `Backend/routes/otp.js`, `Backend/routes/submit.js`, `Backend/controllers/authController.js`, `Backend/controllers/chatController.js`, `Backend/controllers/doctorController.js`, `Backend/utils/doctorAssigner.js`, `Backend/utils/mailer.js`.
- Clean dependencies:
  - `Frontend/package.json`: remove `express`, `cors`, `multer` (and keep `chart.js`/`react-chartjs-2` only if Phase 5 charts are implemented; otherwise remove).
  - `Backend/package.json`: remove unused `bcrypt` and deprecated `crypto`; add `axios`, `helmet`, `express-rate-limit`, `zod` (or `joi`), and test runner (`supertest` / Vitest or Node's built-in `node:test`).
- **Exit Gate:** `git status` clean after `npm ci` in both `Backend/` and `Frontend/`; `npm run build` passes; baseline vulnerability count reduced.

---

### Phase 1 — Backend Core, Security & Auth Hardening
**Goal:** Establish a reliable, secure Express 5 + Mongoose 8 foundation before adding features.

- Use `Backend/config/db.js` (remove deprecated `useNewUrlParser`/`useUnifiedTopology`); await DB connection before `server.listen()`.
- Add startup env validation (fail fast if `MONGO_URI` or `JWT_SECRET` < 32 chars is missing).
- Add `GET /health` JSON readiness endpoint.
- Add `helmet`, strict `FRONTEND_URL` CORS allowlist shared by Express & Socket.IO (no non-prod wildcard bypass), `10mb` JSON limit, `express-rate-limit` (stricter on `/register`, `/verify-otp`, `/login`, `/doctor/login`, `/ai/*`), and global error handler (hide stack/internal messages outside `development`).
- Fix async graceful shutdown (`await mongoose.connection.close()`, close Socket.IO + HTTP server — **no** Mongoose 7 callback API).
- Fix Mongoose model references: change all `ref: 'User'` → `ref: 'User1'` in `Consultation.js`, `DashboardData.js`, `Routine.js`, `submission.js`. Add `mongoose.models.* ||` guards.
- Fix `User1.js`:
  - `password: { type: String, required: true, select: false }`.
  - Extend `analysisEntrySchema` with `skinType`, `confidence` (`Number`), `source` (`'hf' | 'model1' | 'manual'`), `recommendedProducts` (optional summary).
  - Remove unused legacy `chatHistory` subdoc (or keep read-only until Phase 2 migration confirms no data depends on it).
- Upgrade User Auth (`routes/auth.js`):
  - Require strict `typeof === 'string'` + Zod/Joi validation + password strength policy.
  - Use `crypto.randomInt(100000, 1000000)`, store **hashed** OTP in `models/otp.js` (exact lowercase import `'../models/otp'`) with 5-minute TTL, max 5 attempts, remove plaintext `User1.otp` fallback.
  - Handle SMTP failure cleanly (rollback or keep pending + expose `POST /api/resend-otp`).
  - Return `{ success, token, user: { id, username, name, email } }` from `POST /api/login` with **`role: 'user'`**, `aud: 'radiant-user'`.
  - Return generic `401` on invalid login credentials (prevent enumeration).
  - Port `PUT /api/user/change-password`.
  - Harden `PUT /api/user/update-profile`: do not allow unverified email swap (add `pendingEmail` OTP confirmation or lock email change); catch `11000` → `409`.
- Harden Doctor Auth (`routes/doctorAuth.js`, `middleware/authenticateDoctor.js`, `middleware/auth.js`):
  - Sign doctor JWT with **`role: 'doctor'`**, `aud: 'radiant-doctor'`.
  - Enforce `role` + `aud` strictly in `auth` and `authenticateDoctor`; add shared `authenticateAny` middleware for `/chat/:consultationId` REST & socket endpoints.
  - Normalize doctor login email (`trim().toLowerCase()`) and return generic `401`.
  - Refactor `Backend/seedDoctors.js` to read `SEED_DOCTOR_PASSWORD` from env and fix placeholder avatars.
- Add `Backend/middleware/upload.js` (hardened from V2): random hex filenames, anchored `/^\.(jpe?g|png|webp)$/` + MIME allowlist + magic-byte check, 5 MB limit, auto-create `Backend/uploads/` (`uploads/.gitkeep`). Remove unauthenticated public `express.static('/uploads')` for user skin photos (serve via authenticated owner/doctor check or keep AI uploads strictly ephemeral).
- **Exit Gate:** Integration tests pass for register/OTP/TTL/attempt-cap/login/RBAC isolation (user token rejected by doctor routes and vice versa)/change-password/profile update/`/health`.

---

### Phase 2 — Repair V1 Telehealth Stack (Doctor, Consultation & Real-Time Chat)
**Goal:** Make V1's signature differentiator actually work end-to-end with zero mismatches.

- **Consultation Backend (`routes/consultation.js`, `routes/doctor.js`):**
  - Fix `POST /api/consultation/book` to create a real `Consultation` document (`userId`, `doctorId`, `date`, `concern`, `status: 'scheduled'`); support optional `doctorId` selection or smart least-loaded assignment.
  - Add `GET /api/consultation/doctors` (public or authenticated list of doctors, excluding `password`/`email` as appropriate).
  - Add `GET /api/consultation/my` (authenticated user's scheduled consultations).
  - Add `GET /api/consultation/:id` (authorized only for owning `userId` OR assigned `doctorId`).
  - Fix `GET /api/doctor/consultations`: query `Consultation.find({ doctorId: req.doctorId }).populate('userId', 'username email')` (works once `ref: 'User1'` is fixed), return consistent fields.
- **Chat Persistence & REST (`routes/chat.js`, `models/Message.js`):**
  - Standardize on `models/Message.js` (`consultation`, `senderType: 'user' | 'doctor'`, `senderId`, `content`, `timestamp`). Retire orphaned `Chat` model or map cleanly.
  - Implement `GET /api/consultation/:consultationId/messages` protected by `authenticateAny` with ownership check (user OR assigned doctor of that `Consultation`).
- **Socket.IO (`sockets/chatSocket.js`, `Frontend/src/services/socket.js`):**
  - Add JWT handshake verification (`io.use`) checking `token` from `socket.handshake.auth.token` and attaching `{ id, role }`.
  - Standardize event contract across Backend & Frontend:
    - `joinRoom({ consultationId })` — verify participant membership before `socket.join(consultationId)`.
    - `leaveRoom({ consultationId })`.
    - `sendMessage({ consultationId, content })` — derive `senderType`/`senderId` server-side from `socket.user`, persist `Message`, broadcast `receiveMessage` to room.
  - Reuse singleton `Frontend/src/services/socket.js` (pointing at `VITE_SOCKET_URL`); remove dead `ChatWindow.jsx`.
- **Frontend Telehealth Fixes:**
  - Add `DoctorOrUserRoute` guard for `/chat/:consultationId`.
  - Update `Consultation.jsx`: optionally pick a doctor, redirect to `/chat/${consultation._id}` (not `doctor.name`).
  - Update `DoctorDashboard.jsx`: check `res.ok`, fix `"12 years years"`, display `c.userId?.username`, open `/chat/${c._id}`.
  - Update `ChatPage.jsx`: derive role/token properly, remove hardcoded `sender: 'doctor'`, clear `loading` in `finally`, use shared socket service & standard events.
  - Fix route casing consistency (`/consultation`, `/profile`, `/doctor-login`).
  - Fix `Login.jsx` to store returned `user` fields; remove plaintext `password` from `RegisterWithOTP.jsx` router state.
- **Exit Gate:** End-to-end automated/manual verification: user books consultation → appears on doctor dashboard → both user and doctor open `/chat/:consultationId` → real-time bidirectional messaging persists across reload → unauthorized third user gets `403` on REST and rejected on Socket.IO.

---

### Phase 3 — Dashboard, Routine, Screening History & Weather Proxy
**Goal:** Eliminate all 404s, unify persistence, remove the exposed OpenWeatherMap key.

- **Dashboard & Checklist (`routes/dashboardRoutes.js`):**
  - Port V2's `GET /api/dashboard/data` (auto-seed default checklist if empty, return real `consultations`, `routineChecklist`, `analysisHistory` sorted **newest-first**).
  - Replace blind overwrite with validated checklist endpoints (`POST /api/dashboard/update-checklist` validated with Zod/Joi + atomic `POST /api/dashboard/checklist/item` & `PATCH /api/dashboard/checklist/toggle/:indexOrId`) so concurrent updates or failed GETs can never wipe a user's routine.
  - Decide single source of truth for routines: either connect `models/Routine.js` + `routes/routine.js` (AM/PM structured protocol) OR extend `User1.routineChecklist` items with `timeOfDay: 'AM' | 'PM' | 'AM | PM'` (recommended: simpler single schema, supports V2's AM/PM routine tags cleanly!).
- **Screening History (`POST /api/dashboard/add-history`):**
  - Persist `{ skinType, skinIssues, result, confidence, source, date }` with server-generated ISO `Date`; return newest-first consistently (match UI).
- **Weather Proxy (`Backend/routes/weather.js`):**
  - Authenticated `GET /api/weather?lat=<num>&lon=<num>` validating coordinate bounds (`-90..90`, `-180..180`), calling OpenWeatherMap with `process.env.OPENWEATHER_API_KEY`, returning trimmed weather summary + skincare tips, with short in-memory TTL cache (e.g., 10 min rounded coords) and clean error handling.
  - Update `Dashboard.jsx` to call Backend `/api/weather` (handle async errors inside geolocation callback properly, display actual city/temp/humidity/condition, keep manual climate dropdown, fix immutable checklist toggle and `URL.revokeObjectURL`).
- **Centralized Frontend API client (`Frontend/src/services/api.js`):**
  - Read `import.meta.env.VITE_API_URL`, attach user or doctor token intentionally, handle 401 cleanly (clear auth keys, dispatch event for `Navbar`, redirect), refactor all 15+ hardcoded `http://localhost:5000` calls to use `api.js`.
- **Fix V1 ESLint errors** (6 baseline errors + 2 warnings) so `npm run lint` passes green.
- **Exit Gate:** Zero 404 calls from Dashboard/Profile, weather works with no API key in `Frontend/dist/`, `npm run lint` passes with 0 errors.

---

### Phase 4 — Product Catalog, Hardened Recommender & Tips Integration
**Goal:** Replace unsafe `model2/test.csv` with V2's 132-product non-branded catalog and deterministic engine (fixing V2's bugs).

- Port `Frontend/src/data/products.js` (132 items), fixing `Complete Routine` (`PROD128`–`PROD132`) `key_ingredients` metadata. Lazy-load / code-split `products.js` via `manualChunks` or dynamic `import()` so initial bundle stays under Vite's 500 kB threshold.
- Port `everydayEssentials.js` (add explicit `skin_types` & `concerns` arrays to prevent crashes!) and `beginnerTips.js`.
- Port `skincareTips.js` and **fix all 13 dead/mismatched keys** so all 60 `SKIN_TYPES × SKIN_CONCERNS` combos resolve accurately.
- Port `skincareRecommender.js` with fixes:
  - Support skin-type-only queries (do not return 0 when concern is blank/`'Not Sure'`).
  - Make explicit `productType` selections (e.g., `'Cleanser'`) a **hard filter** rather than soft score.
  - Add concern/skin-type alias normalization (handles lowercase and AI screening labels cleanly).
  - Add real **ingredient intelligence** dataset (basic conflict/pairing warnings: e.g., retinoid + strong AHA/BHA, benzoyl peroxide + retinoid, niacinamide/ceramide pairings, SPF reminder for actives).
- Port `Frontend/scripts/validateProducts.js` and expand `testRecommender.js` (covering skin-type-only, product-type purity, `everydayEssentials` schema, `skincareTips` 60-combo coverage, alias normalization, conflict detection). Do **not** port broken `mergeProducts.js`. Add ESLint Node override for `scripts/`.
- Wire functional logic into **V1's existing `Products.jsx`** (using V1's CSS classes temporarily — visual polish deferred to Prompt 2): read `location.state` from `/ai-consultation`, include `Eye Care` meta, fix `"Body Cares"` pluralization, use atomic add-to-routine endpoint (no wipe-on-GET-fail bug), show auth prompt modal for guests.
- Deprecate/archive `model2` runtime calls from Frontend.
- **Exit Gate:** `validateProducts.js` and expanded `testRecommender.js` pass; `/products` supports search/filter/matching/ingredient warnings/routine add with zero crashes; no calls to `:5004`.

---

### Phase 5 — AI Skin Analysis Orchestration (Backend-Proxied, Safe & Tested)
**Goal:** Replace stubbed `AIConsultation.jsx` and direct `:5003` calls with hardened V2-style Node AI orchestration (with optional `model1` adapter).

- Port `Backend/services/hfService.js` and `Backend/services/ai/*` + `Backend/routes/ai.js` with full hardening:
  - Read `process.env.HF_*` dynamically (not frozen at `require()` time).
  - Use current Hugging Face Router/Inference endpoint (verify active URL during implementation; V2's legacy `api-inference.huggingface.co` must be checked against HF's current live API).
  - Add request timeout (`AbortController`/axios timeout, e.g., 20s) + bounded retry on `503` model cold-start.
  - **Sort** `skinTypeService` results by descending score before picking top prediction.
  - Return **clean canonical concern labels** (matching `SKIN_CONCERNS`) separately from human-readable summary sentences — eliminates V2's broken recommender handoff! Remove fabricated `0.9` `"No significant concerns detected"`.
  - **Remove `Math.random()`** in `skinSignalsService.js` — return explicit `null` / `unavailable` status for unmatched signals.
  - Fix `llmService.js` fallback property access (`recommendedProducts[0]?.product?.product_name || recommendedProducts[0]?.product_name`), validate & sanitize prompt inputs (no raw `req.body` JSON interpolation).
  - Protect `POST /api/ai/analyze-skin` and `POST /api/ai/explain-results` with auth (or strict guest rate-limit + daily cap if guest trial is desired — confirm product decision before shipping) and `express-rate-limit`.
  - Use async `fs.promises.readFile` and delete temp files inside `finally` (zero disk leaks).
  - Never leak raw upstream `error.message` to clients.
  - Optional adapter: if `HF_TOKEN` is unset and `MODEL1_URL` is configured, Backend (not browser!) can proxy to hardened `model1` (no `debug=True`, `secure_filename`, UUID filename, no JWT forwarding).
- Fix `Backend/routes/submission.js` (`POST /api/submit`) to invoke the AI orchestrator or explicitly mark manual heuristic fallback, fix lowercase `disease`, and persist `UserSubmission` + `User1.analysisHistory`.
- Wire V1 `AIConsultation.jsx` (V1 styling, Prompt 2 refines visuals): accept only `image/jpeg,image/png,image/webp`, revoke `URL.createObjectURL`, save analysis to user history when authenticated, pass canonical concern/skinType in `location.state` to `/products`, display clear non-diagnostic medical disclaimer.
- **Exit Gate:** Unit/mocked integration tests cover HF success, 503 retry, timeout, missing token fallback, unknown `analysisType` → `400`, temp file cleanup on error, prompt sanitization, and auth/rate-limit enforcement.

---

### Phase 6 — Automated Testing, CI & Preparation for Prompt 2
**Goal:** Lock in functional correctness before Prompt 2 visual refinement begins.

- Wire real `npm test` in `Backend/package.json` (Node `node --test` + `supertest` against isolated test DB / `mongodb-memory-server` or mocked Mongoose layer): cover `/health`, auth/OTP/RBAC, doctor/consultation/chat ownership & Socket.IO auth, dashboard/checklist atomicity, weather proxy validation, AI routes (mocked HF), upload filter rejection.
- Add `Frontend` tests (optional Vitest or expanded `scripts/*` checks run via `npm test`) + ensure `npm run lint` and `npm run build` pass with 0 errors and no >500 kB chunk warnings.
- Remove `Frontend/index.html` unused Tailwind classes & add valid `Frontend/public/favicon.svg`.
- Add minimal CI workflow (`.github/workflows/ci.yml`) running lint, product/recommender scripts, frontend build, backend tests, and `npm audit --audit-level=high` (advisory initially).
- Add deployment templates (if target host is chosen — e.g., Render/Railway for Node+WS, Vercel for Vite Frontend; note Socket.IO requires a persistent server host, not stateless serverless).
- Update `README.md` to match verified reality (architecture diagram, accurate env vars, `npm run dev`, real screenshots/status, medical disclaimer).

---

## 3. Handoff to Prompt 2 (Visual Refinement)

Prompt 2 should begin **only after** Phases 0–5 (or agreed functional subset) pass their exit gates. Prompt 2 will own:
- Unifying V1's pastel pink/lavender/purple design system across `DoctorDashboard.css`, `ChatPage.css`, `Profile.css`, `Login.css`, `Dashboard.css`, and `styles.css` (removing global element overrides and loading Google Fonts `Poppins` or chosen V1 font cleanly).
- Polishing V1's `Navbar`, `Herosection`, `Products` catalog/modal UI, `AIConsultation` result cards, `Dashboard` charts (`chart.js` / `react-chartjs-2` on real persisted `analysisHistory` confidence data!), `DoctorDashboard`, and `ChatPage` layout (fixing `.chat-messages` flex column and mobile hamburger menu).
- Preserving V1 brand identity — zero copying of V2 CSS/layout.

---

## 4. Key Risks & Decisions Needed Before Implementation

| Risk / Decision | Options | Recommendation |
|---|---|---|
| **Local `model1` PyTorch ResNet50 (94.5 MB)** | (A) Keep as optional backend-proxied adapter behind `MODEL1_URL`; (B) Remove from repo & rely purely on HF Inference API | **Option A** during transition (keeps offline/local fallback while removing browser exposure); move `.pth` out of Git to Release asset / Git LFS later |
| **Guest access to `/ai-consultation`** | (A) Require login (protects `HF_TOKEN`); (B) Allow guest access with strict IP rate limit + daily cap | **Option A** by default (or strict-limited Option B if guest demo is essential for presentation) |
| **Routine schema unification** | (A) Keep flat `User1.routineChecklist` + add `timeOfDay`; (B) Adopt `models/Routine.js` (`morning`/`evening`) | **Option A** (single source of truth, minimal migration, directly powers AM/PM checklist) |
| **Git history purge of `Backend/.env`** | (A) Rotate keys only on current repo; (B) Coordinate `git filter-repo` after rotation | Rotate **immediately** (mandatory); run `filter-repo` only as a separate coordinated maintainer action |
| **Hugging Face Inference API URL** | V2 uses `https://api-inference.huggingface.co/models/...` | Verify current live HF Router API endpoint & active model availability (`Raveem/SkinSight`, `LaurianeMD/vit-skin-disease`, `mufasabrownie/glowlytics-skin-models`, `Meta-Llama-3-8B-Instruct`) before wiring Phase 5 |
| **Express 5 + Multer 1.x / Mongoose 8 upgrades** | Incremental patch vs major bumps | Upgrade `multer` → `2.x` and patch CVEs carefully; verify Express 5 route parsing & Mongoose 8 APIs via automated test suite in Phase 6 |
