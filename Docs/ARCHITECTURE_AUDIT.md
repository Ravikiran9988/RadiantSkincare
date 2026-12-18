# Architecture Audit — RadiantSkincare (V1 Target vs. V2 Reference)

- **Audit Date:** 2026-12-18
- **Primary Target (V1):** `https://github.com/Ravikiran9988/RadiantSkincare` — branch `master` / tag `v1.0.0` (`a8d8761048ed7ac5a26dd06a0e28b3e668d18066`)
- **Working Upgrade Branch:** `feature/radiant-v2-functional-upgrade-v1-identity` (branched from `a8d8761`)
- **V1 GitHub Release:** `v1.0.0` — *"RadiantSkincare V1.0.0 — Original Baseline"* (published `2026-12-18T16:04:56Z`)
- **Reference Only (V2):** `https://github.com/Ravikiran9988/RadiantSkincare-v2` — branch `master` (`7bd718ac8999e1dcc560213a96d9b38ce14c127b`), no tags/releases
- **Repository Footprint:**
  - V1: **13,129 git tree entries** (89 source/config/data/weight files + **13,018 committed files inside `model2/venv/`** + `model1/models/skin_disease_model.pth` at 94.5 MB + `model2/model.pkl` at 3.8 MB). GitHub repo size: ~198.8 MB.
  - V2: **95 git tree entries** (75 blobs, zero committed `venv/`, zero Python ML services). GitHub repo size: ~113.4 MB (historical blob weight from initial commit `76bf00e`).

> **Design Authority:** V1 is the visual and brand authority. V2 is strictly a functional and engineering reference. No V2 CSS, homepage layout, typography, or design tokens should be ported.

---

## 1. High-Level Architecture Comparison

```mermaid
flowchart LR
  subgraph V1["V1 Current Architecture (Fractured Prototype)"]
    direction TB
    V1FE["Frontend (React 19 + Vite 6)<br/>Global CSS, Socket.IO Client"]
    V1BE["Backend (Express 5 + Mongoose 8)<br/>Socket.IO, User/Doctor Auth"]
    V1DB["MongoDB<br/>User1, Doctor, Consultation, Chat,<br/>Message, DashboardData, Routine, UserSubmission"]
    V1M1["model1 (Flask :5003)<br/>PyTorch ResNet50 (23 classes)"]
    V1M2["model2 (Flask :5004)<br/>RandomForest + synthetic test.csv"]
    V1OW["OpenWeatherMap API<br/>(direct client call, hardcoded key)"]
    V1FE -->|"HTTP localhost:5000 + WS"| V1BE
    V1BE --> V1DB
    V1FE -->|"Direct HTTP :5003 (leaks JWT!)"| V1M1
    V1FE -->|"Direct HTTP :5004"| V1M2
    V1FE --> V1OW
  end

  subgraph V2["V2 Reference Architecture (Telehealth Dropped)"]
    direction TB
    V2FE["Frontend (React 19 + Vite 6)<br/>132-product JS catalog + recommender"]
    V2BE["Backend (Express 5 + Mongoose 8)<br/>No Socket.IO, No Doctor stack"]
    V2DB["MongoDB<br/>User1, Otp, UserSubmission,<br/>DashboardData (unused), Routine (unused)"]
    V2HF["Hugging Face Inference API<br/>3 vision models + Llama-3-8B"]
    V2OW["OpenWeatherMap API<br/>(direct client call, same hardcoded key)"]
    V2FE -->|"HTTP VITE_API_URL"| V2BE
    V2BE --> V2DB
    V2BE -->|"No timeout / no auth"| V2HF
    V2FE --> V2OW
  end
```

### Target Hybrid Architecture (Recommended for V1 Upgrade)

