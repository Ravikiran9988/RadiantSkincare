# RadiantSkincare

**Your Personal Skincare & Beauty Companion**

Understand your skin. Care for your hair. Build your beauty routine.

[![RadiantSkincare CI](https://github.com/Ravikiran9988/RadiantSkincare/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Ravikiran9988/RadiantSkincare/actions/workflows/ci.yml)
[![GitHub repository](https://img.shields.io/badge/GitHub-RadiantSkincare-181717?logo=github)](https://github.com/Ravikiran9988/RadiantSkincare)

RadiantSkincare is a full-stack skincare, haircare, ingredient education, and personal-care platform. It combines guided assessments, educational recommendations, a formulation-reference catalogue, routine planning, personal tracking, learning content, and an AI Beauty Assistant.

> **Project status — 1 January 2027:** Active development; **not yet cleared for public production**. The current `main` head is `4b79aa4` (PR #83). On this exact commit, GitHub Actions reported Backend **206/206 passed** (including PostgreSQL 16 integration, 0 skipped), Frontend **19/19 passed**, production-dependency audits **0 vulnerabilities**, and the Playwright release gate completed with **92 passed and 1 flaky test that passed on retry**. Neon PostgreSQL has the current catalogue and Learning Hub seeds plus the completed RAG V3 ingestion (**676 records / 923 chunks**). Live provider smoke tests, historical credential-rotation confirmation, backup/restore, monitoring, and formal legal review remain launch gates.

---

## Product principles

RadiantSkincare is an educational beauty companion, not a healthcare service or online cosmetics retailer.

- Guidance is cosmetic, informational, and non-diagnostic.
- Skin screening must never claim to diagnose acne, cancer, disease, or any medical condition.
- When an AI model is unsupported or unavailable, the app should say so and offer a manual or educational alternative rather than inventing a result.
- Product discovery is informational. The platform does not manufacture or sell cosmetics and does not process checkout or payments.
- Catalogue entries are non-branded formulation references, not verified retail products.
- Personal data and records must be scoped to the authenticated account.
- Photo submission requires clear consent and must respect the configured retention policy.
- The existing visual identity uses Poppins typography, a soft lavender/blush/pink palette, and the RadiantSkincare component system.

## Current product capabilities

### Accounts and access

- Email/password registration and sign-in.
- Registration does not require OTP verification.
- Password recovery and account email-change verification use OTP flows.
- JWT authentication, server-side session revocation, account suspension checks, and ownership enforcement.
- Exactly two application roles: registered User and Admin.
- Public informational pages can be browsed without an account. The supported authenticated roles are only User and Admin; there is no guest role, guest dashboard, or guest-to-user conversion flow.
- Admin permissions protect user management, catalogue/content management, governance, and audit capabilities.

### Skin care

- Guided manual skin assessment and skin profile workflows.
- Skincare plans, routine guidance, ingredient education, and product-reference recommendations.
- AI-assisted image screening is non-diagnostic and depends on supported external inference models.
- If a supported model/provider is unavailable, the workflow must expose an unavailable state instead of presenting fabricated analysis.
- Disease and cancer classifiers are outside product scope and are blocked from the cosmetic screening flow.

### Hair care

- Guided manual hair assessment and hair profile workflows.
- Haircare plans, routines, category recommendations, and haircare education.
- The unified catalogue includes 84 non-branded haircare formulation references across nine categories (`HAIR001`–`HAIR084`).
- AI hair-image assessment is not currently offered as a verified production feature.

### Products and ingredients

- One unified catalogue with 318 formulation-reference entries: 210 skincare references, 24 everyday essentials, and 84 haircare references.
- Search, filtering, sorting, pagination, comparison, and personal saved references.
- 231 distinct curated ingredient records (200 skincare-relevant, 161 haircare/scalp-relevant, 130 dual-domain) and **52** documented ingredient-compatibility rules (plus typo-tolerant suggestions, redundant-active warnings, and private personal ingredient preferences).
- Ingredient analysis and suitability explanations are educational and depend on the quality and completeness of catalogue data.

These are reference records, not retail SKUs. Do not infer a brand, live price, inventory, purchase link, or guaranteed efficacy from a catalogue entry.

### Routines, shelf, and journal

- Tracked skincare and haircare routines.
- AM/PM checklist and routine completion history.
- Personal product shelf, printed expiry and period-after-opening tracking.
- Patch-test records and personal observations.
- Beauty journal entries, daily check-ins, goals, product experiences, and descriptive progress insights.

### Discover, Learn, and AI Assistant

- Discovery feed powered by a single CMS-first publishing pipeline (`ContentItem` DB overrides + curated fallback), **47** published curated entries (`dailyTipsData.js`), deterministic dual daily featured tips (skincare + haircare), **8** editorial collections, challenges, and achievements.
- A complete non-clinical **Learning Hub** (`/learn`, `/learn/dashboard`, `/learning/courses/:courseCode`): **6 academies**, **9 guided learning paths**, **56 courses**, **112 chapters**, **280 structured 10-part lessons**, **56 server-graded quizzes** (**280 questions**, paginated 12/page across all quizzes), **12 flashcard decks** (**96 flashcards**), **Revision Mode**, **14 idempotent milestone achievement badges** (zero certificates and zero video lessons), deterministic rule-based personalization (`aiAssisted: false`), and full Admin Learning CMS editors.
- Three specialist AI assistant experiences: **Skin Assistant**, **Hair Assistant**, and **Beauty Assistant**. The current runtime has three mode-specific identities/prompts on a shared RAG retrieval and provider pipeline. The RAG V4 architecture defines stricter specialist knowledge boundaries, least-privilege personal context, assistant-bound conversation histories, and separate evaluation suites; those isolation gates are still implementation targets, not completed features.
- Current knowledge baseline: **676 records / 923 chunks** in Neon, with BM25 + exact INCI/compatibility matching and populated PostgreSQL `tsvector`/GIN full-text search. The existing 108-query offline evaluation is the shared retrieval baseline, not a completed three-assistant V4 acceptance suite. Live Groq/Hugging Face answer faithfulness and response streaming (`streamingSupported: false`) remain unverified; `pgvector` semantic retrieval is not enabled and no embeddings are populated.
- External language-model behavior remains unverified; a supported local source-grounded fallback is used when external tokens are unconfigured.

### Admin

- A single Admin workspace protected by the Admin role.
- User/account management, content and catalogue CMS workflows, governance permissions, and audit tools.
- There is no separate Super Admin application role.

---

## Architecture

RadiantSkincare uses a React single-page application, an Express API, and Neon PostgreSQL.

~~~mermaid
flowchart TB
  Browser[User Browser]
  Frontend[React 19 + Vite]
  API[Node.js + Express 5 API]
  PostgreSQL[(Neon PostgreSQL)]
  AI[Groq assistant + Hugging Face image inference]
  Email[Resend / SMTP]
  Weather[OpenWeatherMap]

  Browser --> Frontend
  Frontend -->|HTTPS JSON + JWT| API
  API --> PostgreSQL
  API -->|Optional configured inference| AI
  API -->|Email delivery| Email
  API -->|Weather proxy| Weather
~~~

| Layer | Current technologies |
|---|---|
| Frontend | React 19, Vite 6, React Router 7, Axios, Chart.js |
| Backend | Node.js 22, Express 5, Drizzle ORM, PostgreSQL driver (pg) |
| Database | Neon PostgreSQL; pooled runtime URL and direct migration URL |
| Authentication | JWT (HS256), bcryptjs, token-version revocation |
| API security | Helmet, CORS allowlist, express-rate-limit, upload validation |
| AI | Groq-backed Beauty Assistant where configured; Hugging Face image inference where configured; grounded deterministic fallback and recommendation services |
| Email | Resend with optional Nodemailer SMTP fallback |
| Weather | OpenWeatherMap through a backend proxy |
| Quality | Node.js test runner, ESLint, PostgreSQL integration tests, Playwright E2E, GitHub Actions |

The runtime database is PostgreSQL. The old MongoDB/Mongoose architecture described in historical documents is no longer the active persistence design.

## Repository structure

~~~text
RadiantSkincare/
├── .github/workflows/       # CI and Playwright E2E workflows
├── Backend/
│   ├── config/              # Environment configuration
│   ├── db/                  # PostgreSQL pool, model adapter, schema/migrations
│   ├── middleware/          # Authentication, authorization, request controls
│   ├── models/              # PostgreSQL-backed domain models
│   ├── routes/              # Express API routes
│   ├── scripts/             # Migration, seed, verification, Admin bootstrap
│   ├── services/            # AI, recommendations, routines, journal, CMS
│   └── tests/               # Backend unit and integration tests
├── Frontend/
│   ├── e2e/                 # Playwright browser tests
│   ├── scripts/             # Catalogue and recommendation checks
│   └── src/                 # React components, pages, services, styles
├── Docs/                    # Product, architecture, security, testing, release docs
├── AGENTS.md
└── README.md
~~~

## Getting started

### Prerequisites

- Node.js 22.x and npm.
- A Neon PostgreSQL database or a disposable local PostgreSQL database.
- Git.

External credentials are only needed for the associated live integrations: Resend/SMTP, Hugging Face, and OpenWeatherMap.

### 1. Clone the repository

~~~bash
git clone https://github.com/Ravikiran9988/RadiantSkincare.git
cd RadiantSkincare
~~~

### 2. Configure the backend

~~~bash
cd Backend
npm ci
~~~

Copy Backend/.env.example to Backend/.env. PowerShell:

~~~powershell
Copy-Item .env.example .env
~~~

Set at least:

- DATABASE_URL — pooled PostgreSQL connection string for runtime requests.
- DATABASE_URL_UNPOOLED — direct PostgreSQL connection string for migrations.
- JWT_SECRET — a unique random secret of at least 32 characters.
- FRONTEND_URL — the frontend origin allowed by CORS.

Do not commit .env files or use production secrets in local development.

Apply migrations, seed reference data, and verify connectivity:

~~~bash
npm run db:migrate
npm run db:seed
npm run db:verify
npm run db:verify-catalog
npm run db:release   # migrate + idempotent seeds + verifyCatalogCounts (uses DATABASE_URL_UNPOOLED for migrations)
~~~

### 3. Configure the frontend

In a second terminal:

~~~bash
cd Frontend
npm ci
~~~

Copy Frontend/.env.example to Frontend/.env and set:

~~~env
VITE_API_URL=http://localhost:5000/api
~~~

Every VITE_ variable is included in browser-delivered assets. Never place secrets in frontend environment variables.

### 4. Run locally

Backend terminal:

~~~bash
cd Backend
npm start
~~~

Frontend terminal:

~~~bash
cd Frontend
npm run dev
~~~

The backend defaults to port 5000 and Vite normally serves the frontend at port 5173.

Operational endpoints:

- GET /health — API liveness response.
- GET /ready — readiness check; returns HTTP 503 when PostgreSQL is not ready.

## Environment configuration

The committed examples are Backend/.env.example and Frontend/.env.example.

Important backend variables:

| Variable | Purpose |
|---|---|
| DATABASE_URL | Pooled PostgreSQL runtime connection |
| DATABASE_URL_UNPOOLED | Direct PostgreSQL migration connection |
| JWT_SECRET | JWT signing secret, minimum 32 characters |
| PORT / NODE_ENV | HTTP port and runtime mode |
| FRONTEND_URL | Allowed frontend origin(s) |
| TRUST_PROXY | Proxy trust configuration |
| RESEND_API_KEY / EMAIL_FROM | Resend email delivery |
| EMAIL_USER / EMAIL_PASS | Optional SMTP fallback |
| HF_TOKEN | Hugging Face inference authentication |
| HF_INFERENCE_BASE_URL | Hugging Face inference endpoint base |
| HF_SKIN_TYPE_MODEL | Configured cosmetic skin-type model |
| HF_SKIN_SIGNALS_MODEL | Optional supported skin-signal model |
| HF_LLM_MODEL | Assistant/explanation model |
| OPENWEATHER_API_KEY | Server-side weather integration |
| SKIN_IMAGE_RETENTION_DAYS | Image retention duration; default is immediate discard after inference |
| SKIN_IMAGE_STORAGE_DRIVER | Private image-storage backend |

See the example files and Docs/06-Development/ENVIRONMENT_CONFIGURATION.md for the complete inventory. Keep all credentials on the backend.

## Testing and CI

### Backend

From Backend:

~~~bash
npm ci
npm test
npm run db:migrate
npm run db:seed
npm run db:verify
npm run db:verify-catalog
npm run db:release   # migrate + idempotent seeds + verifyCatalogCounts (uses DATABASE_URL_UNPOOLED for migrations)
~~~

The GitHub Actions backend job uses PostgreSQL 16, applies Drizzle migrations, seeds deterministic reference data, verifies database readiness, runs a production dependency audit, and executes the backend test suite.

### Frontend

From Frontend:

~~~bash
npm ci
npm test
npm run lint
node scripts/validateProducts.js
node scripts/testRecommender.js
npm run build
~~~

### Playwright E2E

The Playwright suite is in `Frontend/e2e`, uses the pinned `@playwright/test` dev dependency, and runs on pull requests targeting `main`, pushes to `main`, and manual workflow dispatch. It covers desktop, tablet, and mobile Chromium projects.

**Latest verified GitHub Actions evidence (1 January 2027, commit `4b79aa4`):**
- [Backend and frontend CI](https://github.com/Ravikiran9988/RadiantSkincare/actions/runs/53162734726): Backend **206/206 passed**, including the PostgreSQL 16 full repository integration suite (**0 skipped**); Frontend **19/19 passed**; lint, catalogue validation, recommendation checks, production build, and both `npm audit --omit=dev` checks passed.
- [Playwright E2E release gate](https://github.com/Ravikiran9988/RadiantSkincare/actions/runs/53162734850): 93 tests executed across desktop, tablet, and mobile Chromium; **92 passed and 1 was reported flaky after passing on retry**. The flaky case is the Admin CMS product/ingredient create-edit-version-archive journey in `Frontend/e2e/workspaces/deep-workspaces.spec.js`.
- Production dependency audits reported **0 vulnerabilities**. This is specifically the `--omit=dev` result; it is not a claim that the complete development-tool dependency tree has no advisories.

### Database and RAG verification

The Neon `radiantskincare` database was verified on 1 January 2027:
- PostgreSQL 16; 66 public tables. The Drizzle schema declares 65 tables; the additional `app_records` table is intentionally managed by the PostgreSQL compatibility-model adapter rather than a Drizzle `pgTable` declaration.
- Catalogue: 318 product/formulation references, 231 ingredients, and 1,029 product-ingredient links.
- Learning Hub: 6 academies, 9 paths, 56 courses, 112 chapters, 280 lessons, 56 quizzes, 12 flashcard decks, 96 flashcards, and 14 badge definitions.
- RAG: 676 knowledge records and 923 chunks. The latest full re-index job completed successfully on 1 January 2027.

The offline RAG evaluation report records 108 evaluation queries passing. This validates deterministic retrieval, routing, safety, follow-up resolution, missing-knowledge behavior, and local grounded citations; it does **not** prove live Groq/Hugging Face answer faithfulness or live production request-path latency.

### Local checks

From `Backend`:

~~~bash
npm ci
npm test
npm run db:migrate
npm run db:seed
npm run db:verify
npm run db:verify-catalog
~~~

The full PostgreSQL integration suite is enabled by the repository CI workflow against a disposable PostgreSQL 16 service. For local execution, use an isolated test database—not production—and set `RUN_POSTGRES_INTEGRATION=1` before `npm test`.

From `Frontend`:

~~~bash
npm ci
npm test
npm run lint
node scripts/validateProducts.js
node scripts/testRecommender.js
npm run build
npx playwright test
~~~

The main CI workflow runs on branch pushes and pull requests to `main`. The Playwright release-gate workflow runs on pushes to `main`, pull requests to `main`, and manual dispatch. CI uses disposable PostgreSQL credentials and does not validate live Neon, Render, Vercel, Groq, Hugging Face, Resend/SMTP, or OpenWeatherMap production integrations.

## Security, privacy, and AI limitations

- The system is a cosmetic education and routine companion, not a medical service.
- No disease/cancer classification, diagnosis, clinical treatment, doctor consultation, telehealth, or clinic workflow is in scope.
- Skin inference may be unavailable or incomplete if the configured model/provider is not supported or reachable.
- Hair AI image assessment is not a verified production capability.
- Submitted images may be processed by a configured external inference provider; follow the in-app consent notice.
- The default skin-image retention setting is immediate discard after inference.
- User-owned APIs must enforce authenticated ownership at the backend.
- Product and ingredient guidance is educational and cannot guarantee suitability for every person.

## Production readiness

**Not ready for public production yet.** A passing CI suite demonstrates code/test health, not the readiness of live infrastructure.

Before public launch, verify at least:

1. Production Neon connectivity, access controls, backups, and a successful restore drill.
2. Resend/SMTP email delivery and account recovery behavior.
3. Hugging Face model availability, supported labels, failure handling, and cosmetic-only safety.
4. OpenWeatherMap integration and degraded-mode behavior.
5. Image retention and private storage behavior in the deployed environment.
6. Legal review of Privacy Policy and Terms content.
7. Full accessibility and security review, dependency review, and live staging smoke tests.
8. CORS, proxy trust, monitoring, logging, and incident/recovery procedures.

Do not infer that an integration is live because its environment variable or deployment configuration exists.

## Documentation

Start with:

- [Project Brain](Docs/00-Project-Brain/BRAIN.md)
- [Documentation Index](Docs/00-Project-Brain/DOCUMENTATION_INDEX.md)
- [Product Scope](Docs/01-Product/PRODUCT_SCOPE.md)
- [User Roles and Permissions](Docs/01-Product/USER_ROLES_AND_PERMISSIONS.md)
- [System Architecture](Docs/02-Architecture/SYSTEM_ARCHITECTURE.md)
- [Database Architecture](Docs/02-Architecture/DATABASE_ARCHITECTURE.md)
- [Database Schema Reference](Docs/02-Architecture/DATABASE_SCHEMA_REFERENCE.md)
- [RAG V3 Architecture](Docs/04-AI-Intelligence/RAG_V3_ARCHITECTURE.md)
- [RAG V4 — Three Specialist Assistants](Docs/04-AI-Intelligence/RAG_V4_ARCHITECTURE.md)
- [RAG V3 Evaluation Report](Docs/09-Audit-Reports/RAG_V3_EVALUATION_REPORT.md)
- [Security Checklist](Docs/05-Security-Privacy/SECURITY_CHECKLIST.md)
- [Threat Model](Docs/05-Security-Privacy/THREAT_MODEL.md)
- [Release Checklist](Docs/07-Testing-Quality/RELEASE_CHECKLIST.md)
- [Security Overview](Docs/05-Security-Privacy/SECURITY_OVERVIEW.md)
- [Authentication Specification](Docs/05-Security-Privacy/AUTHENTICATION_SPECIFICATION.md)
- [Authorization and RBAC](Docs/05-Security-Privacy/AUTHORIZATION_AND_RBAC.md)
- [Frontend Testing](Docs/07-Testing-Quality/FRONTEND_TESTING.md)
- [CI/CD Guide](Docs/08-Deployment-Operations/CI_CD_GUIDE.md)
- [Production Readiness](Docs/08-Deployment-Operations/PRODUCTION_READINESS.md)

## Contributing

1. Read AGENTS.md and the relevant current documentation before changing behavior.
2. Create a focused branch from main.
3. Keep changes within the skincare and beauty companion scope.
4. Add or update tests for behavior changes.
5. Update documentation when routes, schemas, environment variables, or user-facing behavior changes.
6. Run the relevant backend and frontend checks.
7. Open a pull request with implementation details, verification evidence, and remaining limitations.

Never commit .env files, credentials, production data, private user images, or real user records. Do not introduce medical claims, guest sessions, separate Super Admin roles, telehealth, checkout, or manufacturing functionality.

## License

No LICENSE file is currently included. Until one is added, the repository does not declare open-source reuse, modification, or distribution permissions.

## Maintainer

**Medicharla Ravi Kiran**

- GitHub: [@Ravikiran9988](https://github.com/Ravikiran9988)
- LinkedIn: [Medicharla Ravi Kiran](https://www.linkedin.com/in/medicharla-ravi-kiran/)
- Portfolio: [ravikiran9988.github.io/portfolio](https://ravikiran9988.github.io/portfolio/)
