# Threat Model (STRIDE)

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

| STRIDE | Threat Scenario | Current Control | Residual Risk / Gap | Planned Mitigation |
|---|---|---|---|---|
| **Spoofing** | Forged JWT or stolen `localStorage` token | HS256 JWT with `role: 'user'`; startup `JWT_SECRET` check | `JWT_SECRET` min 16 (vs 32); `algorithms` not pinned; `localStorage` XSS exposure; 7d lifetime | Tighten to ≥32 chars, pin `HS256`, evaluate `HttpOnly` cookies + refresh tokens |
| **Spoofing** | Brute-force 6-digit OTP or `currentPassword` | `authLimiter` (60/15m IP), 5-attempt cap | Non-atomic `attempts` increment race; `change-password` unthrottled | Atomic Mongo `$inc` guard + rate-limit `change-password` |
| **Spoofing** | Pending signup hijack (`/register` overwrites unverified user) | Only applies when `!isVerified` | Attacker can overwrite username/password of pending victim | Separate pending-signup or require OTP proof before overwrite |
| **Tampering** | Malicious upload / spoofed image extension | Anchored ext/MIME regex, 5 MB cap, magic bytes | Extension vs magic-byte mismatch allowed | Require exact ext/MIME/magic match + `memoryStorage()` |
| **Tampering** | Prompt injection into LLM explanation | Field allowlist, length cap, control-char strip, system prompt | No post-generation safety filter; `String(t)` on objects | Filter strings only + output safety blocklist + regression tests |
| **Repudiation** | Disputed admin catalog/role mutations | Admin not built yet | Zero audit log infrastructure | Build immutable `AdminAuditLog` in WS 13 |
| **Info Disclosure** | Historical committed `Backend/.env` & old OpenWeather key | Removed from HEAD; no live `.env` on disk | Recoverable in Git history (`bd8bfa8`) | Confirm rotation of all 4 credentials; optional coordinated `git filter-repo` |
| **Info Disclosure** | Internal env names / raw HF error messages | Global error handler hides 500 outside `development` | `ai.js:47-48` exposes 503 env text; `orchestrator.js` pushes raw errors to `warnings[]` | Return generic safe user messages; log raw errors server-side |
| **Info Disclosure** | Account / OTP status enumeration | Generic login `401` | `resend-otp` returns `500` on email fail only for existing unverified user; `verify-otp` leaks states | Normalize responses + dummy bcrypt compare |
| **Denial of Service** | Unbounded memory/DB growth or API quota drain | `authLimiter`, `aiLimiter`, 10 MB body limit | Unbounded `weatherCache` Map; no weather limiter; unbounded `checklist/item` & `/submit` arrays; `ai.js:16` file leak | Bounded LRU cache, weather limiter, array caps + `$slice`, `memoryStorage()` |
| **Elevation of Privilege** | Non-user token accessing user routes or mass assignment | `auth.js` checks `role === 'user'`; explicit field picking | Future `admin` routes not built yet | Strict `requireRole(...)` + Zod schemas + deny-by-default |
