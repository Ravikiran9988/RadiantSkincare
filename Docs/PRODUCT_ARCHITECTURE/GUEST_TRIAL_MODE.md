# Guest Trial Mode Specification

**Branch:** `feat/guest-trial-mode`  
**Role model:** Preserves exactly **3** top-level roles (`Guest`, `Verified User`, `Admin`). Guest Trial Mode is an enhanced pre-registration experience for the existing `Guest` role.

## Interactive Guest Trial Routes
| Route | Capability | Persistence |
|---|---|---|
| `/guest/dashboard` | Balanced **3 × 3** interactive guest hub | Server-issued 24h guest session |
| `/guest/trial/skin` | Skin profile, concerns & goal setup | Temporary `sessionStorage` |
| `/guest/trial/hair` | Hair type, porosity, scalp & goal setup | Temporary `sessionStorage` |
| `/guest/trial/routines` | Copy live PostgreSQL templates (`/api/routine-templates`), add/check steps | Temporary `sessionStorage` |
| `/guest/trial/shelf` | Add/organize/remove trial product items | Temporary `sessionStorage` |
| `/guest/trial/journal` | Write/delete temporary observation notes | Temporary `sessionStorage` |
| `/products`, `/ingredients`, `/learn`, `/assistant` | Full public catalog/lessons + rate-limited guest AI chat | Read-only / non-persisted chat |

## Security & Cleanup Guarantees
- All verified-user & admin APIs (`/api/dashboard/data`, `/api/routine-hub/*`, `/api/journal-hub/*`, `/api/learning/progress`, `/api/admin/*`) continue to reject guests with `403`.
- Temporary trial state (`radiant_guest_trial_v1`) lives solely in browser `sessionStorage` and is wiped immediately on **Exit Guest** / **End Session** or when the browser tab closes.
- Zero fake AI scores, zero hidden persistence, and zero guest-to-guest leakage.
- Consent-based guest-to-user server data transfer remains a future enhancement (progressive prompts currently guide guests to `/register`).