Keep V1's full-stack telehealth capabilities (doctor auth, doctor dashboard, consultation scheduling, real-time Socket.IO chat) AND its V1 visual identity, while bringing over V2's proven backend AI orchestration patterns (fixed/hardened), centralized API client, 132-product non-branded catalog, hardened recommendation engine, routine/history persistence (unified and fixed), and repository hygiene — routing **all** external APIs (Hugging Face, optional `model1` fallback, OpenWeatherMap) through the authenticated Node Backend.

---

## 2. V1 Frontend Architecture

### Build & Dependencies (`Frontend/package.json`)
- **Framework:** React `^19.0.0`, React Router `^7.5.0`, Vite `^6.2.0` (`"type": "module"`).
- **Scripts:** `dev` (`vite`), `build` (`vite build`), `lint` (`eslint .`), `preview` (`vite preview`). Note: `README.md:207` erroneously documents `npm start`.
- **Used deps:** `axios ^1.8.4`, `react-toastify ^11.0.5`, `socket.io-client ^4.8.1`.
- **Unused / misplaced deps:** `cors ^2.8.5`, `express ^5.1.0`, `multer ^1.4.5-lts.2` (backend packages accidentally installed in Frontend!), `chart.js ^4.4.8`, `react-chartjs-2 ^5.3.0`.
- **Config files:** `Frontend/vite.config.js` (default React plugin only, no `/api` proxy), `Frontend/eslint.config.js` (browser globals only).
- **Entry HTML:** `Frontend/index.html` and exact duplicate `Frontend/public/index.html` both reference a missing `/favicon.svg` and contain unused Tailwind utility classes (Tailwind is **not** installed).

### Routes (`Frontend/src/App.jsx:28-84`)

| Path | Access | Guard | Component | Key Issue |
|---|---|---|---|---|
| `/` | Public | None | `components/Herosection.jsx` | `pages/Home.jsx` is unused and has broken import `../components/Hero` |
| `/login` | Public | None | `pages/Login.jsx` | Links to `/doctor-Login` (inconsistent casing); reads missing `data.user` |
| `/register` | Public | None | `pages/RegisterWithOTP.jsx` | Passes plaintext `password` in router `state` to `/verify-otp` |
| `/verify-otp` | Public | None | `pages/VerifyOTP.jsx` | Loses `location.state.email` on page refresh |
| `/about` | Public | None | `pages/About.jsx` | 2-sentence static placeholder |
| `/products` | Public | None | `pages/Products.jsx` | 2-sentence static placeholder |
| `/ai-consultation` | Public | None | `components/AIConsultation.jsx` | Stub only (`"AI response coming soon!"`) |
| `/doctor-login` | Public | None | `pages/DoctorLogin.jsx` | Works against `POST /api/doctor/login` |
| `/dashboard` | User | `PrivateRoute` | `pages/Dashboard.jsx` | Calls 2 nonexistent endpoints; direct calls to `:5003` & `:5004` |
| `/profile` | User | `PrivateRoute` | `pages/Profile.jsx` | Calls nonexistent `PUT /api/user/change-password` |
| `/consultation` | User | `PrivateRoute` | `pages/Consultation.jsx` | Navigates to `/chat/${doctor.name}` instead of consultation ID |
| `/chat/:consultationId` | User | `PrivateRoute` | `pages/ChatPage.jsx` | Guarded as user-only yet reads `doctorToken`; incompatible Socket.IO events |
| `/doctor/dashboard` | Doctor | `DoctorPrivateRoute` | `pages/DoctorDashboard.jsx` | "Start Chat" routes to `/chat/${c._id}` which is blocked by user `PrivateRoute` |
| `*` (missing) | — | — | None | No 404 fallback route |

### Route Guards
- `Frontend/src/Routes/PrivateRoute.jsx:5`: checks only `localStorage.getItem('isLoggedIn') === 'true'` (ignores `token` presence/expiry).
- `Frontend/src/Routes/DoctorPrivateRoute.jsx:5`: checks only truthiness of `localStorage.getItem('doctorToken')` (no validity/expiry check).

