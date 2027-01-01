const { sql } = require('drizzle-orm');
const {
  pgTable,
  uuid,
  text,
  varchar,
  boolean,
  integer,
  numeric,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
  check,
  primaryKey,
} = require('drizzle-orm/pg-core');

// ===========================================================================
// A. USERS, AUTHENTICATION, RBAC & LEGACY COMPAT
// ===========================================================================

const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    username: varchar('username', { length: 80 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    passwordHash: text('password_hash').notNull(),
    legacyProfile: jsonb('legacy_profile').notNull().default({}),
    role: varchar('role', { length: 24 }).notNull().default('user'),
    adminPermissions: jsonb('admin_permissions').notNull().default([]),
    isVerified: boolean('is_verified').notNull().default(false),
    tokenVersion: integer('token_version').notNull().default(0),
    pendingEmail: varchar('pending_email', { length: 255 }),
    suspendedAt: timestamp('suspended_at', { withTimezone: true }),
    suspensionReason: text('suspension_reason'),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    // Preferences & onboarding (1:1 embedded JSONB keeps auth reads fast with zero N+1)
    onboarding: jsonb('onboarding').notNull().default({
      completed: false,
      skipped: false,
      completedAt: null,
    }),
    preferences: jsonb('preferences').notNull().default({
      displayName: '',
      focusAreas: [],
      routineComplexity: 'balanced',
      fragrancePreference: 'no_preference',
      budgetRange: 'any',
      climatePreference: '',
    }),
    privacy: jsonb('privacy').notNull().default({
      aiConsentAcknowledged: false,
      marketingEmails: false,
      productUpdates: false,
    }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('users_email_normalized_unique_idx').on(sql`lower(${t.email})`),
    index('users_role_idx').on(t.role),
    check('users_role_user_admin_check', sql`${t.role} IN ('user', 'admin')`),
  ]
);

const otpVerifications = pgTable(
  'otp_verifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: varchar('email', { length: 255 }).notNull(),
    purpose: varchar('purpose', { length: 40 }).notNull().default('register'),
    otpHash: text('otp_hash').notNull(),
    attempts: integer('attempts').notNull().default(0),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    lastSentAt: timestamp('last_sent_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('otp_verifications_email_purpose_unique_idx').on(t.email, t.purpose),
    index('otp_expires_at_idx').on(t.expiresAt),
  ]
);

const legacyChecklistItems = pgTable(
  'legacy_checklist_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    step: varchar('step', { length: 140 }).notNull(),
    done: boolean('done').notNull().default(false),
    timeOfDay: varchar('time_of_day', { length: 16 }).notNull().default('AM | PM'),
    productId: varchar('product_id', { length: 64 }),
    productName: varchar('product_name', { length: 120 }),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('legacy_checklist_user_idx').on(t.userId)]
);

const legacyAnalysisHistory = pgTable(
  'legacy_analysis_history',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    skinType: varchar('skin_type', { length: 60 }).default(''),
    skinIssues: varchar('skin_issues', { length: 240 }).default(''),
    result: varchar('result', { length: 320 }).default(''),
    confidence: numeric('confidence', { precision: 5, scale: 2 }),
    source: varchar('source', { length: 40 }).default('ai'),
    recordedAt: timestamp('recorded_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('legacy_history_user_date_idx').on(t.userId, t.recordedAt)]
);

// ===========================================================================
// B. SKIN INTELLIGENCE
// ===========================================================================

const skinProfiles = pgTable(
  'skin_profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    skinType: varchar('skin_type', { length: 40 }).default('unknown'),
    concerns: jsonb('concerns').notNull().default([]),
    sensitivityLevel: varchar('sensitivity_level', { length: 40 }),
    goals: jsonb('goals').notNull().default([]),
    exclusions: jsonb('exclusions').notNull().default([]),
    climate: varchar('climate', { length: 60 }),
    metadata: jsonb('metadata').notNull().default({}),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('skin_profiles_user_unique_idx').on(t.userId)]
);

const skinAssessments = pgTable(
  'skin_assessments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    method: varchar('method', { length: 24 }).notNull().default('ai'),
    status: varchar('status', { length: 32 }).notNull().default('COMPLETED'),
    analysisType: varchar('analysis_type', { length: 80 }),
    clientRequestId: varchar('client_request_id', { length: 120 }),
    input: jsonb('input').notNull().default({}),
    result: jsonb('result').notNull().default({}),
    certainty: varchar('certainty', { length: 32 }).default('unknown'),
    confidence: numeric('confidence', { precision: 5, scale: 2 }),
    source: varchar('source', { length: 60 }),
    modelMeta: jsonb('model_meta').notNull().default({}),
    imageMeta: jsonb('image_meta').notNull().default({}),
    consent: jsonb('consent').notNull().default({}),
    warnings: jsonb('warnings').notNull().default([]),
    limitations: jsonb('limitations').notNull().default([]),
    disclaimer: text('disclaimer'),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('skin_assessments_user_created_idx').on(t.userId, t.createdAt),
    uniqueIndex('skin_assessments_user_req_idx').on(t.userId, t.clientRequestId),
  ]
);

