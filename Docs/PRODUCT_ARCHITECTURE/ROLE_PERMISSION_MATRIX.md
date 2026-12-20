# Role & Permission Matrix (3-Role Access Architecture)

> **Status:** `BLUEPRINT` (Prompt 3 implementation spec) | **Last Verified:** 2026-12-20

## 1. Orthogonal Account Model (Role ≠ Status ≠ Verification)

| Dimension | Proposed Values | Purpose |
|---|---|---|
| **`role`** | `guest` · `user` · `admin` | Top-level authorization boundary (existing `super_admin` maps to `admin` + elevated permission set in Prompt 3 migration) |
| **`accountStatus`** | `temporary` · `pending_verification` · `verified` · `suspended` | Lifecycle state checked on every authenticated request |
| **`verification`** | `verifiedAt`, `verifiedMethod` (`email_otp` / `cli_bootstrap`), `emailVerified` | Auditability of how the account was verified |

**Rule:** Never trust `role`, `userId`, or `accountStatus` supplied by the frontend. Always verify from PostgreSQL on every protected request.

## 2. Complete Permission Matrix

| Capability / Area | `guest` (temp session) | `user` (verified OTP) | `admin` (permission-gated) |
|---|---|---|---|
| Public landing, About, Skin/Hair overviews | Allow | Allow | Allow |
| Browse public Products (`132` refs) & Ingredients (`52`) | Allow | Allow | Allow |
| Read public Learning Hub articles & example routines | Allow | Allow | Allow |
| Limited stateless previews (e.g., Haircare quiz preview) | Allow | Allow | Allow |
| Personal Skin Analysis & photo upload | Deny (`401` / prompt sign-up) | Allow (own + consent) | Allow (own) / Monitor meta only |
| Personal Skin Profile, Hair Profile, Plans | Deny | CRUD own only | Read aggregate stats only |
| Routine Studio & completion logs | Deny | CRUD own only | Manage templates only |
| My Shelf & Patch Tests | Deny | CRUD own only | Deny access to private notes |
| Journal, Check-ins, Goals & Progress | Deny | CRUD own only | Deny private content |
| Learning bookmarks, quizzes & personal progress | Deny | CRUD own only | Manage courses/lessons (CMS) |
| Full AI Assistant w/ saved history & actions | Limited guest-chat only | Full own conversations | Configure prompts/safety |
| In-app Notifications & reminder prefs | Deny | CRUD own only | Broadcast system announcements |
| Profile, Data Export (`GET /api/user/export`), Account Delete | Deny | Own only | Cannot export others' private data |
| Admin Dashboard, Users, Guest Session Monitoring | Deny (`403`) | Deny (`403`) | Allow (permission-checked) |
| Roles/Permissions, CMS, Catalog, Ingredients, Audit Logs, Settings | Deny (`403`) | Deny (`403`) | Allow (explicit `adminPermissions[]`) |

## 3. Guest Session Security Specification (Prompt 3)

- **Creation:** `POST /api/guest/session` accepts `{ username }` (2–40 sanitized chars, rate-limited). Issues short-lived signed `HS256` JWT (`role: 'guest'`, `jti`, `exp: 24h`) backed by a row in `guest_sessions`.
- **Expiration & Cleanup:** Auto-expire after **24 hours** (configurable); cleanup job purges expired rows daily.
- **Isolation:** Guest sessions have **no** `userId` in personal tables — impossible to access any verified user's data.
- **Upgrade Path:** Guests may click "Create Verified Account" to register with email + OTP; guest session is invalidated cleanly.
