# Documentation Index

> **Status:** Partially current; several historical planning and audit documents still require reconciliation.  
> **Last verified:** 30 December 2026.

This index maps the engineering documentation. The root README and the documents listed below were reconciled with the current PostgreSQL architecture, two-role authorization model, and active CI/E2E workflows on 30 December 2026. Older workstream plans and dated audit snapshots may describe an earlier system; check their date and status before using them as implementation instructions.

## Current entry points

- [Root README](../../README.md) — current product summary, setup, architecture, checks, and release boundaries.
- [AGENTS.md](../../AGENTS.md) — repository-specific instructions for coding agents.
- [Project Brain](./BRAIN.md) — project context and agent workflow.
- [Product Scope](../01-Product/PRODUCT_SCOPE.md) — allowed and excluded product scope.
- [User Roles and Permissions](../01-Product/USER_ROLES_AND_PERMISSIONS.md) — current user/admin role model.
- [Database Architecture](../02-Architecture/DATABASE_ARCHITECTURE.md) — current Neon PostgreSQL and Drizzle architecture.
- [Authentication Specification](../05-Security-Privacy/AUTHENTICATION_SPECIFICATION.md) — registration, login, optional verification, recovery, and session handling.
- [Authorization and RBAC](../05-Security-Privacy/AUTHORIZATION_AND_RBAC.md) — current backend role enforcement and ownership rules.
- [Frontend Testing](../07-Testing-Quality/FRONTEND_TESTING.md) — frontend quality checks and Playwright status.
- [CI/CD Guide](../08-Deployment-Operations/CI_CD_GUIDE.md) — active GitHub Actions workflows and remaining automation gaps.
- [Production Readiness](../08-Deployment-Operations/PRODUCTION_READINESS.md) — deployment gates requiring live evidence.

## Documentation areas

| Area | Contents |
|---|---|
| 00 — Project Brain | Project context, constraints, glossary, documentation map |
| 01 — Product | Requirements, product scope, user journeys, roles, and feature status |
| 02 — Architecture | Frontend, backend, database, API, integrations, and data flows |
| 03 — Design System | Brand, design tokens, UI/UX, responsive behavior, accessibility |
| 04 — AI Intelligence | Model registry, screening boundaries, recommendations, prompt safety |
| 05 — Security & Privacy | Authentication, authorization, privacy, image consent, threat model |
| 06 — Development | Setup, environment, standards, implementation tracking, technical debt |
| 07 — Testing & Quality | Testing strategy, test instructions, accessibility, performance |
| 08 — Deployment & Operations | CI/CD, production readiness, route coverage, deployment operations |
| 09 — Audit Reports | Dated read-only audits and verification evidence |
| 10 — AI Agent Instructions | Task-specific instructions and implementation workflows |

## Important current decisions

- Database: Neon PostgreSQL with Drizzle ORM; MongoDB/Mongoose setup documents are historical.
- Roles: only user and admin. Public browsing does not create a guest account or session.
- Authentication: registration and login do not require mandatory email OTP verification.
- Product boundary: cosmetic education and personal-care guidance only; no diagnosis, clinical treatment, or telehealth.
- Playwright: the E2E suite exists and passed 51 tests on PR #40; the runner is still temporarily installed by CI rather than locked in Frontend dependencies.
- Workflow trigger: E2E currently runs on pull requests to main and manual dispatch; it does not yet run on every push to main.

## Historical documents

Dated audits and earlier architecture plans are retained for project history. They are not automatically current merely because they remain in this folder. In particular, documents that refer to MongoDB/Mongoose, guest sessions, Super Admin roles, mandatory registration OTP, or absent CI/E2E should be treated as historical until reviewed and updated.
