# Coding Standards

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## JavaScript & Module Conventions

- **`Backend/`:** CommonJS (`require` / `module.exports`). Keep `require.main === module` guard in `server.js` so tests can import `createApp()`.
- **`Frontend/`:** ES modules (`import` / `export`, `"type": "module"`). Use explicit `.jsx`/`.js` extensions consistently in local imports where existing code does.
- **ESLint (`Frontend/eslint.config.js`):** Zero errors, zero warnings. `no-unused-vars` allows only `^[A-Z_]`. `scripts/**/*.js` runs under `globals.node`.

## React & UI Standards

- Use functional components and hooks; always clean up object URLs (`URL.revokeObjectURL`), event listeners, and timers in `useEffect` return functions.
- Always route API requests through `Frontend/src/services/api.js` (never raw `fetch('http://localhost:5000/...')` in components).
- Use `GlowIcon.jsx` for all icons — no emoji or Unicode symbols (`⚠️`, `✕`).
- Always use `<button>` or `<Link>` for interactive actions — never `<div onClick>` or `<img onClick>`.
- Always style with `tokens.css` variables & scoped CSS classes — avoid inline `style={{...}}` and hardcoded hex colors.
- Never hardcode catalog counts (`132`); import and read `catalogProducts.length`.
- Never swallow errors silently or lie about failed persistence; roll back optimistic UI on error.

## Backend & Security Standards

- Validate all request inputs (type, format, length caps, array caps, allowed enums) before touching Mongoose or external APIs.
- Always enforce `auth` (or `requireRole`) and scope queries to `req.user.id`.
- Always use `try / finally` for temporary file cleanup (prefer `multer.memoryStorage()` for ephemeral uploads).
- Always define explicit `timeout` on every `axios` external call.
- Never return stack traces, raw upstream provider errors, or env var names to clients.
- Guard Mongoose model definitions with `mongoose.models.<Name> || mongoose.model(...)`.

## Documentation Standards

- Label claims accurately (`CURRENT`, `PLANNED`, `PROPOSED`, `DEPRECATED`, `UNVERIFIED`).
- Update `FEATURE_STATUS.md`, `IMPLEMENTATION_TRACKER.md`, and `CHANGELOG.md` only after running verification commands.
