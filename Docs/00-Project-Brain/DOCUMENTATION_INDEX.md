# Documentation Index

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19  
> **Total Ecosystem:** 87 structured docs across 11 areas + root `AGENTS.md` + 3 retained baseline docs.

## Root & Entry Points

- [`/AGENTS.md`](../../AGENTS.md) — Concise root AI-agent discovery file (`CURRENT`)
- [`Docs/README.md`](../README.md) — Ecosystem overview & status label legend (`CURRENT`)
- [`README.md`](../../README.md) — Repository README (`CURRENT` — **stale**, flagged in [`TECHNICAL_DEBT.md`](../06-Development/TECHNICAL_DEBT.md))

## 00 — Project Brain

| Document | Status | Description |
|---|---|---|
| [`BRAIN.md`](./BRAIN.md) | `CURRENT` | Central entry point & mandatory 10-step agent workflow |
| [`PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md) | `CURRENT` | Background, repo history, strategic pivot, constraints |
| [`PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md) | `CURRENT` | Stack summary, verified repo tree, quick stats |
| [`PRODUCT_VISION.md`](./PRODUCT_VISION.md) | `PLANNED` | Skincare & Beauty Companion vision, audience, 11 pillars |
| [`PROJECT_GLOSSARY.md`](./PROJECT_GLOSSARY.md) | `CURRENT` | Canonical terminology and abbreviations |
| [`DOCUMENTATION_INDEX.md`](./DOCUMENTATION_INDEX.md) | `CURRENT` | This master index |

## 01 — Product

| Document | Status | Description |
|---|---|---|
| [`PRODUCT_REQUIREMENTS.md`](../01-Product/PRODUCT_REQUIREMENTS.md) | `CURRENT`/`PLANNED` | Full PRD covering all 14 functional domains |
| [`FEATURE_BACKLOG.md`](../01-Product/FEATURE_BACKLOG.md) | `PLANNED`/`CURRENT` | Canonical 150-feature backlog (`RS-001`–`RS-150`) with priorities & deps |
| [`FEATURE_STATUS.md`](../01-Product/FEATURE_STATUS.md) | `CURRENT` | Verified implementation status of every current & planned feature |
| [`USER_ROLES_AND_PERMISSIONS.md`](../01-Product/USER_ROLES_AND_PERMISSIONS.md) | `CURRENT`/`PLANNED` | Guest, User, Admin, Super Admin capability matrix |
| [`USER_JOURNEYS.md`](../01-Product/USER_JOURNEYS.md) | `CURRENT`/`PLANNED` | End-to-end journeys for beginners, builders, haircare, admins |
| [`USER_STORIES.md`](../01-Product/USER_STORIES.md) | `PLANNED` | Structured user stories mapped to `RS-*` feature IDs |
| [`ACCEPTANCE_CRITERIA.md`](../01-Product/ACCEPTANCE_CRITERIA.md) | `PLANNED` | Testable Given/When/Then criteria by domain |
| [`PRODUCT_SCOPE.md`](../01-Product/PRODUCT_SCOPE.md) | `CURRENT` | In-scope boundaries, strict exclusions, deprecated V1 modules |
| [`NON_FUNCTIONAL_REQUIREMENTS.md`](../01-Product/NON_FUNCTIONAL_REQUIREMENTS.md) | `CURRENT`/`PLANNED` | Security, performance, reliability, privacy, a11y targets |

## 02 — Architecture

| Document | Status | Description |
|---|---|---|
| [`SYSTEM_ARCHITECTURE.md`](../02-Architecture/SYSTEM_ARCHITECTURE.md) | `CURRENT`/`PLANNED` | High-level system architecture & Mermaid diagrams |
| [`FRONTEND_ARCHITECTURE.md`](../02-Architecture/FRONTEND_ARCHITECTURE.md) | `CURRENT` | React 19 + Vite 6 SPA structure, state, routing, chunks |
| [`BACKEND_ARCHITECTURE.md`](../02-Architecture/BACKEND_ARCHITECTURE.md) | `CURRENT` | Express 5 middleware stack, routes, services, lifecycle |
| [`DATABASE_ARCHITECTURE.md`](../02-Architecture/DATABASE_ARCHITECTURE.md) | `CURRENT` | MongoDB connection, collections, indexing, evolution plan |
| [`DATABASE_SCHEMA_REFERENCE.md`](../02-Architecture/DATABASE_SCHEMA_REFERENCE.md) | `CURRENT` | Exact field-by-field Mongoose schema reference |
| [`API_ARCHITECTURE.md`](../02-Architecture/API_ARCHITECTURE.md) | `CURRENT` | Auth, errors, rate limits, CORS, versioning conventions |
| [`API_ENDPOINT_REFERENCE.md`](../02-Architecture/API_ENDPOINT_REFERENCE.md) | `CURRENT` | All 19 backend endpoints (method, path, auth, I/O, errors) |
| [`AI_ARCHITECTURE.md`](../02-Architecture/AI_ARCHITECTURE.md) | `CURRENT`/`PLANNED` | HF Router pipeline, orchestrator, fallback, future assistant |
| [`EXTERNAL_INTEGRATIONS.md`](../02-Architecture/EXTERNAL_INTEGRATIONS.md) | `CURRENT`/`UNVERIFIED` | Hugging Face, Resend, Gmail SMTP, OpenWeatherMap, Google Fonts |
| [`DATA_FLOW_DIAGRAMS.md`](../02-Architecture/DATA_FLOW_DIAGRAMS.md) | `CURRENT` | Mermaid sequence/flow diagrams for auth, AI, routines, weather |

