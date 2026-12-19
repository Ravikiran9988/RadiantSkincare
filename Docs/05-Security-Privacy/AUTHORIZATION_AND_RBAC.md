# Authorization and RBAC

> **Status:** `CURRENT` (middleware foundation implemented & tested; admin UI deferred to WS 13 / Task 08) | **Last Verified:** 2026-12-19

## Implemented Middleware (`Backend/middleware/auth.js`)

| Export | Behavior |
|---|---|
| `auth` / `authenticate` | Verifies `Bearer <jwt>` (`HS256`, `issuer`, `audience`). Rejects missing/invalid/expired tokens (`401`), unrecognized roles (`403`), DB offline (`503`), missing user (`401`), suspended (`403`), unverified (`403`), or mismatched `tokenVersion` (`401`). Always loads `role` from MongoDB (`req.user = { id, role }`). |
| `requireRole(...allowedRoles)` | Reusable guard denying by default (`401` if unauthenticated, `403` if role missing, empty allowlist, or unauthorized). |
| `requireOwnership(getOwnerId)` | Verifies `String(getOwnerId(req)) === String(req.user.id)` (`403` on mismatch). |
| `requireAdmin` | `requireRole('admin', 'super_admin')`. |
| `requireSuperAdmin` | `requireRole('super_admin')`. |
| `ROLES` | `Object.freeze({ USER: 'user', ADMIN: 'admin', SUPER_ADMIN: 'super_admin' })`. |

## Role Rules

- New registrations **always** receive `role: 'user'` (`auth.js:244-251`).
- Clients cannot self-assign or modify `role`, `isSuspended`, `isVerified`, or `tokenVersion` via `/register` or `/update-profile`.
- Zero `doctor`, `clinic`, `hospital`, `consultation`, or `telehealth` roles exist.
- Admin dashboard/CMS and role-assignment endpoints belong to Task 08 / WS 13 (not yet built).
