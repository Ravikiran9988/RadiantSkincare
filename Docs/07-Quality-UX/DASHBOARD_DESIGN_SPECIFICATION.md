# Dashboard Design Specification (Prompt 5)

> **Status:** `CURRENT` | **Last Verified:** 2026-12-20

| Dashboard | Route | Access | Real Data Sources |
|---|---|---|---|
| **Guest Dashboard** | `/guest/dashboard` | Guest session (`guestToken`) | `GET /api/guest/session` + public catalog/education routes |
| **Main User Dashboard** | `/dashboard` | Verified user / Admin (`auth`) | `GET /api/dashboard/data`, `POST /api/dashboard/update-checklist`, history export/delete |
| **Skin Care Overview** | `/skin` | Public | Static educational intro linking to real Skin Care routes |
| **Skin Care Dashboard** | `/skin/dashboard` | Verified user / Admin (`auth`) | `GET /api/dashboard/data` + `GET /api/skincare-plan` |
| **Hair Care Overview** | `/haircare/overview` | Public | Static educational intro (honest `0` haircare SKUs notice) |
| **Hair Care Dashboard** | `/haircare/dashboard` | Verified user / Admin (`auth`) | `GET /api/haircare/profile` + `GET /api/haircare-plan` |

- Zero fabricated skin/hair scores, completion percentages, or history.
- Every missing record displays a calm reusable `EmptyState` with a clear next-step CTA.
- Supports both light (default) and dark themes via `tokens.css`.
