# Image Handling and Consent

> **Status:** `CURRENT` (validation & ephemeral AI handling) / `PLANNED` (consent UX & legacy purge) | **Last Verified:** 2026-12-19

## Upload Security Controls (`Backend/middleware/upload.js`)

- Allowed extensions: `/^\.(jpe?g|png|webp)$/i` (anchored).
- Allowed MIME types: `/^image\/(jpeg|jpg|png|webp)$/i` (anchored; note `image/jpg` is non-standard).
- Maximum file size: **`5 MB`** (`5 * 1024 * 1024` bytes).
- Filenames: randomized `skin-<timestamp>-<8-byte-hex><safeExt>` (never uses client filename).
- Magic-byte verification: JPEG (`FF D8 FF`), PNG (`89 50 4E 47 0D 0A 1A 0A`), WebP (`RIFF` + `WEBP`).
- No static serving: `/uploads` is **not** mounted via `express.static`.

## Ephemeral vs. Persisted Flows

| Route | Disk Persistence | Cleanup | Consent Checkbox |
|---|---|---|---|
| `POST /api/ai/analyze-skin` | Ephemeral (`Backend/uploads/`) | Deleted inside `finally` *(bug at `ai.js:16` leaks file on non-string `analysisType`)* | **Missing** (`PLANNED` `RS-015`) |
| `POST /api/submit` (legacy, unused by UI) | **Persisted permanently** | **None** — orphan files accumulate with no retrieval route | **Missing** |

## Planned Improvements (`PLANNED`)

1. Move `ai.js:16` validation inside `try/finally` so temp uploads can never leak.
2. Verify extension/MIME matches the detected magic bytes (block PNG bytes renamed `.jpg`).
3. Consider `multer.memoryStorage()` for ephemeral AI inference so photos never touch server disk!
4. Add explicit pre-upload consent checkbox explaining: *"Your photo is processed by our AI provider (Hugging Face) solely to generate non-diagnostic skincare observations and is immediately discarded afterward."*
5. Strip EXIF/GPS metadata if progress photos are ever stored (`RS-109`).
6. Deprecate or remove persistent disk writes in `/api/submit` (WS 1).
