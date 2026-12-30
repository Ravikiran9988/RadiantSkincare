# Image Handling and Consent

> **Status:** `CURRENT` (in-memory upload validation, opt-in consent, & UUID-compatible storage) | **Last Verified:** 2026-12-30 (Branch `feat/phase-3-production-reliability`)

## Upload Security Controls (`Backend/services/skin/imageValidationService.js`)

- Allowed extensions: `/^\.(jpe?g|png|webp)$/i` (anchored).
- Allowed MIME types: `/^image\/(jpeg|jpg|png|webp)$/i` (anchored; note `image/jpg` is non-standard).
- Maximum file size: **`5 MB`** (`5 * 1024 * 1024` bytes).
- Memory buffering: `multer.memoryStorage()` holds validated upload buffers in memory rather than writing unauthenticated temp files to `Backend/uploads/`.
- Magic-byte verification: JPEG (`FF D8 FF`), PNG (`89 50 4E 47 0D 0A 1A 0A`), WebP (`RIFF` + `WEBP`), plus extension/MIME/magic-byte agreement checks.
- No static serving: private skin images are never exposed via `express.static`.

## Ephemeral vs. Optional Retention (`Backend/services/skin/imageStorageService.js`)

| Flow | Storage Behavior | Cleanup & Access Control | Consent & Policy Links |
|---|---|---|---|
| `POST /api/ai/analyze-skin` (`SKIN_IMAGE_RETENTION_DAYS=0`, default) | Ephemeral in-memory only (`driver: ephemeral_discard`) | Buffer discarded after inference; `storageRef` remains `null` | Explicit opt-in checkbox required (`consentAccepted=true`, linking `/privacy` and `/terms`) |
| `POST /api/ai/analyze-skin` (`SKIN_IMAGE_RETENTION_DAYS > 0`) | `database` driver (`PrivateSkinImage` in PostgreSQL `app_records` scoped by owner `userId`) or `filesystem` when `SKIN_IMAGE_STORAGE_DIR` is configured; supports PostgreSQL UUIDv4 & legacy 24-hex IDs | Owner-scoped reads reject mismatched users; expiry enforced on read, cleaned via `purgeExpiredImages()`, and deleted on `DELETE /api/user/account` | Same opt-in consent + [`DataNotice.jsx`](../../Frontend/src/pages/DataNotice.jsx) (`/privacy`) disclosure |
| `POST /api/submit` (legacy compatibility route) | `imagePath: ''` (no local disk write) | No orphan files stored | Auth-gated compatibility endpoint |

## Remaining Legal / Ops Items

1. Complete formal legal counsel review of [`DataNotice.jsx`](../../Frontend/src/pages/DataNotice.jsx) (`/privacy`) and [`TermsOfService.jsx`](../../Frontend/src/pages/TermsOfService.jsx) (`/terms`) prior to public production launch.
2. Verify EXIF/metadata stripping if optional long-term private image retention is ever enabled in production (`SKIN_IMAGE_RETENTION_DAYS > 0`).
