# RadiantSkincare

**Your Personal Skincare & Beauty Companion**

Understand your skin. Care for your hair. Build your beauty routine.

[![RadiantSkincare CI](https://github.com/Ravikiran9988/RadiantSkincare/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Ravikiran9988/RadiantSkincare/actions/workflows/ci.yml)
[![GitHub repository](https://img.shields.io/badge/GitHub-RadiantSkincare-181717?logo=github)](https://github.com/Ravikiran9988/RadiantSkincare)

RadiantSkincare is a full-stack, AI-assisted skincare, haircare, and beauty education platform. It brings together non-diagnostic skin screening, personalized educational guidance, ingredient intelligence, routine planning, a personal product shelf, beauty journaling, and a grounded AI Beauty Assistant.

> **Release status (20 December 2026):** Active development. The repository CI pipeline is passing, but the application is **not yet cleared for public production**. Several external integrations and operational, privacy, accessibility, and deployment gates remain unverified. See [Production readiness](#production-readiness) before deploying or opening public registration.

---

## Contents

- [Project overview](#project-overview)
- [Product principles and boundaries](#product-principles-and-boundaries)
- [Features](#features)
- [Application routes](#application-routes)
- [Architecture](#architecture)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [Running the application](#running-the-application)
- [Testing and CI](#testing-and-ci)
- [Security, privacy, and AI limitations](#security-privacy-and-ai-limitations)
- [Production readiness](#production-readiness)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)
- [Maintainer](#maintainer)

---

## Project overview

RadiantSkincare is designed as a companion for people who want to learn about skincare and haircare, understand cosmetic ingredients, organize consistent routines, and record personal observations.

The platform combines two kinds of intelligence:

1. **AI-assisted screening and explanation** for supported image-based skin workflows. These outputs are informational, may be uncertain or unavailable, and are not medical assessments.
2. **Deterministic recommendation and compatibility logic** for skincare guidance, formulation references, ingredients, routine planning, and product comparisons. These rules do not require an LLM to generate their core recommendation results.

The codebase is organized as a two-package JavaScript application:

- **Frontend/** — React single-page application.
- **Backend/** — Express REST API and MongoDB persistence.
- **Docs/** — Product specifications, architecture, security, development, testing, and release documentation.

## Product principles and boundaries

RadiantSkincare is an **educational beauty companion**, not a healthcare service or online cosmetics retailer.

- Guidance is cosmetic, informational, and non-diagnostic.
- AI-generated or model-derived content must not be presented as a diagnosis, medical result, or treatment plan.
- Product discovery is informational. The platform does not sell products, process orders, provide checkout, or manufacture cosmetics.
- Product catalogue entries are non-branded formulation references unless a future, documented curation process verifies third-party references.
- Users must explicitly consent before submitting a photo through the AI screening workflow.
- Personal records must be scoped to the authenticated account.
- Missing information, unavailable model results, and unknown values should remain unknown rather than being replaced with invented scores or assumptions.
- The existing RadiantSkincare visual identity is based on a light pastel lavender, blush, and pink palette, Poppins typography, and the project's custom GlowIcon components.

**Out of scope:** medical diagnosis, cancer or disease detection claims, clinical treatment, doctor consultations or booking, telehealth chat, clinic operations, online-store checkout and payments, and cosmetics manufacturing.

---

## Features

The feature list below describes the current implementation and its important limitations. A route or UI being present does not mean that a production provider, credential, or live integration has been verified.

### 1. Accounts, authentication, and onboarding

- Email registration with one-time password verification.
- Login and protected application routes.
- Forgot-password and password-reset workflows.
- Password changes and email re-verification.
- Profile, preferences, and privacy settings.
- Optional onboarding questionnaire.
- Role-aware Admin and Super Admin workspaces.
- JWT session handling with server-side token-version revocation.

Email delivery depends on a configured provider. Live email delivery and production database connectivity are not yet verified.

### 2. AI-assisted skin screening

- Authenticated image-based screening workflow.
- Explicit photo-processing consent before submission.
- JPEG, PNG, and WebP upload validation with a 5 MB limit.
- Skin-type and screening-concern signals from configured Hugging Face inference models.
- A structured result that can include model warnings and unavailable signals.
- Educational result explanations with a safe fallback path where supported.
- Screening history and a handoff into relevant product education.

The live Hugging Face inference path, model availability, and production credentials remain **unverified**. The screening workflow can be unavailable when no supported inference provider is configured. It does not diagnose skin disease or replace professional medical advice.

### 3. Skincare intelligence and plans

- Profile-aware, deterministic skincare recommendations.
- AM and PM skincare plan generation and customization.
- Routine complexity, fragrance, budget, climate, and exclusion preferences.
- Beginner skincare education modules.
- Seasonal and weather-aware guidance with fallback behavior.
- Recommendation explanations and suitability notices.
- Saved skincare plans.

The recommendation rules are deterministic and designed to avoid fabricated suitability or missing-data claims. Live database and weather-provider behavior must still be verified in the target environment.

### 4. Haircare guidance

- Hair profile and guided hair assessment.
- Public haircare education and guest assessment preview.
- Profile-aware haircare category recommendations.
- Customizable haircare plans and weekly wash-care outlines.
- Beginner haircare education modules and seasonal guidance.

**Catalogue limitation:** a verified haircare product catalogue has not yet been populated. The current product reference catalogue is skincare-focused.

### 5. Product and ingredient intelligence

- Search, filter, sort, and paginate the formulation-reference catalogue.
- Save product references to a personal list.
- Ingredient lookup and educational explanations.
- Ingredient text analysis with recognized, ambiguous, and unknown term handling.
- Ingredient compatibility checks based on curated rules.
- Side-by-side product comparison.
- Budget alternatives where the available data supports a valid comparison.
- Saved ingredient analyses and comparisons.

**Current data notes:**

- The unified catalogue contains **140 non-branded formulation-reference records**: 132 catalogue entries plus 8 everyday essentials.
- These are formulation references, not a verified retail catalogue. Do not infer brand, live price, stock, purchase links, or product efficacy from them.
- The ingredient knowledge base contains **52 curated ingredient records**.
- The compatibility engine contains **22 documented rules**.
- A comparison does not force an overall winner when the available data does not support one.

### 6. Routine hub and personal product shelf

- Tracked routines and routine steps.
- AM/PM daily checklist.
- Routine calendar and completion history.
- Time-zone-aware routine tracking.
- Reminder preferences and in-app notifications.
- Personal product shelf for catalog-linked or custom entries.
- Printed expiry and estimated period-after-opening (PAO) tracking.
- Patch-test records and personal observations.

These modules are implemented in the application, but production MongoDB persistence and live deployment behavior still require environment-level verification.

### 7. Beauty journal and progress insights

- Beauty journal entries and daily check-ins.
- Personal goals and goal history.
- Product experience notes.
- Descriptive progress summaries and charts based on recorded data.

Private photo journaling is deferred until secure object storage is configured. Insights are descriptive summaries of user-entered data, not medical progress measurements.

### 8. Discover and learning

- Educational content feed and personalized discovery.
- Daily tips and ingredient spotlights.
- Saved content.
- Optional challenges and achievements.
- Content preference controls.

Editorial publishing and some CMS workflows remain under development.

### 9. AI Beauty Assistant

- Guest assistant entry point and authenticated conversation history.
- Retrieval-grounded responses over published educational content, ingredient knowledge, compatibility rules, and catalogue references.
- Safety guards for medical-boundary requests and unsafe instructions.
- Feedback submission.
- Explicit confirmation for supported actions such as saving content, saving a product reference, or creating a goal.
- A grounded local fallback when the external language-model provider is unavailable.

Live Hugging Face language-model behavior remains **unverified**. Conversation streaming is not currently supported.

### 10. Admin and Super Admin

- Separate Admin and Super Admin workspaces.
- Permission-aware administrative APIs.
- User management and account status actions.
- Super Admin provisioning and permission management.
- Audit-log foundation and audit explorer.
- Content, catalogue, ingredient, analytics, and platform-settings APIs.

Some CMS editing, archiving, challenge-editor, and version-restore UI workflows remain partial. Production database behavior and the full administrative workflow still require verification.

---

## Application routes

The route map below is based on the current React Router configuration in Frontend/src/App.jsx.

| Route | Access | Purpose |
|---|---|---|
| / | Public | Landing page |
| /about | Public | About RadiantSkincare |
| /products | Public | Product and skincare education catalogue |
| /discover | Public | Discovery and educational content |
| /assistant | Public / account-aware | AI Beauty Assistant |
| /intelligence | Public entry point | Product and ingredient intelligence |
| /haircare | Public | Haircare education and guest preview |
| /login | Public | Sign in |
| /register | Public | Registration |
| /verify-otp | Public | Email verification |
| /forgot-password | Public | Password recovery |
| /onboarding | Authenticated | Preference onboarding |
| /ai-consultation | Authenticated | AI-assisted skin screening |
| /dashboard | Authenticated | Personal dashboard and screening history |
| /skincare-plan | Authenticated | Personalized skincare plan |
| /haircare-plan | Authenticated | Personalized haircare plan |
| /routines | Authenticated | Routine hub, shelf, reminders, and patch tests |
| /journal | Authenticated | Beauty journal and progress insights |
| /profile | Authenticated | Account profile and preferences |
| /admin | Authorized administrator | Admin workspace |
| /super-admin | Authorized Super Admin | Super Admin workspace |

Unknown frontend routes currently redirect to /.

### Backend API domains

The API is mounted under /api and is served by the Express application.

| API prefix | Domain |
|---|---|
| /api | Registration, OTP, login, password, profile, preferences, and account authentication |
| /api/dashboard | Dashboard data, checklist, and screening history |
| /api/ai | AI skin-screening and result-explanation endpoints |
| /api/weather | Authenticated weather proxy |
| /api/recommendations | Deterministic skincare recommendations |
| /api/skincare-plan | Skincare plan generation and management |
| /api/haircare | Hair profiles, assessment, education, and recommendations |
| /api/haircare-plan | Haircare plan generation and management |
| /api/product-intelligence | Catalogue, ingredients, compatibility, comparisons, and saved items |
| /api/routine-hub | Tracked routines, logs, shelf, patch tests, and reminders |
| /api/journal-hub | Journal entries, check-ins, goals, product experiences, and insights |
| /api/engagement | Discovery content, saved content, challenges, and achievements |
| /api/assistant | Guest chat, conversations, messages, actions, and feedback |
| /api/admin | Admin and Super Admin operations |
| /api/admin/cms | Content, catalogue, analytics, audit, and platform settings |

Operational endpoints:

- GET / — API liveness response.
- GET /health — process and database-state information.
- GET /ready — readiness check; returns 503 while MongoDB is not connected.

For method-level request/response contracts, authentication requirements, validation, and error codes, see the [API endpoint reference](Docs/02-Architecture/API_ENDPOINT_REFERENCE.md).

---

## Architecture

RadiantSkincare uses a React SPA, an Express REST API, MongoDB persistence, and server-side integrations.

```mermaid
flowchart TB
  User[User Browser]
  FE[React 19 + Vite 6 SPA]
  API[Express 5 REST API]
  DB[(MongoDB)]
  HF[Hugging Face Router]
  Email[Resend API / SMTP fallback]
  Weather[OpenWeatherMap API]

  User --> FE
  FE -->|HTTPS / JSON / Bearer JWT| API
  API --> DB
  API -->|Configured inference requests| HF
  API -->|OTP and account email| Email
  API -->|Weather proxy requests| Weather
```

All integration credentials belong on the backend. The browser receives only the configured API base URL; it must never receive database credentials, JWT signing secrets, email credentials, weather keys, or Hugging Face tokens.

### Request flow

1. The browser loads the React application and calls the backend through the configured VITE_API_URL.
2. The API applies security headers, CORS origin checks, request parsing, authentication, authorization, validation, and relevant rate limits.
3. Authenticated data access is scoped to the verified user identity from the JWT.
4. The backend reads or writes MongoDB through Mongoose.
5. Where enabled, the backend calls the external inference, email, or weather provider and returns a normalized response or supported fallback.

### Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 6, React Router 7, Axios, Chart.js, CSS |
| Backend | Node.js 22, Express 5, Mongoose 8, Multer 2 |
| Database | MongoDB |
| Authentication | JWT, bcryptjs, OTP verification, token-version revocation |
| API security | Helmet, CORS allowlist, express-rate-limit, upload validation |
| AI / inference | Hugging Face Router Inference API; deterministic recommendation and compatibility services |
| Email | Resend API with Nodemailer SMTP fallback |
| Weather | OpenWeatherMap API through a backend proxy |
| Quality | Node.js test runner, ESLint, catalogue validation, recommender regression checks, GitHub Actions |

---

## Repository structure

The following is a high-level map of the active repository. Consult the source directories for the complete file inventory.

```text
RadiantSkincare/
├── .github/
│   └── workflows/
│       └── ci.yml
├── Backend/
│   ├── config/             # Environment and database configuration
│   ├── middleware/         # Authentication, authorization, ownership
│   ├── models/             # Mongoose models
│   ├── routes/             # Express API route modules
│   ├── services/           # AI, recommendations, routines, journal, admin
│   ├── tests/              # Backend unit and integration tests
│   ├── utils/              # Email, logging, and shared utilities
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── Frontend/
│   ├── public/             # Static assets and favicon
│   ├── scripts/            # Catalogue and recommendation checks
│   ├── src/
│   │   ├── components/     # Shared UI and feature components
│   │   ├── data/           # Catalogue and deterministic reference data
│   │   ├── pages/          # Route-level screens
│   │   ├── Routes/         # Protected route handling
│   │   ├── services/       # API client
│   │   ├── styles/         # Design tokens and styles
│   │   ├── utils/
│   │   └── App.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── Docs/
│   ├── 00-Project-Brain/
│   ├── 01-Product/
│   ├── 02-Architecture/
│   ├── 03-Design-System/
│   ├── 04-AI-Intelligence/
│   ├── 05-Security-Privacy/
│   ├── 06-Development/
│   ├── 07-Testing-Quality/
│   ├── 08-Deployment-Operations/
│   ├── 09-Audit-Reports/
│   └── 10-AI-Agent-Instructions/
├── AGENTS.md
└── README.md
```

---

## Getting started

### Prerequisites

- **Node.js:** 22.x
- **npm:** 10.x recommended
- **MongoDB:** Local MongoDB instance or a MongoDB deployment/cluster for development
- **Git:** To clone the repository

External service credentials are optional for local development and automated tests, but are required to exercise the corresponding live integrations:

- Resend API key or SMTP credentials for email delivery.
- Hugging Face token for live model inference.
- OpenWeatherMap API key for live weather responses.

### 1. Clone the repository

```bash
git clone https://github.com/Ravikiran9988/RadiantSkincare.git
cd RadiantSkincare
```

### 2. Configure and install the backend

```bash
cd Backend
npm ci
```

Create the backend environment file:

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux**

```bash
cp .env.example .env
```

Open Backend/.env and set at least:

- MONGO_URI — your local or development MongoDB connection string.
- JWT_SECRET — a unique random secret of at least 32 characters.

Do not use production credentials for local development or tests. Never commit .env.

### 3. Configure and install the frontend

Open a second terminal from the repository root:

```bash
cd Frontend
npm ci
```

Create the frontend environment file:

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux**

```bash
cp .env.example .env
```

The default local API URL is:

```env
VITE_API_URL=http://localhost:5000/api
```

Change it only when your backend uses a different origin or API prefix.

---

## Environment configuration

The complete committed examples are:

- [Backend/.env.example](Backend/.env.example)
- [Frontend/.env.example](Frontend/.env.example)

### Backend variables

| Variable | Required | Purpose |
|---|---|---|
| PORT | No | HTTP port; defaults to 5000 |
| NODE_ENV | No | Runtime mode; use production in a production deployment |
| MONGO_URI | **Yes** | MongoDB connection URI required to start the server |
| JWT_SECRET | **Yes** | JWT signing secret; must contain at least 32 characters |
| JWT_EXPIRES_IN | No | JWT lifetime; defaults to 7d |
| JWT_ISSUER | No | JWT issuer claim |
| JWT_AUDIENCE | No | JWT audience claim |
| FRONTEND_URL | Recommended | Comma-separated frontend origin allowlist for CORS |
| TRUST_PROXY | No | Proxy trust setting; defaults to false |
| RESEND_API_KEY | Optional | Resend email API credential |
| EMAIL_FROM | No | Sender identity used by the Resend integration |
| EMAIL_USER | Optional | SMTP fallback username |
| EMAIL_PASS | Optional | SMTP fallback password or app password |
| OPENWEATHER_API_KEY | Optional | Server-side OpenWeatherMap credential |
| HF_TOKEN | Optional | Hugging Face Router token for live AI inference |
| HF_INFERENCE_BASE_URL | No | Hugging Face inference base URL; defaults to the value in .env.example |
| HF_SKIN_TYPE_MODEL | No | Skin-type model identifier override |
| HF_SKIN_CONCERN_MODEL | No | Screening-concern model identifier override |
| HF_SKIN_SIGNALS_MODEL | No | Skin-signals model identifier override |
| HF_LLM_MODEL | No | Language-model identifier used for supported explanations |
| MODEL1_URL | Optional | URL for an externally supplied local fallback service; that service is not bundled in this repository |

Email, AI inference, and weather variables are optional for starting the backend, but the associated live features need valid provider configuration. The application may return an unavailable response or use a documented fallback when a provider is not configured.

### Frontend variables

| Variable | Purpose |
|---|---|
| VITE_API_URL | Backend API base URL, including /api; defaults to http://localhost:5000/api |
| VITE_APP_NAME | Present in the example file but not currently used by the application runtime |

**Important:** Vite embeds VITE_* values in browser-delivered assets. Treat every frontend environment variable as public. Never put a secret, API token, database URI, or signing key in a VITE_* variable.

For variable defaults, validation rules, and code references, see [Environment configuration](Docs/06-Development/ENVIRONMENT_CONFIGURATION.md).

---

## Running the application

Start MongoDB before starting the API.

### Terminal 1 — Backend API

```bash
cd Backend
npm start
```

The backend listens on http://localhost:5000 by default.

Useful local endpoints:

- http://localhost:5000/ — API liveness response.
- http://localhost:5000/health — health and database state.
- http://localhost:5000/ready — readiness; expects a connected MongoDB instance.

### Terminal 2 — Frontend

```bash
cd Frontend
npm run dev
```

Vite normally serves the application at http://localhost:5173.

The frontend package does **not** define an npm start script. Use npm run dev for local development, npm run build to create a production bundle, and npm run preview to preview that bundle locally.

---

## Testing and CI

### Backend tests

From Backend/:

```bash
npm test
```

The backend uses Node's built-in test runner. MongoDB-backed integration tests are opt-in for local runs and are enabled in GitHub Actions against an ephemeral MongoDB 7 service.

To run the integration suite locally, first start a **disposable test-only MongoDB** and use a database name containing a test segment:

**Windows PowerShell**

```powershell
$env:NODE_ENV = "test"
$env:JWT_SECRET = "a_local_test_secret_with_at_least_32_characters"
$env:MONGO_URI = "mongodb://127.0.0.1:27017/radiant_skincare_test"
$env:RUN_MONGO_INTEGRATION = "1"
npm test
```

Do not point integration tests at production or shared development data. The integration suite checks database readiness, account isolation, checklist and screening-history persistence, and JWT revocation after token-version changes. It creates temporary test users and removes those test records during cleanup.

### Frontend quality checks

From Frontend/:

```bash
npm run lint
node scripts/validateProducts.js
node scripts/testRecommender.js
npm run build
```

| Check | What it covers |
|---|---|
| npm run lint | ESLint checks across the frontend |
| node scripts/validateProducts.js | Product catalogue schema and integrity validation |
| node scripts/testRecommender.js | Recommendation and ingredient regression assertions |
| npm run build | Vite production bundle compilation |

### GitHub Actions

The workflow at [.github/workflows/ci.yml](.github/workflows/ci.yml) runs on pushes and pull requests targeting main. It currently:

- Uses Node.js 22.
- Starts an ephemeral MongoDB 7 service for backend integration tests.
- Installs locked dependencies with npm ci.
- Runs the backend unit and integration test suite.
- Runs frontend ESLint.
- Validates the product catalogue.
- Runs recommendation regression checks.
- Builds the frontend production bundle.

The Task 10B branch validation reported **139 backend tests passed, 0 failed, and 0 skipped**. The post-merge main workflow also completed successfully: [GitHub Actions run 50527932698](https://github.com/Ravikiran9988/RadiantSkincare/actions/runs/50527932698).

**CI passing is not the same as production readiness.** The workflow does not currently perform browser E2E testing, full automated accessibility testing, live third-party service verification, production deployment, or a backup/restore drill.

---

## Security, privacy, and AI limitations

Security and privacy are release requirements, not optional product features.

### Implemented safeguards

- Backend startup validates the JWT secret and requires a MongoDB connection string.
- Password and authentication workflows use hashed credentials and time-limited OTP verification.
- JWT verification is constrained by the configured issuer, audience, algorithm, and token version.
- Protected routes derive the account identity from the verified token.
- User-owned backend data is scoped to the authenticated account rather than trusting a client-supplied user ID.
- Helmet security headers and a configured CORS origin allowlist are enabled.
- Authentication and AI endpoints use rate limits.
- Image uploads are limited to supported JPEG, PNG, and WebP formats and a 5 MB maximum in the AI screening flow.
- AI screening requires explicit photo-processing consent and uses temporary upload handling with cleanup.
- AI and recommendation logic preserve unavailable or uncertain values instead of generating random confidence or suitability values.
- Administrative operations use role and permission controls.

### Important user-facing limitations

- AI screening is not a medical diagnosis, clinical assessment, or treatment recommendation.
- Image inference may send the submitted image to the configured external Hugging Face inference service. Review the application's consent notice before submitting a photo.
- Model output may be incomplete, uncertain, unavailable, or affected by image quality and provider behavior.
- The assistant is designed for educational beauty guidance and must not be used for emergencies, diagnosis, or medical decisions.
- Product and ingredient information is educational. It does not establish that a formulation is suitable for every person.
- A patch-test log records user observations; it is not a guarantee against irritation or allergy.

### Privacy and operational work still required

- Account data export and complete account deletion lifecycle are not yet implemented.
- Private photo journaling is deferred until secure object storage is available.
- Public Privacy Policy and Terms content, including formal legal review, remain release requirements.
- Historical credential rotation must be confirmed outside the repository.
- A complete accessibility audit and security/dependency remediation remain open.
- Production backup and restore procedures need an executed verification drill.

See the [Security overview](Docs/05-Security-Privacy/SECURITY_OVERVIEW.md), [Privacy documentation](Docs/05-Security-Privacy/DATA_PRIVACY_POLICY.md), [Image handling and consent](Docs/05-Security-Privacy/IMAGE_HANDLING_AND_CONSENT.md), and [threat model](Docs/05-Security-Privacy/THREAT_MODEL.md).

---

## Production readiness

**Current assessment: NOT READY FOR PUBLIC PRODUCTION.**

The production-readiness assessment dated 20 December 2026 records the following outstanding gates:

| Area | Current position |
|---|---|
| CI and automated checks | Backend tests, MongoDB integration checks, frontend lint, catalogue validation, recommender checks, and frontend build run in CI |
| Browser end-to-end coverage | Not yet implemented in CI |
| Dependency security | Vulnerability review and controlled remediation remain open |
| Production database | Production MongoDB credentials, connectivity, and persistence have not been verified |
| Email delivery | Resend/SMTP live delivery has not been verified |
| AI inference | Live Hugging Face model availability and endpoint behavior have not been verified |
| Weather integration | Live OpenWeatherMap behavior has not been verified |
| Privacy lifecycle | Account export and deletion remain outstanding |
| Accessibility | Full application accessibility review remains outstanding |
| Secrets | Rotation of historical exposed credentials must be independently confirmed |
| Backups and recovery | Backup runbook and restore drill have not been verified |
| Deployment configuration | Production host configuration and SPA fallback/rewrite setup remain outstanding |

The repository contains development and CI configuration, but a passing CI workflow does not configure a production host. Do not assume that Render, Vercel, MongoDB Atlas, email, AI, or weather services are deployed or connected simply because their environment variables are documented.

Before public registration or launch:

1. Complete the remaining Workstream 15 security, privacy, accessibility, and quality gates.
2. Review and remediate dependency vulnerabilities without blindly forcing major upgrades.
3. Confirm all historical credentials are rotated and inject new secrets through the hosting provider's secret manager.
4. Provision and verify production MongoDB, email, AI, and weather integrations.
5. Implement and verify account export/deletion and publish legally reviewed privacy/terms documents.
6. Configure and test the frontend SPA routing, backend health/readiness probes, CORS, proxy trust, logs, and error monitoring.
7. Complete browser E2E tests, accessibility checks, backup/restore testing, and a staging smoke test.
8. Update the readiness assessment based on actual evidence before opening public registration.

The authoritative status is maintained in [Production readiness](Docs/08-Deployment-Operations/PRODUCTION_READINESS.md) and [Implementation tracker](Docs/06-Development/IMPLEMENTATION_TRACKER.md).

---

## Documentation

The Docs/ directory is the detailed source of truth for project behavior and engineering decisions.

| Document | Description |
|---|---|
| [Project Brain](Docs/00-Project-Brain/BRAIN.md) | Product boundaries, project context, and engineering workflow |
| [Documentation Index](Docs/00-Project-Brain/DOCUMENTATION_INDEX.md) | Index of the structured documentation set |
| [Product Requirements](Docs/01-Product/PRODUCT_REQUIREMENTS.md) | Product domains, scope, and goals |
| [Product Scope](Docs/01-Product/PRODUCT_SCOPE.md) | In-scope and excluded capabilities |
| [Feature Backlog](Docs/01-Product/FEATURE_BACKLOG.md) | Feature identifiers and planned work |
| [Feature Status](Docs/01-Product/FEATURE_STATUS.md) | Implemented, partial, missing, and unverified functionality |
| [System Architecture](Docs/02-Architecture/SYSTEM_ARCHITECTURE.md) | Application and integration architecture |
| [API Endpoint Reference](Docs/02-Architecture/API_ENDPOINT_REFERENCE.md) | Backend routes, contracts, auth, and errors |
| [Database Schema Reference](Docs/02-Architecture/DATABASE_SCHEMA_REFERENCE.md) | Mongoose schema details |
| [AI System Overview](Docs/04-AI-Intelligence/AI_SYSTEM_OVERVIEW.md) | AI inference, deterministic logic, fallback behavior, and limits |
| [Security Overview](Docs/05-Security-Privacy/SECURITY_OVERVIEW.md) | Security controls and open risks |
| [Development Guide](Docs/06-Development/DEVELOPMENT_GUIDE.md) | Local development setup and verified commands |
| [Environment Configuration](Docs/06-Development/ENVIRONMENT_CONFIGURATION.md) | Environment variable inventory |
| [Implementation Tracker](Docs/06-Development/IMPLEMENTATION_TRACKER.md) | Current workstream progress |
| [CI/CD Guide](Docs/08-Deployment-Operations/CI_CD_GUIDE.md) | Current automated validation pipeline |
| [Production Readiness](Docs/08-Deployment-Operations/PRODUCTION_READINESS.md) | Release blockers and go-live rule |

---

## Contributing

Contributions that improve reliability, accessibility, security, documentation, and educational usefulness are welcome.

1. Check the documentation and current implementation status before changing behavior.
2. Create a focused feature or fix branch from main.
3. Keep changes within the approved skincare and beauty companion scope.
4. Add or update tests for behavior changes.
5. Update relevant documentation when routes, schemas, environment variables, or user-facing behavior changes.
6. Run the applicable backend and frontend validation commands.
7. Open a pull request with a summary, implementation notes, verification evidence, and any remaining limitations.

Do not commit .env files, credentials, production data, private user images, or real user records. Do not introduce medical claims, telehealth workflows, checkout, or manufacturing functionality.

Repository instructions: [AGENTS.md](AGENTS.md).

---

## License

No LICENSE file is currently included in this repository. Until a license is added, the repository does not declare open-source reuse, modification, or distribution permissions.

---

## Maintainer

**Medicharla Ravi Kiran**

- GitHub: [@Ravikiran9988](https://github.com/Ravikiran9988)
- LinkedIn: [Medicharla Ravi Kiran](https://www.linkedin.com/in/medicharla-ravi-kiran/)
- Portfolio: [ravikiran9988.github.io/portfolio](https://ravikiran9988.github.io/portfolio/)

---

If this project is useful, consider starring the repository. Feedback and focused contributions are welcome.