## 03 — Design System

| Document | Status | Description |
|---|---|---|
| [`DESIGN_SYSTEM.md`](../03-Design-System/DESIGN_SYSTEM.md) | `CURRENT` | Canonical V1 design system summary & drift links |
| [`UI_UX_GUIDELINES.md`](../03-Design-System/UI_UX_GUIDELINES.md) | `CURRENT` | Layout, feedback states, tone, anti-patterns |
| [`BRAND_GUIDELINES.md`](../03-Design-System/BRAND_GUIDELINES.md) | `CURRENT` | Identity, logo mark, favicon, voice, non-medical language |
| [`COLOR_TYPOGRAPHY_SPACING.md`](../03-Design-System/COLOR_TYPOGRAPHY_SPACING.md) | `CURRENT` | Exact `tokens.css` tables (colors, gradients, type, spacing, radii, shadows) |
| [`COMPONENT_INVENTORY.md`](../03-Design-System/COMPONENT_INVENTORY.md) | `CURRENT` | Buttons, cards, forms, badges, alerts, modals, 36 `GlowIcon` names, 8 `ProductGlyph`s |
| [`RESPONSIVE_DESIGN.md`](../03-Design-System/RESPONSIVE_DESIGN.md) | `CURRENT` | All 15 verified `@media` breakpoints and behaviors |
| [`ACCESSIBILITY_GUIDELINES.md`](../03-Design-System/ACCESSIBILITY_GUIDELINES.md) | `CURRENT` | WCAG 2.2 AA patterns implemented + verified gaps |
| [`NAVIGATION_STRUCTURE.md`](../03-Design-System/NAVIGATION_STRUCTURE.md) | `CURRENT` | Navbar, Footer, routes, guards, redirects, link issues |

## 04 — AI Intelligence

| Document | Status | Description |
|---|---|---|
| [`AI_SYSTEM_OVERVIEW.md`](../04-AI-Intelligence/AI_SYSTEM_OVERVIEW.md) | `CURRENT` | Pipeline overview, real vs fallback vs unverified behavior |
| [`MODEL_REGISTRY.md`](../04-AI-Intelligence/MODEL_REGISTRY.md) | `CURRENT`/`DEPRECATED` | Active HF models, deprecated V1 models, future proposals |
| [`SKIN_ASSESSMENT_SPECIFICATION.md`](../04-AI-Intelligence/SKIN_ASSESSMENT_SPECIFICATION.md) | `CURRENT`/`PLANNED` | Upload validation, inference modes, label mapping, disclaimers |
| [`AI_RECOMMENDATION_RULES.md`](../04-AI-Intelligence/AI_RECOMMENDATION_RULES.md) | `CURRENT` | Exact deterministic scoring weights, aliases, tips, ingredient rules |
| [`AI_RELIABILITY_GUIDELINES.md`](../04-AI-Intelligence/AI_RELIABILITY_GUIDELINES.md) | `CURRENT`/`PLANNED` | Zero fabrication, timeouts, retries, uncertainty handling |
| [`PROMPT_ENGINEERING_GUIDELINES.md`](../04-AI-Intelligence/PROMPT_ENGINEERING_GUIDELINES.md) | `CURRENT`/`PLANNED` | Anti-injection sanitization, system prompt rules, output guardrails |
| [`FUTURE_AI_ASSISTANT.md`](../04-AI-Intelligence/FUTURE_AI_ASSISTANT.md) | `PLANNED` | Architecture for Workstream 14 context-aware Beauty Assistant |

## 05 — Security & Privacy

