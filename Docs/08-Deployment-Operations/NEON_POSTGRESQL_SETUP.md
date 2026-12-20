# Neon PostgreSQL Setup & Operations Guide (RadiantSkincare)

> **Status:** `READY FOR SETUP` (requires user Neon account authentication & Render env configuration)  
> **Reference:** [Neon Docs](https://neon.com/docs) · [neondatabase/agent-skills](https://github.com/neondatabase/agent-skills)  
> **Database Engine:** Lakebase Postgres on Neon (accessed via `pg` + Drizzle ORM in JavaScript)

---

## 1. Install Neon CLI & Authenticate (Manual User Action)

Per Neon's official skill safety rules, **confirm before installing globally or running browser auth**:

```bash
# 1. Install Neon CLI
npm i -g neon

# 2. Authenticate in your browser (do not run unattended in CI)
neon login

# 3. Verify active profile (never paste API keys into chat/git)
neon profile list -o json
```

*(Alternatively, create a project directly at https://console.neon.tech and copy the pooled and direct connection strings.)*

---

## 2. Project & Branching Strategy

- **Project name:** `radiant-skincare` (dedicated project — never reuse another app's DB).
- **Region:** Pick the Neon region closest to your Render backend (supported AWS regions: `aws-us-east-1`, `aws-us-east-2`, `aws-eu-central-1`, `aws-ap-southeast-1`).
- **Branches:**
  - `main` → **Production** database (protected; migrations run only after branch verification)
  - `dev` → **Staging / local development** copy-on-write branch
  - `pr-<number>` → Optional ephemeral schema-migration test branch

---

## 3. Environment Variables (Pooled vs. Direct)

| Variable | Hostname Pattern | Where Used | Purpose |
|---|---|---|---|
| `DATABASE_URL` | `ep-***-pooler.<region>.aws.neon.tech/...?sslmode=require` | Render runtime, local Express app | **Pooled** connection for normal API traffic |
| `DATABASE_URL_UNPOOLED` | `ep-***.<region>.aws.neon.tech/...?sslmode=require` | Migration CLI (`drizzle-kit`), `pg_dump`, admin DDL | **Direct** non-pooled connection |

**Never:**
- Run schema migrations through the `-pooler` hostname.
- Commit `.env` files or paste connection strings in logs, PR descriptions, or frontend `VITE_*` variables.
- Connect the Vercel frontend directly to PostgreSQL.

Safe `Backend/.env.example` placeholder additions (to apply in PR 2 alongside the driver):
```env
DATABASE_URL=postgresql://USER:PASSWORD@ep-example-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
DATABASE_URL_UNPOOLED=postgresql://USER:PASSWORD@ep-example.us-east-2.aws.neon.tech/neondb?sslmode=require
PG_POOL_MAX=10
```

---

## 4. Migration, Seed & Reset Commands (Target PR 2 Contract)

```bash
# Generate version-controlled SQL migration from Drizzle JS schema
cd Backend && npx drizzle-kit generate

# Apply migrations (MUST use DATABASE_URL_UNPOOLED direct connection)
DATABASE_URL="$DATABASE_URL_UNPOOLED" npx drizzle-kit migrate

# Check / inspect database schema health via Neon CLI
neon inspect db table-sizes
neon inspect db unused-indexes

# Seed verified non-branded catalog & ingredient reference data (idempotent)
node scripts/seedReferenceData.js
```

> **Development Reset:** Only reset a non-production `dev` branch via `neon branches reset dev --parent` or targeted test schema truncation. Never run destructive resets against `main`.

---

## 5. GitHub Actions CI (PostgreSQL 16 Service — No Prod Secrets)

In PR 6, replace `mongo:7` in `.github/workflows/ci.yml` with:

```yaml
services:
  postgres:
    image: postgres:16
    env:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ci_only_password
      POSTGRES_DB: radiant_skincare_test
    ports:
      - 5432:5432
    options: >-
      --health-cmd "pg_isready -U postgres -d radiant_skincare_test"
      --health-interval 10s
      --health-timeout 5s
      --health-retries 10
```

Run `drizzle-kit migrate` against the ephemeral CI DB, then `npm test`.

---

## 6. Render Deployment Configuration

1. In Render **Environment** for `radiant-skincare-api`, add:
   - `DATABASE_URL` (pooled Neon URL)
   - `DATABASE_URL_UNPOOLED` (direct Neon URL)
2. Ensure `/ready` executes a lightweight `SELECT 1` probe with a short timeout and returns **`503`** if PostgreSQL is unreachable (keep `/health` as lightweight process liveness).
3. Close the `pg.Pool` cleanly in `shutdown()` on `SIGINT` / `SIGTERM`.
4. Run migrations against `DATABASE_URL_UNPOOLED` before switching live traffic to the new release.

---

## 7. Backup, Recovery & Rollback

- **Point-in-Time Restore:** Neon provides instant branch restore within the retained history window — use a restore branch to inspect/recover data without overwriting `main`.
- **Logical Export:** Always run `pg_dump` using the **direct** `DATABASE_URL_UNPOOLED` connection.
- **Migration Rollback:** Until PostgreSQL production smoke tests pass, keep the previous Render deployment commit and MongoDB Atlas cluster untouched (do **not** drop MongoDB automatically).
- **Free Plan Limits Note:** If a Neon Free project exceeds CU-hours or network transfer, computes suspend (`SQLSTATE 53000` / HTTP `402`); review query egress patterns (avoid `SELECT *`, paginate lists, index FKs) before scaling.
