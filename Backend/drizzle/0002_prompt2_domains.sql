-- Prompt 2 Incremental Schema Extension (non-destructive, idempotent)
-- Adds 10 normalized tables for Guest Sessions, Learning Hub, Routine Templates,
-- Feature Flags, and Migration Audit Records.

CREATE TABLE IF NOT EXISTS "guest_sessions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "username" varchar(40) NOT NULL,
  "token_jti" varchar(120) NOT NULL,
  "expires_at" timestamp with time zone NOT NULL,
  "revoked_at" timestamp with time zone,
  "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "created_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "guest_sessions_jti_unique_idx" ON "guest_sessions" ("token_jti");
CREATE INDEX IF NOT EXISTS "guest_sessions_expires_idx" ON "guest_sessions" ("expires_at");

CREATE TABLE IF NOT EXISTS "routine_templates" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "template_code" varchar(80) NOT NULL,
  "title" varchar(160) NOT NULL,
  "domain" varchar(24) NOT NULL DEFAULT 'skincare',
  "time_of_day" varchar(24),
  "description" text,
  "steps" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "status" varchar(24) NOT NULL DEFAULT 'published',
  "created_by" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "routine_templates_code_unique_idx" ON "routine_templates" ("template_code");
CREATE INDEX IF NOT EXISTS "routine_templates_domain_idx" ON "routine_templates" ("domain", "status");

CREATE TABLE IF NOT EXISTS "learning_courses" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "course_code" varchar(80) NOT NULL,
  "academy" varchar(40) NOT NULL,
  "title" varchar(200) NOT NULL,
  "summary" text,
  "difficulty" varchar(24) NOT NULL DEFAULT 'beginner',
  "status" varchar(24) NOT NULL DEFAULT 'draft',
  "sort_order" integer NOT NULL DEFAULT 0,
  "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "published_at" timestamp with time zone,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "learning_courses_code_unique_idx" ON "learning_courses" ("course_code");
CREATE INDEX IF NOT EXISTS "learning_courses_academy_status_idx" ON "learning_courses" ("academy", "status");

CREATE TABLE IF NOT EXISTS "learning_chapters" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "course_id" uuid NOT NULL REFERENCES "learning_courses"("id") ON DELETE CASCADE,
  "title" varchar(200) NOT NULL,
  "summary" text,
  "sort_order" integer NOT NULL DEFAULT 0,
  "created_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "learning_chapters_course_idx" ON "learning_chapters" ("course_id", "sort_order");

CREATE TABLE IF NOT EXISTS "learning_lessons" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "chapter_id" uuid NOT NULL REFERENCES "learning_chapters"("id") ON DELETE CASCADE,
  "lesson_code" varchar(80) NOT NULL,
  "title" varchar(200) NOT NULL,
  "content_type" varchar(32) NOT NULL DEFAULT 'article',
  "body" text,
  "media_meta" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "estimated_minutes" integer,
  "sort_order" integer NOT NULL DEFAULT 0,
  "status" varchar(24) NOT NULL DEFAULT 'draft',
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "learning_lessons_code_unique_idx" ON "learning_lessons" ("lesson_code");
CREATE INDEX IF NOT EXISTS "learning_lessons_chapter_idx" ON "learning_lessons" ("chapter_id", "sort_order");

CREATE TABLE IF NOT EXISTS "learning_quizzes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "lesson_id" uuid REFERENCES "learning_lessons"("id") ON DELETE CASCADE,
  "course_id" uuid REFERENCES "learning_courses"("id") ON DELETE CASCADE,
  "title" varchar(200) NOT NULL,
  "questions" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "passing_score_pct" integer NOT NULL DEFAULT 70,
  "created_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "learning_quizzes_course_idx" ON "learning_quizzes" ("course_id");

CREATE TABLE IF NOT EXISTS "learning_quiz_attempts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "quiz_id" uuid NOT NULL REFERENCES "learning_quizzes"("id") ON DELETE CASCADE,
  "score_pct" integer NOT NULL,
  "passed" boolean NOT NULL DEFAULT false,
  "answers" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "attempted_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "learning_quiz_attempts_user_idx" ON "learning_quiz_attempts" ("user_id", "quiz_id");

CREATE TABLE IF NOT EXISTS "user_lesson_progress" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "lesson_id" uuid NOT NULL REFERENCES "learning_lessons"("id") ON DELETE CASCADE,
  "completed" boolean NOT NULL DEFAULT false,
  "completed_at" timestamp with time zone,
  "last_viewed_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "user_lesson_progress_unique_idx" ON "user_lesson_progress" ("user_id", "lesson_id");

CREATE TABLE IF NOT EXISTS "feature_flags" (
  "key" varchar(80) PRIMARY KEY NOT NULL,
  "enabled" boolean NOT NULL DEFAULT false,
  "description" text,
  "updated_by" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "migration_audit_records" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "run_id" varchar(80) NOT NULL,
  "source_system" varchar(40) NOT NULL DEFAULT 'mongodb',
  "mode" varchar(24) NOT NULL DEFAULT 'dry_run',
  "status" varchar(24) NOT NULL DEFAULT 'completed',
  "summary" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "started_at" timestamp with time zone NOT NULL DEFAULT now(),
  "completed_at" timestamp with time zone
);
CREATE INDEX IF NOT EXISTS "migration_audit_run_idx" ON "migration_audit_records" ("run_id");