| Document | Status | Description |
|---|---|---|
| [`SECURITY_OVERVIEW.md`](../05-Security-Privacy/SECURITY_OVERVIEW.md) | `CURRENT` | Posture summary, controls implemented, open risks |
| [`AUTHENTICATION_SPECIFICATION.md`](../05-Security-Privacy/AUTHENTICATION_SPECIFICATION.md) | `CURRENT`/`PLANNED` | Registration, OTP, resend, login, JWT, password change |
| [`AUTHORIZATION_AND_RBAC.md`](../05-Security-Privacy/AUTHORIZATION_AND_RBAC.md) | `CURRENT`/`PLANNED` | User ownership, `role` claim enforcement, future admin RBAC |
| [`DATA_PRIVACY_POLICY.md`](../05-Security-Privacy/DATA_PRIVACY_POLICY.md) | `CURRENT`/`PLANNED` | Data collected, third-party processors, transparency requirements |
| [`IMAGE_HANDLING_AND_CONSENT.md`](../05-Security-Privacy/IMAGE_HANDLING_AND_CONSENT.md) | `CURRENT`/`PLANNED` | Ephemeral AI uploads vs persisted `/api/submit` photos & consent gaps |
| [`DATA_RETENTION_AND_DELETION.md`](../05-Security-Privacy/DATA_RETENTION_AND_DELETION.md) | `PLANNED` | Retention windows, TTLs, account deletion & export specs |
| [`THREAT_MODEL.md`](../05-Security-Privacy/THREAT_MODEL.md) | `CURRENT` | STRIDE threat model & prioritized mitigations |
| [`SECURITY_CHECKLIST.md`](../05-Security-Privacy/SECURITY_CHECKLIST.md) | `CURRENT` | Pre-release & PR security verification checklist |

## 06 — Development

| Document | Status | Description |
|---|---|---|
| [`DEVELOPMENT_GUIDE.md`](../06-Development/DEVELOPMENT_GUIDE.md) | `CURRENT` | Local setup, verified commands, project conventions |
| [`CODING_STANDARDS.md`](../06-Development/CODING_STANDARDS.md) | `CURRENT` | JS/React/Express/CSS/ESLint conventions |
| [`GIT_WORKFLOW.md`](../06-Development/GIT_WORKFLOW.md) | `CURRENT` | Branching, commits, PRs, safety rules |
| [`ENVIRONMENT_CONFIGURATION.md`](../06-Development/ENVIRONMENT_CONFIGURATION.md) | `CURRENT` | Every env var in Backend & Frontend (no secret values) |
| [`IMPLEMENTATION_ROADMAP.md`](../06-Development/IMPLEMENTATION_ROADMAP.md) | `PLANNED` | Complete 17-workstream roadmap (WS 0–16) |
| [`IMPLEMENTATION_TRACKER.md`](../06-Development/IMPLEMENTATION_TRACKER.md) | `CURRENT` | Live tracker of workstream status & next recommended task |
| [`TECHNICAL_DEBT.md`](../06-Development/TECHNICAL_DEBT.md) | `CURRENT` | Categorized debt register with file paths & severity |
| [`DECISIONS_AND_ADRS.md`](../06-Development/DECISIONS_AND_ADRS.md) | `CURRENT` | Architecture Decision Records (ADR-001 through ADR-012) |
| [`CHANGELOG.md`](../06-Development/CHANGELOG.md) | `CURRENT` | Repository milestone & documentation changelog |

## 07 — Testing & Quality

| Document | Status | Description |
|---|---|---|
| [`TESTING_STRATEGY.md`](../07-Testing-Quality/TESTING_STRATEGY.md) | `CURRENT`/`PLANNED` | Test pyramid, tooling, coverage targets |
| [`TEST_CASES.md`](../07-Testing-Quality/TEST_CASES.md) | `PLANNED` | Functional & negative test cases by module |
| [`API_TESTING.md`](../07-Testing-Quality/API_TESTING.md) | `CURRENT` | Existing 12 backend subtests & missing endpoint tests |
| [`FRONTEND_TESTING.md`](../07-Testing-Quality/FRONTEND_TESTING.md) | `CURRENT`/`PLANNED` | ESLint, catalog scripts, planned Vitest/Playwright suites |
| [`BACKEND_TESTING.md`](../07-Testing-Quality/BACKEND_TESTING.md) | `CURRENT`/`PLANNED` | `node --test` setup & planned MongoDB integration suite |
| [`AI_EVALUATION.md`](../07-Testing-Quality/AI_EVALUATION.md) | `PLANNED` | Model accuracy, calibration, bias, safety & fallback testing |
| [`PERFORMANCE_TESTING.md`](../07-Testing-Quality/PERFORMANCE_TESTING.md) | `CURRENT`/`PLANNED` | Bundle chunk sizes, load targets, caching metrics |
| [`RELEASE_CHECKLIST.md`](../07-Testing-Quality/RELEASE_CHECKLIST.md) | `PLANNED` | Go/no-go checklist for staging & production releases |

## 08 — Deployment & Operations

