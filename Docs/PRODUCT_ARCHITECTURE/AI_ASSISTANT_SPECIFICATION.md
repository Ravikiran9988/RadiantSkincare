# AI Personal Care Assistant Specification

**Status:** Implemented & verified (`Backend/routes/assistant.js`, `Frontend/src/pages/BeautyAssistant.jsx`)  
**Route:** `/assistant`

## Capabilities
- `GET /api/assistant/status` — provider readiness metadata (no secret values exposed).
- `POST /api/assistant/guest-chat` — rate-limited guest educational chat isolated from personal data.
- Verified user conversations: `GET/POST/PATCH/DELETE /api/assistant/conversations`, `POST /conversations/:id/clear`, `POST /conversations/:id/messages`, `POST /conversations/:id/actions/confirm`, `POST /conversations/:id/feedback`.
- Strict `req.user.id` ownership checks prevent cross-user conversation or context leakage.
- Non-diagnostic educational safety boundaries enforced; provider keys remain strictly server-side in environment variables.
