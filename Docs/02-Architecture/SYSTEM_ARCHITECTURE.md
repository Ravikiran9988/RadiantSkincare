# System Architecture

> **Status:** `CURRENT` (deployed architecture diagrams reflect actual commit `173547e`) | **Last Verified:** 2026-12-19

## High-Level Architecture (`CURRENT`)

RadiantSkincare is a two-package JavaScript monorepo consisting of a React 19 Single-Page Application (`Frontend/`) and an Express 5 REST API (`Backend/`) backed by MongoDB and three external service integrations (all called server-side from `Backend/`, except Google Fonts loaded by the browser).

```mermaid
flowchart TB
  Browser["User Browser<br/>React 19 + Vite 6 SPA<br/>(Poppins via Google Fonts)"]
  API["Backend API<br/>Express 5 + Helmet 8 + CORS<br/>Port 5000 (default)"]
  DB["MongoDB (Mongoose 8)<br/>User1 · Otp · Routine · UserSubmission<br/>(DashboardData unused)"]
  HF["Hugging Face Router Inference<br/>SkinSight · vit-skin-disease<br/>glowlytics-skin-models · Llama-3-8B"]
  Email["Email Delivery<br/>Resend API (primary)<br/>Gmail SMTP (fallback)"]
  Weather["OpenWeatherMap API<br/>10-min in-memory cache"]
  M1["Optional Local MODEL1_URL<br/>(not in active repo)"]

  Browser -->|"HTTPS/JSON + Bearer JWT<br/>(VITE_API_URL)"| API
  API --> DB
  API -->|"HF_TOKEN (15s timeout, 1x 503 retry)"| HF
  API -->|"RESEND_API_KEY / EMAIL_USER"| Email
  API -->|"OPENWEATHER_API_KEY (8s timeout)"| Weather
  API -.->|"Optional fallback only"| M1
```

## Key Architectural Principles

1. **Zero Client Secrets:** Every third-party credential (`MONGO_URI`, `JWT_SECRET`, `RESEND_API_KEY`, `EMAIL_PASS`, `OPENWEATHER_API_KEY`, `HF_TOKEN`) stays exclusively in `Backend/.env`.
2. **Client-Side Deterministic Catalog Engine:** The 132-product non-branded catalog (`Frontend/src/data/products.js`), recommender (`skincareRecommender.js`), tips (`skincareTips.js`), and ingredient guide (`ingredientIntelligence.js`) execute deterministically in the browser today (`skincare-catalog` Vite chunk). Moving catalog persistence to MongoDB for Admin CRUD is `PLANNED` (WS 6 / WS 13).
3. **Ephemeral AI Image Processing:** `POST /api/ai/analyze-skin` saves uploads briefly via Multer 2, verifies magic bytes, forwards image bytes to HF Router, and deletes temp files in `finally` (no static `/uploads` exposure).
4. **No Legacy Telehealth / Python Services:** Socket.IO, doctor/consultation/chat stacks, `model1/`, and `model2/` were removed before commit `173547e` (`DEPRECATED`).

## Companion Architecture Specs

- [`FRONTEND_ARCHITECTURE.md`](./FRONTEND_ARCHITECTURE.md)
- [`BACKEND_ARCHITECTURE.md`](./BACKEND_ARCHITECTURE.md)
- [`DATABASE_ARCHITECTURE.md`](./DATABASE_ARCHITECTURE.md) · [`DATABASE_SCHEMA_REFERENCE.md`](./DATABASE_SCHEMA_REFERENCE.md)
- [`API_ARCHITECTURE.md`](./API_ARCHITECTURE.md) · [`API_ENDPOINT_REFERENCE.md`](./API_ENDPOINT_REFERENCE.md)
- [`AI_ARCHITECTURE.md`](./AI_ARCHITECTURE.md) · [`EXTERNAL_INTEGRATIONS.md`](./EXTERNAL_INTEGRATIONS.md) · [`DATA_FLOW_DIAGRAMS.md`](./DATA_FLOW_DIAGRAMS.md)
