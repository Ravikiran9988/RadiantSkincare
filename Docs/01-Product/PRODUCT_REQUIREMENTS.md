# Product Requirements Document (PRD)

> **Status:** `CURRENT` (existing baseline) / `PLANNED` (target companion platform) | **Last Verified:** 2026-12-19  
> **Product:** RadiantSkincare — *Your Personal Skincare & Beauty Companion*

## 1. Product Summary

RadiantSkincare empowers users to understand their skin and hair, decode cosmetic ingredients, build sustainable AM/PM and wash-day routines, log observations over time, and discover appropriate **third-party non-branded product categories** — with clear educational boundaries and zero medical claims.

## 2. Strategic Objectives

1. Deliver a trustworthy, non-diagnostic AI-assisted skin screening and explanation workflow.
2. Expand from skincare-only MVP into a complete Skincare & Haircare Beauty Companion.
3. Keep all product recommendations unbiased and informational (no online store, manufacturing, or checkout).
4. Provide strong privacy, image consent, ownership enforcement, and data deletion controls.
5. Preserve RadiantSkincare V1 visual identity while completing core platform features before redesigning the landing page (`WS 16`).

## 3. Functional Domains

| Domain | ID Range | Current State | Target Scope |
|---|---|---|---|
| Foundation, Auth & Onboarding | `RS-001`–`RS-012` | `PARTIALLY_IMPLEMENTED` | Email/OTP signup, login, JWT/session security, password reset, email re-verification, onboarding quiz |
| Skin Profile & Assessment | `RS-013`–`RS-024` | `PARTIALLY_IMPLEMENTED` | Persisted skin profile, photo assessment, lighting guidance, history, consent, export |
| Skincare Intelligence | `RS-025`–`RS-034` | `IMPLEMENTED` *(live APIs `UNVERIFIED`)* | Deterministic recommendation engine (Task 03A), personalized AM/PM suggested skincare plans with customization/saving, usage education, beginner basics, and seasonal/weather fallback guidance (Task 03B) |
| Haircare | `RS-035`–`RS-046` | `IMPLEMENTED` *(live DB `UNVERIFIED`; no haircare product catalog yet)* | Task 04A (`HairProfile`, guided assessment, education hub, deterministic category recommendations) + Task 04B (`HaircarePlan`, `/haircare-plan`, flexible wash schedule, weekly care outline, 15 beginner modules, Task 06 contract `haircare-plan-to-routine-v1`). Haircare catalog entries & progress logs deferred. |
| Product Library | `RS-047`–`RS-058` | `PARTIALLY_IMPLEMENTED` | 132 non-branded skincare items today; haircare + third-party product references, reviews/notes, filters, URL state |
| Ingredient Intelligence | `RS-059`–`RS-070` | `PARTIALLY_IMPLEMENTED` | 5 core actives today; INCI dictionary, conflict/pairing engine, routine-wide checker |
| Smart Product Tools | `RS-071`–`RS-080` | `MISSING` | INCI paste decoder, product comparison, dupe/alternative finder, comedogenic/irritant flags |
| Routine Management | `RS-081`–`RS-092` | `PARTIALLY_IMPLEMENTED` | AM/PM checklists today; weekly cycling, drag/reorder, step timers, templates |
| Product Shelf & Tracking | `RS-093`–`RS-102` | `MISSING` | Owned products, open dates, PAO/expiry alerts, patch-test tracker, repurchase list |
| Beauty Journal & Progress | `RS-103`–`RS-114` | `PARTIALLY_IMPLEMENTED` | Screening history + confidence chart today; daily skin/hair diary, trigger correlation, photo timeline |
| Engagement & Content | `RS-115`–`RS-122` | `MISSING` | Education hub, myths vs facts, habit streaks, gentle reminders, glossary |
| Admin & Super Admin | `RS-123`–`RS-132` | `MISSING` | Catalog CRUD, ingredient CMS, content moderation, user management, audit logs, AI safety config |
| AI Beauty Assistant | `RS-133`–`RS-140` | `MISSING` | Context-aware Q&A grounded in profile/routine/ingredients with strict non-medical guardrails |
| Security, A11y, Quality & Launch | `RS-141`–`RS-150` | `PARTIALLY_IMPLEMENTED` | Security hardening, WCAG 2.2 AA, CI/CD, E2E, observability, docs, landing page redesign |

## 4. Strict Exclusions

See [`PRODUCT_SCOPE.md`](./PRODUCT_SCOPE.md). No medical diagnosis, no disease/cancer detection, no doctor consultations/booking/chat, no clinic management, no online store, no manufacturing.

## 5. Companion Documents

- 150-feature catalog: [`FEATURE_BACKLOG.md`](./FEATURE_BACKLOG.md)
- Verified implementation status: [`FEATURE_STATUS.md`](./FEATURE_STATUS.md)
- Roles & permissions: [`USER_ROLES_AND_PERMISSIONS.md`](./USER_ROLES_AND_PERMISSIONS.md)
- User journeys: [`USER_JOURNEYS.md`](./USER_JOURNEYS.md)
- User stories: [`USER_STORIES.md`](./USER_STORIES.md)
- Acceptance criteria: [`ACCEPTANCE_CRITERIA.md`](./ACCEPTANCE_CRITERIA.md)
- NFRs: [`NON_FUNCTIONAL_REQUIREMENTS.md`](./NON_FUNCTIONAL_REQUIREMENTS.md)
