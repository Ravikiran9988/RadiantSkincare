# Threat Model (STRIDE)

> **Status:** Current residual-risk assessment for the PostgreSQL-backed implementation.  
> **Last verified:** 1 January 2027 (`main` commit `4b79aa4`).

This threat model supersedes the 19 December 2026 snapshot, which referred to pre-migration MongoDB behavior and controls that have since changed.

| STRIDE | Threat scenario | Current control | Residual risk / required verification |
|---|---|---|---|
| **Spoofing** | Forged, expired, or revoked bearer token | JWT verification pins HS256 and checks issuer, audience, expiry, role, and token version; account state and role are reloaded from PostgreSQL | Browser bearer-token storage still makes XSS prevention important; validate production secret rotation and session behavior in staging |
| **Spoofing** | Password guessing or OTP brute force | Password hashes use bcrypt; authentication/account endpoints are rate-limited; OTP values are hashed, expiring, and attempt-limited | Verify real email delivery, resend behavior, and operational alerting for abuse |
| **Tampering** | Role or permission mass assignment | Registration ignores client-supplied roles/privileges; database role is constrained to `user` or `admin`; Admin operations require backend permission checks | Keep role/permission tests mandatory for new endpoints and CMS changes |
| **Tampering** | Malicious image upload or path traversal | Upload content is checked against extension, MIME type, magic bytes, and size; memory buffering and private storage helpers are used; storage keys and owner paths are validated | Re-test deployed storage and immediate-discard behavior; optional retained-image mode requires additional privacy review |
| **Tampering** | Prompt injection or fabricated AI claims | Safety guard, mode-aware prompts, grounded retrieval, citation validation, non-clinical claim checks, and deterministic fallback | Offline evaluation does not prove live model faithfulness; keep live provider evaluation and output review as release gates |
| **Repudiation** | Disputed Admin or CMS mutation | Admin audit records, permission checks, and CMS content-version history are implemented | Confirm audit retention, access review, alerting, and export/restore procedures operationally |
| **Information disclosure** | Historical credentials remain usable after removal from HEAD | No secrets should be stored in the active source tree; environment variables are server-side and errors are sanitized | Historical credential rotation is not proven by repository inspection. Rotate every affected credential and verify old credentials are rejected |
| **Information disclosure** | Cross-user access to profiles, journals, images, or assistant context | User-owned routes scope queries to authenticated identity; private image reads are owner-scoped; RAG public corpus excludes private user records | Continue ownership/isolation regression tests and conduct live staging checks for each new data domain |
| **Information disclosure** | Provider/database errors leak configuration or user data | Central error handling and sanitized response patterns are implemented | Review logs and production monitoring configuration; verify no tokens, raw provider payloads, or PII are emitted |
| **Denial of service** | Authentication, AI, or weather quota exhaustion | Express rate limits, upload size validation, request-body limits, and provider timeouts are applied | No production load/abuse test has been recorded; monitor provider quotas, memory, DB pool saturation, and alert thresholds |
| **Elevation of privilege** | User accesses Admin routes or modifies another user's resources | Server-side `requireRole`, permission checks, canonical DB role, and ownership validation; Admin RBAC is covered by tests | Review new routes for deny-by-default authorization; verify Admin bootstrap secrets/process remain protected |

## Launch-critical residual risks

1. Confirm rotation of previously committed database, JWT, email, and weather credentials.
2. Verify live AI, email, and weather provider behavior with non-production test accounts.
3. Verify monitoring, alert delivery, Neon backup configuration, and a successful restore drill.
4. Complete privacy/legal review and verify image consent and retention in the deployed service.
5. Test production CORS, proxy trust, request limits, and error handling against the deployed Vercel and Render services.

The 1 January 2027 CI run passed the current automated backend, PostgreSQL integration, frontend, production-dependency-audit, and Playwright gates. The Playwright run included one flaky Admin CMS test that passed on retry. CI results do not close the operational risks listed above.