const skincarePlans = pgTable(
  'skincare_plans',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    version: integer('version').notNull().default(1),
    isActive: boolean('is_active').notNull().default(true),
    planData: jsonb('plan_data').notNull().default({}),
    preferences: jsonb('preferences').notNull().default({}),
    profileSnapshotHash: varchar('profile_snapshot_hash', { length: 128 }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('skincare_plans_user_idx').on(t.userId)]
);

const legacySubmissions = pgTable(
  'legacy_submissions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    skinType: varchar('skin_type', { length: 80 }),
    skinIssues: text('skin_issues'),
    recommendation: text('recommendation'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('legacy_submissions_user_idx').on(t.userId)]
);

// ===========================================================================
// C. HAIRCARE INTELLIGENCE
// ===========================================================================

const hairProfiles = pgTable(
  'hair_profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    hairType: varchar('hair_type', { length: 40 }).default('unknown'),
    subType: varchar('sub_type', { length: 16 }),
    porosity: varchar('porosity', { length: 32 }).default('unknown'),
    scalpType: varchar('scalp_type', { length: 40 }).default('unknown'),
    density: varchar('density', { length: 32 }),
    strandTexture: varchar('strand_texture', { length: 32 }),
    concerns: jsonb('concerns').notNull().default([]),
    goals: jsonb('goals').notNull().default([]),
    preferences: jsonb('preferences').notNull().default({}),
    exclusions: jsonb('exclusions').notNull().default([]),
    assessmentMeta: jsonb('assessment_meta').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('hair_profiles_user_unique_idx').on(t.userId)]
);

const haircarePlans = pgTable(
  'haircare_plans',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    version: integer('version').notNull().default(1),
    isActive: boolean('is_active').notNull().default(true),
    planData: jsonb('plan_data').notNull().default({}),
    washSchedule: jsonb('wash_schedule').notNull().default({}),
    preferences: jsonb('preferences').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('haircare_plans_user_idx').on(t.userId)]
);

// ===========================================================================
// D. PRODUCT CATALOG & INGREDIENT INTELLIGENCE
// ===========================================================================

const catalogProducts = pgTable(
  'catalog_products',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    productCode: varchar('product_code', { length: 64 }).notNull(),
    domain: varchar('domain', { length: 24 }).notNull().default('skincare'),
    recordType: varchar('record_type', { length: 40 }).notNull().default('formulation_reference'),
    name: varchar('name', { length: 180 }).notNull(),
    brand: varchar('brand', { length: 140 }),
    category: varchar('category', { length: 80 }).notNull(),
    description: text('description'),
    suitableSkinTypes: jsonb('suitable_skin_types').notNull().default([]),
    targetConcerns: jsonb('target_concerns').notNull().default([]),
    usageInstructions: text('usage_instructions'),
    precautions: text('precautions'),
    keyIngredients: jsonb('key_ingredients').notNull().default([]),
    fullIngredients: jsonb('full_ingredients').notNull().default([]),
    priceAmount: numeric('price_amount', { precision: 10, scale: 2 }),
    priceCurrency: varchar('price_currency', { length: 8 }),
    metadata: jsonb('metadata').notNull().default({}),
    status: varchar('status', { length: 24 }).notNull().default('published'),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('catalog_products_code_unique_idx').on(t.productCode),
    index('catalog_products_domain_cat_idx').on(t.domain, t.category),
  ]
);

const ingredients = pgTable(
  'ingredients',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: varchar('slug', { length: 120 }).notNull(),
    name: varchar('name', { length: 160 }).notNull(),
    inciName: varchar('inci_name', { length: 200 }),
    aliases: jsonb('aliases').notNull().default([]),
    category: varchar('category', { length: 80 }),
    functionSummary: text('function_summary'),
    skincareRelevance: jsonb('skincare_relevance').notNull().default({}),
    haircareRelevance: jsonb('haircare_relevance').notNull().default({}),
    cautions: text('cautions'),
    evidenceLevel: varchar('evidence_level', { length: 40 }),
    sourceReference: text('source_reference'),
    status: varchar('status', { length: 24 }).notNull().default('published'),
    lastReviewedAt: timestamp('last_reviewed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('ingredients_slug_unique_idx').on(t.slug)]
);

const productIngredients = pgTable(
  'product_ingredients',
  {
    productId: uuid('product_id')
      .notNull()
      .references(() => catalogProducts.id, { onDelete: 'cascade' }),
    ingredientId: uuid('ingredient_id')
      .notNull()
      .references(() => ingredients.id, { onDelete: 'cascade' }),
    isKey: boolean('is_key').notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.productId, t.ingredientId] })]
);

const savedProducts = pgTable(
  'saved_products',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    productCode: varchar('product_code', { length: 64 }).notNull(),
    snapshot: jsonb('snapshot').notNull().default({}),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('saved_products_user_code_idx').on(t.userId, t.productCode)]
);

const savedIngredientAnalyses = pgTable(
  'saved_ingredient_analyses',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 160 }),
    rawInput: text('raw_input').notNull(),
    analysisResult: jsonb('analysis_result').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('saved_ing_analyses_user_idx').on(t.userId)]
);

const savedProductComparisons = pgTable(
  'saved_product_comparisons',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 160 }),
    productCodes: jsonb('product_codes').notNull().default([]),
    comparisonResult: jsonb('comparison_result').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('saved_comparisons_user_idx').on(t.userId)]
);

// ===========================================================================
// E. ROUTINE MANAGEMENT
// ===========================================================================

