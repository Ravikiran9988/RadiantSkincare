# Changelog

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## [Unreleased] — Documentation Ecosystem (Task 00, `2026-12-19`)
- Added complete 11-area `Docs/` ecosystem (87 new Markdown docs covering Project Brain, Product, Architecture, Design System, AI Intelligence, Security/Privacy, Development, Testing/Quality, Deployment/Operations, Audit Reports, and AI Agent Instructions).
- Added root [`AGENTS.md`](../../AGENTS.md) for automatic AI coding-agent discovery.
- Retained `Docs/DESIGN.md`, `Docs/ARCHITECTURE_AUDIT.md`, and `Docs/SECURITY_AUDIT.md` as historical/baseline references.
- Zero application source code modified.

## Branch `feature/radiant-v2-functional-upgrade-v1-identity` (`173547e`)
- `173547e` — Enhanced auth handling, Resend API email delivery, OTP refresh safety, protected `/ai-consultation` & `/api/ai/*`, always-visible `Dashboard` nav link, catalog pagination, homepage card links, dashboard-to-catalog handoff.
- `5877ada` — Centralized Axios API client (`VITE_API_URL`), backend AI orchestration, weather proxy, 132-product catalog, fixed `everydayEssentials`/`skincareTips`, `ingredientIntelligence.js`, AM/PM routines, Chart.js history, `Backend/tests/api.test.js`, Vite `manualChunks`.
- `5470449` — Removed `model2/test.py`.
- `b036b81` — Removed deprecated doctor/consultation/chat frontend components & socket service.
- `6487b1d`, `99acb94`, `924ec36` — Refined V1 visual design system (`tokens.css`, `GlowIcon.jsx`, `Modal.jsx`, `Docs/DESIGN.md`, `favicon.svg`, Poppins).
- `92036b3` — Merged V2 functional foundation & removed `model1/`/`model2/`/`Doctor` stacks.
- `12cd473` — Added baseline audit documentation (`2026-12-18`).

## [v1.0.0] — Legacy Original Baseline (`a8d8761`, tag `v1.0.0`)
- Original React 19 + Express 5 + Socket.IO telehealth prototype with local Flask `model1/` (ResNet50) and `model2/` (RandomForest). Preserved untouched on `master` / tag `v1.0.0`.
