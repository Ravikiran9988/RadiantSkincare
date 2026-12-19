# Authentication Specification

> **Status:** `CURRENT` (Task 01 implemented & unit-tested; live MongoDB/Resend `UNVERIFIED`) | **Last Verified:** 2026-12-19

## Implemented Auth Lifecycle (`CURRENT`)

1. **Registration (`POST /api/register`):** Validates `username` (2–80 chars), `EMAIL_REGEX` (≤ 160), password (`6`–`72` UTF-8 bytes). Always forces `role: 'user'` (ignores client privilege fields). Rejects verified duplicates (`400`) and pending unverified duplicates (`409 needsVerification`, zero silent overwrite). Hashes password & `crypto.randomInt(100000, 1000000)` OTP via `bcryptjs` (cost 10). Stores `Otp` (`purpose: 'email_verify'`, `expires: 300`). Sends email via Resend API (with placeholder guard & SMTP fallback). Rolls back `Otp` + new `User1` on delivery failure (`503`).
2. **OTP Verification (`POST /api/verify-otp`):** Validates `EMAIL_REGEX` & 6-digit `OTP_REGEX`. Atomically increments `Otp.attempts` via `findOneAndUpdate({ _id, attempts: { $lt: 5 } }, { $inc: { attempts: 1 } })` preventing concurrent brute-force races. Deletes OTP & returns `429` at 5 attempts. Marks `isVerified: true` on match.
3. **Resend OTP (`POST /api/resend-otp`):** Validates `EMAIL_REGEX`, enforces **60-second per-email cooldown** (`lastSentAt` → `429 retryAfterSeconds`), returns generic non-enumerating message for missing/verified/send-failure cases.
4. **Login (`POST /api/login`):** Fetches `.select('+password')`, runs dummy bcrypt compare on missing user (timing mitigation), returns `401 Invalid credentials`, `403` if suspended, `403 needsVerification` if unverified. Signs `HS256` JWT `{ id, role, tokenVersion }` with `iss` (`radiant-skincare`), `aud` (`radiant-skincare-app`), and `JWT_EXPIRES_IN` (`7d`).
5. **Logout (`POST /api/logout`):** Atomically increments `User1.tokenVersion`, revoking all issued JWTs immediately. Frontend calls `/api/logout` before clearing `localStorage`.
6. **Password Reset (`POST /api/forgot-password`, `POST /api/reset-password`):** Non-enumerating `200`, 60s cooldown, `purpose: 'password_reset'` hashed 6-digit OTP (5-min TTL, atomic 5-attempt cap), updates password hash, increments `tokenVersion` (revokes all sessions).
7. **Email Change (`POST /api/user/request-email-change`, `POST /api/user/verify-email-change`):** Requires `currentPassword`, stores `pendingEmail` (`select: false`), sends `purpose: 'email_change'` OTP to new email, atomically verifies, swaps email, increments `tokenVersion`, returns rotated JWT.
8. **Password Change (`PUT /api/user/change-password`):** Rate-limited (`authLimiter`), checks `currentPassword`, rejects identical password, `6`–`72` bytes, increments `tokenVersion`, returns fresh JWT for current device while revoking others.
9. **Profile, Preferences, Privacy & Onboarding:** `GET /api/user/me`, `PUT /api/user/update-profile` (username + validated preferences; blocks direct email swap & strips `role`), `PUT /api/user/privacy`, `PUT /api/user/onboarding` (complete or skip — optional!).
10. **Client Session (`api.js`, `PrivateRoute.jsx`):** Excludes `/resend-otp`, `/forgot-password`, `/reset-password`, `/change-password` from 401 session wipe. Dispatches `auth:expired` on 401 so active `PrivateRoute` immediately redirects to `/login` with clear expiry feedback and `state.from`.

## Remaining Future Enhancements (`PLANNED`)
- Optional `HttpOnly; Secure; SameSite=Lax` cookie + refresh token strategy (evaluate before WS 16 public launch).
- Account deletion & export endpoints (`RS-142`).
