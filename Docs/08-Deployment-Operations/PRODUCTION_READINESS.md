# Production Readiness Assessment

> **Status:** Code/CI baseline passed; **public production launch remains blocked by live-service and operations verification**.  
> **Last verified:** 1 January 2027 (`main` commit `4b79aa4`), with read-only Neon inspection.

This assessment separates implementation/CI evidence from external operational evidence. A green workflow or configured environment variable does not prove that a live third-party service is usable.

## Current readiness matrix

| Domain | Status | Current evidence / remaining gate |
|---|---|---|
| **Code and CI baseline** | <span style="color:green">Passed</span> | Backend 206/206 including PostgreSQL 16 integration (0 skipped); frontend 19/19; lint, catalogue, recommendation checks, production build, and production dependency audits passed on `4b79aa4`. |
| **Playwright E2E** | **Passed with flake** | 93 tests executed across desktop/tablet/mobile Chromium; 92 passed and one Admin CMS archive test passed on retry. Stabilize the flaky assertion. |
| **Neon PostgreSQL** | **Verified** | Migration, pooled/direct connectivity, read-only schema inventory, and catalog verification were run. 66 public tables = 65 Drizzle declarations + the generic `app_records` adapter table. |
| **Reference data** | **Verified** | 318 product references, 231 ingredients, 1,029 product/ingredient links, and the Learning Hub catalogue counts listed below. |
| **RAG ingestion** | **Verified** | Neon contains 676 knowledge records and 923 chunks; all chunks have populated `search_tsv` and `approved` status. Latest full re-index completed 1 January 2027. |
| **Production dependencies** | **Passed CI audit** | Backend and Frontend `npm audit --omit=dev` each reported 0 production dependency vulnerabilities. Development tooling advisories are outside this check and require separate review. |
| **Credentials and secrets** | **Blocker / unverified** | Historical backend secrets were previously present in Git history. Rotation and rejection of old credentials must be confirmed by the operator; repository cleanup alone is insufficient. |
| **Live email, AI, and weather** | **Unverified / blocker** | Live Resend/SMTP, Groq assistant, Hugging Face image inference, and OpenWeatherMap smoke tests have not been evidenced by the CI run or this repository/database audit. |
| **Privacy and legal** | **Partial** | Explicit opt-in image consent, private image handling, account export, and self-service deletion are implemented. Formal legal review remains pending. |
| **Accessibility** | **Automated coverage present; manual review pending** | Playwright checks landmarks, accessible names, modal focus, and responsive overflow; no claim of complete WCAG 2.2 AA conformance is made. |
| **Observability and recovery** | **Blocker / unverified** | Structured logs, request IDs, and PostgreSQL readiness behavior exist. External error tracking, alert delivery, Neon backup runbook, and a verified restore drill remain outstanding. |
| **Deployments** | **Configuration present; live state unverified** | Render blueprint uses `/ready` and `autoDeploy: false`; Vercel SPA/security configuration is in the repo. Actual live service commit, env values, CORS, and end-to-end smoke tests still need verification. |

## Latest automated evidence

At `main` commit `4b79aa438d51e3c172ba26d658289020c811b3a1` on 1 January 2027:

- [Backend and frontend CI run](https://github.com/Ravikiran9988/RadiantSkincare/actions/runs/53162734726): backend 206/206 (includes the full PostgreSQL 16 repository integration suite; 0 skipped), frontend 19/19, lint/catalog/recommender/build passed, and production-only dependency audits passed.
- [Playwright release gate](https://github.com/Ravikiran9988/RadiantSkincare/actions/runs/53162734850): 93 tests executed, 92 passed, one Admin CMS archive test was flaky and passed on retry.

CI uses disposable PostgreSQL infrastructure and CI-only credentials. It does not connect to or certify the production Neon, Render, or Vercel services.

## Verified Neon snapshot (1 January 2027)

The connected Neon project `radiant-skincare`, branch `main`, database `radiantskincare`, reported:

| Check | Verified result |
|---|---:|
| PostgreSQL version | 16 |
| Public base tables | 66 |
| Drizzle `pgTable` declarations | 65 |
| Additional compatibility table | `app_records` |
| Catalogue references | 318 |
| Ingredients | 231 |
| Product/ingredient links | 1,029 |
| RAG knowledge records | 676 |
| RAG chunks | 923 |
| RAG chunks with populated `search_tsv` | 923 |
| RAG chunks with `approved` status | 923 |
| Latest RAG full-reindex job | Completed |

The table-count difference is intentional: `app_records` is managed by `Backend/db/pgModel.js`, not by a Drizzle declaration. See [Database Schema Reference](../02-Architecture/DATABASE_SCHEMA_REFERENCE.md).

Learning Hub reference-data snapshot:
- 6 academies and 9 paths.
- 56 courses, 112 chapters, and 280 lessons.
- 56 quizzes, 12 flashcard decks, and 96 flashcards.
- 14 badge definitions.

## Neon and Render safe release procedure

The Render blueprint keeps `autoDeploy: false`, `buildCommand: npm ci`, `startCommand: node server.js`, and `healthCheckPath: /ready`. It does not run schema migrations or destructive resets at application startup.

Before serving a release that introduces schema or canonical seed changes:

1. Confirm `DATABASE_URL` is the pooled runtime connection and `DATABASE_URL_UNPOOLED` is the direct migration connection. Do not print connection strings or credentials.
2. Use the reviewed, repeatable release script from the repository root:

   ~~~bash
   cd Backend
   npm run db:release
   ~~~

   This runs migrations, reference-data seeding, routine-template seeding, Learning Hub seeding, and catalog-count verification.
3. Review the migration diff and seed behavior before applying them to a production database. The Learning Hub seed preserves learner activity records while reconciling canonical seeded curriculum definitions.
4. Confirm `GET /ready` returns HTTP 200 with PostgreSQL ready before promoting the release.
5. Run a staging smoke test before changing the live Render/Vercel release.

Do not run the full integration suite against production user data. CI already runs it against an isolated PostgreSQL 16 service.

## Go-live blockers

Before opening public registration, close or formally accept each of these with recorded evidence:

1. Rotate all historical credentials and verify old credentials fail.
2. Prove live email delivery and password-recovery emails arrive.
3. Prove Groq assistant requests and Hugging Face inference work with the configured production models; verify unavailable/unsupported model behavior.
4. Verify OpenWeatherMap responses and degraded mode.
5. Confirm deployed Vercel/Render commits, environment, CORS, proxy trust, and `/ready` health.
6. Verify Neon backups/PITR and complete a restore drill into a separate target.
7. Configure external error monitoring and alerts; test an alert.
8. Complete formal privacy, terms, and image-consent legal review.
9. Stabilize the one flaky Admin CMS Playwright test and complete manual accessibility/security review.

See the [Release Checklist](../07-Testing-Quality/RELEASE_CHECKLIST.md) and [CI/CD Guide](./CI_CD_GUIDE.md) for the execution gates.
