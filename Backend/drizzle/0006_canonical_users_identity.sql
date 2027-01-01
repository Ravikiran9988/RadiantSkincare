-- Canonical PostgreSQL identity cutover.
-- The users table is the single account/identity source of truth. User1's
-- non-authentication fields are retained in users.legacy_profile so existing
-- Mongoose-compatible route contracts can be migrated without losing data.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS legacy_profile jsonb NOT NULL DEFAULT '{}'::jsonb;

DO $$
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
