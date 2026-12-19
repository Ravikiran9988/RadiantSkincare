# Authorization and RBAC

> **Status:** `CURRENT` (authentication, role guards, Admin/Super-admin consoles, and delegated permissions implemented; live MongoDB verification remains `UNVERIFIED`) | **Last Verified:** 2026-12-20

## Implemented Middleware (`Backend/middleware/auth.js`)

| Export | Behavior |
|---|---|
| `auth` / `authenticate` | Verifies `Bearer <jwt>` (`HS256`, issuer, audience, expiry and token version). Rejects unauthenticated, invalid, expired, suspended, unverified, or unknown-role sessions. Loads the current role from MongoDB and sets `req.user = { id, role }`. |
| `requireRole(...allowedRoles)` | Denies by default; requires an authenticated user whose live role is in the allowlist. |
| `requireOwnership(getOwnerId)` | Compares the resource owner against `req.user.id`; client-supplied IDs do not override ownership. |
| `requireAdmin` | `requireRole('admin', 'super_admin')`. |
| `requireSuperAdmin` | `requireRole('super_admin')`. |

## Role rules

- New registrations always receive `role: 'user'`.
- Clients cannot assign or modify `role`, `isSuspended`, `isVerified`, `tokenVersion`, or delegated Admin permissions through ordinary profile endpoints.
- No doctor, clinic, hospital, consultation, or telehealth roles exist.
- Admin and Super-admin workspaces are separate and protected by backend authorization, not frontend visibility alone.

## Delegated Admin permissions

The permission registry lives in `Backend/services/admin/permissions.js`. Ordinary Admins can receive only allowlisted `admin.*` permissions; they cannot receive `superadmin.*` permissions.

`User1.adminPermissionsConfigured` distinguishes an intentional permission configuration from a legacy Admin record that predates delegated-permission management:

- New Admin accounts are created with `adminPermissionsConfigured: true`.
- Updating an Admin's permissions sets the flag to `true`.
- When the flag is `true`, the exact sanitized `adminPermissions` array is authoritative. An empty array means **no delegated Admin permissions**.
- When the flag is `false` or absent on a legacy account, the compatibility default permission set is used until a Super-admin explicitly configures that account.
- The authorization middleware loads `adminPermissionsConfigured` from the database on each permission check. It does not trust the frontend's displayed permissions.

The Super-admin permission update endpoint validates every submitted value against `ADMIN_PERMISSIONS`, records an audit event, and supports intentionally removing all Admin permissions.

## Verification boundaries

Unit and API tests cover role separation and explicit empty-permission handling. Production MongoDB behavior and live account data still require deployment-environment verification.
