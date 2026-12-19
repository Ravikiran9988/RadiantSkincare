# Testing Strategy

> **Status:** `CURRENT` (existing baseline) / `PLANNED` (full test pyramid) | **Last Verified:** 2026-12-19

## Current Baseline (`CURRENT`)

| Layer | Tooling | Current Coverage | Result (`2026-12-19`) |
|---|---|---|---|
| Backend API, Auth, Skincare & Haircare | `node --test` (`api.test.js`, `auth.lifecycle.test.js`, `recommendations.test.js`, `skincarePlan.test.js`, `haircare.test.js`, `haircarePlan.test.js`) | 79 subtests across 14 suites (mocked MongoDB + mock email; live HF/OpenWeather unset) | **93/93 pass** (incl. 14 parent suites) |
| Frontend Catalog Validation | `node scripts/validateProducts.js` | 132 products schema/dupes/brands | **PASS** |
| Frontend Recommender & Logic | `node scripts/testRecommender.js` | 8 strict assertions | **PASS** |
| Frontend Lint | `eslint .` | All JS/JSX + `scripts/` | **PASS** (`0` errors, `0` warnings) |
| Frontend Build | `vite build` | Bundle + `manualChunks` | **PASS** (`0` warnings, verified prior) |
| MongoDB Integration / Auth E2E | None | **0%** | `MISSING` |
| Frontend Component / E2E Tests | None | **0%** | `MISSING` |
| AI Evaluation / Prompt-Injection | None | **0%** | `MISSING` |
| CI Automation | None | **0%** | `MISSING` |

## Target Test Pyramid (`PLANNED` · WS 15 `RS-146`)

1. **Unit (fast, mocked):** Recommender, tips, ingredient interactions, INCI decoder, validators, email/AI adapters, sanitization, auth helpers.
2. **Integration (real ephemeral MongoDB):** Full register → OTP → verify → login → refresh/logout → password reset → routines → shelf → journal → RBAC (`user`/`admin`/`super_admin`).
3. **Contract / Security:** CORS allow/deny, Helmet headers, rate limits (`429`), upload MIME/magic-byte rejection, error redaction.
4. **Frontend Component & E2E (Vitest + Playwright):** Key user journeys at `390×844`, `768×1024`, `1440×900` + axe-core a11y checks.
5. **AI Evaluation:** Fixed non-clinical image fixture set, mocked fault injection (503/timeout/partial), prompt-injection safety suite.
