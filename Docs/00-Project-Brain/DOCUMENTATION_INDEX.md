# Documentation Index

> **Status:** Current entry points reconciled to the verified `main` release baseline.  
> **Last verified:** 1 January 2027 (commit `4b79aa4`).

Use this index to distinguish current operating guidance from historical planning notes. The root README and the documents listed below reflect the active Neon PostgreSQL architecture, two-role account model, current CI/E2E workflows, and the latest completed RAG ingestion. Read dated audit reports as evidence from the date stated, not as permanent guarantees.

## Current entry points

- [Root README](../../README.md) — product scope, setup, architecture, latest CI evidence, and release boundaries.
- [AGENTS.md](../../AGENTS.md) — repository-specific instructions for coding agents.
- [Project Brain](./BRAIN.md) — project context and agent workflow.
- [Product Scope](../01-Product/PRODUCT_SCOPE.md) — allowed and excluded product scope.
- [User Roles and Permissions](../01-Product/USER_ROLES_AND_PERMISSIONS.md) — current user/admin role model.
- [Database Architecture](../02-Architecture/DATABASE_ARCHITECTURE.md) — Neon PostgreSQL, Drizzle, and compatibility persistence.
- [Database Schema Reference](../02-Architecture/DATABASE_SCHEMA_REFERENCE.md) — current table groups and the 65-versus-66 table explanation.
- [Authentication Specification](../05-Security-Privacy/AUTHENTICATION_SPECIFICATION.md) — registration, login, optional verification, recovery, and session handling.
- [Authorization and RBAC](../05-Security-Privacy/AUTHORIZATION_AND_RBAC.md) — backend role enforcement and ownership rules.
- [Security Checklist](../05-Security-Privacy/SECURITY_CHECKLIST.md) — PR security controls and launch gates.
- [Threat Model](../05-Security-Privacy/THREAT_MODEL.md) — current STRIDE risks and residual operations work.
- [RAG V3 Architecture](../04-AI-Intelligence/RAG_V3_ARCHITECTURE.md) — corpus, retrieval, ingestion, and evaluation.
- [RAG V4 — Three Specialist Assistants](../04-AI-Intelligence/RAG_V4_ARCHITECTURE.md) — Skin, Hair, and Beauty assistant contracts, retrieval scopes, conversation isolation, and V4 acceptance targets.
- [RAG V3 Evaluation Report](../09-Audit-Reports/RAG_V3_EVALUATION_REPORT.md) — 108-query deterministic offline evaluation evidence.
- [Frontend Testing](../07-Testing-Quality/FRONTEND_TESTING.md) — unit/regression, lint, build, and Playwright instructions.
- [Release Checklist](../07-Testing-Quality/RELEASE_CHECKLIST.md) — pre-release tasks.
- [CI/CD Guide](../08-Deployment-Operations/CI_CD_GUIDE.md) — active GitHub Actions workflows and latest run evidence.
- [Production Readiness](../08-Deployment-Operations/PRODUCTION_READINESS.md) — live-service and operational launch gates.

## Documentation areas

| Area | Contents |
|---|---|
| 00 — Project Brain | Project context, constraints, glossary, documentation map |
| 01 — Product | Requirements, product scope, user journeys, roles, and feature status |
| 02 — Architecture | Frontend, backend, database, API, integrations, and data flows |
| 03 — Design System | Brand, design tokens, UI/UX, responsive behavior, accessibility |
| 04 — AI Intelligence | Model registry, RAG, recommendations, model boundaries, prompt safety |
| 05 — Security & Privacy | Authentication, authorization, privacy, image consent, threat model |
| 06 — Development | Setup, environment, standards, implementation tracking, technical debt |
| 07 — Testing & Quality | Testing strategy, test instructions, accessibility, performance, release checklist |
| 08 — Deployment & Operations | CI/CD, production readiness, route coverage, deployment operations |
| 09 — Audit Reports | Dated read-only audits and verification evidence |
| 10 — AI Agent Instructions | Task-specific instructions and implementation workflows |

## Current implementation decisions

- **Database:** Neon PostgreSQL 16 with Drizzle ORM for typed relational tables. The active Drizzle schema declares 65 tables. The verified Neon database has 66 public tables because the generic `app_records` compatibility table is managed by the PostgreSQL model adapter, not declared as a Drizzle `pgTable`.
- **Identity:** `users` is the canonical account identity table; `User1` remains a compatibility model over PostgreSQL, not a separate MongoDB collection.
- **Roles:** exactly `user` and `admin`. Public browsing does not create an account or guest role. There is no Super Admin application role.
- **Authentication:** registration and login do not require mandatory email OTP verification. OTP remains for optional verification and protected account flows.
- **Product boundary:** cosmetic education and personal-care guidance only; no diagnosis, clinical treatment, doctor consultation, or telehealth.
- **AI assistants:** the runtime exposes Skin, Hair, and Beauty identities with mode-specific prompts over a shared retrieval pipeline. RAG V4's strict per-assistant knowledge boundaries, least-privilege personal context, immutable conversation identity, and independent eval suites are target gates documented in RAG_V4_ARCHITECTURE.md; do not treat them as fully implemented until verified in code and tests.
- **RAG corpus:** latest Neon full re-index completed on 1 January 2027 with 676 records and 923 chunks. PostgreSQL full-text search uses `tsvector`/GIN; pgvector semantic retrieval and live provider answer faithfulness are not claimed as verified.
- **CI:** latest `main` run at `4b79aa4` passed 206/206 backend tests including PostgreSQL integration (0 skipped) and 19/19 frontend tests. Production dependency audits (`npm audit --omit=dev`) passed.
- **Playwright:** workflow triggers on pull requests to `main`, pushes to `main`, and manual dispatch. The 1 January 2027 run executed 93 tests: 92 passed and one Admin CMS test was flaky before passing on retry. See the CI/CD guide.
- **Production:** passing CI and successful Neon ingestion are not production launch approval. Live email, AI, weather, Render/Vercel smoke tests, credential rotation, backups/restore, monitoring, and legal review remain open until independently evidenced.

## Historical documents and interpretation

Older workstream plans, implementation trackers, database audits, and threat snapshots are retained for traceability. They must not override current source code or the current documents above. Treat descriptions of MongoDB/Mongoose as historical. Treat requirements for mandatory signup OTP, guest accounts/dashboards, a Super Admin role, or missing PostgreSQL/CI infrastructure as superseded decisions.

When a historical document conflicts with a current architecture or release document, follow the current document and verify the corresponding implementation before making code changes.
