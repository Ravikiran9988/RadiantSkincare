-- Learning Hub Expansion Migration (non-destructive, idempotent)
-- Adds normalized academies, learning paths, personal course progress,
-- bookmarks, and personal notes tables; expands course/lesson/quiz columns;
-- and removes legacy users(id) FK blocks on learning user tables so both
-- runtime User1 (app_records) and SQL users table accounts work seamlessly.

CREATE TABLE IF NOT EXISTS "learning_academies" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "slug" varchar(40) NOT NULL,
  "title" varchar(160) NOT NULL,
  "tagline" varchar(240),
  "description" text,
  "icon_name" varchar(40) NOT NULL DEFAULT 'bulb',
  "accent_tone" varchar(32) NOT NULL DEFAULT 'lavender',
  "difficulty_range" varchar(64) NOT NULL DEFAULT 'Beginner to Advanced',
  "sort_order" integer NOT NULL DEFAULT 0,
  "status" varchar(24) NOT NULL DEFAULT 'published',
  "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "learning_academies_slug_unique_idx" ON "learning_academies" ("slug");
CREATE INDEX IF NOT EXISTS "learning_academies_status_sort_idx" ON "learning_academies" ("status", "sort_order");

CREATE TABLE IF NOT EXISTS "learning_paths" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "path_code" varchar(80) NOT NULL,
  "title" varchar(200) NOT NULL,
  "summary" text,
  "target_audience" varchar(160),
  "difficulty" varchar(24) NOT NULL DEFAULT 'beginner',
  "estimated_minutes" integer NOT NULL DEFAULT 120,
  "course_codes" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "sort_order" integer NOT NULL DEFAULT 0,
  "status" varchar(24) NOT NULL DEFAULT 'published',
  "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "learning_paths_code_unique_idx" ON "learning_paths" ("path_code");
CREATE INDEX IF NOT EXISTS "learning_paths_status_sort_idx" ON "learning_paths" ("status", "sort_order");

ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "category" varchar(80);
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "overview" text;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "learning_objectives" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "estimated_minutes" integer NOT NULL DEFAULT 25;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "prerequisites" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "glossary_terms" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "related_course_codes" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "sources" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "topic_tags" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "key_takeaways" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "common_mistakes" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "featured" boolean NOT NULL DEFAULT false;

ALTER TABLE "learning_lessons" ADD COLUMN IF NOT EXISTS "summary" text;
ALTER TABLE "learning_lessons" ADD COLUMN IF NOT EXISTS "sections" jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE "learning_lessons" ADD COLUMN IF NOT EXISTS "sources" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_lessons" ADD COLUMN IF NOT EXISTS "glossary_terms" jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE "learning_quizzes" ADD COLUMN IF NOT EXISTS "quiz_code" varchar(80);
ALTER TABLE "learning_quizzes" ADD COLUMN IF NOT EXISTS "description" text;
ALTER TABLE "learning_quizzes" ADD COLUMN IF NOT EXISTS "difficulty" varchar(24) NOT NULL DEFAULT 'beginner';
ALTER TABLE "learning_quizzes" ADD COLUMN IF NOT EXISTS "category" varchar(64) NOT NULL DEFAULT 'general';
ALTER TABLE "learning_quizzes" ADD COLUMN IF NOT EXISTS "randomize_order" boolean NOT NULL DEFAULT false;
ALTER TABLE "learning_quizzes" ADD COLUMN IF NOT EXISTS "status" varchar(24) NOT NULL DEFAULT 'published';
ALTER TABLE "learning_quizzes" ADD COLUMN IF NOT EXISTS "updated_at" timestamp with time zone NOT NULL DEFAULT now();
CREATE UNIQUE INDEX IF NOT EXISTS "learning_quizzes_code_unique_idx" ON "learning_quizzes" ("quiz_code") WHERE "quiz_code" IS NOT NULL;

ALTER TABLE "learning_quiz_attempts" DROP CONSTRAINT IF EXISTS "learning_quiz_attempts_user_id_users_id_fk";
ALTER TABLE "learning_quiz_attempts" DROP CONSTRAINT IF EXISTS "learning_quiz_attempts_user_id_fkey";
ALTER TABLE "user_lesson_progress" DROP CONSTRAINT IF EXISTS "user_lesson_progress_user_id_users_id_fk";
ALTER TABLE "user_lesson_progress" DROP CONSTRAINT IF EXISTS "user_lesson_progress_user_id_fkey";

CREATE TABLE IF NOT EXISTS "user_course_progress" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "course_id" uuid NOT NULL REFERENCES "learning_courses"("id") ON DELETE CASCADE,
  "last_lesson_id" uuid REFERENCES "learning_lessons"("id") ON DELETE SET NULL,
  "completed_lessons_count" integer NOT NULL DEFAULT 0,
  "total_lessons_count" integer NOT NULL DEFAULT 0,
  "completion_pct" integer NOT NULL DEFAULT 0,
  "started_at" timestamp with time zone NOT NULL DEFAULT now(),
  "completed_at" timestamp with time zone,
  "certificate_code" varchar(80),
  "certificate_issued_at" timestamp with time zone,
  "last_accessed_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "user_course_progress_unique_idx" ON "user_course_progress" ("user_id", "course_id");
CREATE INDEX IF NOT EXISTS "user_course_progress_user_idx" ON "user_course_progress" ("user_id", "last_accessed_at");

CREATE TABLE IF NOT EXISTS "learning_bookmarks" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "item_type" varchar(24) NOT NULL,
  "course_id" uuid NOT NULL REFERENCES "learning_courses"("id") ON DELETE CASCADE,
  "lesson_id" uuid REFERENCES "learning_lessons"("id") ON DELETE CASCADE,
  "created_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "learning_bookmarks_course_unique_idx"
  ON "learning_bookmarks" ("user_id", "item_type", "course_id")
  WHERE "lesson_id" IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "learning_bookmarks_lesson_unique_idx"
  ON "learning_bookmarks" ("user_id", "item_type", "lesson_id")
  WHERE "lesson_id" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "learning_bookmarks_user_idx" ON "learning_bookmarks" ("user_id", "created_at");

CREATE TABLE IF NOT EXISTS "user_lesson_notes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "course_id" uuid NOT NULL REFERENCES "learning_courses"("id") ON DELETE CASCADE,
  "lesson_id" uuid NOT NULL REFERENCES "learning_lessons"("id") ON DELETE CASCADE,
  "content" text NOT NULL,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "user_lesson_notes_unique_idx" ON "user_lesson_notes" ("user_id", "lesson_id");
CREATE INDEX IF NOT EXISTS "user_lesson_notes_user_idx" ON "user_lesson_notes" ("user_id", "updated_at");
