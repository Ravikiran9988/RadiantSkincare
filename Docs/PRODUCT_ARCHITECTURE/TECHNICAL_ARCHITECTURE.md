# Technical Architecture

> **Status:** `CURRENT + MODULAR TARGET` | **Verified:** 2026-12-20

## 1. Deployment Topology

- **Frontend:** React 19 + Vite 6 + React Router 7 + Chart.js 4 → **Vercel** (`Frontend/vercel.json`, SPA rewrite + security headers). Never connects directly to PostgreSQL or holds secrets.
- **Backend:** Node.js + Express 5 + `pg` + Drizzle ORM → **Render** (`render.yaml`, `node server.js`, `/health` liveness, `/ready` PostgreSQL `SELECT 1` probe).
- **Database:** **Neon PostgreSQL 16.16** (`DATABASE_URL` pooled `-pooler` at runtime, `DATABASE_URL_UNPOOLED` direct for migrations).
- **CI:** GitHub Actions (`.github/workflows/ci.yml`) running `postgres:16` (`db:migrate`, `db:seed`, `db:verify`, full Backend test suite) + Frontend ESLint, catalog validation, recommender checks, and production build.
- **External Integrations (Server-Side Only):** Hugging Face Router (`HF_TOKEN`), Resend API w/ Nodemailer SMTP fallback (`RESEND_API_KEY`), OpenWeatherMap (`OPENWEATHER_API_KEY`). All degrade gracefully when unset.

## 2. Modular Monolith Design (No Unnecessary Microservices)

RadiantSkincare uses a **single maintainable Express modular monolith** separated by domain boundaries:

- **Shared Infrastructure:** `config/env.js`, `db/pool.js`, `db/schema/`, `db/pgModel.js`, `middleware/auth.js`, `middleware/upload.js`, `utils/logger.js`, `services/admin/csvUtils.js`.
- **Domain Modules (Backend):**
  - Identity & RBAC: `auth.js`, `admin.js`, `db/repositories/{user,admin}Repository.js`
  - Skin Care: `ai.js`, `recommendations.js`, `skincarePlan.js`, `services/skin/`, `services/recommendations/`, `services/skincarePlan/`
  - Hair Care: `haircare.js`, `haircarePlan.js`, `services/haircare/`, `services/haircarePlan/`
  - Discovery & Ingredients: `productIntelligence.js`, `services/productIntelligence/`
  - Personal Care Workspaces: `routineManagement.js`, `journalHub.js`, `dashboardRoutes.js`, `services/routineManagement/`, `services/journal/`
  - Engagement / Learning: `engagement.js`, `adminCms.js`, `services/engagement/`
  - AI Assistant: `assistant.js`, `services/assistant/` (`safetyGuard.js`, `knowledgeRetrievalService.js`, `assistantOrchestrator.js`)
- **Shared UI Components (Frontend):** `Navbar.jsx`, `Footer.jsx`, `GlowIcon.jsx`, `Modal.jsx`, `components/ui/{HelpTooltip,EmptyState,BeginnerUI.css}`, `styles/tokens.css`.
- **API Client:** Centralized Axios client in `Frontend/src/services/api.js` (auto Bearer token, `401` session expiration event).

## 3. Error Handling & Observability

- Correlation ID header (`X-Request-Id`) generated/echoed in `Backend/server.js`.
- Global error handler never leaks stack traces or credentials.
- Structured JSON logs via `Backend/utils/logger.js`.
- Graceful shutdown closes HTTP server and `pg.Pool` on `SIGINT`/`SIGTERM`.