const routines = pgTable(
  'routines',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 140 }).notNull(),
    routineType: varchar('routine_type', { length: 32 }).notNull().default('skincare'),
    description: text('description'),
    status: varchar('status', { length: 24 }).notNull().default('active'),
    timeOfDay: varchar('time_of_day', { length: 24 }),
    scheduledDays: jsonb('scheduled_days').notNull().default([]),
    sourcePlanId: varchar('source_plan_id', { length: 80 }),
    sourcePlanVersion: integer('source_plan_version'),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('routines_user_status_idx').on(t.userId, t.status)]
);

const routineSteps = pgTable(
  'routine_steps',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    routineId: uuid('routine_id')
      .notNull()
      .references(() => routines.id, { onDelete: 'cascade' }),
    stepOrder: integer('step_order').notNull().default(0),
    stepName: varchar('step_name', { length: 160 }).notNull(),
    category: varchar('category', { length: 80 }),
    productRef: varchar('product_ref', { length: 80 }),
    instructions: text('instructions'),
    frequency: varchar('frequency', { length: 80 }),
    precautions: text('precautions'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('routine_steps_routine_idx').on(t.routineId, t.stepOrder)]
);

const routineLogs = pgTable(
  'routine_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    routineId: uuid('routine_id')
      .notNull()
      .references(() => routines.id, { onDelete: 'cascade' }),
    stepId: uuid('step_id')
      .notNull()
      .references(() => routineSteps.id, { onDelete: 'cascade' }),
    dateKey: varchar('date_key', { length: 16 }).notNull(),
    completed: boolean('completed').notNull().default(false),
    notes: text('notes'),
    loggedAt: timestamp('logged_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('routine_logs_user_step_date_idx').on(t.userId, t.stepId, t.dateKey),
    index('routine_logs_user_date_idx').on(t.userId, t.dateKey),
  ]
);

const legacyRoutines = pgTable(
  'legacy_routines',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    steps: jsonb('steps').notNull().default([]),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('legacy_routines_user_unique_idx').on(t.userId)]
);

// ===========================================================================
// F. PERSONAL PRODUCT SHELF & PATCH TESTS
// ===========================================================================

const shelfProducts = pgTable(
  'shelf_products',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 160 }).notNull(),
    brand: varchar('brand', { length: 140 }),
    category: varchar('category', { length: 80 }),
    catalogProductCode: varchar('catalog_product_code', { length: 64 }),
    status: varchar('status', { length: 32 }).notNull().default('active'),
    openedDate: timestamp('opened_date', { withTimezone: true }),
    printedExpiryDate: timestamp('printed_expiry_date', { withTimezone: true }),
    paoMonths: integer('pao_months'),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('shelf_products_user_idx').on(t.userId)]
);

const patchTestRecords = pgTable(
  'patch_test_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    shelfProductId: uuid('shelf_product_id').references(() => shelfProducts.id, {
      onDelete: 'set null',
    }),
    productName: varchar('product_name', { length: 160 }).notNull(),
    status: varchar('status', { length: 32 }).notNull().default('in_progress'),
    startedAt: timestamp('started_at', { withTimezone: true }).defaultNow().notNull(),
    observations: text('observations'),
    reactionFlag: boolean('reaction_flag').notNull().default(false),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('patch_tests_user_idx').on(t.userId)]
);

// ===========================================================================
// G. JOURNAL & PROGRESS
// ===========================================================================

const journalEntries = pgTable(
  'journal_entries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 180 }),
    entryType: varchar('entry_type', { length: 48 }).notNull().default('note'),
    dateKey: varchar('date_key', { length: 16 }),
    notes: text('notes'),
    tags: jsonb('tags').notNull().default([]),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('journal_entries_user_created_idx').on(t.userId, t.createdAt)]
);

const dailyCheckIns = pgTable(
  'daily_check_ins',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    checkInType: varchar('check_in_type', { length: 24 }).notNull(),
    dateKey: varchar('date_key', { length: 16 }).notNull(),
    observations: jsonb('observations').notNull().default({}),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('daily_checkins_user_type_date_idx').on(t.userId, t.checkInType, t.dateKey),
  ]
);

const personalGoals = pgTable(
  'personal_goals',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 180 }).notNull(),
    description: text('description'),
    category: varchar('category', { length: 40 }).notNull().default('skincare'),
    status: varchar('status', { length: 24 }).notNull().default('active'),
    targetFrequency: varchar('target_frequency', { length: 80 }),
    startDate: timestamp('start_date', { withTimezone: true }).defaultNow().notNull(),
    targetDate: timestamp('target_date', { withTimezone: true }),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('personal_goals_user_status_idx').on(t.userId, t.status)]
);

