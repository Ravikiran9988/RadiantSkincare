# Documentation Maintenance Guide

> **Status:** `CURRENT` | **Last Verified:** 2026-12-19

## When to Update Which Document

| Change Made | Required Documentation Updates |
|---|---|
| Added/modified/removed API endpoint | `02-Architecture/API_ENDPOINT_REFERENCE.md`, `07-Testing-Quality/API_TESTING.md`, `01-Product/FEATURE_STATUS.md` |
| Changed Mongoose schema / index | `02-Architecture/DATABASE_ARCHITECTURE.md`, `02-Architecture/DATABASE_SCHEMA_REFERENCE.md` |
| Added/changed env var | `Backend/.env.example` or `Frontend/.env.example`, `06-Development/ENVIRONMENT_CONFIGURATION.md` |
| Changed AI model / prompt / rules | `04-AI-Intelligence/MODEL_REGISTRY.md`, `AI_RECOMMENDATION_RULES.md`, `PROMPT_ENGINEERING_GUIDELINES.md` |
| Changed CSS tokens / components / nav | `03-Design-System/COLOR_TYPOGRAPHY_SPACING.md`, `COMPONENT_INVENTORY.md`, `NAVIGATION_STRUCTURE.md` |
| Fixed security bug or dep CVE | `05-Security-Privacy/SECURITY_OVERVIEW.md`, `09-Audit-Reports/SECURITY_AUDIT.md`, `06-Development/TECHNICAL_DEBT.md` |
| Completed workstream / feature | `01-Product/FEATURE_STATUS.md`, `06-Development/IMPLEMENTATION_TRACKER.md`, `06-Development/CHANGELOG.md` |
| Made major architectural choice | Add ADR to `06-Development/DECISIONS_AND_ADRS.md` |

## Quality Gate Before Merging Docs

1. Zero empty placeholder files.
2. Accurate labels (`CURRENT` vs `PLANNED` vs `UNVERIFIED` vs `DEPRECATED`).
3. Zero broken relative Markdown links.
4. Zero duplicate/conflicting feature IDs (`RS-001`–`RS-150`).
5. Zero committed secrets, keys, passwords, or private emails.
6. Retained baseline files (`Docs/DESIGN.md`, `Docs/ARCHITECTURE_AUDIT.md`, `Docs/SECURITY_AUDIT.md`) are left clearly marked as historical/baseline references rather than silently deleted or mislabeled.
