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