const productExperiences = pgTable(
  'product_experiences',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    productName: varchar('product_name', { length: 160 }).notNull(),
    productCode: varchar('product_code', { length: 64 }),
    impression: varchar('impression', { length: 40 }),
    notes: text('notes'),
    recordedAt: timestamp('recorded_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('product_experiences_user_idx').on(t.userId)]
);

// ===========================================================================
// H. AI BEAUTY ASSISTANT
// ===========================================================================

const aiConversations = pgTable(
  'ai_conversations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    assistantId: varchar('assistant_id', { length: 24 }).notNull().default('beauty'),
    title: varchar('title', { length: 180 }).notNull().default('New Conversation'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('ai_conversations_user_idx').on(t.userId, t.updatedAt)]
);

const aiMessages = pgTable(
  'ai_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => aiConversations.id, { onDelete: 'cascade' }),
    assistantId: varchar('assistant_id', { length: 24 }).notNull().default('beauty'),
    role: varchar('role', { length: 24 }).notNull(),
    content: text('content').notNull(),
    sources: jsonb('sources').notNull().default([]),
    safetyFlag: varchar('safety_flag', { length: 64 }),
    suggestedAction: jsonb('suggested_action'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('ai_messages_conv_created_idx').on(t.conversationId, t.createdAt)]
);

const aiFeedback = pgTable(
  'ai_feedback',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    conversationId: uuid('conversation_id').references(() => aiConversations.id, {
      onDelete: 'cascade',
    }),
    messageId: uuid('message_id').references(() => aiMessages.id, { onDelete: 'set null' }),
    rating: varchar('rating', { length: 24 }).notNull(),
    comment: text('comment'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('ai_feedback_user_idx').on(t.userId)]
);

// ===========================================================================
// I. ENGAGEMENT, LEARNING & NOTIFICATIONS
// ===========================================================================

const contentItems = pgTable(
  'content_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    contentCode: varchar('content_code', { length: 80 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    category: varchar('category', { length: 64 }).notNull(),
    topic: varchar('topic', { length: 80 }),
    summary: text('summary'),
    body: text('body'),
    status: varchar('status', { length: 24 }).notNull().default('draft'),
    evidenceLevel: varchar('evidence_level', { length: 40 }),
    sourceReference: text('source_reference'),
    metadata: jsonb('metadata').notNull().default({}),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('content_items_code_unique_idx').on(t.contentCode),
    index('content_items_status_cat_idx').on(t.status, t.category),
  ]
);

const contentVersions = pgTable(
  'content_versions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    resourceType: varchar('resource_type', { length: 48 }).notNull(),
    resourceId: varchar('resource_id', { length: 120 }).notNull(),
    version: integer('version').notNull(),
    snapshot: jsonb('snapshot').notNull().default({}),
    changedBy: uuid('changed_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('content_versions_res_idx').on(t.resourceType, t.resourceId)]
);

const userContentPreferences = pgTable(
  'user_content_preferences',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    interests: jsonb('interests').notNull().default([]),
    dismissedIds: jsonb('dismissed_ids').notNull().default([]),
    readIds: jsonb('read_ids').notNull().default([]),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('user_content_prefs_user_unique_idx').on(t.userId)]
);

const savedContentItems = pgTable(
  'saved_content_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    itemType: varchar('item_type', { length: 40 }).notNull(),
    itemId: varchar('item_id', { length: 120 }).notNull(),
    snapshot: jsonb('snapshot').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('saved_content_user_item_idx').on(t.userId, t.itemType, t.itemId)]
);

const challengeDefinitions = pgTable(
  'challenge_definitions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    challengeCode: varchar('challenge_code', { length: 80 }).notNull(),
    title: varchar('title', { length: 180 }).notNull(),
    description: text('description'),
    category: varchar('category', { length: 40 }),
    durationDays: integer('duration_days').notNull().default(7),
    status: varchar('status', { length: 24 }).notNull().default('active'),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('challenge_defs_code_unique_idx').on(t.challengeCode)]
);

const userChallengeParticipations = pgTable(
  'user_challenge_participations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    challengeCode: varchar('challenge_code', { length: 80 }).notNull(),
    status: varchar('status', { length: 24 }).notNull().default('active'),
    activityDates: jsonb('activity_dates').notNull().default([]),
    joinedAt: timestamp('joined_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('user_challenge_user_code_idx').on(t.userId, t.challengeCode)]
);

const userAchievements = pgTable(
  'user_achievements',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    achievementCode: varchar('achievement_code', { length: 80 }).notNull(),
    awardedAt: timestamp('awarded_at', { withTimezone: true }).defaultNow().notNull(),
    evidence: jsonb('evidence').notNull().default({}),
  },
  (t) => [uniqueIndex('user_achievements_user_code_idx').on(t.userId, t.achievementCode)]
);

const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    kind: varchar('kind', { length: 48 }).notNull(),
    title: varchar('title', { length: 180 }).notNull(),
    body: text('body'),
    dedupeKey: varchar('dedupe_key', { length: 160 }),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('notifications_user_dedupe_idx').on(t.userId, t.dedupeKey),
    index('notifications_user_read_idx').on(t.userId, t.readAt),
  ]
);

const reminderPreferences = pgTable(
  'reminder_preferences',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    timeZone: varchar('time_zone', { length: 80 }).notNull().default('UTC'),
    inAppEnabled: boolean('in_app_enabled').notNull().default(true),
    preferences: jsonb('preferences').notNull().default({}),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('reminder_prefs_user_unique_idx').on(t.userId)]
);

// ===========================================================================
// J. ADMINISTRATION, AUDIT LOGS & PLATFORM SETTINGS
// ===========================================================================

const adminAuditLogs = pgTable(
  'admin_audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    actorId: uuid('actor_id').references(() => users.id, { onDelete: 'set null' }),
    actorRole: varchar('actor_role', { length: 24 }),
    action: varchar('action', { length: 100 }).notNull(),
    targetType: varchar('target_type', { length: 64 }),
    targetId: varchar('target_id', { length: 120 }),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('audit_logs_actor_idx').on(t.actorId),
    index('audit_logs_action_created_idx').on(t.action, t.createdAt),
  ]
);

