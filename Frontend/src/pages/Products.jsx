import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Modal from '../components/Modal.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon, ProductGlyph } from '../components/GlowIcon.jsx';
import catalogProducts, {
  PRODUCT_TYPES,
  SKIN_CONCERNS,
  SKIN_TYPES,
} from '../data/products.js';
import everydayEssentials from '../data/everydayEssentials.js';
import beginnerTips from '../data/beginnerTips.js';
import { getRecommendations, normalizeConcern, normalizeSkinType } from '../data/skincareRecommender.js';
import { getSkincareTips } from '../data/skincareTips.js';
import INGREDIENT_GUIDE, {
  checkIngredientInteractions,
  getProductsByIngredient,
} from '../data/ingredientIntelligence.js';
import { addChecklistItem, explainProductRecommendation } from '../services/api.js';
import RecommendationCard from '../components/RecommendationCard.jsx';
import './ContentPages.css';

const TYPE_TO_GLYPH = {
  Cleanser: { variant: 'cleanser', tone: 'purple' },
  Moisturizer: { variant: 'moisturizer', tone: 'pink' },
  Sunscreen: { variant: 'sunscreen', tone: 'green' },
  Essence: { variant: 'mist', tone: 'purple' },
  Serum: { variant: 'daily', tone: 'pink' },
  Treatment: { variant: 'mattifying', tone: 'purple' },
  'Eye Care': { variant: 'cream', tone: 'pink' },
  'Body Care': { variant: 'cream', tone: 'green' },
  'Complete Routine': { variant: 'daily', tone: 'purple' },
  'Lip Care': { variant: 'lipbalm', tone: 'green' },
};

function getGlyph(productType) {
  return TYPE_TO_GLYPH[productType] || { variant: 'daily', tone: 'purple' };
}