### Services (`Frontend/src/services/`)
- `api.js`: Hardcoded `API_BASE_URL = 'http://localhost:5000/api'`; ignores `VITE_API_URL`. Only `scheduleConsultation` is actually imported (`Consultation.jsx:2`). Multiple helpers point to 404/mismatched routes (`PUT /user/update`, `PUT /user/change-password`, `POST /submit`, `GET /consultation/doctors`, `GET /consultation/:id`, `GET /chat/history/:consultationId`).
- `socket.js`: Exports `io('http://localhost:5000', { withCredentials: true, autoConnect: false })`, completely **unused**. `ChatPage.jsx:7` and dead `ChatWindow.jsx:6` create separate module-level socket connections.

### CSS & Visual Design System (V1 Visual Authority)
- Plain global CSS (no Tailwind, Bootstrap, or CSS Modules). No Google Fonts `<link>` in `index.html`, so `'Poppins'` falls back to system sans-serif.
- **Primary V1 palette (`Frontend/src/styles.css`, 584 lines):**
  - Body gradient: `#F7FAFC` → `#E6E6FA`
  - Hero gradient: `#FFF1F2` → `#FDE2E4`
  - Brand accents: pink `#EC4899` / `#ED64A6` / `#FF6F91`, purple `#6B46C1`, CTA green `#10B981` / `#00C853`
  - Sticky white navbar, card-based forms
- **Style fragmentation across pages:**
  - `Dashboard.css` (270 lines): matches purple/pink theme but globally overrides `h1`, `h2`, `h3`, `p`, `button`.
  - `Login.css` (46 lines): pink theme, globally overrides `body` and `.btn`.
  - `DoctorDashboard.css` (113 lines): blue/gray `#3498db` / `#2c3e50` / `#f4f4f9`, Arial, globally overrides `body`.
  - `ChatPage.css` (90 lines): neutral/blue `#1f77b4`, Arial; `.chat-messages` lacks `display: flex; flex-direction: column` needed for `align-self`.
  - `Profile.css` (77 lines): neutral gray with green `#4caf50`, Segoe UI, globally overrides `h2`, `h3`, `label`, `input`, `button`.
  - `HeroSection.css` (43 lines): unused selectors (`.hero-container`, `.hero-button` vs `.hero`, `.hero-btn` in `Herosection.jsx`).
  - `skincare.css` (301 lines): **unused & corrupted** — contains pasted markdown fences and `<xaiArtifact ...>` XML tags (lines 135–139, 270–301).
  - `styles.css`: duplicates `.icon-button` (lines 235, 443) and `.subtitle` (lines 334, 492); misses `.brand-name`, `.menu-icon`, `.bar`, `.nav-buttons`, `.login-btn`, `.register-btn`, `.logout-btn`, `.welcome-text`, and `.nav-links.active` for mobile hamburger.

---

## 3. V1 Backend Architecture & Route Inventory

### Runtime & Setup (`Backend/package.json`, `Backend/server.js`)
- Express `^5.1.0`, Mongoose `^8.13.2`, MongoDB driver `^6.15.0` (redundant direct dep), Socket.IO `^4.8.1`, Multer `^1.4.5-lts.2`, `jsonwebtoken ^9.0.2`, `bcryptjs ^3.0.2`, `bcrypt ^5.1.1` (unused), `crypto ^1.0.1` (deprecated dummy npm package, unused), `nodemailer ^6.10.0`, `dotenv ^16.4.7`, `cors ^2.8.5`.
- `"test"` script is stubbed (`echo "Error: no test specified" && exit 1`).
- `Backend/server.js`:
  - Socket.IO CORS hardcoded to `['http://localhost:5173']` with `credentials: true` (`server.js:23-28`).
  - Express CORS is open wildcard `app.use(cors())` (`server.js:34`).
  - `express.json()` only (no body limit, no Helmet, no rate limiting, no global error handler).
  - Serves `/uploads` statically (`server.js:36`), though `Backend/uploads/` does not exist on disk.
  - Calls `mongoose.connect()` with deprecated Mongoose 8 options (`useNewUrlParser`, `useUnifiedTopology`) without awaiting before `server.listen(PORT)` (`server.js:39-44, 69`). Duplicate `Backend/config/db.js` is unused.
  - All Backend `.js` files pass `node --check`.

