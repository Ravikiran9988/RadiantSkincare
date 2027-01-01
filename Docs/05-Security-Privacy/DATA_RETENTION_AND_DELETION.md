# Data Retention and Deletion

> **Status:** Current implementation notes and operational verification requirements.  
> **Last verified:** 1 January 2027.

This document replaces the earlier MongoDB-era proposal. Use the live PostgreSQL schema, routes, and the image-handling service as the implementation source of truth.

## Current data handling

| Data type | Current implementation | Operational requirement |
|---|---|---|
| Account identity | Canonical `users` table in Neon PostgreSQL; password hashes are stored, not plaintext passwords | Retain only what is required to provide the account and service; verify account deletion in staging |
| OTP verification/recovery | `otp_verifications` table; hashed value, purpose, expiry, attempt count, resend timestamp | Expired codes must be rejected by application logic; verify expiry and attempt-limit tests after auth changes |
| Skin-analysis uploads | In-memory upload validation; default `SKIN_IMAGE_RETENTION_DAYS=0` discards the upload after inference | Confirm the deployed environment retains the zero-day default and does not persist image buffers |
| Optional private image retention | When explicitly enabled, private database/filesystem storage is owner-scoped and expiry-aware | Do not enable without explicit consent, storage-access review, expiry cleanup, and metadata/EXIF review |
| User-owned domain data | PostgreSQL relational tables and generic compatibility records; ownership is enforced by the authenticated account ID | Verify cascades and compatibility-record cleanup whenever a new user-owned model is added |
| Admin and governance activity | Admin audit tables and CMS version history | Define and verify an operational retention/access policy before public launch |
| Assistant knowledge | Public/approved knowledge records and chunks only | Never ingest private journal entries, skin photos, patch-test notes, or another user's account context |

## Account export and deletion

The application includes authenticated account data export and self-service account deletion flows. The account deletion endpoint requires password confirmation and protects the last active Admin. The PostgreSQL-backed account lifecycle and privacy behavior are covered by backend regression tests.

When adding a new user-owned table or storage type:
1. Add it to the account export contract where appropriate.
2. Add owner-scoped deletion/cascade handling.
3. Add tests proving one user's deletion does not affect another user's data.
4. Include retained media, audit, and legally required records in the policy review rather than assuming every row follows the same lifecycle.

## Skin image retention configuration

Relevant backend variables:

- `SKIN_IMAGE_RETENTION_DAYS=0` — default immediate discard after inference.
- `SKIN_IMAGE_STORAGE_DRIVER` — private persistence driver when retention is enabled.
- `SKIN_IMAGE_STORAGE_DIR` — optional private filesystem root when filesystem storage is selected.

The Render blueprint currently sets `SKIN_IMAGE_RETENTION_DAYS: 0`. Although the storage driver variable is configured for database storage, the zero-day retention policy means the effective image flow is ephemeral discard. Verify the effective value from the deployed `/ready` response and service configuration; never expose image content through a public static path.

See [Image Handling and Consent](./IMAGE_HANDLING_AND_CONSENT.md) for upload validation, explicit consent, storage isolation, and remaining legal/metadata review.
