# External Integrations

> **Status:** `CURRENT` (code wired) / `UNVERIFIED` (no live credentials on disk) | **Last Verified:** 2026-12-19

| Provider | File(s) | Env Vars | Timeout / Retry | Live Status | Notes & Risks |
|---|---|---|---|---|---|
| **MongoDB** | `Backend/config/db.js` | `MONGO_URI` | Mongoose defaults | `UNVERIFIED` | Required at startup; no reconnect/retry wrapper |
| **Hugging Face Router Inference (Vision)** | `Backend/services/hfService.js`, `skinTypeService.js`, `skinConcernService.js`, `skinSignalsService.js` | `HF_TOKEN`, `HF_INFERENCE_BASE_URL`, `HF_SKIN_*_MODEL` | `15s` timeout, `1×` 503 retry (`1.5–6s`) | `UNVERIFIED` | Sends user-uploaded image bytes to external HF servers (consent disclosure needed — `RS-015`) |
| **Hugging Face Router (LLM)** | `Backend/services/ai/llmService.js` | `HF_TOKEN`, `HF_INFERENCE_BASE_URL`, `HF_LLM_MODEL` | `12s` timeout, no retry, deterministic fallback | `UNVERIFIED` | Verify OpenAI-compatible URL format against live HF Router |
| **Resend API (Primary Email)** | `Backend/utils/sendEmail.js:54-100` | `RESEND_API_KEY`, `EMAIL_FROM` | `10s` timeout, SMTP fallback on failure | `UNVERIFIED` | Fixed in Task 01: rejects `RESEND_PLACEHOLDERS` set (`your_resend_api_key`, `re_your_resend_api_key`, `re_placeholder`) and falls back to SMTP if configured |
| **Gmail SMTP / Nodemailer (Fallback Email)** | `Backend/utils/sendEmail.js:23-48,87-112` | `EMAIL_USER`, `EMAIL_PASS` | Pooled transporter, `10s/15s` timeouts | `UNVERIFIED` | Used when `RESEND_API_KEY` is unset/placeholder or on Resend runtime failure |
| **OpenWeatherMap Current Weather** | `Backend/routes/weather.js` | `OPENWEATHER_API_KEY` | `8s` timeout, `10m` bounded cache (`max 100`) | `UNVERIFIED` | Coordinates/city sent server-side; returns real `updatedAt`, explicit `uvIndex: null` (not supplied by current endpoint), `dry` humidity detection, empty `lat`/`lon` rejected `400` |
| **Google Fonts (`Poppins`)** | `Frontend/index.html:12-17` | None (public CDN) | Browser default | `CURRENT` | Client connects to `fonts.googleapis.com` / `fonts.gstatic.com` |
| **Local ResNet50 (`MODEL1_URL`)** | `Backend/services/ai/orchestrator.js:14-50` | `MODEL1_URL` | `20s` timeout | `DEPRECATED` / optional | `model1/` removed from active repo; adapter kept for optional external instance |
| **Social Footer Links** | `Frontend/src/components/Footer.jsx:55-78` | None | External anchor | Placeholder | Generic root URLs (`facebook.com`, `instagram.com`, `twitter.com`) — not real brand handles |

## Integration Principles

- Zero external API keys in `Frontend/`.
- Never forward user JWTs to external/third-party providers.
- Always disclose third-party processing of user images/location in privacy notices.
- **Zero External Dependency for Core Recommendations (Tasks 03A–04B):** `Backend/services/recommendations/*`, `Backend/services/haircare/*`, and `Backend/services/haircarePlan/*` operate purely on local rules/catalog data and database profile records; outages or missing keys for Hugging Face (`HF_TOKEN`) and OpenWeatherMap (`OPENWEATHER_API_KEY`) do not block personalized guidance or seasonal fallback tips.
