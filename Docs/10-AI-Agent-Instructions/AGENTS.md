# Detailed AI Agent Operating Guide (`AGENTS.md`)

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19 | **Root Mirror:** [`/AGENTS.md`](../../AGENTS.md)

This guide governs every AI coding agent operating in the RadiantSkincare repository.

## Mandatory Session Startup Protocol

1. Read [`../00-Project-Brain/BRAIN.md`](../00-Project-Brain/BRAIN.md).
2. Read [`../00-Project-Brain/DOCUMENTATION_INDEX.md`](../00-Project-Brain/DOCUMENTATION_INDEX.md).
3. Load specs relevant to the task (`01-Product` through `09-Audit-Reports`).
4. Inspect live code in `Backend/` and `Frontend/` — treat source code as ground truth over stale comments or `README.md`.
5. Check [`FEATURE_STATUS.md`](../01-Product/FEATURE_STATUS.md) and [`IMPLEMENTATION_TRACKER.md`](../06-Development/IMPLEMENTATION_TRACKER.md).
6. Plan minimal, scoped edits matching [`MASTER_IMPLEMENTATION_RULES.md`](./MASTER_IMPLEMENTATION_RULES.md).

## Communication & Honesty Rules

- Distinguish `CURRENT`, `PLANNED`, `PROPOSED`, `DEPRECATED`, and `UNVERIFIED` clearly in every answer and document.
- Never claim live external integrations (MongoDB, Resend, HF Router, OpenWeatherMap) work unless actually tested against live credentials.
- Never fabricate test results, build outcomes, model accuracy, or confidence percentages.
- If a requirement contradicts [`PRODUCT_SCOPE.md`](../01-Product/PRODUCT_SCOPE.md) (e.g., asks for diagnosis, checkout, or doctor telehealth), pause and ask for explicit clarification.

## Task Execution & Hand-Off

Use [`TASK_EXECUTION_TEMPLATE.md`](./TASK_EXECUTION_TEMPLATE.md) when scoping workstream tasks, and follow [`DOCUMENTATION_MAINTENANCE.md`](./DOCUMENTATION_MAINTENANCE.md) before completing your PR.
