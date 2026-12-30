const INGREDIENT_CACHE_TTL_MS = 30 * 1000;
let cachedIngredients = null;
let cachedAt = 0;

function getCachedIngredients() {
  if (cachedIngredients && Date.now() - cachedAt < INGREDIENT_CACHE_TTL_MS) {
    return cachedIngredients;
  }
  return null;
}

function setCachedIngredients(list) {
  cachedIngredients = list;
  cachedAt = Date.now();
}

function invalidateIngredientCache() {
  cachedIngredients = null;
  cachedAt = 0;
}

module.exports = {
  INGREDIENT_CACHE_TTL_MS,
  getCachedIngredients,
  setCachedIngredients,
  invalidateIngredientCache,
};