function Products() {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeSkinType, setActiveSkinType] = useState('All');
  const [activeConcern, setActiveConcern] = useState('All');
  const [activeCategory, setActiveCategory] = useState('Any Product');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedIngredient, setSelectedIngredient] = useState(INGREDIENT_GUIDE[0]);
  const [visibleCount, setVisibleCount] = useState(24);
  const [addingId, setAddingId] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [productExplanation, setProductExplanation] = useState(null);
  const [explanationLoading, setExplanationLoading] = useState(false);
  const [explanationError, setExplanationError] = useState('');

  // Honor pre-selected skinType/concern passed from AI Consultation
  useEffect(() => {
    const state = location.state;
    if (!state) return;
    const normSkin = normalizeSkinType(state.skinType);
    const normConcern = normalizeConcern(state.concern);
    if (normSkin) setActiveSkinType(normSkin);
    if (normConcern) setActiveConcern(normConcern);
  }, [location.state]);

  const isBeginnerMode =
    activeSkinType === 'Not Sure' || activeConcern === 'Not Sure';

  const hasMatcherInput =
    !isBeginnerMode && (activeSkinType !== 'All' || activeConcern !== 'All');

  const recommendedMatches = useMemo(() => {
    if (!hasMatcherInput) return [];
    const skinArg = activeSkinType === 'All' ? '' : activeSkinType;
    const concernArg = activeConcern === 'All' ? '' : activeConcern;
    return getRecommendations(concernArg, skinArg, activeCategory, 6);
  }, [hasMatcherInput, activeSkinType, activeConcern, activeCategory]);

  const routineTips = useMemo(() => {
    if (!hasMatcherInput) return [];
    if (activeSkinType === 'All') return [];
    const concernArg = activeConcern === 'All' ? '' : activeConcern;
    return getSkincareTips(activeSkinType, concernArg);
  }, [hasMatcherInput, activeSkinType, activeConcern]);

  const filteredCatalog = useMemo(() => {
    if (isBeginnerMode) return everydayEssentials;

    const q = searchQuery.trim().toLowerCase();
    return catalogProducts.filter((product) => {
      const matchesSkin =
        activeSkinType === 'All' ||
        (product.skin_types || []).includes(activeSkinType);
      const matchesConcern =
        activeConcern === 'All' ||
        (product.concerns || []).includes(activeConcern);
      const matchesCategory =
        activeCategory === 'Any Product' ||
        product.product_type === activeCategory;
      const matchesSearch =
        !q ||
        product.product_name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        (product.key_ingredients || []).some((ing) => ing.toLowerCase().includes(q));

      return matchesSkin && matchesConcern && matchesCategory && matchesSearch;
    });
  }, [isBeginnerMode, activeSkinType, activeConcern, activeCategory, searchQuery]);

  useEffect(() => {
    setVisibleCount(24);
  }, [activeSkinType, activeConcern, activeCategory, searchQuery]);

  const clearFilters = () => {
    setActiveSkinType('All');
    setActiveConcern('All');
    setActiveCategory('Any Product');
    setSearchQuery('');
    setVisibleCount(24);
  };

  const hasActiveFilters =
    activeSkinType !== 'All' ||
    activeConcern !== 'All' ||
    activeCategory !== 'Any Product' ||
    Boolean(searchQuery.trim());

  const handleOpenProductModal = (product) => {
    setSelectedProduct(product);
    setProductExplanation(null);
    setExplanationError('');
    setExplanationLoading(false);
  };

  const handleCloseProductModal = () => {
    setSelectedProduct(null);
    setProductExplanation(null);
    setExplanationError('');
    setExplanationLoading(false);
  };

  const handleCheckSuitability = async (product) => {
    const isLoggedIn =
      localStorage.getItem('isLoggedIn') === 'true' &&
      Boolean(localStorage.getItem('token'));
    if (!isLoggedIn) {
      setShowAuthModal(true);
      return;
    }

    setExplanationLoading(true);
    setExplanationError('');
    setProductExplanation(null);
    try {
      const params = {};
      if (activeSkinType !== 'All' && activeSkinType !== 'Not Sure') {
        params.skinType = activeSkinType;
      }
      if (activeConcern !== 'All' && activeConcern !== 'Not Sure') {
        params.concerns = activeConcern;
      }
      const { data } = await explainProductRecommendation(product.product_id, params);
      setProductExplanation(data?.evaluation || null);
    } catch (err) {
      setExplanationError(
        err.response?.data?.message || 'Unable to load suitability explanation right now.'
      );
    } finally {
      setExplanationLoading(false);
    }
  };

  const handleAddToRoutine = async (product) => {
    const isLoggedIn =
      localStorage.getItem('isLoggedIn') === 'true' &&
      Boolean(localStorage.getItem('token'));

    if (!isLoggedIn) {
      setShowAuthModal(true);
      return;
    }

    setAddingId(product.product_id);
    try {
      const { data } = await addChecklistItem({
        step: `${product.product_name} (${product.product_type})`,
        timeOfDay: product.routine || 'AM | PM',
        productId: product.product_id,
        productName: product.product_name,
      });
      if (data?.alreadyExists) {
        toast.info(`${product.product_name} is already in your routine.`);
      } else {
        toast.success(`Added ${product.product_name} to your routine.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add product to routine.');
    } finally {
      setAddingId(null);
    }
  };

  const ingredientProducts = useMemo(
    () => getProductsByIngredient(selectedIngredient?.name || '', 4),
    [selectedIngredient]
  );

  const selectedProductWarnings = useMemo(
    () => checkIngredientInteractions(selectedProduct?.key_ingredients || []),
    [selectedProduct]
  );

  const renderProductCard = (product, scoreMeta = null, score = null) => {
    const glyph = getGlyph(product.product_type);
    return (
      <article key={product.product_id} className="card card-hover catalog-card">
        <div className={`catalog-thumb catalog-thumb--${glyph.tone}`} aria-hidden="true">
          <ProductGlyph variant={glyph.variant} tone={glyph.tone} />
        </div>
        <div className="catalog-body">
          <div className="catalog-heading">
            <div>
              <h2 className="catalog-name">{product.product_name}</h2>
              <p className="catalog-brand">
                {product.product_type} · {product.routine || 'AM | PM'}
              </p>
            </div>
            {scoreMeta && (
              <span className="badge badge-purple" title={`Match score: ${score}/100`}>
                {scoreMeta.label} ({score}%)
              </span>
            )}
          </div>
          <p className="catalog-description">{product.description}</p>
          <div className="catalog-tags" aria-label="Key ingredients">
            {(product.key_ingredients || []).slice(0, 3).map((ing) => (
              <span key={ing} className="badge badge-purple">
                {ing}
              </span>
            ))}
          </div>
          <div className="catalog-skin">
            <span className="catalog-skin-label">Skin types</span>
            <span>{(product.skin_types || []).join(' · ')}</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleOpenProductModal(product)}
            >
              Quick View
            </button>
            <Link
              to={`/products/${encodeURIComponent(product.product_id)}`}
              className="btn btn-secondary btn-sm"
            >
              Full Page
            </Link>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={addingId === product.product_id}
              onClick={() => handleAddToRoutine(product)}
            >
              {addingId === product.product_id ? 'Adding…' : '+ Add to Routine'}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="content-page">
      <div className="page-shell">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Products' }]} />
        <header className="page-hero">
          <span className="eyebrow">
            <BrandSparkle size={13} /> Product discovery · {catalogProducts.length} formulations
          </span>
          <h1>Non-Branded Skincare Catalog &amp; Matcher</h1>
          <p>
            Explore {catalogProducts.length} science-informed, non-branded skincare formulations. Match by skin type,
            concern, category, or key active ingredient and add steps directly to your routine.
          </p>
          <div style={{ marginTop: '0.85rem' }}>
            <Link to="/intelligence" className="btn btn-secondary btn-sm">
              <Icon name="leaf" size={15} /> Open Product Intelligence (Analyzer, Compatibility &amp; Compare)
            </Link>
          </div>
        </header>

        <section className="card products-filters" aria-label="Filter and match products">
          <div className="form-field" style={{ marginBottom: '1rem' }}>
            <label className="form-label" htmlFor="product-search">
              Search by product, concern, or ingredient
            </label>
            <input
              id="product-search"
              type="search"
              className="form-input"
              placeholder="e.g., Niacinamide, Salicylic Acid, Ceramides, Cleanser…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-group" role="group" aria-labelledby="skin-type-filter-label">
            <h2 id="skin-type-filter-label" className="filter-label">
              Skin type
            </h2>
            <div className="filter-chips">
              {['All', ...SKIN_TYPES].map((type) => (
                <button
                  key={type}
                  type="button"
                  className="chip"
                  aria-pressed={activeSkinType === type}
                  onClick={() => setActiveSkinType(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group" role="group" aria-labelledby="concern-filter-label">
            <h2 id="concern-filter-label" className="filter-label">
              Skin concern
            </h2>
            <div className="filter-chips">
              {['All', ...SKIN_CONCERNS].map((concern) => (
                <button
                  key={concern}
                  type="button"
                  className="chip"
                  aria-pressed={activeConcern === concern}
                  onClick={() => setActiveConcern(concern)}
                >
                  {concern}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group" role="group" aria-labelledby="category-filter-label">
            <h2 id="category-filter-label" className="filter-label">
              Product category
            </h2>
            <div className="filter-chips">
              {PRODUCT_TYPES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className="chip"
                  aria-pressed={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {isBeginnerMode && (
          <section className="card" style={{ marginBottom: '1.5rem' }} aria-labelledby="beginner-essentials-title">
            <h2 id="beginner-essentials-title" className="card-title">
              Not Sure Where to Start? Everyday Essentials
            </h2>
            <p className="card-subtitle" style={{ marginBottom: '0.75rem' }}>
              Showing {everydayEssentials.length} foundational beginner-friendly essentials while you learn your skin profile.
            </p>
            <ul style={{ margin: '0 0 0 1.2rem' }}>
              {beginnerTips.slice(0, 4).map((t) => (
                <li key={t.title}>
                  <strong>{t.title}:</strong> {t.tip}
                </li>
              ))}
            </ul>
          </section>
        )}

        {recommendedMatches.length > 0 && (
          <section style={{ marginBottom: '2rem' }} aria-labelledby="smart-matches-title">
            <div className="results-bar">
              <h2 id="smart-matches-title" style={{ margin: 0, fontSize: '1.25rem' }}>
                Top Recommended Matches ({recommendedMatches.length})
              </h2>
            </div>
            <div className="catalog-grid">
              {recommendedMatches.map((entry) =>
                renderProductCard(entry.product, entry.scoreMeta, entry.score)
              )}
            </div>
            {routineTips.length > 0 && (
              <div className="card" style={{ marginTop: '1rem' }}>
                <h3 className="card-title" style={{ fontSize: '1rem' }}>
                  Profile Guidance Tips
                </h3>
                <ul style={{ margin: '0.5rem 0 0 1.2rem' }}>
                  {routineTips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        <div className="results-bar">
          <p aria-live="polite">
            Showing <strong>{filteredCatalog.length}</strong>{' '}
            {filteredCatalog.length === 1 ? 'formulation' : 'formulations'}
            {hasActiveFilters ? ' matching your filters' : ` across ${catalogProducts.length} catalog items`}
          </p>
          {hasActiveFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        {filteredCatalog.length === 0 ? (
          <div className="empty-state catalog-empty">
            <span className="empty-state-icon" aria-hidden="true">
              <Icon name="search" size={20} />
            </span>
            <span>
              <strong>No formulations match those filters.</strong> Try broadening your search or clearing filters.
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="catalog-grid">
              {filteredCatalog.slice(0, visibleCount).map((product) => renderProductCard(product))}
            </div>
            {filteredCatalog.length > visibleCount && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.25rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setVisibleCount((prev) => prev + 24)}
                >
                  Show More ({filteredCatalog.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}

        {/* Ingredient Intelligence Section (Phase E) */}
        <section className="card" style={{ marginTop: '2.5rem' }} aria-labelledby="ingredient-intel-title">
          <div className="card-header">
            <div>
              <h2 id="ingredient-intel-title" className="card-title">
                Ingredient Intelligence
              </h2>
              <p className="card-subtitle">
                Understand how key active ingredients work, how to layer them safely, and which catalog formulations feature them.
              </p>
            </div>
            <span className="card-icon" aria-hidden="true">
              <Icon name="bulb" size={20} />
            </span>
          </div>

          <div className="filter-chips" style={{ marginBottom: '1rem' }}>
            {INGREDIENT_GUIDE.map((ing) => (
              <button
                key={ing.id}
                type="button"
                className="chip"
                aria-pressed={selectedIngredient?.id === ing.id}
                onClick={() => setSelectedIngredient(ing)}
              >
                {ing.name}
              </button>
            ))}
          </div>

          {selectedIngredient && (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              <div>
                <h3 style={{ margin: '0 0 0.25rem 0' }}>
                  {selectedIngredient.name} — <span style={{ fontWeight: 400 }}>{selectedIngredient.category}</span>
                </h3>
                <p style={{ margin: 0 }}>{selectedIngredient.summary}</p>
              </div>
              <div className="catalog-tags">
                {selectedIngredient.concerns.map((c) => (
                  <span key={c} className="badge badge-purple">
                    {c}
                  </span>
                ))}
              </div>
              <p style={{ margin: 0 }}>
                <strong>Usage:</strong> {selectedIngredient.usage}
              </p>
              <p style={{ margin: 0 }}>
                <strong>Safety &amp; Layering:</strong> {selectedIngredient.safety}
              </p>
              <p style={{ margin: 0 }}>
                <strong>Pairs well with:</strong> {selectedIngredient.pairsWellWith.join(', ')}
                {selectedIngredient.avoidCombiningWith.length > 0 && (
                  <> · <strong>Avoid combining in same layer:</strong> {selectedIngredient.avoidCombiningWith.join(', ')}</>
                )}
              </p>
              {ingredientProducts.length > 0 && (
                <div>
                  <strong>Matching formulations:</strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.4rem' }}>
                    {ingredientProducts.map((p) => (
                      <button
                        key={p.product_id}
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleOpenProductModal(p)}
                      >
                        {p.product_name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="page-cta" aria-labelledby="products-cta-title">
          <span className="page-cta-ornament" aria-hidden="true">
            <BrandSparkle size={52} />
          </span>
          <div className="page-cta-copy">
            <h2 id="products-cta-title">Ready to track your daily routine?</h2>
            <p>
              Open your dashboard to check off AM and PM steps, monitor screening trends, and get climate-aware skincare guidance.
            </p>
          </div>
          <div className="page-cta-actions">
            <Link to="/dashboard" className="btn btn-light">
              Open Dashboard <Icon name="arrowRight" size={17} />
            </Link>
            <Link to="/ai-consultation" className="btn btn-on-brand">
              Try AI Screening
            </Link>
          </div>
        </section>

        <p className="content-disclaimer">
          <Icon name="bulb" size={15} />
          <span>
            Product guidance is for general skincare education only and is not medical advice. Always patch test new formulations.
          </span>
        </p>
      </div>

      {/* Product Detail Modal */}
      <Modal
        isOpen={Boolean(selectedProduct)}
        onClose={handleCloseProductModal}
        title={selectedProduct?.product_name || 'Product Details'}
      >
        {selectedProduct && (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <p style={{ margin: 0 }}>
              <strong>Category:</strong> {selectedProduct.product_type} · <strong>Routine:</strong> {selectedProduct.routine}
            </p>
            <p style={{ margin: 0 }}>{selectedProduct.description}</p>
            <div>
              <strong>Key Ingredients:</strong>{' '}
              {(selectedProduct.key_ingredients || []).join(', ')}
            </div>
            <div>
              <strong>Why Recommended:</strong> {selectedProduct.why_recommended}
            </div>
            <div>
              <strong>How to Use:</strong> {selectedProduct.how_to_use}
            </div>
            {selectedProduct.tips && (
              <div>
                <strong>Tips:</strong> {selectedProduct.tips}
              </div>
            )}
            <div>
              <strong>Safety Notes:</strong> {selectedProduct.safety_notes}
            </div>
            {selectedProductWarnings.length > 0 && (
              <div className="alert alert-info">
                <div>
                  <strong>Ingredient Layering Notes:</strong>
                  <ul style={{ margin: '0.25rem 0 0 1.2rem' }}>
                    {selectedProductWarnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ justifySelf: 'start' }}
                disabled={explanationLoading}
                onClick={() => handleCheckSuitability(selectedProduct)}
              >
                {explanationLoading ? 'Checking Suitability…' : 'Check Suitability for My Profile'}
              </button>
              {explanationError && (
                <div className="rec-conflict-box" role="alert">
                  {explanationError}
                </div>
              )}
              {productExplanation && (
                <RecommendationCard evaluation={productExplanation} />
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={handleCloseProductModal}>
                Close
              </button>
              <Link
                to={`/products/${encodeURIComponent(selectedProduct.product_id)}`}
                className="btn btn-secondary"
              >
                Full Details
              </Link>
              <button
                type="button"
                className="btn btn-primary"
                disabled={addingId === selectedProduct.product_id}
                onClick={() => handleAddToRoutine(selectedProduct)}
              >
                {addingId === selectedProduct.product_id ? 'Adding…' : '+ Add to Routine'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Auth Prompt Modal for Guests */}
      <Modal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        title="Sign in to save your routine"
      >
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <p style={{ margin: 0 }}>
            Log in or create a free Radiant Skincare account to save products to your morning and evening routines.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowAuthModal(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/login')}>
              Log In
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Products;
