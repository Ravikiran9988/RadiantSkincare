# Non-Functional Requirements (NFRs)

> **Status:** `CURRENT` (actual baseline) / `PLANNED` (target SLA) | **Last Verified:** 2026-12-19

| Category | Current Reality (`CURRENT`) | Target Requirement (`PLANNED`) |
|---|---|---|
| **Performance — Frontend Bundle** | 4 JS chunks, largest `index` `363.32 kB` (gzip `111.26 kB`), CSS `86.57 kB`; `skincare-catalog` `115.22 kB`; `charts-vendor` `149.12 kB` | Keep initial route JS ≤ 250 kB gzip; lazy-load `/products`, `/dashboard`, `/ai-consultation` routes |
| **Performance — API Latency** | No benchmarks or APM exist | p95 < 300 ms for CRUD endpoints; p95 < 500 ms cached weather; AI timeout bounded ≤ 15s (+ 1× 503 retry) |
| **Availability & Reliability** | Single-node Express process, no health readiness (`dbState` not mapped to 503), no auto-restart config | 99.5%+ uptime; `/health` liveness + `/ready` DB check; graceful shutdown with force-exit timeout |
| **Security** | Helmet, strict CORS, `authLimiter` (60/15m), `aiLimiter` (30/15m), bcrypt cost 10, `role: 'user'` JWT, magic-byte check | Zero high/critical npm vulns; `JWT_SECRET` ≥ 32 bytes; `HS256` pinned; atomic OTP lock; `change-password` & weather rate limits; bounded caches |
| **Privacy & Compliance** | Ephemeral AI temp cleanup (`finally`); `/api/submit` stores unserved images indefinitely; no consent/export/deletion | Explicit image consent; GDPR-style export & right-to-delete; automated image retention purge; zero secret leakage |
| **Accessibility** | Skip link, semantic landmarks, `:focus-visible`, `prefers-reduced-motion`, ARIA on most forms/chips | Full WCAG 2.2 AA compliance (4.5:1 contrast, Modal Tab focus trap, zero unlabelled inputs, zero raw glyph icons) |
| **Browser & Device Support** | Responsive across 390px–1440px (15 `@media` breakpoints); no automated cross-browser tests | Latest 2 versions Chrome, Safari (incl. iOS), Firefox, Edge; zero horizontal overflow at 320px/390px/768px/1440px |
| **Maintainability** | Clean JS modules, ESLint (`0` errors), product validator | ≥ 70% Backend/recommender test coverage, CI gates on every PR, synchronized `Docs/` |
| **Scalability** | In-memory `weatherCache` (unbounded) & in-memory `express-rate-limit` store | Redis/shared store for multi-instance rate limiting & bounded LRU weather cache |
| **Data Integrity** | MongoDB `User1` caps history at 50 via `/dashboard/add-history` only; `Routine.userId` not unique | Unique indexes where needed, Zod/Joi request schemas, atomic updates, MongoDB automated backups |
