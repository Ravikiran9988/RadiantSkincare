# Data Privacy Policy (Technical Draft)

> **Status:** `CURRENT` (data inventory) / `PLANNED` (consent UX, legal review & deletion) | **Last Verified:** 2026-12-19

> *Engineering specification — not legal advice. Formal privacy policy text requires legal review before public launch.*

## Personal Data Collected (`CURRENT`)

| Data Category | Storage Location | Purpose | Retention Today |
|---|---|---|---|
| Account identity (`username`, `email`, hashed `password`) | MongoDB `User1` | Authentication & greeting | Until manual DB deletion *(self-delete `PLANNED`)* |
| Verification OTP (bcrypt hash) | MongoDB `Otp` | Email verification | Auto-deleted after 5 minutes (MongoDB TTL) |
| Skin screening history (`skinType`, `skinIssues`, `result`, `confidence`, `source`, `date`) | MongoDB `User1.analysisHistory` | User progress & trend chart | Last 50 via `/dashboard/add-history`; unbounded via `/submit` |
| Routine checklist steps | MongoDB `User1.routineChecklist` | AM/PM routine tracking | Indefinite |
| Uploaded AI screening photos | Temp disk `Backend/uploads/` | Forwarded to HF Router | **Deleted in `finally`** *(except `ai.js:16` bug)* |
| Legacy `/api/submit` photos | Disk `Backend/uploads/` + `UserSubmission.imagePath` | Legacy rule submission | **Retained indefinitely** *(fix planned)* |
| Geolocation coordinates / city query | In-memory `weatherCache` (10 min, rounded 2 decimals) | Weather skincare tips | 10 min TTL *(no eviction loop today)* |
| Client auth state (`token`, `isLoggedIn`, `username`) | Browser `localStorage` | Session persistence | Until logout or 401 clear |
| Pending OTP email | Browser `sessionStorage` | Refresh survival on `/verify-otp` | Until verified or tab closed |

## Third-Party Data Processors

- **Hugging Face Router Inference API:** Receives uploaded skin image bytes (and sanitized summary JSON for LLM explanation) when `HF_TOKEN` is configured.
- **Resend API / Gmail SMTP:** Receives recipient email address and OTP verification code.
- **OpenWeatherMap API:** Receives rounded/raw latitude+longitude or city name from backend server.
- **Google Fonts:** Browser requests font CSS/WOFF2 from Google CDN.

## Privacy Commitments (`PLANNED`)

- Explicit opt-in consent before uploading any photo to external AI providers (`RS-015`).
- Self-service data export (`RS-114`) and permanent account deletion (`RS-142`).
- Automated purge of legacy `Backend/uploads/` files.
- Never sell user data or use user skin photos to train models without separate explicit consent.
