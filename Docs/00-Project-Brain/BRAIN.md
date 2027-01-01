# RadiantSkincare — Project Brain

> **Status:** `CURRENT` (Central Entry Point) | **Last Verified:** 2027-01-01 (`fix/radiant-complete-release-hardening` `fa4a795`, post-release-hardening verification)  
> **Brand:** RadiantSkincare — *Your Personal Skincare & Beauty Companion*  
> **Tagline:** *Understand your skin. Care for your hair. Build your beauty routine.*

This document is the **mandatory first read** for every human engineer and AI coding agent working in this repository.

---

## Mandatory 10-Step Workflow for Every Task

Before writing code, refactoring, or editing documentation, follow this sequence:

1. **Read `BRAIN.md`** (this file) to ground yourself in product vision, exclusions, and current state.
2. **Read [`DOCUMENTATION_INDEX.md`](./DOCUMENTATION_INDEX.md)** to locate the authoritative specs for your area.
3. **Read the relevant product & technical specifications** in [`01-Product/`](../01-Product/), [`02-Architecture/`](../02-Architecture/), [`03-Design-System/`](../03-Design-System/), [`04-AI-Intelligence/`](../04-AI-Intelligence/), and [`05-Security-Privacy/`](../05-Security-Privacy/).
4. **Inspect the actual source code** before proposing or making any change — never rely on filenames, README claims, or memory.
5. **Check [`FEATURE_STATUS.md`](../01-Product/FEATURE_STATUS.md) and [`IMPLEMENTATION_TRACKER.md`](../06-Development/IMPLEMENTATION_TRACKER.md)** to verify what is implemented, partial, broken, missing, or deprecated.
6. **Follow [`MASTER_IMPLEMENTATION_RULES.md`](../10-AI-Agent-Instructions/MASTER_IMPLEMENTATION_RULES.md)** (and root [`AGENTS.md`](../../AGENTS.md)).
7. **Implement only the requested scope** — preserve V1 visual identity and existing working architecture unless explicitly approved otherwise.
8. **Run relevant tests, lint, scripts, and builds** (`Backend npm test`, `Frontend npm run lint`, `Frontend npm run build`, `validateProducts.js`, `testRecommender.js`). Never claim unexecuted tests passed.
9. **Update affected documentation** whenever behavior, routes, schemas, env vars, tokens, or statuses change.
10. **Update progress only after verification** inside `FEATURE_STATUS.md`, `IMPLEMENTATION_TRACKER.md`, and `CHANGELOG.md`.

---

## Strict Product Exclusions (Non-Negotiable)

RadiantSkincare is an **educational skincare, haircare, and beauty companion**. It recommends existing **third-party non-branded product categories and formulations**; it does **NOT** sell or manufacture cosmetics.

The following are **STRICTLY EXCLUDED** (`DEPRECATED` if seen in Git history):

- ❌ No medical diagnosis or clinical claims.
- ❌ No cancer or skin-disease detection claims.
- ❌ No doctor consultations or telehealth workflows.
- ❌ No doctor appointment booking or scheduling.
- ❌ No doctor-patient chat or real-time telehealth messaging.
- ❌ No clinic or hospital management.
- ❌ No online cosmetics store, cart, checkout, payments, or affiliate checkout.
- ❌ No cosmetics manufacturing or private-label fulfillment.

> **Important Note on Current Codebase:** Legacy V1 doctor/consultation/chat files and `model1/`/`model2/` Python services were removed from the active tree prior to commit `173547e`, though unused frontend API helpers (`getDoctors`, `getMyConsultations`, `scheduleConsultation`, `getConsultationById`, `fetchConsultationMessages`) remain in `Frontend/src/services/api.js:79-83` and `Backend/routes/submission.js` retains a legacy `Disease` field name. Do **NOT** re-introduce excluded features. See [`PRODUCT_SCOPE.md`](../01-Product/PRODUCT_SCOPE.md) and [`TECHNICAL_DEBT.md`](../06-Development/TECHNICAL_DEBT.md).

---

## Design Identity Preservation

- **V1 is the permanent visual authority:** Light lavender/soft-pink/blush surfaces (`#F7FAFC`, `#E6E6FA`, `#FFF1F2`, `#FDE2E4`), white rounded cards, Poppins typography, purple-to-magenta brand gradient (`#6B46C1` → `#A63B8F` / `#EC4899`), `BrandSparkle` logo mark, and custom `GlowIcon` SVG icons.
- **Core platform before landing-page redesign:** Build core user functionality (auth, skin profile, assessment, skincare/haircare, product library, routines, shelf, journal, admin, AI assistant) before redesigning the landing page (`Workstream 16`).
- **Canonical design docs:** [`03-Design-System/DESIGN_SYSTEM.md`](../03-Design-System/DESIGN_SYSTEM.md) and retained [`Docs/DESIGN.md`](../DESIGN.md).

