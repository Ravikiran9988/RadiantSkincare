-- Canonical PostgreSQL identity cutover.
-- The users table is the single account/identity source of truth. User1's
-- non-authentication fields are retained in users.legacy_profile so existing
-- Mongoose-compatible route contracts can be migrated without losing data.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS legacy_profile jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Normalize any pre-existing rows in the relational identity table before
-- importing compatibility records and enforce case-insensitive email uniqueness.
UPDATE users SET email = lower(trim(email));

DO $
BEGIN
  IF EXISTS (
    SELECT lower(email) FROM users GROUP BY lower(email) HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Canonical user migration stopped: duplicate normalized emails already exist in users.';
  END IF;
END $;

DO $
BEGIN
  IF EXISTS (
    SELECT 1
    FROM app_records
    WHERE model_name = 'User1'
      AND record_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  ) THEN
    RAISE EXCEPTION 'Canonical user migration stopped: User1 contains non-UUID IDs. Resolve these IDs and their owner references before retrying.';
  END IF;

  IF EXISTS (
    SELECT lower(trim(data->>'email'))
    FROM app_records
    WHERE model_name = 'User1'
      AND NULLIF(trim(data->>'email'), '') IS NOT NULL
    GROUP BY lower(trim(data->>'email'))
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Canonical user migration stopped: duplicate normalized User1 emails exist. Resolve duplicate accounts before retrying.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM app_records
    WHERE model_name = 'User1'
      AND (
        NULLIF(trim(data->>'email'), '') IS NULL
        OR COALESCE(NULLIF(data->>'password', ''), NULLIF(data->>'passwordHash', '')) IS NULL
      )
  ) THEN
    RAISE EXCEPTION 'Canonical user migration stopped: a User1 account is missing email or password hash.';
  END IF;
END $$;

INSERT INTO users (
  id, username, email, password_hash, role, admin_permissions,
  is_verified, token_version, pending_email, suspended_at,
  suspension_reason, last_login_at, onboarding, preferences, privacy,
  legacy_profile, created_at, updated_at
)
SELECT
  record_id::uuid,
  left(COALESCE(NULLIF(trim(data->>'username'), ''), split_part(lower(trim(data->>'email')), '@', 1)), 80),
  lower(trim(data->>'email')),
  COALESCE(NULLIF(data->>'password', ''), NULLIF(data->>'passwordHash', '')),
  CASE WHEN data->>'role' = 'admin' THEN 'admin' ELSE 'user' END,
  CASE WHEN jsonb_typeof(data->'adminPermissions') = 'array' THEN data->'adminPermissions' ELSE '[]'::jsonb END,
  COALESCE((data->>'isVerified')::boolean, false),
  GREATEST(COALESCE(NULLIF(data->>'tokenVersion', '')::integer, 0), 0),
  NULLIF(data->>'pendingEmail', ''),
  CASE
    WHEN NULLIF(data->>'suspendedAt', '') IS NOT NULL THEN (data->>'suspendedAt')::timestamptz
    WHEN COALESCE((data->>'isSuspended')::boolean, false) THEN now()
    ELSE NULL
  END,
  NULLIF(data->>'suspensionReason', ''),
  NULLIF(data->>'lastLoginAt', '')::timestamptz,
  COALESCE(data->'onboarding', '{"completed":false,"skipped":false,"completedAt":null}'::jsonb),
  COALESCE(data->'preferences', '{"displayName":"","focusAreas":[],"routineComplexity":"balanced","fragrancePreference":"no_preference","budgetRange":"any","climatePreference":""}'::jsonb),
  COALESCE(data->'privacy', '{"aiConsentAcknowledged":false,"marketingEmails":false,"productUpdates":false}'::jsonb),
  data - ARRAY[
    '_id','id','username','email','password','passwordHash','role','adminPermissions',
    'isVerified','tokenVersion','pendingEmail','isSuspended','suspendedAt',
    'suspensionReason','lastLoginAt','onboarding','preferences','privacy',
    'createdAt','updatedAt'
  ]::text[],
  COALESCE(NULLIF(data->>'createdAt', '')::timestamptz, created_at, now()),
  COALESCE(NULLIF(data->>'updatedAt', '')::timestamptz, updated_at, now())
FROM app_records
WHERE model_name = 'User1'
ON CONFLICT (id) DO UPDATE SET
  username = EXCLUDED.username,
  email = EXCLUDED.email,
  password_hash = EXCLUDED.password_hash,
  role = EXCLUDED.role,
  admin_permissions = EXCLUDED.admin_permissions,
  is_verified = EXCLUDED.is_verified,
  token_version = EXCLUDED.token_version,
  pending_email = EXCLUDED.pending_email,
  suspended_at = EXCLUDED.suspended_at,
  suspension_reason = EXCLUDED.suspension_reason,
  last_login_at = EXCLUDED.last_login_at,
  onboarding = EXCLUDED.onboarding,
  preferences = EXCLUDED.preferences,
  privacy = EXCLUDED.privacy,
  legacy_profile = EXCLUDED.legacy_profile,
  updated_at = EXCLUDED.updated_at;

-- Move OTP state into its normalized PostgreSQL table as part of the same
-- authentication cutover. Passwords and OTP hashes remain one-way hashes.
DO $
BEGIN
  IF EXISTS (
    SELECT 1 FROM app_records
    WHERE model_name = 'Otp'
      AND record_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_role_user_admin_check'
  ) THEN
    ALTER TABLE users
      ADD CONSTRAINT users_role_user_admin_check CHECK (role IN ('user', 'admin'));
  END IF;
END $$;

DROP INDEX IF EXISTS users_email_lower_idx;
CREATE UNIQUE INDEX IF NOT EXISTS users_email_normalized_unique_idx ON users (lower(email));

  ) THEN
    RAISE EXCEPTION 'Canonical OTP migration stopped: Otp contains non-UUID IDs.';
  END IF;
