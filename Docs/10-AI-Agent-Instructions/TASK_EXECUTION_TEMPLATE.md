# Task Execution Template

> **Status:** `CURRENT` | Copy this template when executing any Workstream (`WS 1`–`WS 16`).

```markdown
## Task: [WS X] — <Short Title>
- **Feature IDs:** RS-XXX, RS-YYY
- **Branch:** feat/wsX-<short-name>

### 1. Context Read
- [ ] `Docs/00-Project-Brain/BRAIN.md`
- [ ] `Docs/01-Product/FEATURE_STATUS.md`
- [ ] `Docs/06-Development/IMPLEMENTATION_TRACKER.md`
- [ ] Relevant specs: <list links>

### 2. Source Audit Summary
- Files inspected: <list exact paths>
- Existing behavior & defects found: <facts only>

### 3. Scoped Implementation Plan
- Backend changes: ...
- Frontend changes: ...
- Database changes (backward-compatible?): ...
- Security/a11y considerations: ...

### 4. Verification Commands Executed
- [ ] `Backend`: `npm test` -> <exit code / summary>
- [ ] `Frontend`: `npm run lint` -> <exit code / summary>
- [ ] `Frontend`: `npm run build` -> <exit code / summary>
- [ ] `Frontend`: `node scripts/validateProducts.js` -> <exit code / summary>
- [ ] `Frontend`: `node scripts/testRecommender.js` -> <exit code / summary>

### 5. Documentation Updated (Post-Verification Only)
- [ ] `FEATURE_STATUS.md`
- [ ] `IMPLEMENTATION_TRACKER.md`
- [ ] `TECHNICAL_DEBT.md` (if debt closed/added)
- [ ] `API_ENDPOINT_REFERENCE.md` / `DATABASE_SCHEMA_REFERENCE.md` (if changed)
- [ ] `CHANGELOG.md`

### 6. Unverified Items / Remaining Risks
- <explicitly list anything requiring live credentials or manual QA>
```
