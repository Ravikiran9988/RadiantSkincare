# Development Guide

> **Status:** `CURRENT` (commands verified against `package.json` manifests) | **Last Verified:** 2026-12-19

## Prerequisites

- **Node.js:** `v22.x` (audited on `v22.12.0`), **npm:** `10.x` (audited on `10.9.0`).
- **MongoDB:** Local MongoDB instance or MongoDB Atlas URI.
- **API Keys (Optional for unit tests, required for live flows):** Resend API key (or Gmail SMTP App Password), Hugging Face token, OpenWeatherMap API key.

## Local Setup

```bash
# 1. Clone repository
git clone https://github.com/Ravikiran9988/RadiantSkincare.git
cd RadiantSkincare

# 2. Install Backend dependencies & configure env
cd Backend
npm install
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
# Edit Backend/.env with your own secrets (NEVER commit .env)

# 3. Install Frontend dependencies & configure env
cd ../Frontend
npm install
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
```

## Verified Scripts (Exact from `package.json`)

### Backend (`Backend/package.json`)
| Command | Actual Script | Purpose |
|---|---|---|
| `npm start` | `node server.js` | Starts Express API on `PORT` (default `5000`); requires `MONGO_URI` & `JWT_SECRET` (≥ 16 chars) |
| `npm test` | `node --test tests/*.test.js` | Runs 12 API security/RBAC/AI/weather/health subtests (no MongoDB required) |

### Frontend (`Frontend/package.json`)
| Command | Actual Script | Purpose |
|---|---|---|
| `npm run dev` | `vite` | Starts Vite dev server on `http://localhost:5173` |
| `npm run build` | `vite build` | Production build to `Frontend/dist/` (4 JS chunks + CSS) |
| `npm run preview` | `vite preview` | Previews `Frontend/dist/` locally |
| `npm run lint` | `eslint .` | ESLint 9 flat config check (`scripts/` uses Node globals) |
| `node scripts/validateProducts.js` | Standalone Node script | Validates 132 catalog items (schema, dupes, categories, brand/URL ban) |
| `node scripts/testRecommender.js` | Standalone Node script | Runs 8 assertions on recommender, tips, `everydayEssentials`, and ingredient intelligence |

> **Note:** Root `README.md:207` mistakenly says `npm start` for Frontend — always use `npm run dev`.
