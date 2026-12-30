# Authorization and RBAC

> **Status:** Current implementation uses exactly two account roles: user and admin.  
> **Last verified:** 30 December 2026.

## Middleware

The authorization implementation is in Backend/middleware/auth.js.

| Export | Behavior |
|---|---|
| auth / authenticate | Verifies Bearer JWT, HS256, issuer, audience, expiry, current account state, role, and token version. |
| optionalAuth | Resolves an optional authenticated user for routes that intentionally support both public and signed-in views. It does not create a guest account or session. |
| requireRole(...allowedRoles) | Denies access unless the authenticated account has an explicitly allowlisted role. |
| requireOwnership(getOwnerId) | Verifies resource ownership against req.user.id. |
| requireAdmin | Restricts the route to role admin. |

## Role rules

- The only valid account roles are user and admin.
- Registration always creates role user.
- Clients cannot grant themselves Admin access or modify role, account status, token version, or administrative permissions through ordinary profile operations.
- Admin accounts are created or managed through controlled Admin provisioning/governance workflows.
- There is no guest account role, guest session, Super Admin role, or separate Super Admin workspace.
- Unauthenticated public browsing is not an authorization role. Protected user data and the Admin workspace require authentication.

## Admin permissions

The Admin workspace uses governed permission checks for administrative capabilities such as user management, catalogue/content management, publishing, and audit operations.

Permission checks must:
- Use the current database-backed Admin identity and permission state.
- Deny by default when a required permission is absent or malformed.
- Validate permission identifiers against the central allowlist.
- Record administrative mutations in the audit trail.
- Never trust client-side visibility, a request-body role, or a stale JWT role as the sole authorization source.

## Ownership rules

Every personal-data endpoint must scope reads, updates, exports, and deletes to the authenticated account ID from req.user.id. A user ID supplied by the browser must never override the token-derived identity. Admin access to user records must be explicit, permission-checked, and audited.

## Verification

Backend authorization tests and Frontend/e2e/admin/admin-rbac.spec.js cover the role boundary. The E2E test verifies that a registered user receives HTTP 403 from protected Admin API routes and sees the restricted-access state, while an Admin can access the Admin workspace, CMS, and audit views.
