# Product Scope

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## In Scope (`CURRENT` + `PLANNED`)

- **Skincare Education & Assessment:** Skin profiles, non-diagnostic AI-assisted visual/text screening, climate-aware guidance, educational articles, myths vs facts.
- **Haircare:** Hair/scalp profiles, porosity education, wash-day routines, non-branded haircare recommendations.
- **Product Discovery (Non-Commerce):** Non-branded formulations, future curated third-party product references (informational only), bookmarks, comparison tools, alternative finder.
- **Ingredient Intelligence:** Ingredient explanations, INCI decoder, pairing/conflict warnings, routine-wide checker.
- **Routine, Shelf & Journal:** AM/PM/weekly routines, skin cycling, product shelf with PAO/expiry/patch-test logs, daily beauty journal, habit streaks, progress insights & exports.
- **Admin & AI Assistant:** Content/catalog CMS, audit logs, super-admin controls, grounded non-medical AI Beauty Assistant.
- **Identity:** RadiantSkincare V1 pastel lavender/pink/purple + Poppins aesthetic.

## Out of Scope / Strictly Excluded (`DEPRECATED`)

| Excluded Area | Reason | Historical Remnants in Repo (`CURRENT`) |
|---|---|---|
| **Medical diagnosis & clinical treatment** | Liability, safety, non-clinical product positioning | Legacy `Disease` field name in `Backend/models/submission.js:20` & `routes/submission.js:64` (cleanup planned in WS 1). |
| **Cancer / skin-disease detection claims** | Prohibited medical claim | Legacy `model1/` ResNet50 & `README.md:103` still mention *"Skin Disease Detection Models"* (`README.md` update planned). |
| **Doctor consultations, telehealth, booking, chat** | Permanently removed from product scope | Removed from active tree (`b036b81`); unused helpers remain in `Frontend/src/services/api.js:79-83` (cleanup planned in WS 1). |
| **Clinic / hospital management** | Out of scope | None present. |
| **Online cosmetics store / cart / checkout / payments** | RadiantSkincare recommends third-party products; does not sell | `README.md:250` mentions *"Product Purchase Integration"* (stale future enhancement to remove). |
| **Cosmetics manufacturing / private-label SKUs** | Out of scope | None present. |
| **Unapproved visual redesign** | Core platform precedes landing page redesign (`WS 16`) | V1 identity preserved. |

## Boundary Rules for Ambiguous Features

- If a feature asks for *"buy now"*, *"checkout"*, *"cart"*, or *"order tracking"* → **Reject / escalate**. Informational external category guidance is fine; commerce is excluded.
- If a feature asks for *"diagnose"*, *"detect cancer"*, *"prescribe"*, or *"book a dermatologist"* → **Reject / escalate**. Educational *"consult a dermatologist for persistent concerns"* messaging is required.
