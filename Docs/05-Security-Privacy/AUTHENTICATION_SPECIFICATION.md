# Authentication Specification

> **Status:** `CURRENT` / `PLANNED` | **Last Verified:** 2026-12-19

## Implemented Auth Lifecycle (`CURRENT`)

1. **Registration (`POST /api/register`):** Validates string types, non-empty `username`/`email`, `EMAIL_REGEX`, `password.length >= 6`. Hashes password & `crypto.randomInt(100000, 1000000)` OTP via `bcryptjs` (cost 10). Stores `User1` (`isVerified: false`) and `Otp` (`expires: 300`). Sends email via Resend API (SMTP fallback). Rolls back `Otp` (and new `User1`) on send failure (`503`).
2. **OTP Verification (`POST /api/verify-otp`):** Validates `EMAIL_REGEX` and 6-digit `OTP_REGEX`. Compares via `bcrypt.compare`. Max `5` attempts (`429`). Marks `isVerified: true` and deletes `Otp` docs on success.
3. **Resend OTP (`POST /api/resend-otp`):** Generates fresh hashed OTP for unverified users and sends via `sendEmail`. Returns generic message for missing/verified emails.
4. **Login (`POST /api/login`):** Fetches user with `.select('+password')`, verifies bcrypt hash, returns `401` on mismatch, `403` if unverified (Frontend offers **Verify Email / Resend OTP** button). Issues HS256 JWT `{ id, role: 'user' }`, `expiresIn: '7d'`.
5. **Profile & Password (`GET /api/user/me`, `PUT /api/user/update-profile`, `PUT /api/user/change-password`):** Requires `auth`. Blocks direct email change (`400`).
6. **Client Session (`Frontend/src/services/api.js`, `PrivateRoute.jsx`):** Stores `token`, `isLoggedIn`, `username` in `localStorage`. `PrivateRoute` checks `exp` claim; Axios interceptor clears storage on `401` (except auth endpoints — note `/resend-otp` omitted from `isAuthRoute`).

## Known Gaps & Planned Upgrades (`PLANNED`)

- Atomic `$inc` / `$lt: 5` check on `Otp.attempts` (close race condition).
- Add `authLimiter` on `PUT /api/user/change-password` + max password length (`<= 72` bytes note) + complexity guidance.
- Add per-email cooldown on `/api/resend-otp` and `EMAIL_REGEX` check.
- Prevent unauthenticated `/api/register` from overwriting an existing unverified account's password/username silently.
- Add forgot-password reset (`RS-010`) and email change OTP re-verification (`RS-011`).
- Evaluate migrating JWT storage from `localStorage` to `HttpOnly; Secure; SameSite=Lax` cookies + refresh tokens + revocation (`jti` / `tokenVersion`) to mitigate XSS token theft.
- Pin `algorithms: ['HS256']`, add `iss`/`aud`, require `JWT_SECRET.length >= 32`.