### Complete V1 Express Route Table

| Method | Full Path | Auth | Handler | Status / Defects |
|---|---|---|---|---|
| `GET` | `/` | Public | `server.js:56-58` | Text health response |
| `POST` | `/api/register` | Public | `routes/auth.js:10-48` | `Math.random()` OTP, saves user before email sends, no resend endpoint |
| `POST` | `/api/verify-otp` | Public | `routes/auth.js:51-73` | No expiry check, no rate limit, no max attempts, no type check |
| `POST` | `/api/login` | Public | `routes/auth.js:76-107` | Returns `{ token }` only (no `user` object); leaks `403` unverified status |
| `GET` | `/api/user/me` | `auth` | `routes/auth.js:110-120` | Returns `{ username, email }` |
| `PUT` | `/api/user/update-profile` | `auth` | `routes/auth.js:123-149` | Changes email without re-verification; `api.js:28` calls `/user/update` |
| `GET` | `/api/dashboard/data` | `auth` | `routes/dashboardRoutes.js:6-16` | Stub `{ welcomeMessage, userId }` only; missing `routineChecklist`, `analysisHistory`, `user` |
| `POST` | `/api/` | `auth` + multer | `routes/submission.js:35-56` | Mounted at `/api` with `'/'` instead of `/api/submit`; hardcoded if/else tips; crashes if `skinIssues` missing; `uploads/` absent |
| `POST` | `/api/consultation/book` | `auth` | `routes/consultation.js:8-58` | **Broken:** pushes to non-existent `User1.consultations` (dropped by strict mode); never writes `Consultation` doc |
| `GET` | `/api/chat/history/:doctorName` | `auth` | `routes/chat.js:7-21` | **Broken:** reads `User1.chatHistory` which nothing ever writes |
| `POST` | `/api/doctor/login` | Public | `routes/doctorAuth.js:7-41` | Account enumeration (`Doctor not found` vs `Invalid password`); no lowercase/trim |
| `GET` | `/api/doctor/me` | `authenticateDoctor` | `routes/doctor.js:10-19` | Works if valid doctor JWT |
| `GET` | `/api/doctor/consultations` | `authenticateDoctor` | `routes/doctor.js:24-35` | **Broken:** queries empty `Consultation` collection; `.populate('userId', 'name email')` uses missing ref `'User'` & wrong field `'name'` |

### V1 Dead / Unmounted Backend Files
- `routes/submit.js` (duplicate of `submission.js`, omits `userId`, pushes missing `analysisHistory` on `DashboardData`)
- `routes/routine.js` (unmounted, no try/catch)
- `routes/otp.js` (misplaced Mongoose model `'OTP'`, duplicate of `models/otp.js`)
- `controllers/authController.js` (broken `require('../models/User')`), `controllers/chatController.js` (`available: true` doesn't exist), `controllers/doctorController.js` (`available: true` doesn't exist)
- `models/Message.js`, `models/otp.js`, `config/db.js`, `utils/doctorAssigner.js` (5 different doctors), `utils/mailer.js` (duplicate of `sendEmail.js`)

---

## 4. V1 Database Schemas & Reference Integrity

