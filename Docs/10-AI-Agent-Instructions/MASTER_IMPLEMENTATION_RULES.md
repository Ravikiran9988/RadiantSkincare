# Master Implementation Rules

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

1. **Read context first:** Never start implementing without reading `BRAIN.md`, `DOCUMENTATION_INDEX.md`, relevant specs, and actual source code.
2. **Audit before rebuilding:** Never rewrite an existing feature without inspecting what already works in the repo.
3. **Preserve existing architecture:** Keep React 19 + Vite 6 + plain CSS (`tokens.css`) and Express 5 + Mongoose 8 + `node --test` unless an ADR approves a change.
4. **Preserve V1 design identity:** Light pastel lavender/pink/purple, `Poppins`, `GlowIcon` SVGs — never introduce Tailwind, dark AI neon themes, or V2 layouts unapproved.
5. **Respect product exclusions:** Never add medical diagnosis, disease/cancer detection, doctor telehealth/booking/chat, clinic ops, ecommerce checkout, or cosmetics manufacturing.
6. **Never invent AI results:** No `Math.random()` scores, fake screening history, or fabricated accuracy numbers.
7. **Never expose credentials:** Zero secrets in code, logs, error responses, docs, or `Frontend/.env`.
8. **Enforce backend authorization:** Every private route verifies JWT + role + `req.user.id` ownership; never trust client-supplied user IDs or frontend route guards alone.
9. **Validate all inputs & uploads:** Check types, formats, length/array caps, MIME + ext + magic bytes; clean temp files in `finally` (or `memoryStorage()`).
10. **Write tests for new behavior:** Add backend (`node --test`), catalog/recommender, or frontend tests alongside changes.
11. **Honest verification:** Never claim unexecuted tests passed; report exact commands and exit statuses.
12. **Synchronize docs:** Update affected specifications, `FEATURE_STATUS.md`, `IMPLEMENTATION_TRACKER.md`, and `CHANGELOG.md` only after verification.
13. **Safe Git operations:** Work on feature branches, never commit `.env`/`dist`/`node_modules`/`venv`, never force-push, never delete tags (`v1.0.0`), never auto-merge PRs.
14. **Ask on conflicts:** Escalate immediately when a user prompt conflicts with an approved ADR or product boundary.
