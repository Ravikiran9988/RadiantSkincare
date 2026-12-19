# Project Context

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Why RadiantSkincare Exists

Many skincare and haircare consumers struggle with overwhelming ingredient lists, conflicting social-media advice, poorly structured routines, and unverified medical-looking apps. RadiantSkincare unifies personalized education, non-branded third-party product guidance, ingredient clarity, routine tracking, and AI-assisted cosmetic screening inside one calm, privacy-respecting companion.

## Evolution & Repository History

| Phase | Git Ref / Date | Key Changes |
|---|---|---|
| Legacy V1 Baseline | `master` / tag `v1.0.0` (`a8d8761`) | Original React 19 + Express 5 prototype with Socket.IO telehealth (`Doctor`, `Consultation`, `Chat`, `Message`), Python Flask `model1/` (ResNet50) and `model2/` (RandomForest + synthetic `test.csv`), and committed `model2/venv/` (13,018 files). |
| Pre-Upgrade Audit | `12cd473` (2026-12-18) | Added baseline audit docs (`Docs/ARCHITECTURE_AUDIT.md`, `Docs/SECURITY_AUDIT.md`). |
| V2 Reference Merge & Cleanup | `92036b3` → `5470449` → PR #1 (`01c0807` on `origin/main`) | Removed telehealth/doctor/chat frontend & backend code, `model1/`, and `model2/`; polished V1 design system (`tokens.css`, `GlowIcon.jsx`, `Modal.jsx`, `Docs/DESIGN.md`). |
| Functional Migration & Hardening | `5877ada` → `173547e` (`HEAD`) | Centralized `api.js`, Resend API email support, protected `/ai-consultation` & `/api/ai/*`, weather backend proxy, 132-product catalog, fixed `skincareTips.js`/`everydayEssentials.js`, `ingredientIntelligence.js`, AM/PM routines, Chart.js confidence history, `Backend/tests/api.test.js`, Vite `manualChunks`. |
| Task 00 Documentation Ecosystem | `2026-12-19` (current task) | Full audit of commit `173547e` and creation of the 11-area `Docs/` system + root `AGENTS.md`. No application code modified. |

## Strategic Direction Going Forward (`PLANNED`)

1. **Product Pivot Formalization:** Commit explicitly to **Skincare & Beauty Companion** scope (skincare + haircare + education + routines + shelf + journal + future AI Beauty Assistant) and permanently remove legacy clinical/telehealth/ecommerce remnants.
2. **Core Platform First, Landing Redesign Last:** Deliver Workstreams 1–15 (cleanup, auth, profile, skincare, haircare, products, ingredients, smart tools, routines, shelf, journal, content, admin, AI assistant, quality) before redesigning the landing page in Workstream 16.
3. **Zero Fabrication Policy:** Never fabricate AI predictions, confidence numbers, medical accuracy, or synthetic user history.
4. **External Service Reality:** Live MongoDB, Resend API, Hugging Face Router Inference, and OpenWeatherMap integrations are `UNVERIFIED` in this environment because no `.env` file with live credentials exists on disk.

## Key Constraints

- **Visual authority:** Preserve V1 pastel lavender/pink/purple + Poppins identity ([`DESIGN_SYSTEM.md`](../03-Design-System/DESIGN_SYSTEM.md)).
- **Security history:** `Backend/.env` was historically committed in V1 (`bd8bfa8`, deleted in `e0dad27`) and an OpenWeatherMap key was previously hardcoded client-side. Both must be treated as compromised and rotated out-of-band.
- **No direct pushes / no force-pushes / no auto-merges** on default branches (`main` / `master`).
