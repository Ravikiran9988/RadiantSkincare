# Product Vision

> **Status:** `PLANNED` (Target Vision; current app covers core skincare MVP only) | **Last Verified:** 2026-12-19

## Vision Statement

**RadiantSkincare — Your Personal Skincare & Beauty Companion.**

## Tagline

> *Understand your skin. Care for your hair. Build your beauty routine.*

## Mission

Make evidence-informed skincare, haircare, and personal beauty education calm, accessible, transparent, and actionable — without fear-mongering, medical overreach, or pushed store inventory.

## Target Audience

| Segment | Needs | Current Support |
|---|---|---|
| **Skincare Beginners** | Clear, jargon-free starter steps, "Not Sure" guidance, safe ingredient introductions | `PARTIALLY_IMPLEMENTED` (Beginner Mode on `/products` shows 8 essentials + 4 of 8 tips) |
| **Routine Builders & Enthusiasts** | Structured AM/PM routines, product shelf tracking, expiry/PAO reminders, ingredient conflict checks | `PARTIALLY_IMPLEMENTED` (AM/PM checklist & single-product warnings only) |
| **Haircare & Holistic Beauty Users** | Scalp/hair profile, wash-day scheduling, hair product recommendations, beauty journal | `MISSING` (`PLANNED` in Workstreams 5, 11) |
| **Privacy-Conscious Consumers** | Transparent image handling, non-diagnostic framing, third-party non-biased recommendations, easy data export/deletion | `PARTIALLY_IMPLEMENTED` (non-diagnostic notices & magic-byte checks exist; consent/export/deletion missing) |
| **Content & Platform Admins** | Curate product catalog, ingredients, tips, feature flags, audit logs, AI safety oversight | `MISSING` (`PLANNED` in Workstream 13) |

## Core Pillars (`PLANNED` + `CURRENT`)

1. **Skincare** (`CURRENT` partial) — Skin profile, concerns, educational tips, climate-aware guidance.
2. **Haircare** (`PLANNED`) — Scalp/hair type profile, haircare concerns, wash-day routines, third-party hair product categories.
3. **Beauty Education** (`CURRENT` partial) — Plain-language guides, ingredient explainers, layering rules, myths vs. facts.
4. **AI-Assisted Skin Assessment** (`CURRENT` partial) — Non-diagnostic photo + text cosmetic screening via transparent, honest models (never fabricating certainty or diagnosing diseases).
5. **Third-Party Product Recommendations** (`CURRENT` partial) — Deterministic matching across non-branded formulations and future curated third-party product references (no selling, cart, or manufacturing).
6. **Ingredient Intelligence** (`CURRENT` partial) — 5 core actives today; expandable INCI dictionary, conflict/pairing analyzer, routine-wide checker.
7. **Personalized Routines** (`CURRENT` partial) — AM/PM checklists today; weekly schedules, exfoliation/retinoid cycling, step reordering.
8. **Habit Tracking** (`PLANNED`) — Streaks, adherence stats, gentle reminders, SPF/reapplication nudges.
9. **Beauty Journals** (`PLANNED`) — Daily skin/hair logs, triggers (sleep/stress/diet/weather), photo check-ins with explicit consent.
10. **Progress Insights** (`CURRENT` minimal) — Model confidence chart exists; real habit/symptom/journal trend views are `PLANNED`.
11. **Future AI Beauty Assistant** (`PLANNED`) — Context-aware, safety-guarded Q&A grounded in user profile, routine, ingredient database, and verified articles.

## Non-Goals (Strict Exclusions)

See [`PRODUCT_SCOPE.md`](../01-Product/PRODUCT_SCOPE.md). RadiantSkincare will **never** provide medical diagnosis, disease/cancer detection, doctor telehealth/booking/chat, clinic/hospital management, online cosmetics retail, or cosmetics manufacturing.

## Design Philosophy

Preserve RadiantSkincare V1's warm, light, approachable pastel lavender/pink/purple aesthetic (`Poppins`, generous spacing, clear hierarchy, accessible controls). Implement the full functional platform before redesigning the landing page (`Workstream 16`).