const platformSettings = pgTable('platform_settings', {
  key: varchar('key', { length: 80 }).primaryKey(),
  value: jsonb('value').notNull(),
  updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// ===========================================================================
// K. PROMPT 2 DOMAIN EXTENSIONS (GUEST SESSIONS, LEARNING HUB, TEMPLATES, FLAGS, MIGRATION AUDIT)
// ===========================================================================

const guestSessions = pgTable(
  'guest_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    username: varchar('username', { length: 40 }).notNull(),
    tokenJti: varchar('token_jti', { length: 120 }).notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('guest_sessions_jti_unique_idx').on(t.tokenJti),
    index('guest_sessions_expires_idx').on(t.expiresAt),
  ]
);

const routineTemplates = pgTable(
  'routine_templates',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    templateCode: varchar('template_code', { length: 80 }).notNull(),
    title: varchar('title', { length: 160 }).notNull(),
    domain: varchar('domain', { length: 24 }).notNull().default('skincare'),
    timeOfDay: varchar('time_of_day', { length: 24 }),
    description: text('description'),
    steps: jsonb('steps').notNull().default([]),
    status: varchar('status', { length: 24 }).notNull().default('published'),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('routine_templates_code_unique_idx').on(t.templateCode),
    index('routine_templates_domain_idx').on(t.domain, t.status),
  ]
);

const learningAcademies = pgTable(
  'learning_academies',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: varchar('slug', { length: 40 }).notNull(),
    title: varchar('title', { length: 160 }).notNull(),
    tagline: varchar('tagline', { length: 240 }),
    description: text('description'),
    iconName: varchar('icon_name', { length: 40 }).notNull().default('bulb'),
    accentTone: varchar('accent_tone', { length: 32 }).notNull().default('lavender'),
    difficultyRange: varchar('difficulty_range', { length: 64 }).notNull().default('Beginner to Advanced'),
    sortOrder: integer('sort_order').notNull().default(0),
    status: varchar('status', { length: 24 }).notNull().default('published'),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('learning_academies_slug_unique_idx').on(t.slug),
    index('learning_academies_status_sort_idx').on(t.status, t.sortOrder),
  ]
);

const learningPaths = pgTable(
  'learning_paths',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    pathCode: varchar('path_code', { length: 80 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    summary: text('summary'),
    targetAudience: varchar('target_audience', { length: 160 }),
    difficulty: varchar('difficulty', { length: 24 }).notNull().default('beginner'),
    estimatedMinutes: integer('estimated_minutes').notNull().default(120),
    courseCodes: jsonb('course_codes').notNull().default([]),
    learningObjectives: jsonb('learning_objectives').notNull().default([]),
    prerequisites: jsonb('prerequisites').notNull().default([]),
    completionCriteria: text('completion_criteria'),
    nextPathCodes: jsonb('next_path_codes').notNull().default([]),
    domainTags: jsonb('domain_tags').notNull().default([]),
    sortOrder: integer('sort_order').notNull().default(0),
    status: varchar('status', { length: 24 }).notNull().default('published'),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('learning_paths_code_unique_idx').on(t.pathCode),
    index('learning_paths_status_sort_idx').on(t.status, t.sortOrder),
  ]
);

const learningCourses = pgTable(
  'learning_courses',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courseCode: varchar('course_code', { length: 80 }).notNull(),
    academy: varchar('academy', { length: 40 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    summary: text('summary'),
    category: varchar('category', { length: 80 }),
    overview: text('overview'),
    learningObjectives: jsonb('learning_objectives').notNull().default([]),
    difficulty: varchar('difficulty', { length: 24 }).notNull().default('beginner'),
    estimatedMinutes: integer('estimated_minutes').notNull().default(25),
    prerequisites: jsonb('prerequisites').notNull().default([]),
    glossaryTerms: jsonb('glossary_terms').notNull().default([]),
    relatedCourseCodes: jsonb('related_course_codes').notNull().default([]),
    sources: jsonb('sources').notNull().default([]),
    topicTags: jsonb('topic_tags').notNull().default([]),
    keyTakeaways: jsonb('key_takeaways').notNull().default([]),
    commonMistakes: jsonb('common_mistakes').notNull().default([]),
    featured: boolean('featured').notNull().default(false),
    needsReview: boolean('needs_review').notNull().default(false),
    reviewNote: text('review_note'),
    lastReviewedAt: timestamp('last_reviewed_at', { withTimezone: true }),
    status: varchar('status', { length: 24 }).notNull().default('draft'),
    sortOrder: integer('sort_order').notNull().default(0),
    metadata: jsonb('metadata').notNull().default({}),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('learning_courses_code_unique_idx').on(t.courseCode),
    index('learning_courses_academy_status_idx').on(t.academy, t.status),
  ]
);

const learningChapters = pgTable(
  'learning_chapters',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => learningCourses.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 200 }).notNull(),
    summary: text('summary'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('learning_chapters_course_idx').on(t.courseId, t.sortOrder)]
);

