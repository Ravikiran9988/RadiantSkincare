# Environment Configuration

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19  
> **Rule:** Never place real secrets or credentials in documentation or committed files.

## Backend (`Backend/.env.example` vs Actual Code Usage)

| Variable | Example? | Required? | Default in Code | Used By | Notes |
|---|:---:|:---:|---|---|---|
| `PORT` | Yes | No | `5000` | `Backend/server.js:125` | HTTP listening port |
| `NODE_ENV` | Yes | No | *(unset)* | `Backend/server.js:106` | Set `production` in prod to suppress error messages |
| `MONGO_URI` | Yes | **Yes** | None (exits) | `Backend/config/db.js:4` | MongoDB connection URI |
| `JWT_SECRET` | Yes | **Yes** | None (exits) | `config/env.js`, `middleware/auth.js`, `routes/auth.js` | Enforced min **32** chars via `validateEnv()` |
| `JWT_EXPIRES_IN` | Yes | No | `'7d'` | `config/env.js`, `routes/auth.js` | JWT lifetime |
| `JWT_ISSUER` | Yes | No | `'radiant-skincare'` | `config/env.js`, `middleware/auth.js`, `routes/auth.js` | JWT `iss` claim |
| `JWT_AUDIENCE` | Yes | No | `'radiant-skincare-app'` | `config/env.js`, `middleware/auth.js`, `routes/auth.js` | JWT `aud` claim |
| `FRONTEND_URL` | Yes | Recommended | `http://localhost:5173,http://127.0.0.1:5173` | `config/env.js`, `server.js` | Comma-separated CORS origin allowlist |
| `TRUST_PROXY` | Yes | No | `false` | `config/env.js`, `server.js` | Enable behind Render/Railway/Nginx (`1` or `true`) |
| `RESEND_API_KEY` | Yes | Recommended | None | `Backend/utils/sendEmail.js` | Ignores example placeholders; falls back to SMTP if configured |
| `EMAIL_FROM` | Yes | No | `'Radiant Skincare <onboarding@resend.dev>'` | `Backend/utils/sendEmail.js:32` | Used for Resend only; ignored by SMTP fallback |
| `EMAIL_USER` | Yes | Fallback | None | `Backend/utils/sendEmail.js:9,57` | Gmail SMTP fallback |
| `EMAIL_PASS` | Yes | Fallback | None | `Backend/utils/sendEmail.js:10` | Gmail App Password fallback |
| `OPENWEATHER_API_KEY` | Yes | Optional | None (`503`) | `Backend/routes/weather.js:50` | Server-side weather proxy only |
| `HF_TOKEN` | Yes | Optional | None (`503`/fallback) | `Backend/services/hfService.js:7` | Hugging Face Router token |
| `HF_SKIN_TYPE_MODEL` | Yes | No | `'Raveem/SkinSight'` | `skinTypeService.js:14` | Vision skin-type model |
| `HF_SKIN_CONCERN_MODEL` | Yes | No | `'LaurianeMD/vit-skin-disease'` | `skinConcernService.js:20` | Vision concern model |
| `HF_SKIN_SIGNALS_MODEL` | Yes | No | `'mufasabrownie/glowlytics-skin-models'` | `skinSignalsService.js:8` | Vision skin-signals model |
| `HF_LLM_MODEL` | Yes | No | `'meta-llama/Meta-Llama-3-8B-Instruct'` | `llmService.js:52` | Summary explanation LLM |
| `MODEL1_URL` | Yes | Optional | None | `orchestrator.js:15,66` | Optional legacy local fallback URL |
| **`HF_INFERENCE_BASE_URL`** | Yes | No | `'https://router.huggingface.co/hf-inference/models'` | `hfService.js:27`, `llmService.js:53`, `config/env.js` | Documented in `Backend/.env.example` (Task 01) |

## Frontend (`Frontend/.env.example` vs Actual Code Usage)

| Variable | Example? | Used in Code? | Default in Code | Notes |
|---|:---:|:---:|---|---|
| `VITE_API_URL` | Yes | Yes (`Frontend/src/services/api.js:3`) | `'http://localhost:5000/api'` | Public API base URL bundled into browser JS |
| `VITE_APP_NAME` | Yes | **NO (unused)** | — | Either consume in `index.html`/header or remove in WS 1 |

> **Security Rule:** Every `VITE_*` variable is compiled publicly into browser JavaScript. Never store any API key, token, or credential in `Frontend/.env`.
