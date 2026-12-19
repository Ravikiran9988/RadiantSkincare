# Deployment Guide

> **Status:** `PLANNED` (no deployment configs committed yet) | **Last Verified:** 2026-12-19

> **Important:** No `Dockerfile`, `vercel.json`, `render.yaml`, `netlify.toml`, `Procfile`, or `.github/workflows/` currently exist in this repository. All hosting choices below are `PROPOSED` (matching historical README mentions of Vercel + Render + MongoDB Atlas).

## Proposed Topology (`PROPOSED`)

| Layer | Suggested Host | Root Dir | Build Command | Start / Output |
|---|---|---|---|---|
| **Frontend SPA** | Vercel / Netlify | `Frontend` | `npm run build` | Static output `dist/` (configure SPA rewrite `/* → /index.html`) |
| **Backend API** | Render / Railway / Fly.io | `Backend` | `npm ci --omit=dev` | `npm start` (`node server.js`) |
| **Database** | MongoDB Atlas | — | — | Managed cluster with IP/TLS & backups |
| **Email** | Resend API | — | — | Verified sender domain + `RESEND_API_KEY` |
| **AI Inference** | Hugging Face Router | — | — | `HF_TOKEN` |
| **Weather** | OpenWeatherMap | — | — | `OPENWEATHER_API_KEY` |

## Required Production Environment Variables

- **Backend:** `PORT` (provided by host), `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET` (≥ 32 random chars), `FRONTEND_URL` (exact HTTPS origin, e.g. `https://app.example.com`), `RESEND_API_KEY`, `EMAIL_FROM`, `OPENWEATHER_API_KEY`, `HF_TOKEN` (plus optional `HF_*_MODEL`, `HF_INFERENCE_BASE_URL`, `EMAIL_USER`/`EMAIL_PASS`).
- **Frontend:** `VITE_API_URL` (`https://api.example.com/api`).

## Health Check Configuration

- Point host health probe at **`GET /health`** (returns JSON `{ status, service, timestamp, dbState }`). Note: currently returns HTTP `200` even when `dbState !== 1` — upgrade `/ready` probe in WS 15.
- Set `app.set('trust proxy', 1)` in `Backend/server.js` before deploying behind Render/Railway/Nginx so `express-rate-limit` reads client IPs accurately.