---

## Current Repository Snapshot (Quick Facts — `CURRENT`)

- **Branch:** `fix/radiant-complete-release-hardening` (release hardening and roadmap enhancements are committed locally; target merge is `main`).
- **Stack:** React 19 + Vite 6 + React Router 7 + Chart.js 4 (`Frontend/`) | Express 5 + `pg` + Drizzle ORM + Multer 2 + Helmet 8 + `express-rate-limit` 7 (`Backend/`) | Neon PostgreSQL 16 | Groq / Hugging Face Router Inference API + Resend API (SMTP fallback) + OpenWeatherMap API.
- **Catalog & Knowledge:** 318 non-branded formulation references (`210` skincare `PROD001`–`PROD210`, `24` `everydayEssentials` `ess-001`–`ess-024`, `84` haircare `HAIR001`–`HAIR084`), **`231`** distinct evidence-aware ingredients (`200` skincare-relevant, `161` haircare/scalp-relevant, `130` dual-domain; **`1029`** synced `product_ingredients` links in Neon PG; **`52`** compatibility rules), **47** curated Discover entries (`dailyTipsData.js`) + **8** editorial collections, Learning Hub (`6` academies, `9` paths, `56` courses, `280` lessons, `56` quizzes, `12` decks / `96` cards, `14` badges), RAG V3 (`676` code corpus records / `923` chunks), `8` `beginnerTips`, and all `60` supported `skincareTips` profile combinations. `/care-tools` now houses education, sunscreen, active pacing, hair trends, monthly reports, snapshots, and consented private progress-photo controls.
- **Live Neon PG Snapshot (read-only 2027-01-01):** `catalog_products=318`, `ingredients=231`, `product_ingredients=1029`, Learning Hub `6/9/56/280/56/96/14`, `users=42`, `admins=1` (sole active admin via PR #76). **Pending live sync:** `0007_rag_v3_knowledge_fts.sql` and `rag:ingest` (the canonical table is `rag_ingestion_jobs`; live counts were not re-run during this local-only change), `seedCuratedContent.js` (`ContentItem=0` in the prior read-only snapshot), and optional `pgvector` support. The operations endpoint now reports the latest ingestion job and requires matching record and chunk counts before declaring synchronization.
- **Tests:** PR #75 (`dadf1c47`) passed CI (`53149457931`) and Playwright E2E (`53149458001`). PR #76 (`1bd30077`) passed 17/17 targeted auth/RBAC/bootstrap tests. Roadmap enhancements verified locally: Backend `npm test` `200/201` passed (`1` skipped without explicit PostgreSQL integration configuration), Frontend `19/19` tests + lint + build passed, catalog/recommender checks remain part of the release gate. `rag:eval` remains **`108/108` (`100.0%` across all metrics)**. Live Groq/HF/Resend/OpenWeather remain `UNVERIFIED`.
- **Key Open Gaps:** See [`01-Product/FEATURE_STATUS.md`](../01-Product/FEATURE_STATUS.md), [`09-Audit-Reports/REPOSITORY_AUDIT.md`](../09-Audit-Reports/REPOSITORY_AUDIT.md), and [`06-Development/TECHNICAL_DEBT.md`](../06-Development/TECHNICAL_DEBT.md).

---

## Quick Jump Links

- [Project Context](./PROJECT_CONTEXT.md) · [Project Overview](./PROJECT_OVERVIEW.md) · [Product Vision](./PRODUCT_VISION.md) · [Glossary](./PROJECT_GLOSSARY.md)
- [Feature Backlog (150 features)](../01-Product/FEATURE_BACKLOG.md) · [Feature Status Matrix](../01-Product/FEATURE_STATUS.md)
- [System Architecture](../02-Architecture/SYSTEM_ARCHITECTURE.md) · [API Reference](../02-Architecture/API_ENDPOINT_REFERENCE.md) · [DB Schema](../02-Architecture/DATABASE_SCHEMA_REFERENCE.md)
- [AI System Overview](../04-AI-Intelligence/AI_SYSTEM_OVERVIEW.md) · [Security Overview](../05-Security-Privacy/SECURITY_OVERVIEW.md)
- [17-Workstream Roadmap](../06-Development/IMPLEMENTATION_ROADMAP.md) · [Implementation Tracker](../06-Development/IMPLEMENTATION_TRACKER.md)
- [Audit Reports](../09-Audit-Reports/REPOSITORY_AUDIT.md) · [Master Implementation Rules](../10-AI-Agent-Instructions/MASTER_IMPLEMENTATION_RULES.md)
