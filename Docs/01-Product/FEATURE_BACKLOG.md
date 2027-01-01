# Feature Backlog (Canonical 150 Features: `RS-001`–`RS-150`)

> **Status Legend:** `P0` = Critical/Core Foundation · `P1` = High Priority · `P2` = Medium · `P3` = Future/Enhancement  
> **Reconciled:** 2027-01-01 against `main` (`1bd30077`, post-PR #75 & PR #76).  
> **Scope Rule:** All 150 features align strictly with the Skincare & Beauty Companion vision. Zero medical diagnosis, doctor telehealth, store checkout, or manufacturing features are included.  
> **Detailed Evidence:** See [`FEATURE_STATUS.md`](./FEATURE_STATUS.md). Note: registration does **not** require mandatory OTP; persistence uses **Neon PostgreSQL + Drizzle ORM** (not MongoDB); roles are strictly **`user`** and **`admin`** (no `super_admin` or guest accounts).

## A. Authentication & Onboarding (`RS-001`–`RS-012` · WS 2)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-001` | Email + username + password registration | P0 | — | `CURRENT` |
| `RS-002` | 6-digit numeric OTP verification (hashed, 5-min TTL, 5-attempt cap) | P0 | `RS-001` | `CURRENT` |
| `RS-003` | Resend OTP email flow (Resend API primary, SMTP fallback) | P0 | `RS-002` | `CURRENT` |
| `RS-004` | Refresh-safe OTP verification page (`sessionStorage` fallback) | P1 | `RS-002` | `CURRENT` |
| `RS-005` | Login with JWT issuance (`role: 'user'`, 7d expiry) & unverified recovery button | P0 | `RS-001` | `CURRENT` |
| `RS-006` | Protected frontend route guard with JWT expiry check & `state.from` redirect | P0 | `RS-005` | `CURRENT` |
| `RS-007` | Logout & centralized 401 session cleanup | P0 | `RS-005` | `CURRENT` |
| `RS-008` | View & update profile username (`GET /user/me`, `PUT /user/update-profile`) | P0 | `RS-005` | `CURRENT` |
| `RS-009` | Change password (`PUT /user/change-password`) with rate limit & strength rules | P1 | `RS-005` | `CURRENT` |
| `RS-010` | Forgot-password & OTP/token password reset flow | P1 | `RS-003` | `CURRENT` (live email `UNVERIFIED`) |
| `RS-011` | Email address change with OTP re-verification | P1 | `RS-003` | `CURRENT` (live email `UNVERIFIED`) |
| `RS-012` | Interactive first-time beauty onboarding quiz (skin, hair, goals, sensitivities) | P1 | `RS-005` | `PARTIAL` (general prefs live; skin/hair steps open) |

## B. Skin Profile & Assessment (`RS-013`–`RS-024` · WS 3)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-013` | Persistent structured Skin Profile (type, concerns, sensitivity, Fitzpatrick/tone optional, climate) | P0 | `RS-005` | `CURRENT` |
| `RS-014` | Photo upload with MIME, extension, size (≤5 MB) & magic-byte validation | P0 | `RS-005` | `CURRENT` |
| `RS-015` | Explicit pre-upload photo consent & third-party processing disclosure | P0 | `RS-014` | `CURRENT` |
| `RS-016` | Skin image preview modal (keyboard-accessible) & remove-photo control | P1 | `RS-014` | `CURRENT` |
| `RS-017` | Analysis focus selector (Complete, Skin Type, Skin Concerns, Skin Health) | P1 | `RS-014` | `CURRENT` |
| `RS-018` | Backend-proxied Hugging Face vision screening (`skinType`, `concerns`, `signals`) | P0 | `RS-014` | `CURRENT` (live `UNVERIFIED`) |
| `RS-019` | Non-diagnostic LLM / deterministic skincare summary explanation | P1 | `RS-018` | `CURRENT` |
| `RS-020` | Clear non-medical disclaimer banner on every AI screening result | P0 | `RS-018` | `CURRENT` |
| `RS-021` | Photo capture & lighting quality checklist / guidance before upload | P2 | `RS-014` | `CURRENT` (partial) |
| `RS-022` | Screening-to-product-matcher handoff via canonical concern/skinType | P1 | `RS-018`, `RS-047` | `CURRENT` |
| `RS-023` | Copy-ready & downloadable individual assessment summary export | P2 | `RS-018` | `PLANNED` (bulk CSV/JSON export exists in `Profile.jsx`) |
| `RS-024` | Delete individual screening record & clear all assessment history | P1 | `RS-018` | `PARTIAL` (backend + `api.js` done; UI wiring missing) |

## C. Skincare Intelligence (`RS-025`–`RS-034` · WS 4)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-025` | Profile-specific skincare tips lookup (`29` combos + `5` defaults) | P1 | `RS-047` | `CURRENT` |
| `RS-026` | Expand skincare tips to cover all 60 `skinType × concern` combinations | P2 | `RS-025` | `PARTIAL` (`29` combos + defaults currently) |
| `RS-027` | Beginner "Not Sure" everyday essentials mode (8 items + 8 tips) | P1 | `RS-047` | `CURRENT` (partial — 4/8 tips shown) |
| `RS-028` | Climate-aware weather guidance via authenticated backend OpenWeatherMap proxy | P1 | `RS-005` | `CURRENT` (live `UNVERIFIED`) |
| `RS-029` | Manual city lookup & manual climate selector fallback | P1 | `RS-028` | `CURRENT` |
| `RS-030` | Real geolocation permission handling & graceful denial guidance | P1 | `RS-028` | `CURRENT` |
| `RS-031` | Seasonal routine adjustment guide (summer/monsoon/winter/dry climates) | P2 | `RS-028` | `CURRENT` (`seasonalGuidanceService.js`) |
| `RS-032` | UV index & SPF reapplication reminders | P2 | `RS-028` | `PLANNED` |
| `RS-033` | Sensitivity & barrier-reset protocol guide | P2 | `RS-025` | `PLANNED` |
| `RS-034` | Concern-specific educational deep-dive pages (acne-prone, redness, dullness, dryness, aging, pigmentation) | P2 | `RS-025` | `PLANNED` |

## D. Haircare (`RS-035`–`RS-046` · WS 5)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-035` | Persistent Hair & Scalp Profile (hair type 1A–4C, thickness, density, porosity, scalp type) | P1 | `RS-005` | `CURRENT` |
| `RS-036` | Hair concerns taxonomy (dryness, frizz, breakage, oiliness, flakes, color-treated, volume) | P1 | `RS-035` | `CURRENT` |
| `RS-037` | Hair porosity & strand-care self-check guide | P2 | `RS-035` | `CURRENT` |
| `RS-038` | Non-branded haircare catalog (`84` formulations `HAIR001`–`HAIR084` across 9 categories) | P1 | `RS-035` | `CURRENT` |
| `RS-039` | Deterministic haircare recommendation engine | P1 | `RS-035`, `RS-038` | `CURRENT` |
| `RS-040` | Wash-day routine builder & weekly cadence scheduler | P1 | `RS-035`, `RS-081` | `CURRENT` |
| `RS-041` | Scalp-care routine & clarifying schedule | P2 | `RS-040` | `CURRENT` |
| `RS-042` | Humidity & weather-aware haircare tips (frizz, UV, dry air) | P2 | `RS-028`, `RS-035` | `CURRENT` (live `UNVERIFIED`) |
| `RS-043` | Heat-styling safety & thermal protection guidance | P3 | `RS-035` | `CURRENT` |
| `RS-044` | Hair ingredient intelligence (sulfates, silicones, proteins, humectants, bond builders) | P2 | `RS-059` | `CURRENT` (`161` haircare/scalp-relevant KB entries) |
| `RS-045` | Color-treated & chemically processed haircare rules | P3 | `RS-038` | `CURRENT` |
| `RS-046` | Dedicated structured haircare progress log (wash notes, scalp comfort, frizz/shine rating) | P2 | `RS-103` | `PARTIAL` (fields exist in `/journal`; dedicated view open) |

## E. Product Library (`RS-047`–`RS-058` · WS 6)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-047` | Non-branded unified formulation catalog (`318` validated references: `210` skincare + `24` essentials + `84` haircare) | P0 | — | `CURRENT` |
| `RS-048` | Keyword search across product name, description & key ingredients | P0 | `RS-047` | `CURRENT` |
| `RS-049` | Filter by skin type, skin concern & product category chips | P0 | `RS-047` | `CURRENT` |
| `RS-050` | Deterministic weighted recommendation scorer with match labels (`Highly Relevant`, `Good Match`, `Also Consider`) | P0 | `RS-047` | `CURRENT` |
| `RS-051` | Product Detail page & Quick View modal | P0 | `RS-047` | `CURRENT` |
| `RS-052` | Paginated catalog browsing (`Show More`, 24 items per batch) | P1 | `RS-047` | `CURRENT` |
| `RS-053` | Fix `Complete Routine` ingredient metadata & `Lip Care` category alignment | P1 | `RS-047` | `CURRENT` |
| `RS-054` | Backend-backed Product Library API (Neon PostgreSQL for admin CRUD & search) | P1 | `RS-047`, `RS-123` | `CURRENT` |
| `RS-055` | Non-branded educational formulation references (zero brands/checkout/cart by scope) | P2 | `RS-054` | `CURRENT` (scope-aligned non-branded) |
| `RS-056` | Saved / bookmarked / wishlist products per user (non-commerce bookmarking) | P2 | `RS-005`, `RS-047` | `CURRENT` |
| `RS-057` | URL query-parameter sync for shareable/bookmarkable catalog filters | P2 | `RS-049` | `CURRENT` |
| `RS-058` | Budget-tier, fragrance-free & cruelty-free metadata tags | P2 | `RS-054` | `CURRENT` |

## F. Ingredient Intelligence (`RS-059`–`RS-070` · WS 7)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-059` | Core Ingredient Intelligence guide (Niacinamide, Salicylic Acid, Hyaluronic Acid, Ceramides, Vitamin C) | P0 | `RS-047` | `CURRENT` |
| `RS-060` | Ingredient-to-product relationship lookup (`getProductsByIngredient`) | P0 | `RS-059` | `CURRENT` |
| `RS-061` | Basic single-product interaction warnings (BHA+Retinol/AHA, Vit C+BPO, SPF reminder) | P1 | `RS-059` | `CURRENT` |
| `RS-062` | Expanded compatibility rules (`52` rules incl. `Vitamin C + Salicylic Acid` & redundant-active warnings) | P1 | `RS-061` | `CURRENT` |
| `RS-063` | Routine-wide ingredient conflict & stacking analyzer (across all AM/PM items) | P1 | `RS-061`, `RS-081` | `CURRENT` |
| `RS-064` | Expanded INCI dictionary (`231` skincare & haircare ingredients) | P1 | `RS-059` | `CURRENT` |
| `RS-065` | Ingredient function categories (humectant, emollient, occlusive, exfoliant, antioxidant, surfactant) | P2 | `RS-064` | `CURRENT` |
| `RS-066` | Fragrance, drying alcohol & common allergen highlight flags | P2 | `RS-064` | `CURRENT` |
| `RS-067` | Concentration & beginner tolerance notes | P2 | `RS-064` | `CURRENT` |
| `RS-068` | Pregnancy/sensitive-skin general caution flags (educational only) | P2 | `RS-064` | `CURRENT` |
| `RS-069` | Layering compatibility matrix & wait-time/pH education | P2 | `RS-063` | `CURRENT` |
| `RS-070` | Ingredient search, typo-tolerant suggestions & dedicated `/ingredients` explorer route | P2 | `RS-064` | `CURRENT` |

## G. Smart Product Tools (`RS-071`–`RS-080` · WS 8)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-071` | Paste-an-INCI-list Ingredient Decoder (parses comma-separated list into functions & flags) | P1 | `RS-064` | `CURRENT` |
| `RS-072` | Side-by-side Product & Ingredient Comparison tools (2–4 items) | P1 | `RS-047`, `RS-064` | `CURRENT` |
| `RS-073` | Ingredient-similarity Alternative / "Similar Formula" finder (non-branded) | P2 | `RS-047`, `RS-064` | `CURRENT` |
| `RS-074` | Personal "Avoid Ingredients" / preferences filter tied to user account | P1 | `RS-013`, `RS-064` | `CURRENT` |
| `RS-075` | Routine Gap Checker (flags missing cleanser/moisturizer/SPF/excess exfoliants) | P1 | `RS-081` | `CURRENT` |
| `RS-076` | Product Suitability Estimator vs user Skin/Hair Profile | P2 | `RS-013`, `RS-071` | `CURRENT` |
| `RS-077` | Fragrance-free & minimal-ingredient quick-filter mode | P2 | `RS-058` | `PLANNED` |
| `RS-078` | Sunscreen UVA/UVB & broad-spectrum education calculator (amount by face/neck) | P3 | `RS-032` | `PLANNED` |
| `RS-079` | Active strength & frequency escalation planner (retinoid/AHA ramp-up) | P2 | `RS-063`, `RS-085` | `PLANNED` |
| `RS-080` | Shareable read-only routine / comparison snapshot card | P3 | `RS-072`, `RS-081` | `PLANNED` |

## H. Routine Management (`RS-081`–`RS-092` · WS 9)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-081` | Persistent AM / PM / AM\|PM routine checklist (`User1.routineChecklist`) | P0 | `RS-005` | `CURRENT` |
| `RS-082` | Routine tab filters (`All Steps`, `Morning (AM)`, `Evening (PM)`) | P0 | `RS-081` | `CURRENT` |
| `RS-083` | Completion counter & percentage progress indicator | P1 | `RS-081` | `CURRENT` (visual bar missing) |
| `RS-084` | Atomic add-custom-step & product-to-routine integration (`POST /dashboard/checklist/item`) | P0 | `RS-081` | `CURRENT` |
| `RS-085` | TrackedRoutine canonical routine hub (legacy `Routine` / `routineChecklist` still coexist) | P1 | `RS-081` | `CURRENT` |
| `RS-086` | Weekly schedule & skin-cycling (exfoliation / retinoid / recovery nights) | P1 | `RS-085` | `CURRENT` |
| `RS-087` | Reorder steps following recommended layering order (thin-to-thick) | P2 | `RS-085` | `CURRENT` |
| `RS-088` | Multiple named routines (e.g., Travel, Recovery, Winter, Wash Day) | P2 | `RS-085` | `CURRENT` |
| `RS-089` | Step frequency rules (daily, 2×/week, alternate nights, as needed) | P1 | `RS-085` | `CURRENT` |
| `RS-090` | One-click starter routine templates by skin/hair goal | P1 | `RS-013`, `RS-085` | `CURRENT` |
| `RS-091` | Daily auto-reset of check-off state while logging historical adherence | P1 | `RS-085`, `RS-103` | `CURRENT` |
| `RS-092` | Optional step notes (amount, wait time, patch-test status) | P2 | `RS-085` | `CURRENT` |

## I. Product Shelf & Tracking (`RS-093`–`RS-102` · WS 10)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-093` | Personal Product Shelf CRUD (add owned catalog or custom products) | P1 | `RS-005` | `CURRENT` |
| `RS-094` | Date opened & Period-After-Opening (PAO) expiry tracker | P1 | `RS-093` | `CURRENT` |
| `RS-095` | Expiring-soon & expired product visual warnings | P2 | `RS-094` | `CURRENT` |
| `RS-096` | Product status tags (`Active`, `Testing`, `Paused`, `Finished`, `Emptied`, `Discontinued`) | P1 | `RS-093` | `CURRENT` |
| `RS-097` | Patch-test log (start date, test site, reaction notes, pass/fail) | P2 | `RS-093` | `CURRENT` |
| `RS-098` | Personal rating & repurchase/avoid notes (private) | P2 | `RS-093` | `CURRENT` |
| `RS-099` | Link shelf items directly to AM/PM routine steps | P1 | `RS-093`, `RS-085` | `CURRENT` |
| `RS-100` | Finished / "Empties" archive history | P3 | `RS-096` | `PLANNED` |
| `RS-101` | Reaction/irritation alert linking back to suspected newly introduced shelf item | P2 | `RS-096`, `RS-103` | `PLANNED` |
| `RS-102` | Cost-per-use / usage duration personal tracker (non-commerce) | P3 | `RS-093` | `PLANNED` |

## J. Beauty Journal & Progress (`RS-103`–`RS-114` · WS 11)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-103` | Persisted AI screening history list (date, skin type, result, confidence, source) | P0 | `RS-005` | `CURRENT` |
| `RS-104` | Screening history skin-type filter | P1 | `RS-103` | `CURRENT` |
| `RS-105` | Model confidence trend Chart.js line chart (shown only with ≥2 real records) | P1 | `RS-103` | `CURRENT` |
| `RS-106` | Fix `Number(null) === 0` confidence coercion bug & `$slice: 50` consistency | P0 | `RS-103` | `CURRENT` |
| `RS-107` | Daily Beauty Journal entry (skin/hair feel, mood, sleep, water, stress, notes) | P1 | `RS-005` | `CURRENT` |
| `RS-108` | Journal tags (breakout, redness, flaky, glow, frizz, itchy scalp, reaction) | P2 | `RS-107` | `CURRENT` |
| `RS-109` | Consented progress photo check-ins (strictly private, encrypted/gated storage) | P2 | `RS-015`, `RS-107` | `PLANNED` |
| `RS-110` | Side-by-side timeline photo comparison (same lighting reminder) | P3 | `RS-109` | `PLANNED` |
| `RS-111` | Routine adherence calendar / heatmap (AM/PM streaks) | P1 | `RS-091` | `CURRENT` |
| `RS-112` | Trigger correlation insights (e.g., redness days vs new product / weather / sleep) | P2 | `RS-107`, `RS-093` | `PARTIAL` (descriptive insights live) |
| `RS-113` | Monthly beauty summary report (adherence, journal trends, empties) | P3 | `RS-107`, `RS-111` | `PARTIAL` |
| `RS-114` | Full journal & screening data export (JSON / CSV) | P2 | `RS-103`, `RS-107` | `CURRENT` (`Profile.jsx` + API) |

## K. Engagement & Personalized Content (`RS-115`–`RS-122` · WS 12)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-115` | Curated Skincare & Haircare Learning Hub (`6` academies, `9` paths, `56` courses, `280` lessons, quizzes, flashcards) | P2 | `RS-123` | `CURRENT` |
| `RS-116` | Beauty Myths vs. Evidence-Based Facts feed | P2 | `RS-115` | `CURRENT` |
| `RS-117` | Gentle routine habit streak tracking & non-punitive milestones | P2 | `RS-091` | `CURRENT` |
| `RS-118` | In-app notification center (expiry, cycle night, SPF, patch test check-in) | P2 | `RS-094`, `RS-086` | `CURRENT` |
| `RS-119` | Optional email digest / routine reminder preferences (opt-in only) | P3 | `RS-003`, `RS-118` | `PLANNED` |
| `RS-120` | Interactive Skincare & Haircare Glossary | P3 | `RS-115` | `CURRENT` (in Learning Hub) |
| `RS-121` | Bookmarkable educational guides & personalized reading picks | P3 | `RS-013`, `RS-115` | `CURRENT` |
| `RS-122` | Contextual micro-tips on Dashboard / Discover (`47` curated entries, dual daily tips, `8` collections) | P2 | `RS-013`, `RS-028`, `RS-093` | `CURRENT` (`seedCuratedContent.js` pending on Neon) |

## L. Admin & Governance (`RS-123`–`RS-132` · WS 13 — Two Roles Only: `user` / `admin`)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-123` | Two-role RBAC (`user`, `admin`), granular Admin permissions, first-admin bootstrap CLI & audit | P1 | `RS-005` | `CURRENT` (no `super_admin`) |
| `RS-124` | Admin Product Catalog CRUD (add/edit/verify/archive skincare & haircare entries) | P1 | `RS-123`, `RS-054` | `CURRENT` |
| `RS-125` | Admin Ingredient Dictionary & Interaction Rules CRUD | P1 | `RS-123`, `RS-064` | `CURRENT` |
| `RS-126` | Admin Educational Content, Tips & Learning CMS (`adminCms.js`: `59` handlers) | P2 | `RS-123`, `RS-115` | `CURRENT` (editorial collections editor open) |
| `RS-127` | Admin User Directory (search, view status, suspend/reactivate; no plaintext secrets) | P2 | `RS-123` | `CURRENT` |
| `RS-128` | Admin Role & Permission Governance (within `/admin`, `admin` role only) | P2 | `RS-123` | `CURRENT` |
| `RS-129` | Immutable Admin Audit Log (actor, action, resource, timestamp) | P1 | `RS-123` | `CURRENT` |
| `RS-130` | AI Model Registry, Prompt Policy & Kill-Switch Config | P2 | `RS-123`, `RS-018` | `CURRENT` |
| `RS-131` | Platform Analytics Dashboard (anonymized aggregate usage, CSV export) | P2 | `RS-123` | `CURRENT` |
| `RS-132` | Feature Flag Toggles & Maintenance Mode controls | P3 | `RS-123` | `CURRENT` |

## M. AI Beauty Assistant (`RS-133`–`RS-140` · WS 14)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-133` | Conversational AI Beauty Assistant chat UI (Beauty, Skin & Hair modes) | P2 | `RS-005`, `RS-134` | `CURRENT` (streaming `false`) |
| `RS-134` | Grounded RAG V3 retrieval (`676` records / `923` chunks, BM25 + INCI + compatibility + optional PG FTS) | P2 | `RS-013`, `RS-064`, `RS-085` | `CURRENT` (`0007`/`rag:ingest` & `pgvector` pending on Neon) |
| `RS-135` | Strict non-medical safety filter & escalation messaging (no diagnosis/prescriptions) | P1 | `RS-133` | `CURRENT` |
| `RS-136` | Conversation persistence with user ownership, delete & clear-history | P2 | `RS-133` | `CURRENT` |
| `RS-137` | Per-user token/message rate limiting & cost quota guardrails | P1 | `RS-133` | `CURRENT` |
| `RS-138` | Structured citations linking assistant replies to catalog/ingredient entries | P2 | `RS-134` | `CURRENT` |
| `RS-139` | Assistant feedback loop (helpful / inaccurate / unsafe flagging) | P3 | `RS-133` | `CURRENT` |
| `RS-140` | Prompt-injection regression test suite & RAG eval harness (`108` queries) | P1 | `RS-135` | `CURRENT` (`mk-02` `80%` missing-knowledge gap open) |

## N. Security, Accessibility, Quality & Launch (`RS-141`–`RS-150` · WS 15–16)

| ID | Feature | Priority | Dependencies | Status |
|---|---|---|---|---|
| `RS-141` | Security hardening (atomic OTP attempts, rate limits, `JWT_SECRET` ≥32, `HS256`, error sanitization, `bootstrapFirstAdmin.js`) | P0 | — | `CURRENT` |
| `RS-142` | Privacy & data lifecycle (account deletion, retention config, JSON/CSV exports) | P0 | `RS-005` | `CURRENT` |
| `RS-143` | Modal focus trap, ARIA labels, icon cleanup & `aria-live` | P1 | — | `CURRENT` |
| `RS-144` | Clean CSS debt & unified responsive navbar/tokens | P1 | — | `PARTIAL` |
| `RS-145` | Dependency vulnerability remediation (`0` prod Backend vulns) | P1 | — | `PARTIAL` (dev advisories review open) |
| `RS-146` | Full automated testing suite (PostgreSQL integration, Node tests, Playwright E2E) | P1 | — | `CURRENT` (Playwright still CI-installed) |
| `RS-147` | GitHub Actions CI/CD pipeline (lint, tests, catalog checks, build, audit, E2E) | P1 | `RS-146` | `CURRENT` |
| `RS-148` | Production observability (structured logging, readiness probe, error tracking, alerts) | P2 | — | `PARTIAL` (external error tracking open) |
| `RS-149` | Backup, restore drill & deployment runbooks (Neon PostgreSQL / Vercel / Render) | P2 | `RS-147` | `PARTIAL` (restore drill & secret rotation confirmation open) |
| `RS-150` | Final V1-identity Landing Page redesign & public launch readiness (after core WS 1–15) | P2 | WS 1–15 | `PLANNED` |