END $;

UPDATE otp_verifications SET email = lower(trim(email));
DELETE FROM otp_verifications WHERE expires_at <= now();

DO $
BEGIN
  IF EXISTS (
    SELECT lower(trim(email)), purpose
    FROM otp_verifications
    GROUP BY lower(trim(email)), purpose
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Canonical OTP migration stopped: duplicate normalized OTP rows exist.';
  END IF;
END $;

CREATE UNIQUE INDEX IF NOT EXISTS otp_verifications_email_purpose_unique_idx
  ON otp_verifications (email, purpose);

INSERT INTO otp_verifications (
  id, email, purpose, otp_hash, attempts, expires_at, last_sent_at, created_at
)
SELECT
  record_id::uuid,
  lower(trim(data->>'email')),
  COALESCE(NULLIF(data->>'purpose', ''), 'register'),
  COALESCE(data->>'otpHash', ''),
  GREATEST(COALESCE(NULLIF(data->>'attempts', '')::integer, 0), 0),
  COALESCE(expires_at, NULLIF(data->>'expiresAt', '')::timestamptz, created_at + interval '5 minutes'),
  COALESCE(NULLIF(data->>'lastSentAt', '')::timestamptz, created_at),
  created_at
FROM app_records
WHERE model_name = 'Otp'
  AND NULLIF(trim(data->>'email'), '') IS NOT NULL
  AND COALESCE(NULLIF(data->>'otpHash', ''), '') <> ''
  AND COALESCE(expires_at, NULLIF(data->>'expiresAt', '')::timestamptz, created_at + interval '5 minutes') > now()
ON CONFLICT (email, purpose) DO UPDATE SET
  otp_hash = EXCLUDED.otp_hash,
  attempts = EXCLUDED.attempts,
  expires_at = EXCLUDED.expires_at,
  last_sent_at = EXCLUDED.last_sent_at,
  created_at = EXCLUDED.created_at;

DELETE FROM app_records WHERE model_name = 'Otp';

-- User1 and Otp are no longer stored in the generic compatibility table.
DROP INDEX IF EXISTS app_records_users_email_unique_idx;
DROP INDEX IF EXISTS app_records_users_role_status_idx;
DROP INDEX IF EXISTS app_records_otp_lookup_idx;
DROP INDEX IF EXISTS app_records_otp_email_purpose_unique_idx;

-- User1 is now a compatibility model over users, not a second app_records identity.
DELETE FROM app_records WHERE model_name = 'User1';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_role_user_admin_check'
  ) THEN
    ALTER TABLE users
      ADD CONSTRAINT users_role_user_admin_check CHECK (role IN ('user', 'admin'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS users_email_lower_idx ON users (lower(email));