| Document | Status | Description |
|---|---|---|
| [`DEPLOYMENT_GUIDE.md`](../08-Deployment-Operations/DEPLOYMENT_GUIDE.md) | `PLANNED` | Target deployment topology & verified build/start commands |
| [`PRODUCTION_READINESS.md`](../08-Deployment-Operations/PRODUCTION_READINESS.md) | `CURRENT` | Honest readiness scorecard & launch blockers |
| [`CI_CD_GUIDE.md`](../08-Deployment-Operations/CI_CD_GUIDE.md) | `PLANNED` | Proposed GitHub Actions pipeline (currently absent) |
| [`MONITORING_AND_LOGGING.md`](../08-Deployment-Operations/MONITORING_AND_LOGGING.md) | `PLANNED` | Logging, health/readiness probes, alerts, metrics |
| [`BACKUP_AND_RECOVERY.md`](../08-Deployment-Operations/BACKUP_AND_RECOVERY.md) | `PLANNED` | MongoDB backup, restore drills, rollback strategy |
| [`TROUBLESHOOTING.md`](../08-Deployment-Operations/TROUBLESHOOTING.md) | `CURRENT` | Common local setup, OTP, AI, weather, CORS, and test issues |

## 09 — Audit Reports (Current Baseline: `2026-12-19`, Commit `173547e`)

| Document | Scope |
|---|---|
| [`REPOSITORY_AUDIT.md`](../09-Audit-Reports/REPOSITORY_AUDIT.md) | Full repo structure, git state, hygiene, summary |
| [`EXISTING_FEATURE_AUDIT.md`](../09-Audit-Reports/EXISTING_FEATURE_AUDIT.md) | Traced frontend→backend→DB verification of current features |
| [`FRONTEND_AUDIT.md`](../09-Audit-Reports/FRONTEND_AUDIT.md) | Every component, page, route, service, data module & bug |
| [`BACKEND_AUDIT.md`](../09-Audit-Reports/BACKEND_AUDIT.md) | Every server file, middleware, route, util & bug |
| [`DATABASE_AUDIT.md`](../09-Audit-Reports/DATABASE_AUDIT.md) | Every Mongoose model, unused fields, indexes, integrity |
| [`API_AUDIT.md`](../09-Audit-Reports/API_AUDIT.md) | Endpoint contracts, mismatches, validation, rate limits |
| [`AI_AUDIT.md`](../09-Audit-Reports/AI_AUDIT.md) | HF models, endpoint path risk, orchestrator, recommender, ingredients |
| [`SECURITY_AUDIT.md`](../09-Audit-Reports/SECURITY_AUDIT.md) | Current vulnerabilities, npm audit counts, historical secret exposure |
| [`DESIGN_AUDIT.md`](../09-Audit-Reports/DESIGN_AUDIT.md) | Token usage, `DESIGN.md` drift, missing/unused CSS, a11y gaps |
| [`TESTING_AUDIT.md`](../09-Audit-Reports/TESTING_AUDIT.md) | Existing test results & coverage gap inventory |

## 10 — AI Agent Instructions

| Document | Status | Description |
|---|---|---|
| [`AGENTS.md`](../10-AI-Agent-Instructions/AGENTS.md) | `CURRENT` | Detailed agent operating guide |
| [`MASTER_IMPLEMENTATION_RULES.md`](../10-AI-Agent-Instructions/MASTER_IMPLEMENTATION_RULES.md) | `CURRENT` | Mandatory engineering, security, design, and git rules |
| [`TASK_EXECUTION_TEMPLATE.md`](../10-AI-Agent-Instructions/TASK_EXECUTION_TEMPLATE.md) | `CURRENT` | Standard prompt/task execution checklist |
| [`DOCUMENTATION_MAINTENANCE.md`](../10-AI-Agent-Instructions/DOCUMENTATION_MAINTENANCE.md) | `CURRENT` | Rules for keeping `Docs/` synchronized |
| [`prompts/README.md`](../10-AI-Agent-Instructions/prompts/README.md) | `CURRENT` | How future Workstream 1–16 prompts should be organized |

## Retained Baseline Documents (Canonical Historical References)

- [`Docs/DESIGN.md`](../DESIGN.md) — Original V1 design system specification (`2026-12-18`, drift tracked in `09-Audit-Reports/DESIGN_AUDIT.md`).
- [`Docs/ARCHITECTURE_AUDIT.md`](../ARCHITECTURE_AUDIT.md) — Historical `2026-12-18` pre-upgrade V1 (`a8d8761`) vs V2 (`7bd718a`) architecture audit. **Superseded for current state by `09-Audit-Reports/`.**
- [`Docs/SECURITY_AUDIT.md`](../SECURITY_AUDIT.md) — Historical `2026-12-18` pre-upgrade security audit. **Superseded for current state by `09-Audit-Reports/SECURITY_AUDIT.md`.**
