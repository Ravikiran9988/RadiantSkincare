# User Roles and Permissions

> **Status:** Current implementation verified against Backend/models/User1.js and Backend/middleware/auth.js.  
> **Last verified:** 30 December 2026.

## Role model

RadiantSkincare has exactly two authenticated application roles:

| Role identifier | Account type | Description |
|---|---|---|
| user | Registered User | Standard account for personal skincare/haircare profiles, assessments, routines, saved references, journal records, learning progress, and the authenticated AI Assistant. |
| admin | Admin | Administrative account with access to the Admin workspace, governed CMS operations, user/account management, and audit/governance controls. |

New registrations are assigned the user role by the backend. Client-supplied role or privilege fields are ignored. Only an authorized Admin provisioning/governance flow may grant or change the Admin role.

## Public visitors are not an application role

Unauthenticated visitors may browse designated public information and marketing pages. This does not create a guest account or session.

The application does not implement:
- Guest accounts or guest roles.
- Guest dashboards, guest trials, or temporary guest sessions.
- Guest-to-user conversion.
- A separate Super Admin role or Super Admin workspace.

## Permission matrix

| Capability | Public visitor | Registered User | Admin |
|---|:---:|:---:|:---:|
| View public landing, about, product-reference, ingredient, haircare, and learning pages | Yes | Yes | Yes |
| Register and sign in | Yes | Own account | Own account |
| Access personal dashboard and profiles | No | Own data | Own data |
| Run protected manual assessments and use personal plans | No | Own account | Own account |
| Access routines, shelf, patch tests, and journal | No | Own data | Own data |
| Access authenticated AI Assistant and history | No | Own account | Own account |
| Manage personal profile and preferences | No | Own account | Own account |
| Access Admin workspace and governance APIs | No | No | Yes |
| Manage users and account status | No | No | Yes, subject to governed permissions |
| Create, edit, publish, archive, and restore CMS/catalogue content | No | No | Yes, subject to governed permissions |
| View administrative audit records | No | No | Yes, according to audit permissions |

## Enforcement

- Backend role identifiers are allowlisted as user and admin in Backend/middleware/auth.js.
- Authentication verifies the JWT signature, algorithm, issuer, audience, expiry, and token version.
- The middleware reloads the current account role and status from the PostgreSQL-backed User1 model. It does not trust a role claim supplied only by the browser.
- requireRole denies access unless the authenticated role is explicitly allowlisted.
- requireAdmin enforces the admin role.
- User-owned routes must scope records to the authenticated account identifier from req.user.id. Client-supplied user IDs must not override ownership.
- Admin mutations must pass the corresponding governance permission checks and create the appropriate audit record.

## Authentication behavior

Registration and login do not require mandatory OTP verification. The OTP endpoints remain available for optional email verification and protected account workflows such as password recovery or email changes. Email-provider delivery must be verified in the target deployment.

## Verification

The Admin RBAC E2E tests verify that a normal registered user receives HTTP 403 from Admin APIs and is shown the restricted-access UI, while a provisioned Admin can enter the Admin console and access its operational, CMS, and audit views.

See:
- Backend/middleware/auth.js
- Backend/models/User1.js
- Backend/routes/admin.js
- Backend/routes/adminCms.js
- Frontend/e2e/admin/admin-rbac.spec.js