| File | Model Name | Key Fields | Ref / Schema Bugs |
|---|---|---|---|
| `models/User1.js` | `'User1'` | `username`, `email` (unique/lowercase), `password`, `otp`, `isVerified`, `analysisHistory[{skinType, skinIssues, result, date}]`, `routineChecklist[{step, done}]`, `chatHistory[{doctorName, sender, message, timestamp}]` | Missing `consultations` (written by `consultation.js:37`). Every other model refs `'User'` instead of `'User1'`. `analysisHistory` lacks `confidence`. |
| `models/Doctor.js` | `'Doctor'` | `title`, `name`, `avatar`, `specialization`, `experience` (String `'12 years'`), `languages[String]`, `email` (unique, no lowercase/trim), `password` (bcrypt pre-save) | Missing `available` (used by dead controllers). Unused `matchPassword()`. |
| `models/Consultation.js` | `'Consultation'` | `userId` (`ref: 'User'`), `doctorId` (`ref: 'Doctor'`), `date`, `concern` | **Broken ref `'User'`.** Never written to anywhere. |
| `models/Chat.js` | `'Chat'` | `from`, `to`, `text`, `timestamp` | Written by `chatSocket.js:24`, **never read anywhere**. |
| `models/Message.js` | `'Message'` | `consultation` (`ref: 'Consultation'`), `senderType` (`user`/`doctor`), `content`, `image`, `timestamp` | Completely unused. |
| `models/DashboardData.js` | `'DashboardData'` | `userId` (`ref: 'User'`, unique), `routineChecklist[{task, checked}]` | **Broken ref `'User'`.** Field names mismatch `User1.routineChecklist` (`step`/`done`). Missing `analysisHistory`. |
| `models/Routine.js` | `'Routine'` | `userId` (`ref: 'User'`), `steps[{stepName, product, timeOfDay: 'morning'|'evening'}]` | **Broken ref `'User'`.** Only used by unmounted `routes/routine.js`. |
| `models/submission.js` | `'UserSubmission'` | `userId` (`ref: 'User'`), `skinType`, `skinIssues`, `imagePath`, `Disease`, `createdAt` | **Broken ref `'User'`.** Capitalized `Disease` vs lowercase `disease`. Never read back. |
| `models/otp.js` | `'Otp'` | `email`, `otp`, `createdAt` (`expires: 300`) | Unused (V1 stores OTP directly on `User1.otp` with no expiry). |
| `routes/otp.js` | `'OTP'` | `email`, `otp`, `createdAt` (`expires: 300`) | Duplicate misplaced model inside `routes/`. |

---

## 5. V1 Telehealth Flow Diagnosis (Doctor / Consultation / Chat)

Every step in V1's doctor/consultation/chat flow is currently broken end-to-end:

1. **Booking:** `Consultation.jsx:19` → `POST /api/consultation/book` → picks random doctor → pushes onto dropped `User1.consultations` → never inserts into `Consultation` collection.
2. **Post-booking redirect:** `Consultation.jsx:22` navigates to `/chat/${doctor.name}` (a display name, not a `consultationId`).
3. **Doctor Dashboard:** `DoctorDashboard.jsx:33` → `GET /api/doctor/consultations` → queries empty `Consultation` collection, populates non-existent `'User'` ref with wrong `'name'` field; UI reads `c.userName`; renders `"12 years years"`.
4. **Access to Chat:** `DoctorDashboard.jsx:85` navigates to `/chat/${c._id}`, which is wrapped in user-only `PrivateRoute` — blocks doctors who aren't simultaneously logged in as a user.
5. **REST History (3-way mismatch):**
   - `ChatPage.jsx:22` → `GET /api/consultation/${id}/messages` (`doctorToken`) → **404**.
   - `ChatWindow.jsx:31` (unused) → `GET /api/chat/history/${id}` (no baseURL, no token) → fails.
   - `routes/chat.js:7` → `GET /api/chat/history/:doctorName` → reads empty `User1.chatHistory`.
6. **Socket.IO (event & payload mismatch):**
   - Backend (`sockets/chatSocket.js`): `joinRoom(userId)`, `sendMessage({ from, to, text })` → saves to `Chat` → emits `receiveMessage({ from, text })` to room `to`. Zero authentication.
   - `ChatPage.jsx` (active): emits `join-room`, `leave-room`, `send-message { consultationId, message }`, listens for `new-message`. Hardcodes `sender: 'doctor'`.
   - `ChatWindow.jsx` (dead): emits `joinRoom`, `leaveRoom`, `sendMessage { sender, text, consultationId, timestamp }` (missing `from`/`to`, dropped by backend).

