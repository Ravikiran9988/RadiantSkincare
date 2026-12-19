# Git Workflow

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## Branch Topology (Verified)

- `origin/main` (`01c0807`): Primary default integration branch on GitHub (includes PR #1 merge).
- `master` / `origin/master` / tag `v1.0.0` (`a8d8761`): Preserved original legacy V1 baseline snapshot & release. **Never delete or overwrite.**
- `feature/radiant-v2-functional-upgrade-v1-identity` (`173547e`): Current local active branch.

## Mandatory Git Safety Rules

1. **Always work on a feature branch** (e.g., `feat/<ws>-<short-name>`, `fix/<issue>`, `docs/<topic>`).
2. **Never commit directly to `main` or `master`.**
3. **Never force-push (`git push --force`)** to shared branches.
4. **Never delete tags or releases** (especially `v1.0.0`).
5. **Never auto-merge pull requests** without explicit review and passing checks.
6. **Never commit `.env` files, keys, uploads, `node_modules/`, `dist/`, or Python `venv/` directories.**

## Commit & PR Convention

- Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `security:`, `chore:`.
- Every PR description should cite:
  - Feature IDs (`RS-XXX`) / Workstream (`WS X`).
  - Summary of source changes and doc updates.
  - Exact verification commands run and pass/fail output.
  - Screenshots for UI changes (`390px`, `768px`, `1440px`).
