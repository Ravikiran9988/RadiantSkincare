const { eq, and, desc, asc, ilike, or } = require('drizzle-orm');
const { getDb } = require('../pool');
const {
  catalogProducts,
  ingredients,
  savedProducts,
  savedIngredientAnalyses,
  savedProductComparisons,
} = require('../schema');

async function listCatalogProducts({ domain, category, q, limit = 50, offset = 0 } = {}) {
  const db = getDb();
  const conditions = [];
  if (domain) conditions.push(eq(catalogProducts.domain, domain));
  if (category) conditions.push(eq(catalogProducts.category, category));
  if (q && q.trim()) {
    const pattern = `%${q.trim()}%`;
    conditions.push(
      or(
        ilike(catalogProducts.name, pattern),
        ilike(catalogProducts.category, pattern),
        ilike(catalogProducts.productCode, pattern)
      )
    );
  }
  const base = db.select().from(catalogProducts);
  const filtered = conditions.length ? base.where(and(...conditions)) : base;
  return filtered
    .orderBy(asc(catalogProducts.productCode))
    .limit(Math.min(Math.max(Number(limit) || 50, 1), 200))
    .offset(Math.max(Number(offset) || 0, 0));
}

async function upsertCatalogProduct(data) {
  const db = getDb();
  const [row] = await db
    .insert(catalogProducts)
    .values(data)
    .onConflictDoUpdate({
      target: catalogProducts.productCode,
      set: {
        name: data.name,
        category: data.category,
        description: data.description,
        suitableSkinTypes: data.suitableSkinTypes,
        targetConcerns: data.targetConcerns,
        usageInstructions: data.usageInstructions,
        precautions: data.precautions,
        keyIngredients: data.keyIngredients,
        updatedAt: new Date(),
      },
    })
    .returning();
  return row;
}

async function upsertIngredient(data) {
  const db = getDb();
  const [row] = await db
    .insert(ingredients)
    .values(data)
    .onConflictDoUpdate({
      target: ingredients.slug,
      set: {
        name: data.name,
        inciName: data.inciName,
        category: data.category,
        functionSummary: data.functionSummary,
        cautions: data.cautions,
        evidenceLevel: data.evidenceLevel,
        sourceReference: data.sourceReference,
        updatedAt: new Date(),
      },
    })
    .returning();
  return row;
}

async function saveProductBookmark(userId, productCode, snapshot = {}, notes = null) {
  const db = getDb();
  const [row] = await db
    .insert(savedProducts)
    .values({ userId, productCode, snapshot, notes })
    .onConflictDoNothing()
    .returning();
  return row || null;
}

async function listSavedProducts(userId) {
  const db = getDb();
  return db
    .select()
    .from(savedProducts)
    .where(eq(savedProducts.userId, userId))
    .orderBy(desc(savedProducts.createdAt));
}

async function removeSavedProduct(userId, productCode) {
  const db = getDb();
  const [deleted] = await db
    .delete(savedProducts)
    .where(and(eq(savedProducts.userId, userId), eq(savedProducts.productCode, productCode)))
    .returning({ id: savedProducts.id });
  return Boolean(deleted);
}

async function saveIngredientAnalysis(userId, data) {
  const db = getDb();
  const [row] = await db.insert(savedIngredientAnalyses).values({ userId, ...data }).returning();
  return row;
}

async function saveProductComparison(userId, data) {
  const db = getDb();
  const [row] = await db.insert(savedProductComparisons).values({ userId, ...data }).returning();
  return row;
}

module.exports = {
  listCatalogProducts,
  upsertCatalogProduct,
  upsertIngredient,
  saveProductBookmark,
  listSavedProducts,
  removeSavedProduct,
  saveIngredientAnalysis,
  saveProductComparison,
};
