-- Guard against ambiguous existing identities before enforcing uniqueness.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM app_records
    WHERE model_name = 'User1'
      AND NULLIF(lower(data->>'email'), '') IS NOT NULL
    GROUP BY lower(data->>'email')
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Duplicate User1 email records exist. Resolve duplicates before applying 0005_auth_constraints_and_indexes.sql.';
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS app_records_users_email_unique_idx
  ON app_records (lower(data->>'email'))
  WHERE model_name = 'User1' AND NULLIF(data->>'email', '') IS NOT NULL;

CREATE INDEX IF NOT EXISTS app_records_otp_lookup_idx
  ON app_records (model_name, (data->>'email'), (data->>'purpose'), created_at DESC)
  WHERE model_name = 'Otp';

CREATE INDEX IF NOT EXISTS app_records_users_role_status_idx
  ON app_records (model_name, (data->>'role'), (data->>'isSuspended'))
  WHERE model_name = 'User1';

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM app_records
    WHERE model_name = 'Otp'
      AND NULLIF(data->>'email', '') IS NOT NULL
      AND NULLIF(data->>'purpose', '') IS NOT NULL
    GROUP BY data->>'email', data->>'purpose'
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Duplicate OTP records exist. Resolve them before applying the OTP uniqueness index.';
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS app_records_otp_email_purpose_unique_idx
  ON app_records ((data->>'email'), (data->>'purpose'))
  WHERE model_name = 'Otp'
    AND NULLIF(data->>'email', '') IS NOT NULL
    AND NULLIF(data->>'purpose', '') IS NOT NULL;

-- Invalidate OTP rows created before the five-minute expiry was enforced.
-- The migration runner may execute this file repeatedly; once expired, rows
-- are deleted and new OTP rows always carry expires_at from the model default.
UPDATE app_records
SET expires_at = COALESCE(expires_at, created_at + interval '5 minutes')
WHERE model_name = 'Otp';

DELETE FROM app_records
WHERE model_name = 'Otp'
  AND expires_at <= now();

-- Older screening-history entries predate stable IDs. Backfill them once so
-- the owner-scoped single-entry DELETE endpoint can target a real record.
UPDATE app_records AS u
SET data = jsonb_set(
  u.data,
  '{analysisHistory}',
  (
    SELECT COALESCE(
      jsonb_agg(
        CASE
          WHEN jsonb_typeof(item) = 'object'
            THEN item || jsonb_build_object('_id', COALESCE(NULLIF(item->>'_id', ''), gen_random_uuid()::text))
          ELSE item
        END
        ORDER BY ordinality
      ),
      '[]'::jsonb
    )
    FROM jsonb_array_elements(COALESCE(u.data->'analysisHistory', '[]'::jsonb))
      WITH ORDINALITY AS history(item, ordinality)
  ),
  true
)
WHERE u.model_name = 'User1'
  AND jsonb_typeof(u.data->'analysisHistory') = 'array'
  AND EXISTS (
    SELECT 1
    FROM jsonb_array_elements(u.data->'analysisHistory') AS history(item)
    WHERE jsonb_typeof(item) = 'object'
      AND NULLIF(item->>'_id', '') IS NULL
  );
