# RadiantSkincare — AI Agent Entry Rules

> Automatically discovered root instructions for OpenCode / AI coding sessions.  
> **Detailed Reference:** [`Docs/10-AI-Agent-Instructions/AGENTS.md`](./Docs/10-AI-Agent-Instructions/AGENTS.md) · [`Docs/00-Project-Brain/BRAIN.md`](./Docs/00-Project-Brain/BRAIN.md)

## Before Every Task (Mandatory)

1. Read [`Docs/00-Project-Brain/BRAIN.md`](./Docs/00-Project-Brain/BRAIN.md) and [`Docs/00-Project-Brain/DOCUMENTATION_INDEX.md`](./Docs/00-Project-Brain/DOCUMENTATION_INDEX.md).
2. Read the relevant specs in `Docs/01-Product/` through `Docs/09-Audit-Reports/`.
3. Inspect the **actual source files** before making any change — never trust stale READMEs or filenames.
4. Check [`Docs/01-Product/FEATURE_STATUS.md`](./Docs/01-Product/FEATURE_STATUS.md) and [`Docs/06-Development/IMPLEMENTATION_TRACKER.md`](./Docs/06-Development/IMPLEMENTATION_TRACKER.md).

## Non-Negotiable Rules

- **Product scope:** Personal Skincare & Beauty Companion (skincare, haircare, education, AI assessment, third-party non-branded product references, ingredients, routines, shelf, journal, future AI assistant). **NO** medical diagnosis, cancer/disease detection, doctor consultations/booking/chat, clinic ops, online store/checkout, or manufacturing.
- **Visual identity:** Preserve RadiantSkincare V1 design identity (`Poppins`, pastel lavender/soft-pink/blush washes, purple-to-magenta gradient, `GlowIcon` SVGs, `tokens.css`). Defer landing-page redesign to Workstream 16.
- **Security:** Never commit/expose secrets; enforce backend `auth` / `requireRole` + `req.user.id` ownership; validate uploads & inputs; never invent AI scores or fake metrics.
- **Verification:** Write tests for new functionality; run `Backend npm test`, `Frontend npm run lint`, `Frontend npm run build`, `validateProducts.js`, and `testRecommender.js`. Never claim unexecuted tests passed.
- **Git safety:** Use feature branches; never force-push; never delete tags (`v1.0.0`); never auto-merge PRs.
- **Docs sync:** Update affected `Docs/` files and progress trackers only **after** verification passes.
- **Conflicts:** Stop and ask the user if a request conflicts with an approved product exclusion or ADR.
