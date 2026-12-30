# Authentication Specification

> **Status:** Implemented against PostgreSQL-backed account storage.  
> **Last verified:** 30 December 2026.

## Account model

- Registration creates a normal user account and assigns role user on the server.
- Registration returns an authenticated session; mandatory OTP verification is not required.
- The backend ignores client-supplied role and privilege fields.
- Passwords are stored as bcrypt hashes.
- Account suspension and token-version state are checked by authentication middleware.
- Admin accounts are provisioned through the controlled Admin bootstrap/governance process.

## Implemented lifecycle

1. **Registration — POST /api/register:** Validates username, email, and password; rejects duplicate accounts; hashes the password; sets role user; creates the account; and returns a signed JWT. Email verification is optional and does not block account creation or login.
2. **Login — POST /api/login:** Validates credentials and account state, then returns a signed HS256 JWT containing the account identity, current role, and token version.
3. **Logout — POST /api/logout:** Increments the stored token version so previously issued tokens are revoked.
4. **Optional email verification — POST /api/verify-otp and POST /api/resend-otp:** OTP verification remains available as an optional account email-verification flow. It is not a mandatory registration gate.
5. **Password recovery — POST /api/forgot-password and POST /api/reset-password:** Uses a short-lived, hashed OTP, non-enumerating responses, resend throttling, and an attempt limit. Completing a password reset revokes prior sessions.
6. **Email change — POST /api/user/request-email-change and POST /api/user/verify-email-change:** Requires re-authentication and verifies the new address before applying the change; the session token is rotated.
7. **Password change — PUT /api/user/change-password:** Requires the current password and revokes previous sessions when the password is changed.
8. **Profile, preferences, privacy, and onboarding:** Authenticated account operations cannot change the role or directly replace the verified email address.

## Token verification

Backend/middleware/auth.js verifies:
- Bearer token presence and structure.
- HS256 algorithm, configured JWT issuer and audience, and token expiry.
- String account identifier and allowlisted role.
- Current account existence, suspension status, and token version loaded from PostgreSQL.

The server-side account role is authoritative. The middleware does not trust role values stored only in the browser or submitted by a client.

## Rate limits and error handling

Sensitive authentication, password, email-change, and recovery routes are rate-limited. OTP flows enforce a short validity window, attempt limits, and resend cooldowns. Responses must not expose stack traces, passwords, tokens, OTP hashes, or database credentials.

## Deferred and environment-dependent work

- Live Resend or SMTP delivery has not been verified in the production environment.
- Optional cookie-based refresh-token architecture is not part of the current authentication contract.
- Formal privacy/legal review and operational backup/restore verification remain release requirements.

For role behavior, see USER_ROLES_AND_PERMISSIONS.md and AUTHORIZATION_AND_RBAC.md.
