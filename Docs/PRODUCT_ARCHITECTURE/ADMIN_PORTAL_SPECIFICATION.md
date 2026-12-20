# Admin Portal Specification

**Status:** Implemented & verified (`Backend/routes/admin.js`, `Backend/routes/adminCms.js`, `AdminConsole.jsx`, `SuperAdminConsole.jsx`)  
**Routes:** `/admin`, `/super-admin`

## Capabilities
- Separate RBAC-gated admin and super-admin workspaces enforcing backend `requireRole` + `requirePermission` checks.
- **User management:** search, inspect, suspend, reactivate (invalidating sessions where appropriate).
- **Super-admin governance:** admin provisioning, permission updates, role overview, global audit explorer, allowlisted settings management.
- **CMS & catalog:** content draft/review/publish lifecycle with versioning, product/ingredient management, challenges, achievements, analytics + formula-guarded CSV export, audit export.
- **Privacy protection:** passwords, OTPs, secrets, private journals, and raw AI provider keys are never exposed in responses or logs.
