-- Learning Hub Complete Upgrade Migration (non-destructive, idempotent)
-- Adds personalization profiles, flashcards & progress, DB-backed badge definitions
-- and earned badges, learning activity events (streaks/goals/recently viewed),
-- plus additive columns for visual aids, path objectives/prerequisites, course
-- review flags, and quiz topic breakdowns/revision snapshots.
-- Strictly preserves all existing user learning progress, bookmarks, and notes.
-- Legacy certificate columns remain nullable/untouched for backward safety and are
-- no longer written or surfaced by the application.

-- 1. Personalized learner profile & daily goals
CREATE TABLE IF NOT EXISTS "learning_user_profiles" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "interests" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "knowledge_level" varchar(24) NOT NULL DEFAULT 'beginner',
  "daily_goal_lessons" integer NOT NULL DEFAULT 2,
  "daily_goal_minutes" integer NOT NULL DEFAULT 15,
  "study_timezone" varchar(80) NOT NULL DEFAULT 'UTC',
  "onboarding_completed" boolean NOT NULL DEFAULT false,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "learning_user_profiles_user_unique_idx"
  ON "learning_user_profiles" ("user_id");

-- 2. Flashcard decks & cards
CREATE TABLE IF NOT EXISTS "learning_flashcard_decks" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "deck_code" varchar(80) NOT NULL,
  "title" varchar(200) NOT NULL,
  "description" text,
  "academy" varchar(40) NOT NULL,
  "topic" varchar(80) NOT NULL,
  "difficulty" varchar(24) NOT NULL DEFAULT 'beginner',
  "course_code" varchar(80),
  "sort_order" integer NOT NULL DEFAULT 0,
  "status" varchar(24) NOT NULL DEFAULT 'published',
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "learning_flashcard_decks_code_unique_idx"
  ON "learning_flashcard_decks" ("deck_code");
CREATE INDEX IF NOT EXISTS "learning_flashcard_decks_academy_status_idx"
  ON "learning_flashcard_decks" ("academy", "status", "sort_order");

CREATE TABLE IF NOT EXISTS "learning_flashcards" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "card_code" varchar(80) NOT NULL,
  "deck_id" uuid NOT NULL REFERENCES "learning_flashcard_decks"("id") ON DELETE CASCADE,
  "front_question" text NOT NULL,
  "back_answer" text NOT NULL,
  "hint" text,
  "topic" varchar(80) NOT NULL,
  "difficulty" varchar(24) NOT NULL DEFAULT 'beginner',
  "lesson_code" varchar(80),
  "sort_order" integer NOT NULL DEFAULT 0,
  "status" varchar(24) NOT NULL DEFAULT 'published',
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "learning_flashcards_code_unique_idx"
  ON "learning_flashcards" ("card_code");
CREATE INDEX IF NOT EXISTS "learning_flashcards_deck_sort_idx"
  ON "learning_flashcards" ("deck_id", "sort_order");
CREATE INDEX IF NOT EXISTS "learning_flashcards_topic_idx"
  ON "learning_flashcards" ("topic", "status");

CREATE TABLE IF NOT EXISTS "user_flashcard_progress" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "flashcard_id" uuid NOT NULL REFERENCES "learning_flashcards"("id") ON DELETE CASCADE,
  "status" varchar(24) NOT NULL DEFAULT 'needs_revision',
  "review_count" integer NOT NULL DEFAULT 0,
  "correct_count" integer NOT NULL DEFAULT 0,
  "last_reviewed_at" timestamp with time zone,
  "next_review_at" timestamp with time zone,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "user_flashcard_progress_unique_idx"
  ON "user_flashcard_progress" ("user_id", "flashcard_id");
CREATE INDEX IF NOT EXISTS "user_flashcard_progress_user_status_idx"
  ON "user_flashcard_progress" ("user_id", "status");

-- 3. Achievement badge definitions (CMS-manageable) & earned badges (idempotent, server-awarded)
CREATE TABLE IF NOT EXISTS "learning_badge_definitions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "badge_code" varchar(80) NOT NULL,
  "title" varchar(160) NOT NULL,
  "description" text NOT NULL,
  "criteria_text" text NOT NULL,
  "category" varchar(48) NOT NULL DEFAULT 'milestone',
  "icon_name" varchar(40) NOT NULL DEFAULT 'award',
  "accent_tone" varchar(32) NOT NULL DEFAULT 'purple',
  "rule_type" varchar(48) NOT NULL,
  "threshold" integer NOT NULL DEFAULT 1,
  "rule_meta" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "sort_order" integer NOT NULL DEFAULT 0,
  "status" varchar(24) NOT NULL DEFAULT 'active',
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "learning_badge_defs_code_unique_idx"
  ON "learning_badge_definitions" ("badge_code");
CREATE INDEX IF NOT EXISTS "learning_badge_defs_status_sort_idx"
  ON "learning_badge_definitions" ("status", "sort_order");

CREATE TABLE IF NOT EXISTS "user_learning_badges" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "badge_code" varchar(80) NOT NULL,
  "awarded_at" timestamp with time zone NOT NULL DEFAULT now(),
  "seen_at" timestamp with time zone,
  "evidence" jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE UNIQUE INDEX IF NOT EXISTS "user_learning_badges_unique_idx"
  ON "user_learning_badges" ("user_id", "badge_code");
CREATE INDEX IF NOT EXISTS "user_learning_badges_user_awarded_idx"
  ON "user_learning_badges" ("user_id", "awarded_at");

-- 4. Learning activity events (recently viewed, daily goals, streaks, weekly summary)
CREATE TABLE IF NOT EXISTS "learning_activity_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "event_type" varchar(40) NOT NULL,
  "target_type" varchar(32),
  "target_id" varchar(120),
  "topic" varchar(80),
  "duration_minutes" integer NOT NULL DEFAULT 0,
  "date_key" varchar(16) NOT NULL,
  "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "created_at" timestamp with time zone NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "learning_activity_user_date_idx"
  ON "learning_activity_events" ("user_id", "date_key");
CREATE INDEX IF NOT EXISTS "learning_activity_user_type_created_idx"
  ON "learning_activity_events" ("user_id", "event_type", "created_at");

-- 5. Additive columns on existing Learning Hub tables (safe if already present)
ALTER TABLE "learning_paths" ADD COLUMN IF NOT EXISTS "learning_objectives" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_paths" ADD COLUMN IF NOT EXISTS "prerequisites" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_paths" ADD COLUMN IF NOT EXISTS "completion_criteria" text;
ALTER TABLE "learning_paths" ADD COLUMN IF NOT EXISTS "next_path_codes" jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE "learning_paths" ADD COLUMN IF NOT EXISTS "domain_tags" jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "needs_review" boolean NOT NULL DEFAULT false;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "review_note" text;
ALTER TABLE "learning_courses" ADD COLUMN IF NOT EXISTS "last_reviewed_at" timestamp with time zone;

ALTER TABLE "learning_lessons" ADD COLUMN IF NOT EXISTS "visual_aid" jsonb;

ALTER TABLE "learning_quiz_attempts" ADD COLUMN IF NOT EXISTS "topic_breakdown" jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE "learning_quiz_attempts" ADD COLUMN IF NOT EXISTS "feedback_snapshot" jsonb NOT NULL DEFAULT '[]'::jsonb;
