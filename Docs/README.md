# RadiantSkincare Documentation Ecosystem

> **Tagline:** Understand your skin. Care for your hair. Build your beauty routine.  
> **Repository:** `https://github.com/Ravikiran9988/RadiantSkincare`  
> **Baseline Audited:** Commit `173547e` on `feature/radiant-v2-functional-upgrade-v1-identity` (`origin/main` at `01c0807`, legacy V1 tag `v1.0.0` at `a8d8761`)  
> **Audit Date:** 2026-12-19

This `Docs/` directory is the **permanent single source of truth** for RadiantSkincare product scope, system architecture, V1 design system, AI intelligence, security/privacy, engineering workflow, testing, deployment, audits, and AI-agent rules.

## Start Here

1. **[00-Project-Brain/BRAIN.md](./00-Project-Brain/BRAIN.md)** — Central entry point and mandatory reading checklist for all engineers and coding agents.
2. **[00-Project-Brain/DOCUMENTATION_INDEX.md](./00-Project-Brain/DOCUMENTATION_INDEX.md)** — Full catalog of every document (including retained baseline docs).
3. **[10-AI-Agent-Instructions/MASTER_IMPLEMENTATION_RULES.md](./10-AI-Agent-Instructions/MASTER_IMPLEMENTATION_RULES.md)** — Non-negotiable engineering, security, brand, and git rules.

## Status Labels Used Across All Docs

| Label | Meaning |
|---|---|
| `CURRENT` | Verified in existing repository source code as of `2026-12-19` |
| `PLANNED` | Approved future functionality in the 17-workstream roadmap |
| `PROPOSED` | Architectural or product recommendation awaiting explicit approval |
| `DEPRECATED` | Legacy functionality removed from current product scope (retained only in Git history/tag `v1.0.0`) |
| `UNVERIFIED` | Could not be confirmed against live external services, databases, or runtime credentials |

## Documentation Areas

| Area | Directory | Purpose |
|---|---|---|
| 00 | [`00-Project-Brain/`](./00-Project-Brain/) | Central index, vision, context, glossary, master entry point |
| 01 | [`01-Product/`](./01-Product/) | PRD, 150-feature backlog (`RS-001`–`RS-150`), live status matrix, roles, journeys, stories, acceptance criteria, NFRs |
| 02 | [`02-Architecture/`](./02-Architecture/) | System, frontend, backend, database, API, AI, integrations, Mermaid data-flow diagrams |
| 03 | [`03-Design-System/`](./03-Design-System/) | V1 design tokens, brand guidelines, UI/UX, component inventory, responsiveness, accessibility, navigation |
| 04 | [`04-AI-Intelligence/`](./04-AI-Intelligence/) | AI overview, model registry, skin assessment spec, recommendation rules, reliability, prompting, future assistant |
| 05 | [`05-Security-Privacy/`](./05-Security-Privacy/) | Security posture, auth, RBAC, privacy policy, image consent, retention/deletion, threat model, checklist |
| 06 | [`06-Development/`](./06-Development/) | Setup, coding standards, git workflow, env config, 17-workstream roadmap, tracker, tech debt, ADRs, changelog |
| 07 | [`07-Testing-Quality/`](./07-Testing-Quality/) | Testing strategy, test cases, API/frontend/backend/AI/performance plans, release checklist |
| 08 | [`08-Deployment-Operations/`](./08-Deployment-Operations/) | Deployment guide, production readiness, CI/CD, monitoring, backup/recovery, troubleshooting |
| 09 | [`09-Audit-Reports/`](./09-Audit-Reports/) | Complete current-state engineering, security, design, AI, database, API, and testing audits |
| 10 | [`10-AI-Agent-Instructions/`](./10-AI-Agent-Instructions/) | Agent workflow, master rules, execution template, maintenance rules, prompt catalog |

## Retained Historical & Design Baseline Documents

- [`DESIGN.md`](./DESIGN.md) — Retained V1 design specification created during visual refinement (drift tracked in [`09-Audit-Reports/DESIGN_AUDIT.md`](./09-Audit-Reports/DESIGN_AUDIT.md)).
- [`ARCHITECTURE_AUDIT.md`](./ARCHITECTURE_AUDIT.md) — Historical `2026-12-18` pre-upgrade V1 (`a8d8761`) vs V2 reference (`7bd718a`) snapshot.
- [`SECURITY_AUDIT.md`](./SECURITY_AUDIT.md) — Historical `2026-12-18` pre-upgrade security snapshot.