---

## 6. V1 Python ML Services (`model1` & `model2`)

Both Python files pass `python -m py_compile`, have zero tests, unpinned `requirements.txt`, zero `os.getenv` config, and are called directly from `Dashboard.jsx` (bypassing Node Backend):

- **`model1/` (Flask + `flask_socketio`, port `5003`):**
  - ResNet50 (`pretrained=False`, 23 classes) loading `models/skin_disease_model.pth` (94.5 MB) on CPU.
  - `POST /api/submit` accepts `image` + `skinIssues`, saves via unsanitized `os.path.join('uploads', file.filename)` (path traversal), returns `{ message, disease }`.
  - Runs `debug=True`, weak default `SECRET_KEY`, and receives user's backend JWT unnecessarily from `Dashboard.jsx:175`.
  - `model1/uploads/222.jpg` (117 KB) committed in repo. `model1/src/main.py` requires CUDA and missing `dataset/train|test`.
- **`model2/` (Flask, port `5004`):**
  - Loads `test.csv` (5,000 rows) + `model.pkl` (3.8 MB) RandomForestClassifier.
  - `GET /options`, `POST /` (`application/x-www-form-urlencoded`). Wildcard CORS, `debug=True`, crashes 500 on unseen labels.
  - **`model2/test.py`** is a training script (no train/test split, no metrics, no tests).
  - **`model2/test.csv` data integrity defect:** Randomly/synthetically paired rows that are **clinically unsafe** (verified directly in lines 1–10): e.g., `Basal Cell Carcinoma` → `Retinol Serum` + `Glycolic Acid`; `Albinism` → `Retinol Serum` + `Lavender Oil`; `Scabies` → `Vitamin C Serum` + `Hydrocortisone`; `Actinic Keratosis` → `Sunscreen SPF 50` + `Terbinafine` (`"Use daily at night after cleansing."`).
  - `model2/venv/` (13,018 files) is committed directly to Git!

---

## 7. V2 Reference Architecture & Verified Reality Check

### What V2 Changed Architecturally
- **Removed:** All doctor, consultation, telehealth, Socket.IO chat files (`socket.io`, `socket.io-client`), and both Python ML directories (`model1/`, `model2/`).
- **Added Backend:** `middleware/upload.js`, `routes/ai.js`, `services/hfService.js`, `services/ai/{orchestrator,skinTypeService,skinConcernService,skinSignalsService,llmService}.js`, `uploads/.gitkeep`, `tests/api.test.js`, `.env.example`, `.gitignore`, `Backend/.gitignore`, `axios ^1.19.0`.
- **Added Frontend:** `src/components/Icons.jsx`, `src/data/{products,everydayEssentials,beginnerTips,skincareTips,skincareRecommender}.js`, `scripts/{validateProducts,testRecommender,mergeProducts}.js`, rebuilt `Home.jsx`, `Products.jsx`, `AIConsultation.jsx`, `Dashboard.jsx`, `styles.css`.
- **API additions in V2:** `GET /health`, `PUT /api/user/change-password`, `POST /api/dashboard/update-checklist`, `POST /api/dashboard/add-history`, `POST /api/submit`, `GET/POST /api/routine` (mounted, unused), `POST /api/ai/analyze-skin` (public), `POST /api/ai/explain-results` (public).