const learningLessons = pgTable(
  'learning_lessons',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    chapterId: uuid('chapter_id')
      .notNull()
      .references(() => learningChapters.id, { onDelete: 'cascade' }),
    lessonCode: varchar('lesson_code', { length: 80 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    contentType: varchar('content_type', { length: 32 }).notNull().default('article'),
    summary: text('summary'),
    body: text('body'),
    sections: jsonb('sections').notNull().default({}),
    sources: jsonb('sources').notNull().default([]),
    glossaryTerms: jsonb('glossary_terms').notNull().default([]),
    visualAid: jsonb('visual_aid'),
    mediaMeta: jsonb('media_meta').notNull().default({}),
    estimatedMinutes: integer('estimated_minutes'),
    sortOrder: integer('sort_order').notNull().default(0),
    status: varchar('status', { length: 24 }).notNull().default('draft'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('learning_lessons_code_unique_idx').on(t.lessonCode),
    index('learning_lessons_chapter_idx').on(t.chapterId, t.sortOrder),
  ]
);

const learningQuizzes = pgTable(
  'learning_quizzes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    lessonId: uuid('lesson_id').references(() => learningLessons.id, { onDelete: 'cascade' }),
    courseId: uuid('course_id').references(() => learningCourses.id, { onDelete: 'cascade' }),
    quizCode: varchar('quiz_code', { length: 80 }),
    title: varchar('title', { length: 200 }).notNull(),
    description: text('description'),
    difficulty: varchar('difficulty', { length: 24 }).notNull().default('beginner'),
    category: varchar('category', { length: 64 }).notNull().default('general'),
    randomizeOrder: boolean('randomize_order').notNull().default(false),
    status: varchar('status', { length: 24 }).notNull().default('published'),
    questions: jsonb('questions').notNull().default([]),
    passingScorePct: integer('passing_score_pct').notNull().default(70),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('learning_quizzes_course_idx').on(t.courseId)]
);

const learningQuizAttempts = pgTable(
  'learning_quiz_attempts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull(),
    quizId: uuid('quiz_id')
      .notNull()
      .references(() => learningQuizzes.id, { onDelete: 'cascade' }),
    scorePct: integer('score_pct').notNull(),
    passed: boolean('passed').notNull().default(false),
    answers: jsonb('answers').notNull().default([]),
    topicBreakdown: jsonb('topic_breakdown').notNull().default({}),
    feedbackSnapshot: jsonb('feedback_snapshot').notNull().default([]),
    attemptedAt: timestamp('attempted_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('learning_quiz_attempts_user_idx').on(t.userId, t.quizId)]
);

const userLessonProgress = pgTable(
  'user_lesson_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull(),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => learningLessons.id, { onDelete: 'cascade' }),
    completed: boolean('completed').notNull().default(false),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    lastViewedAt: timestamp('last_viewed_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('user_lesson_progress_unique_idx').on(t.userId, t.lessonId)]
);

const userCourseProgress = pgTable(
  'user_course_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => learningCourses.id, { onDelete: 'cascade' }),
    lastLessonId: uuid('last_lesson_id').references(() => learningLessons.id, { onDelete: 'set null' }),
    completedLessonsCount: integer('completed_lessons_count').notNull().default(0),
    totalLessonsCount: integer('total_lessons_count').notNull().default(0),
    completionPct: integer('completion_pct').notNull().default(0),
    startedAt: timestamp('started_at', { withTimezone: true }).defaultNow().notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    /** @deprecated Unused legacy nullable columns retained only for non-destructive backward compatibility; certificates are excluded. */
    certificateCode: varchar('certificate_code', { length: 80 }),
    /** @deprecated Unused legacy nullable column retained only for non-destructive backward compatibility. */
    certificateIssuedAt: timestamp('certificate_issued_at', { withTimezone: true }),
    lastAccessedAt: timestamp('last_accessed_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('user_course_progress_unique_idx').on(t.userId, t.courseId),
    index('user_course_progress_user_idx').on(t.userId, t.lastAccessedAt),
  ]
);

const learningBookmarks = pgTable(
  'learning_bookmarks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull(),
    itemType: varchar('item_type', { length: 24 }).notNull(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => learningCourses.id, { onDelete: 'cascade' }),
    lessonId: uuid('lesson_id').references(() => learningLessons.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('learning_bookmarks_user_idx').on(t.userId, t.createdAt)]
);

const userLessonNotes = pgTable(
  'user_lesson_notes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => learningCourses.id, { onDelete: 'cascade' }),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => learningLessons.id, { onDelete: 'cascade' }),
    content: text('content').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('user_lesson_notes_unique_idx').on(t.userId, t.lessonId),
    index('user_lesson_notes_user_idx').on(t.userId, t.updatedAt),
  ]
);

const learningUserProfiles = pgTable(
  'learning_user_profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull(),
    interests: jsonb('interests').notNull().default([]),
    knowledgeLevel: varchar('knowledge_level', { length: 24 }).notNull().default('beginner'),
    dailyGoalLessons: integer('daily_goal_lessons').notNull().default(2),
    dailyGoalMinutes: integer('daily_goal_minutes').notNull().default(15),
    studyTimezone: varchar('study_timezone', { length: 80 }).notNull().default('UTC'),
    onboardingCompleted: boolean('onboarding_completed').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex('learning_user_profiles_user_unique_idx').on(t.userId)]
);

const learningFlashcardDecks = pgTable(
  'learning_flashcard_decks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    deckCode: varchar('deck_code', { length: 80 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    description: text('description'),
    academy: varchar('academy', { length: 40 }).notNull(),
    topic: varchar('topic', { length: 80 }).notNull(),
    difficulty: varchar('difficulty', { length: 24 }).notNull().default('beginner'),
    courseCode: varchar('course_code', { length: 80 }),
    sortOrder: integer('sort_order').notNull().default(0),
    status: varchar('status', { length: 24 }).notNull().default('published'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('learning_flashcard_decks_code_unique_idx').on(t.deckCode),
    index('learning_flashcard_decks_academy_status_idx').on(t.academy, t.status, t.sortOrder),
  ]
);

const learningFlashcards = pgTable(
  'learning_flashcards',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    cardCode: varchar('card_code', { length: 80 }).notNull(),
    deckId: uuid('deck_id')
      .notNull()
      .references(() => learningFlashcardDecks.id, { onDelete: 'cascade' }),
    frontQuestion: text('front_question').notNull(),
    backAnswer: text('back_answer').notNull(),
    hint: text('hint'),
    topic: varchar('topic', { length: 80 }).notNull(),
    difficulty: varchar('difficulty', { length: 24 }).notNull().default('beginner'),
    lessonCode: varchar('lesson_code', { length: 80 }),
    sortOrder: integer('sort_order').notNull().default(0),
    status: varchar('status', { length: 24 }).notNull().default('published'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('learning_flashcards_code_unique_idx').on(t.cardCode),
    index('learning_flashcards_deck_sort_idx').on(t.deckId, t.sortOrder),
    index('learning_flashcards_topic_idx').on(t.topic, t.status),
  ]
);

const userFlashcardProgress = pgTable(
  'user_flashcard_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull(),
    flashcardId: uuid('flashcard_id')
      .notNull()
      .references(() => learningFlashcards.id, { onDelete: 'cascade' }),
    status: varchar('status', { length: 24 }).notNull().default('needs_revision'),
    reviewCount: integer('review_count').notNull().default(0),
    correctCount: integer('correct_count').notNull().default(0),
    lastReviewedAt: timestamp('last_reviewed_at', { withTimezone: true }),
    nextReviewAt: timestamp('next_review_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('user_flashcard_progress_unique_idx').on(t.userId, t.flashcardId),
    index('user_flashcard_progress_user_status_idx').on(t.userId, t.status),
  ]
);

const learningBadgeDefinitions = pgTable(
  'learning_badge_definitions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    badgeCode: varchar('badge_code', { length: 80 }).notNull(),
    title: varchar('title', { length: 160 }).notNull(),
    description: text('description').notNull(),
    criteriaText: text('criteria_text').notNull(),
    category: varchar('category', { length: 48 }).notNull().default('milestone'),
    iconName: varchar('icon_name', { length: 40 }).notNull().default('award'),
    accentTone: varchar('accent_tone', { length: 32 }).notNull().default('purple'),
    ruleType: varchar('rule_type', { length: 48 }).notNull(),
    threshold: integer('threshold').notNull().default(1),
    ruleMeta: jsonb('rule_meta').notNull().default({}),
    sortOrder: integer('sort_order').notNull().default(0),
    status: varchar('status', { length: 24 }).notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('learning_badge_defs_code_unique_idx').on(t.badgeCode),
    index('learning_badge_defs_status_sort_idx').on(t.status, t.sortOrder),
  ]
);

