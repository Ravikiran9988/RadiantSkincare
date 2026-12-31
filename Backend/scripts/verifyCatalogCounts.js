/**
 * Read-only Neon / PostgreSQL catalog & Learning Hub verification report.
 * Prints ONLY aggregate record counts — never secrets, credentials, or user PII.
 *
 * Usage:
 *   cd Backend && npm run db:verify-catalog
 */
require('dotenv').config();
const { getDb, closePostgresPool } = require('../db/pool');
const { sql } = require('drizzle-orm');
const schema = require('../db/schema');

const EXPECTED_MINIMUMS = Object.freeze({
  learning_academies: 6,
  learning_paths: 9,
  learning_courses: 56,
  learning_chapters: 112,
  learning_lessons: 280,
  learning_quizzes: 56,
  learning_flashcard_decks: 12,
  learning_flashcards: 96,
  learning_badge_definitions: 14,
  catalog_products: 318,
  ingredients: 231,
});

async function verifyCatalogCounts() {
  if (!(process.env.DATABASE_URL || '').trim()) {
    throw new Error('DATABASE_URL is required to verify database catalog counts.');
  }

  const db = getDb();
  const tableRes = await db.execute(
    sql.raw(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name"
    )
  );
  const existingTables = new Set((tableRes.rows || []).map((r) => r.table_name));
  const drizzleTableCount = Object.keys(schema).length;

  const missingRequired = Object.keys(EXPECTED_MINIMUMS).filter((t) => !existingTables.has(t));
  if (missingRequired.length > 0) {
    console.error('MISSING TABLES (run npm run db:migrate first):', missingRequired.join(', '));
    process.exitCode = 1;
    return;
  }

  const countsRes = await db.execute(
    sql.raw(`
      SELECT
        (SELECT count(*)::int FROM learning_academies WHERE status = 'published') AS learning_academies,
        (SELECT count(*)::int FROM learning_paths WHERE status = 'published') AS learning_paths,
        (SELECT count(*)::int FROM learning_courses WHERE status = 'published') AS learning_courses,
        (SELECT count(*)::int FROM learning_chapters) AS learning_chapters,
        (SELECT count(*)::int FROM learning_lessons WHERE status = 'published') AS learning_lessons,
        (SELECT count(*)::int FROM learning_quizzes WHERE status = 'published') AS learning_quizzes,
        (SELECT count(*)::int FROM learning_flashcard_decks WHERE status = 'published') AS learning_flashcard_decks,
        (SELECT count(*)::int FROM learning_flashcards WHERE status = 'published') AS learning_flashcards,
        (SELECT count(*)::int FROM learning_badge_definitions WHERE status = 'active') AS learning_badge_definitions,
        (SELECT count(*)::int FROM catalog_products WHERE status = 'published') AS catalog_products,
        (SELECT count(*)::int FROM ingredients WHERE status = 'published') AS ingredients,
        (SELECT count(*)::int FROM product_ingredients) AS product_ingredient_links,
        (SELECT count(*)::int FROM user_course_progress) AS user_course_progress_rows,
        (SELECT count(*)::int FROM user_lesson_progress) AS user_lesson_progress_rows,
        (SELECT count(*)::int FROM learning_quiz_attempts) AS learning_quiz_attempts_rows,
        (SELECT count(*)::int FROM learning_bookmarks) AS learning_bookmarks_rows,
        (SELECT count(*)::int FROM user_lesson_notes) AS user_lesson_notes_rows,
        (SELECT count(*)::int FROM user_learning_badges) AS user_learning_badges_rows
    `)
  );

  const actual = countsRes.rows[0];
  let failed = false;
  console.log('\n=== RadiantSkincare Database Catalog Verification Report ===');
  console.log(`Public base tables: ${existingTables.size} (Drizzle schema exports: ${drizzleTableCount})`);
  console.log('\nTable / Metric                    Actual   Expected Min   Status');
  console.log('----------------------------------------------------------------');
  for (const [key, min] of Object.entries(EXPECTED_MINIMUMS)) {
    const val = Number(actual[key]) || 0;
    const ok = val >= min;
    if (!ok) failed = true;
    console.log(`${key.padEnd(34)}${String(val).padEnd(9)}${String(min).padEnd(15)}${ok ? 'OK' : 'LOW — run seed'}`);
  }
  console.log('\nAggregate Preserved Relations & Activity (non-PII):');
  console.log({
    product_ingredient_links: actual.product_ingredient_links,
    user_course_progress_rows: actual.user_course_progress_rows,
    user_lesson_progress_rows: actual.user_lesson_progress_rows,
    learning_quiz_attempts_rows: actual.learning_quiz_attempts_rows,
    learning_bookmarks_rows: actual.learning_bookmarks_rows,
    user_lesson_notes_rows: actual.user_lesson_notes_rows,
    user_learning_badges_rows: actual.user_learning_badges_rows,
  });

  if (failed) {
    console.error('\nVerification FAILED: one or more published catalog counts are below expected minimums.');
    process.exitCode = 1;
  } else {
    console.log('\nVerification PASSED: all expected tables and catalog counts are present.');
  }
}

verifyCatalogCounts()
  .catch((err) => {
    console.error('Catalog verification failed:', err?.code || '', err?.message || 'Unknown error');
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePostgresPool().catch(() => {});
  });
