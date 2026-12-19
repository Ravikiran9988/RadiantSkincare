# User Roles and Permissions

> **Status:** `CURRENT` (Guest & User) / `PLANNED` (Admin & Super Admin) | **Last Verified:** 2026-12-19

## Role Definitions

| Role | Identifier | Label | Description |
|---|---|---|---|
| **Guest** | *(unauthenticated)* | `CURRENT` | Public visitor browsing landing page, about page, and non-branded product catalog. |
| **Registered User** | `role: 'user'` | `CURRENT` | Verified account owner with JWT access to AI screening, dashboard, routines, history, weather proxy, and profile. |
| **Admin** | `role: 'admin'` | `PLANNED` | Content & catalog curator managing products, ingredients, tips, and user support without role-grant privileges. |
| **Super Admin** | `role: 'super_admin'` | `PLANNED` | Platform owner managing admin roles, AI model registry/kill-switch, feature flags, audit logs, and security policies. |

> **Excluded Roles (`DEPRECATED`):** `doctor` and clinic/staff roles are permanently excluded from RadiantSkincare product scope. `Backend/middleware/auth.js:20-22` rejects any non-`'user'` role token with `403`.

## Permission Matrix

| Capability | Guest | User (`user`) | Admin (`admin`) | Super Admin (`super_admin`) |
|---|:---:|:---:|:---:|:---:|
| View `/` landing, `/about`, `/products`, ingredient guide | ✅ | ✅ | ✅ | ✅ |
| Register, verify OTP, resend OTP, login | ✅ | — | — | — |
| Access `/ai-consultation`, `POST /api/ai/*` | ❌ (redirect `/login`) | ✅ | ✅ | ✅ |
| Access `/dashboard`, routines, screening history, weather | ❌ (redirect `/login`) | ✅ (own data) | ✅ (own data) | ✅ (own data) |
| View/update profile & change password | ❌ | ✅ (own data) | ✅ (own data) | ✅ (own data) |
| Export/delete own account & data (`PLANNED`) | ❌ | ✅ | ✅ | ✅ |
| Create/edit/archive catalog products & ingredients (`PLANNED`) | ❌ | ❌ | ✅ | ✅ |
| Create/edit articles, tips & beginner essentials (`PLANNED`) | ❌ | ❌ | ✅ | ✅ |
| View user directory & suspend accounts (`PLANNED`) | ❌ | ❌ | ✅ | ✅ |
| Grant/revoke `admin` role (`PLANNED`) | ❌ | ❌ | ❌ | ✅ |
| View immutable audit logs (`PLANNED`) | ❌ | ❌ | Read-only (proposed) | ✅ |
| Configure AI models, prompts, kill-switch & flags (`PLANNED`) | ❌ | ❌ | ❌ | ✅ |

## Ownership Rules

- Every user-owned endpoint (`dashboardRoutes.js`, `routine.js`, `submission.js`, `auth.js` `/user/*`) scopes MongoDB queries strictly to `req.user.id` extracted from the verified JWT — never from client-supplied `userId` in `req.body` or `req.params`.
- Planned admin endpoints (`/api/admin/*`) must use dedicated `requireRole('admin', 'super_admin')` middleware and write an audit log entry on every mutating call.