### README vs. Source Code Discrepancies in V2
1. **ML claim vs. reality:** `V2/README.md` still describes `model1/` (ResNet50, port 5003, non-existent `test_app.py`) and `model2/` (scikit-learn, port 5004). Neither exists in V2.
2. **Home/About claims vs. reality:** `V2/Frontend/src/pages/Home.jsx:315-326` claims ResNet50 and Scikit-learn; `About.jsx:64` claims "encrypted JWT session handling" (HS256 is signed, not encrypted).
3. **Undocumented AI layer:** `V2/README.md` omits `routes/ai.js`, `services/hfService.js`, `services/ai/*`, and all `HF_*` env vars.
4. **Routine builder vs. checklist:** `Routine.js` / `routes/routine.js` (AM/PM) are never called; UI only uses flat `User1.routineChecklist`.
5. **Screening history trends:** `chart.js` is unused; `Home.jsx:432-453` and `Herosection.jsx:128,153` render hardcoded demo metrics (`79.6%`, `82.1%`, `88.4%`); MongoDB doesn't persist `confidence`.
6. **Env example drift:** Root `.env.example` lists unused `SMTP_*` and `MODEL1_URL`/`MODEL2_URL` while omitting `EMAIL_USER`, `EMAIL_PASS`, `NODE_ENV`, and all `HF_*` vars (`HF_SKIN_TYPE_MODEL`, `HF_SKIN_CONCERN_MODEL`, `HF_SKIN_SIGNALS_MODEL` aren't in any `.env.example`).

### V2 Bugs That Must NOT Be Copied Verbatim
- `Backend/routes/auth.js:6`: `require('../models/Otp')` vs `otp.js` (case-sensitivity crash on Linux).
- `Backend/middleware/auth.js:13`, `authenticateDoctor.js:12`, `routes/auth.js:129`: hardcoded JWT secret fallback.
- `Backend/server.js:33`: CORS bypassed whenever `NODE_ENV !== 'production'`.
- `Backend/server.js:104`: `mongoose.connection.close(false, cb)` (callback API removed in Mongoose 8).
- `Backend/services/ai/skinSignalsService.js:36-39`: silent `Math.random()` fallback data.
- `Backend/services/ai/skinConcernService.js:20, 24`: verbose sentence breaks recommender matching; fabricates `0.9` confidence.
- `Backend/services/ai/skinTypeService.js:15`: picks `results[0]` without sorting by score.
- `Backend/services/ai/llmService.js:73`: fallback reads `recommendedProducts[0].product_name` (`undefined` on `{ product, score }` wrapper).
- `Backend/services/hfService.js:9, 24-35`: legacy `api-inference.huggingface.co` endpoint, no timeout, no 503 retry, caches `HF_TOKEN` at load time.
- `Backend/routes/ai.js:8, 23, 31-35, 48`: unauthenticated, sync `fs.readFileSync`, leaks temp files on error, leaks `error.message`.
- `Frontend/src/pages/Products.jsx:47, 59, 196`: crashes on `everydayEssentials` (`skin_types`/`concerns` missing).
- `Frontend/src/pages/Products.jsx:272`: ignores `location.state` from `AIConsultation.jsx:328`.
- `Frontend/src/pages/Products.jsx:331-335`: `handleAddToRoutine` wipes entire routine if GET fails.
- `Frontend/src/pages/Products.jsx:261-269, 636`: omits `Eye Care` from `CATEGORY_META`; renders `"Body Cares"`.
- `Frontend/src/data/skincareTips.js`: **13 of 27** `tipsByProfile` keys are dead due to renamed concern labels.
- `Frontend/src/data/skincareRecommender.js`: skin-type-only + `'Any Product'` returns `0`; `productType` is soft-scored instead of filtered.
- `Frontend/scripts/mergeProducts.js:7`: references missing `productsExpansion.js`.
- `Backend/models/User1.js` + `dashboardRoutes.js:82-86`: drops `confidence` & `skinType`, appends in reverse order vs UI prepend.
- `Backend/tests/api.test.js`: single `/health` check that swallows failures and exits `0`; mojibake emojis.

---

## 8. Environment Variables & Deployment Configuration

### Deployment Configs
**Neither V1 nor V2 has any deployment configuration** (`Dockerfile`, `docker-compose.yml`, `vercel.json`, `render.yaml`, `netlify.toml`, `Procfile`, `.github/workflows/` are all absent).

### V1 Environment Variables vs. Code Usage
- **Actually read in V1 code:** `PORT`, `MONGO_URI`, `JWT_SECRET`, `EMAIL_USER`, `EMAIL_PASS`.
- **Dead in `Backend/.env.example`:** `FRONTEND_URL`, `MODEL1_URL`, `MODEL2_URL`.
- **Dead in `Frontend/.env.example` (0 `import.meta.env.*` references in V1):** `VITE_API_URL`, `VITE_SOCKET_URL`, `VITE_MODEL1_URL`, `VITE_MODEL2_URL`, `VITE_APP_NAME`, `VITE_WEATHER_API_KEY`.
- **Dead in `README.md`:** `OPENWEATHER_API_KEY` (hardcoded client-side in `Dashboard.jsx:67`).
- **Python (`model1/`, `model2/`):** Zero environment variables read.

---

## 9. Baseline Verification Results (Pre-Migration)

Toolchain: Node `v22.12.0`, npm `10.9.0`, Python `3.10.11`.

| Check | V1 Baseline (`a8d8761`) | V2 Reference (`7bd718a`) |
|---|---|---|
| `Frontend` `npm ci` | **PASS** (exit 0, 269 pkgs) | **PASS** (exit 0, 259 pkgs) |
| `Frontend` `npm run build` | **PASS** (exit 0, 3.22s, 148 modules, CSS 29.96 kB, JS 356.63 kB) | **PASS** (exit 0, 3.48s, 117 modules, >500 kB warning: JS 539.62 kB) |
| `Frontend` `npm run lint` | **FAIL** (exit 1 — **6 errors, 2 warnings**) | **FAIL** (exit 1 — **8 errors, 1 warning**) |
| `Backend` `node --check` (all `.js`) | **PASS** (0 syntax errors) | **PASS** (0 syntax errors) |
| `Backend` `npm test` | **FAIL** (stub exits 1: no tests exist) | Not run (stub exits 1; `tests/api.test.js` unlinked & exits 0 on error) |
| `model1`/`model2` `py_compile` | **PASS** (exit 0; `__pycache__` cleaned) | N/A (removed) |
| `Frontend/scripts/validateProducts.js` | N/A | **PASS** (exit 0, 132 products, 0 violations) |
| `Frontend/scripts/testRecommender.js` | N/A | **PASS** (exit 0, 8 basic cases) |
| `npm audit` — Backend | **20 vulns** (4 critical, 11 high, 5 moderate) | **18 vulns** (4 critical, 10 high, 4 moderate) |
| `npm audit` — Frontend | **30 vulns** (4 critical, 17 high, 6 moderate, 3 low) | **30 vulns** (4 critical, 17 high, 6 moderate, 3 low) |

### V1 Pre-Existing ESLint Failures (Baseline to Track Separately)
1. `Frontend/src/components/Navbar.jsx:96` — error `no-unused-vars` (`handleLoginSuccess`)
2. `Frontend/src/pages/ChatPage.jsx:11` — error `no-unused-vars` (`navigate`)
3. `Frontend/src/pages/ChatPage.jsx:16` — error `no-unused-vars` (`doctorName`, `setDoctorName`) — 2 errors
4. `Frontend/src/pages/DoctorLogin.jsx:41` — error `no-unused-vars` (`err`)
5. `Frontend/src/pages/Login.jsx:41` — error `no-unused-vars` (`err`)
6. `Frontend/src/components/ChatWindow.jsx:27` — warning `react-hooks/exhaustive-deps` (`fetchChatHistory`)
7. `Frontend/src/pages/Dashboard.jsx:56` — warning `react-hooks/exhaustive-deps` (`fetchWeather`)

### Git & Working Tree Notes
- `Frontend/dist/` is **not** tracked in Git (`git ls-files Frontend/dist` = 0); it was produced during the baseline build and is ignored by `Frontend/.gitignore`.
- `V1` has no root `.gitignore` and no `Backend/.gitignore` (so running `npm install` inside `Backend/` would pollute `git status` until `.gitignore` is added).
