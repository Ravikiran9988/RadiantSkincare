# Backup and Recovery (`PLANNED`)

> **Status:** `PLANNED` (no automated backups configured in repo) | **Last Verified:** 2026-12-19

## Target Strategy

- **MongoDB Atlas Backups:** Enable continuous/daily automated snapshots with point-in-time recovery (PITR) and encrypted storage.
- **Self-Hosted Fallback:** Scheduled `mongodump --archive --gzip` to encrypted off-host object storage (7 daily / 4 weekly / 3 monthly retention).
- **Recovery Objectives (Initial Targets):**
  - **RPO:** ≤ 24 hours (daily snapshots) or ≤ 1 hour with PITR.
  - **RTO:** ≤ 2 hours.
- **Restore Drills:** Quarterly restore test into a staging database verifying `User1`, `Routine`, `UserSubmission`, and TTL indexes (`Otp`).
- **Application Rollback:** Redeploy previous immutable build/commit; ensure database schema migrations are backward-compatible (additive fields first, destructive drops only in follow-up releases).
- **Code & Legacy Snapshot:** GitHub tag `v1.0.0` (`a8d8761`) preserves original V1 baseline permanently.