const userLearningBadges = pgTable(
  'user_learning_badges',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull(),
    badgeCode: varchar('badge_code', { length: 80 }).notNull(),
    awardedAt: timestamp('awarded_at', { withTimezone: true }).defaultNow().notNull(),
    seenAt: timestamp('seen_at', { withTimezone: true }),
    evidence: jsonb('evidence').notNull().default({}),
  },
  (t) => [
    uniqueIndex('user_learning_badges_unique_idx').on(t.userId, t.badgeCode),
    index('user_learning_badges_user_awarded_idx').on(t.userId, t.awardedAt),
  ]
);

const learningActivityEvents = pgTable(
  'learning_activity_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull(),
    eventType: varchar('event_type', { length: 40 }).notNull(),
    targetType: varchar('target_type', { length: 32 }),
    targetId: varchar('target_id', { length: 120 }),
    topic: varchar('topic', { length: 80 }),
    durationMinutes: integer('duration_minutes').notNull().default(0),
    dateKey: varchar('date_key', { length: 16 }).notNull(),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('learning_activity_user_date_idx').on(t.userId, t.dateKey),
    index('learning_activity_user_type_created_idx').on(t.userId, t.eventType, t.createdAt),
  ]
);

const featureFlags = pgTable('feature_flags', {
  key: varchar('key', { length: 80 }).primaryKey(),
  enabled: boolean('enabled').notNull().default(false),
  description: text('description'),
  updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

const migrationAuditRecords = pgTable(
  'migration_audit_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    runId: varchar('run_id', { length: 80 }).notNull(),
    sourceSystem: varchar('source_system', { length: 40 }).notNull().default('mongodb'),
    mode: varchar('mode', { length: 24 }).notNull().default('dry_run'),
    status: varchar('status', { length: 24 }).notNull().default('completed'),
    summary: jsonb('summary').notNull().default({}),
    startedAt: timestamp('started_at', { withTimezone: true }).defaultNow().notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (t) => [index('migration_audit_run_idx').on(t.runId)]
);

const ragKnowledgeRecords = pgTable(
  'rag_knowledge_records',
  {
    knowledgeId: varchar('knowledge_id', { length: 120 }).primaryKey(),
    domain: varchar('domain', { length: 48 }).notNull(),
    category: varchar('category', { length: 160 }).notNull().default('General'),
    topic: varchar('topic', { length: 120 }).notNull().default('general'),
    title: varchar('title', { length: 260 }).notNull(),
    aliases: jsonb('aliases').notNull().default([]),
    summary: text('summary').notNull().default(''),
    content: text('content').notNull(),
    keywords: jsonb('keywords').notNull().default([]),
    tags: jsonb('tags').notNull().default([]),
    sourceName: varchar('source_name', { length: 320 }).notNull().default('RadiantSkincare Curated Library'),
    sourceUrl: text('source_url').notNull().default(''),
    sourceType: varchar('source_type', { length: 48 }).notNull().default('curated_library'),
    internalLink: varchar('internal_link', { length: 240 }).notNull().default('/learn'),
    evidenceLevel: varchar('evidence_level', { length: 48 }).notNull().default('common_practice'),
    verificationStatus: varchar('verification_status', { length: 32 }).notNull().default('draft'),
    publishedAt: varchar('published_at', { length: 32 }),
    lastReviewedAt: varchar('last_reviewed_at', { length: 32 }),
    version: integer('version').notNull().default(1),
    contentHash: varchar('content_hash', { length: 64 }).notNull(),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('rag_records_domain_status_idx').on(t.domain, t.verificationStatus),
    index('rag_records_status_updated_idx').on(t.verificationStatus, t.updatedAt),
  ]
);

const ragKnowledgeChunks = pgTable(
  'rag_knowledge_chunks',
  {
    chunkId: varchar('chunk_id', { length: 140 }).primaryKey(),
    knowledgeId: varchar('knowledge_id', { length: 120 })
      .notNull()
      .references(() => ragKnowledgeRecords.knowledgeId, { onDelete: 'cascade' }),
    chunkIndex: integer('chunk_index').notNull().default(0),
    domain: varchar('domain', { length: 48 }).notNull(),
    verificationStatus: varchar('verification_status', { length: 32 }).notNull().default('draft'),
    sectionTitle: varchar('section_title', { length: 300 }).notNull().default(''),
    chunkText: text('chunk_text').notNull(),
    embeddingModel: varchar('embedding_model', { length: 120 }),
    embeddingVersion: varchar('embedding_version', { length: 40 }),
    embeddingJson: jsonb('embedding_json'),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index('rag_chunks_knowledge_idx').on(t.knowledgeId),
    index('rag_chunks_domain_status_idx').on(t.domain, t.verificationStatus),
  ]
);

const ragIngestionJobs = pgTable(
  'rag_ingestion_jobs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    jobType: varchar('job_type', { length: 48 }).notNull().default('full_reindex'),
    status: varchar('status', { length: 24 }).notNull().default('running'),
    recordsProcessed: integer('records_processed').notNull().default(0),
    recordsUpserted: integer('records_upserted').notNull().default(0),
    recordsSkipped: integer('records_skipped').notNull().default(0),
    chunksWritten: integer('chunks_written').notNull().default(0),
    errorSummary: text('error_summary'),
    triggeredBy: varchar('triggered_by', { length: 120 }).default('script'),
    metadata: jsonb('metadata').notNull().default({}),
    startedAt: timestamp('started_at', { withTimezone: true }).defaultNow().notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (t) => [index('rag_ingestion_jobs_started_idx').on(t.startedAt)]
);

module.exports = {
  users,
  otpVerifications,
  legacyChecklistItems,
  legacyAnalysisHistory,
  skinProfiles,
  skinAssessments,
  skincarePlans,
  legacySubmissions,
  hairProfiles,
  haircarePlans,
  catalogProducts,
  ingredients,
  productIngredients,
  savedProducts,
  savedIngredientAnalyses,
  savedProductComparisons,
  routines,
  routineSteps,
  routineLogs,
  legacyRoutines,
  shelfProducts,
  patchTestRecords,
  journalEntries,
  dailyCheckIns,
  personalGoals,
  productExperiences,
  aiConversations,
  aiMessages,
  aiFeedback,
  contentItems,
  contentVersions,
  userContentPreferences,
  savedContentItems,
  challengeDefinitions,
  userChallengeParticipations,
  userAchievements,
  notifications,
  reminderPreferences,
  adminAuditLogs,
  platformSettings,
  guestSessions,
  routineTemplates,
  learningAcademies,
  learningPaths,
  learningCourses,
  learningChapters,
  learningLessons,
  learningQuizzes,
  learningQuizAttempts,
  userLessonProgress,
  userCourseProgress,
  learningBookmarks,
  userLessonNotes,
  learningUserProfiles,
  learningFlashcardDecks,
  learningFlashcards,
  userFlashcardProgress,
  learningBadgeDefinitions,
  userLearningBadges,
  learningActivityEvents,
  featureFlags,
  migrationAuditRecords,
  ragKnowledgeRecords,
  ragKnowledgeChunks,
  ragIngestionJobs,
};
