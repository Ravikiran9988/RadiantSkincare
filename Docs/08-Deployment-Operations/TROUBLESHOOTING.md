# Troubleshooting Guide

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

| Symptom | Likely Cause | Fix |
|---|---|---|
| Backend exits immediately: `FATAL: JWT_SECRET environment variable must be set` | Missing or `< 16`-char `JWT_SECRET` in `Backend/.env` | Generate a ≥ 32-char random secret (`openssl rand -hex 32`) in `Backend/.env` |
| Backend exits: `MONGO_URI environment variable is required` | Missing `MONGO_URI` in `Backend/.env` | Set valid MongoDB Atlas or local URI (`mongodb://127.0.0.1:27017/radiantskincare`) |
| Register returns `503 Could not send verification email` | Placeholder `RESEND_API_KEY` (`re_your_resend_api_key` bypasses guard at `sendEmail.js:35`!), unverified Resend sender domain, or missing SMTP creds | Set real `RESEND_API_KEY` + verified `EMAIL_FROM` (or remove `RESEND_API_KEY` to fall back to `EMAIL_USER`/`EMAIL_PASS`) |
| `/verify-otp` shows `"Session expired"` | Cleared `sessionStorage` or opened directly in a new tab | Log in with credentials to trigger `403` → **Verify Email / Resend OTP** button, or re-register |
| `POST /api/ai/analyze-skin` returns `503` | Neither `HF_TOKEN` nor `MODEL1_URL` configured | Set real `HF_TOKEN` in `Backend/.env` and restart server |
| AI summary always shows generic template text | `HF_TOKEN` unset, invalid HF Router chat URL (`llmService.js:53`), or timeout | Verify `HF_TOKEN` and live Hugging Face Router endpoint path |
| `GET /api/weather` returns `503` | `OPENWEATHER_API_KEY` missing from `Backend/.env` | Add key server-side (never in `Frontend/.env`) or use manual climate selector |
| Browser shows `CORS origin denied` (`403`) | Frontend origin not in `FRONTEND_URL` allowlist | Add exact origin (e.g., `http://localhost:5173`) to `FRONTEND_URL` in `Backend/.env` |
| `npm start` fails inside `Frontend/` | `Frontend/package.json` uses Vite (`dev`), not `start` | Run `npm run dev` (stale `README.md:207` says `npm start`) |
| Logged-out click on `AI Consultation` or `Dashboard` redirects to `/login` | Expected — both routes are protected by `<PrivateRoute>` | Log in; app automatically returns you to `state.from` |
