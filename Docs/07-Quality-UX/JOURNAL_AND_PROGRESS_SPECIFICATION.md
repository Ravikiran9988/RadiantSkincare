# Journal & Progress Centre Specification

**Status:** Implemented on `feat/prompt-6-7-core-modules-ecosystem`  
**Routes:** `/journal` (default tab: `journal`) and `/progress` (default tab: `insights`)

## Capabilities
- Private Beauty Journal entries across skincare, haircare, observations, product experiences, and notes (`GET/POST/PUT/DELETE /api/journal-hub/entries`).
- Daily skincare and haircare check-ins (`GET/POST/DELETE /api/journal-hub/check-ins`).
- Personal goals management (`GET/POST/PUT/DELETE /api/journal-hub/goals`).
- Product experiences log (`GET/POST/DELETE /api/journal-hub/product-experiences`).
- Server-aggregated Progress Insights (`GET /api/journal-hub/insights`) and data export (`GET /api/journal-hub/export`).

## Privacy & Integrity
- Strict owner-only access (`req.user.id`); admins do not browse private user journals.
- Progress charts and summaries reflect only actual recorded data with zero fabricated percentages or medical efficacy claims.
- Note on attachments: private object-storage upload for journal/skin/hair photos requires configured cloud object storage; local temporary upload validation is enforced for AI skin screening only.
