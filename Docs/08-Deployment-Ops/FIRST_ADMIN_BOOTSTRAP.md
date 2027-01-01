# RadiantSkincare — First-Admin One-Time Bootstrap Runbook

> **Script:** [`Backend/scripts/bootstrapFirstAdmin.js`](file:///c:/Users/ADMIN/Desktop/Radiant%20Skincare/Backend/scripts/bootstrapFirstAdmin.js) (`npm run admin:bootstrap`)  
> **Two-role model:** Only `user` and `admin`. Normal Sign Up always assigns `role = 'user'`. Zero public bootstrap APIs or frontend Admin registration buttons exist.

---

## 1. Prerequisites

1. Register the owner account normally through the Sign Up page (e.g., `medicharlaravikiran88@gmail.com`). No OTP is mandatory for registration.
2. Ensure canonical PostgreSQL migrations (`0000`–`0006`, plus `0007` when ready) have already been applied.
3. Have `DATABASE_URL` configured securely in your backend environment (never commit `.env` or print credentials).

---

## 2. One-Time Promotion Command

*(Do NOT run against production without explicit operator approval.)*

**Windows PowerShell:**
```powershell
cd Backend
$env:INITIAL_ADMIN_EMAIL="medicharlaravikiran88@gmail.com"
npm run admin:bootstrap
```

**macOS / Linux / Render Shell:**
```bash
cd Backend
INITIAL_ADMIN_EMAIL="medicharlaravikiran88@gmail.com" npm run admin:bootstrap
```

### What the Script Guarantees
- **No password handling / no account creation:** Fails cleanly if the email is not already registered in `users`.
- **One-time permanent lock:** Writes `PlatformSetting` key `initial_admin_bootstrap_completed`.
- **Duplicate-admin guard:** Refuses to run if any other `role = 'admin'` account already exists.
- **Forced re-authentication:** Increments `token_version` so pre-promotion `role = 'user'` JWTs are revoked immediately (`401`) until the user signs in again.
- **Post-write verification:** Re-reads the promoted user directly from PostgreSQL `users` to verify `role = 'admin'`, full `adminPermissions`, and incremented `token_version`.
- **Audit trail:** Writes `admin.initial_bootstrapped` with `idempotencyKey = 'initial-admin-bootstrap-v1'` into `AuditLog`.
- **Idempotency:** Re-running with the *same* `INITIAL_ADMIN_EMAIL` returns `status: "already_bootstrapped"` without duplicating audit rows or revoking sessions. Re-running with *any other email* fails immediately.

---

## 3. Post-Promotion Verification

1. **Sign out** and **sign in again** with `medicharlaravikiran88@gmail.com`.
2. Open **`/admin`** (or account menu → **Admin Console**) and verify permissions load via `GET /api/admin/me/permissions`.
3. Optional read-only PostgreSQL verification query:
   ```sql
   SELECT id, email, role, is_verified, token_version, jsonb_array_length(admin_permissions) AS perm_count
   FROM users
   WHERE lower(email) = lower('medicharlaravikiran88@gmail.com');

   SELECT data->>'key' AS key, data->'value' AS value
   FROM app_records
   WHERE model_name = 'PlatformSetting' AND data->>'key' = 'initial_admin_bootstrap_completed';
   ```
4. Manage all future Admins solely inside the protected Admin Console (`/admin`).

---

## 4. Recovery Procedure (Initial Admin Lockout)

If the initial Admin ever loses access (e.g., forgotten password):
1. Use the standard **Forgot Password** OTP flow (`/forgot-password`) first.
2. If email delivery is unavailable, an authorized infrastructure operator with direct Neon PostgreSQL access can inspect `users` and either assist a password reset after verifying identity or restore access via a verified second governance Admin provisioned inside `/admin`.
3. Never delete the `initial_admin_bootstrap_completed` lock or re-enable bootstrap casually without recording and auditing the operator change.
