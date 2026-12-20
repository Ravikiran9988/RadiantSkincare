CREATE TABLE IF NOT EXISTS "app_records" (
  "model_name" varchar(80) NOT NULL,
  "record_id" varchar(64) NOT NULL,
  "user_id" varchar(64),
  "data" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "expires_at" timestamp with time zone,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "app_records_pkey" PRIMARY KEY ("model_name", "record_id")
);

CREATE INDEX IF NOT EXISTS "app_records_model_user_idx"
  ON "app_records" ("model_name", "user_id");

CREATE INDEX IF NOT EXISTS "app_records_model_created_idx"
  ON "app_records" ("model_name", "created_at" DESC);

CREATE INDEX IF NOT EXISTS "app_records_expires_idx"
  ON "app_records" ("expires_at")
  WHERE "expires_at" IS NOT NULL;

CREATE INDEX IF NOT EXISTS "app_records_data_gin_idx"
  ON "app_records" USING gin ("data");
