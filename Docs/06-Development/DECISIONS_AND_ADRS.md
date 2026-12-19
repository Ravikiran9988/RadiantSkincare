# Architecture Decision Records (ADRs)

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

| ADR | Title | Status | Decision Summary |
|---|---|---|---|
| **ADR-001** | Product Scope Pivot to Beauty Companion | Accepted (`CURRENT`) | Permanently exclude medical diagnosis, cancer/disease detection, doctor consultations/booking/chat, clinic ops, ecommerce store, and manufacturing. |
| **ADR-002** | Preserve V1 Visual Design Identity | Accepted (`CURRENT`) | Keep light pastel lavender/soft-pink/purple-magenta + `Poppins` + `GlowIcon` SVG system. Defer landing-page redesign to WS 16. |
| **ADR-003** | Replace `model1`/`model2` with HF Router + Deterministic Recommender | Accepted (`CURRENT`) | Drop heavy local Python Flask services and unsafe `model2/test.csv`. Use backend-proxied HF Router vision/LLM models and deterministic non-branded JS scoring. |
| **ADR-004** | Zero Secrets in Frontend Bundle | Accepted (`CURRENT`) | Proxy OpenWeatherMap, AI, and email exclusively through `Backend/`. Frontend receives only public `VITE_API_URL` / `VITE_APP_NAME`. |
| **ADR-005** | Transactional Email via Resend API (+ SMTP Fallback) | Accepted (`CURRENT`) | Use Resend HTTP API (`RESEND_API_KEY`) as primary email delivery with Nodemailer Gmail SMTP fallback. |
| **ADR-006** | Role-Scoped JWT Authorization | Accepted (`CURRENT`) | Embed `role: 'user'` in JWT; reject missing/wrong role claims (`401`/`403`); prepare for `admin` / `super_admin` in WS 13. |
| **ADR-007** | Ephemeral AI Photo Processing | Accepted (`CURRENT`) | Verify magic bytes and delete uploaded AI images in `finally` (migrate to `memoryStorage()` in WS 1/3). Never serve `/uploads` statically. |
| **ADR-008** | Zero Fabrication Policy | Accepted (`CURRENT`) | Never substitute `Math.random()` or fake confidence scores; return `null`/unavailable explicitly. |
| **ADR-009** | Retain Plain CSS + Design Tokens | Accepted (`CURRENT`) | Do not introduce Tailwind CSS or external UI kits mid-migration; consolidate existing `tokens.css` and scoped stylesheets. |
| **ADR-010** | Node Built-in Test Runner for Backend | Accepted (`CURRENT`) | Use `node --test` + `node:assert/strict` (zero extra runner deps) for API tests; expand with MongoDB test harness in WS 15. |
| **ADR-011** | Vite Manual Chunk Splitting | Accepted (`CURRENT`) | Split `react-vendor`, `charts-vendor`, and `skincare-catalog` chunks to stay under Vite's 500 kB warning threshold. |
| **ADR-012** | Permanent `Docs/` Ecosystem + Root `AGENTS.md` | Accepted (`CURRENT`) | Centralize project truth in 11 structured `Docs/` areas with `BRAIN.md` as index and root `AGENTS.md` for auto-discovery. |
