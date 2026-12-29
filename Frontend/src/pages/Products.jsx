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
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';
import './ContentPages.css';

const TYPE_TO_GLYPH = {
  Cleanser: { variant: 'cleanser', tone: 'purple' },
  Moisturizer: { variant: 'cream', tone: 'pink' },
  Sunscreen: { variant: 'sunscreen', tone: 'green' },
  Essence: { variant: 'mist', tone: 'purple' },
  Serum: { variant: 'daily', tone: 'pink' },
  Treatment: { variant: 'mattifying', tone: 'purple' },
  'Eye Care': { variant: 'lipbalm', tone: 'pink' },
  'Body Care': { variant: 'cream', tone: 'green' },
  'Complete Routine': { variant: 'sunscreen', tone: 'purple' },
  'Lip Care': { variant: 'lipbalm', tone: 'green' },
};

const PRODUCT_TOOLS = [
  { to: '/intelligence', icon: 'search', title: 'Product Intelligence', desc: 'Advanced filtering, side-by-side compare & saved items.' },
  { to: '/ingredients', icon: 'leaf', title: 'Ingredient Analyzer', desc: 'Paste any INCI list to decode cosmetic functions.' },
  { to: '/intelligence?tab=compatibility', icon: 'shield', title: 'Compatibility Checker', desc: 'Check active pairings before layering in one routine.' },
  { to: '/shelf', icon: 'bottle', title: 'My Product Shelf', desc: 'Track products you own, opening dates & expiry.' },
];

function getGlyph(productType) {
  return TYPE_TO_GLYPH[productType] || { variant: 'daily', tone: 'purple' };
}

function Products() {
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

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

  const recommendedIdSet = useMemo(
    () => new Set(recommendedMatches.map((entry) => entry.product.product_id)),
    [recommendedMatches]
  );

  const routineTips = useMemo(() => {
    if (!hasMatcherInput || activeSkinType === 'All') return [];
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

  // Exclude featured top matches from the Browse grid so users never see 6 identical cards twice
  const browseCatalog = useMemo(() => {
    if (recommendedIdSet.size === 0) return filteredCatalog;
    return filteredCatalog.filter((product) => !recommendedIdSet.has(product.product_id));
  }, [filteredCatalog, recommendedIdSet]);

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

  const renderProductCard = (product, scoreMeta = null, score = null, isFeaturedMatch = false) => {
    const glyph = getGlyph(product.product_type);
    const keyIngs = product.key_ingredients || [];
    const matchedConcern =
      activeConcern !== 'All' && (product.concerns || []).includes(activeConcern)
        ? activeConcern
        : product.concerns?.[0] || '';

    return (
      <article key={product.product_id} className="card-hover catalog-card">
        <div className="catalog-card-top">
          <div className={`catalog-glyph-box catalog-glyph-box--${glyph.tone}`} aria-hidden="true">
            <ProductGlyph variant={glyph.variant} tone={glyph.tone} />
          </div>
          <div className="catalog-heading-meta">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.25rem' }}>
              <span className="badge badge-neutral">{product.product_type}</span>
              <span className="badge badge-pink">{product.routine || 'AM | PM'}</span>
              {scoreMeta && (
                <span className="badge badge-purple" title={`Suitability score: ${score}/100`}>
                  {isFeaturedMatch && matchedConcern ? `${scoreMeta.label} · ${matchedConcern}` : scoreMeta.label}
                </span>
              )}
            </div>
            <h2 className="catalog-name">{product.product_name}</h2>
          </div>
        </div>

        <div className="catalog-body">
          <p className="catalog-description">{product.description}</p>

          {keyIngs.length > 0 && (
            <div className="catalog-tags" aria-label="Key ingredients">
              {keyIngs.slice(0, 3).map((ing) => (
                <span key={ing} className="badge badge-purple">
                  {ing}
                </span>
              ))}
              {keyIngs.length > 3 && (
                <span className="badge badge-neutral">+{keyIngs.length - 3}</span>
              )}
            </div>
          )}

          <div className="catalog-skin">
            <span className="catalog-skin-label">Suitable skin types</span>
            <span>{(product.skin_types || []).join(' · ')}</span>
          </div>

          <div className="catalog-card-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm btn-block"
              disabled={addingId === product.product_id}
              onClick={() => handleAddToRoutine(product)}
            >
              {addingId === product.product_id ? 'Adding…' : '+ Add to Routine'}
            </button>
            <div className="catalog-card-secondary">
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
                Full Details
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container" style={{ display: 'grid', gap: '1.5rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
            { label: 'Products' },
          ]}
        />

        {/* 1. Workspace Hero Header (consistent with Skin & Hair Dashboards) */}
        <header className="workspace-hero-card workspace-hero-card--skin">
          <div style={{ maxWidth: '640px' }}>
            <span className="eyebrow" style={{ marginBottom: '0.45rem', display: 'inline-flex' }}>
              <BrandSparkle size={13} /> Product Explorer · {catalogProducts.length} formulations
            </span>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.65rem, 3vw, 2.2rem)' }}>
              Your Products, Your Routine
            </h1>
            <p style={{ margin: 0, color: 'var(--color-body)' }}>
              Browse non-branded formulations matched to your skin type, concern, and active ingredients — educational only, never a store.
            </p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/intelligence" className="btn btn-primary btn-sm">
              Product Intelligence
            </Link>
            <Link to="/ingredients" className="btn btn-secondary btn-sm">
              Ingredient Analyzer
            </Link>
            <Link to="/intelligence?tab=compare" className="btn btn-secondary btn-sm">
              Compare Formulations
            </Link>
          </div>
        </header>

        {/* 2. Compact Matcher & Filter Card */}
        <section className="card products-toolbar" aria-label="Filter and match products">
          <div className="products-toolbar-top">
            <div>
              <h2 className="card-title" style={{ marginBottom: '0.15rem' }}>
                Filter &amp; Match Formulations
              </h2>
              <p className="card-subtitle" style={{ margin: 0 }} aria-live="polite">
                Showing <strong>{filteredCatalog.length}</strong>{' '}
                {filteredCatalog.length === 1 ? 'formulation' : 'formulations'}
                {hasActiveFilters ? ' matching your selection' : ` across ${catalogProducts.length} reference entries`}
              </p>
            </div>
            {hasActiveFilters && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
                Clear all filters
              </button>
            )}
          </div>

          <div className="products-filter-row">
            <div className="form-field">
              <label className="form-label" htmlFor="product-search">
                Search products or actives
              </label>
              <input
                id="product-search"
                type="search"
                className="form-input"
                placeholder="Search products or actives…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="concern-filter-select">
                Skin concern
              </label>
              <select
                id="concern-filter-select"
                className="form-select"
                value={activeConcern}
                onChange={(e) => setActiveConcern(e.target.value)}
              >
                <option value="All">All concerns</option>
                {SKIN_CONCERNS.map((concern) => (
                  <option key={concern} value={concern}>
                    {concern}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="category-filter-select">
                Product category
              </label>
              <select
                id="category-filter-select"
                className="form-select"
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value)}
              >
                {PRODUCT_TYPES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="filter-group" role="group" aria-labelledby="skin-type-filter-label">
            <span id="skin-type-filter-label" className="filter-label">
              Skin type
            </span>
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
        </section>

        {/* 3. Beginner Mode Notice */}
        {isBeginnerMode && (
          <section className="card" aria-labelledby="beginner-essentials-title">
            <h2 id="beginner-essentials-title" className="card-title">
              Not Sure Where to Start? Everyday Essentials
            </h2>
            <p className="card-subtitle" style={{ marginBottom: '0.75rem' }}>
              Showing {everydayEssentials.length} foundational beginner-friendly essentials while you learn your skin profile.
            </p>
            <ul style={{ margin: '0 0 0 1.2rem', lineHeight: 1.7 }}>
              {beginnerTips.slice(0, 4).map((t) => (
                <li key={t.title}>
                  <strong>{t.title}:</strong> {t.tip}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 4. Top Recommended Matches (De-duplicated from browseCatalog below) */}
        {recommendedMatches.length > 0 && (
          <section className="card" style={{ display: 'grid', gap: '1rem' }} aria-labelledby="smart-matches-title">
            <div className="products-results-bar">
              <div>
                <h2 id="smart-matches-title" className="card-title" style={{ marginBottom: '0.15rem' }}>
                  Top Recommended Matches ({recommendedMatches.length})
                </h2>
                <p className="card-subtitle" style={{ margin: 0 }}>
                  Highest deterministic rule matches for{' '}
                  {activeSkinType !== 'All' ? `${activeSkinType} skin` : 'your selected filters'}
                  {activeConcern !== 'All' ? ` targeting ${activeConcern}` : ''}.
                </p>
              </div>
              <Link to="/skincare-plan" className="btn btn-secondary btn-sm">
                Build Skincare Plan →
              </Link>
            </div>

            <div className="catalog-grid">
              {recommendedMatches.map((entry) =>
                renderProductCard(entry.product, entry.scoreMeta, entry.score, true)
              )}
            </div>

            {routineTips.length > 0 && (
              <div
                style={{
                  padding: '0.9rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--color-primary-soft)',
                  border: '1px solid rgba(107, 70, 193, 0.14)',
                }}
              >
                <strong style={{ display: 'block', marginBottom: '0.35rem', color: 'var(--color-heading)' }}>
                  Routine guidance for {activeSkinType} skin
                </strong>
                <ul style={{ margin: '0 0 0 1.15rem', lineHeight: 1.65, fontSize: '0.9rem' }}>
                  {routineTips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* 5. Browse Formulations Grid (De-duplicated when top matches exist) */}
        <section style={{ display: 'grid', gap: '1rem' }} aria-labelledby="catalog-browse-heading">
          {recommendedMatches.length > 0 && browseCatalog.length > 0 && (
            <div className="products-results-bar">
              <h2 id="catalog-browse-heading" className="card-title" style={{ margin: 0 }}>
                More Matching Formulations ({browseCatalog.length})
              </h2>
            </div>
          )}

          {filteredCatalog.length === 0 ? (
            <div className="empty-state catalog-empty card">
              <span className="empty-state-icon" aria-hidden="true">
                <Icon name="search" size={20} />
              </span>
              <span>
                <strong>No formulations match those filters.</strong> Try broadening your search or clearing filters.
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
                Clear all filters
              </button>
            </div>
          ) : browseCatalog.length > 0 ? (
            <>
              {recommendedMatches.length === 0 && (
                <h2 id="catalog-browse-heading" className="sr-only">
                  Browse formulations
                </h2>
              )}
              <div className="catalog-grid">
                {browseCatalog.slice(0, visibleCount).map((product) => renderProductCard(product))}
              </div>
              {browseCatalog.length > visibleCount && (
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setVisibleCount((prev) => prev + 24)}
                  >
                    Show More ({browseCatalog.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          ) : null}
        </section>

        {/* 6. Connected Product & Ingredient Tools (matches Skin & Hair Dashboards) */}
        <section className="card" aria-labelledby="product-tools-title">
          <div style={{ marginBottom: '0.85rem' }}>
            <h2 id="product-tools-title" className="card-title" style={{ marginBottom: '0.2rem' }}>
              Your Product &amp; Ingredient Tools
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Inspect ingredient labels, check compatibility rules, compare formulas side by side, or track products you own.
            </p>
          </div>
          <div className="quick-start-grid">
            {PRODUCT_TOOLS.map((tool) => (
              <Link
                key={tool.to}
                to={tool.to}
                className="quick-start-card"
                style={{ textDecoration: 'none' }}
              >
                <strong>
                  <Icon name={tool.icon} size={16} /> {tool.title}
                </strong>
                <span>{tool.desc}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 7. Ingredient Intelligence Quick Spotlight */}
        <section className="card" aria-labelledby="ingredient-intel-title">
          <div className="card-header">
            <div>
              <h2 id="ingredient-intel-title" className="card-title">
                Quick Ingredient Spotlights
              </h2>
              <p className="card-subtitle">
                Pick a popular active below to see how it works, layering cautions, and matching reference formulations.
              </p>
            </div>
            <Link to="/ingredients" className="btn btn-secondary btn-sm">
              Open Full Analyzer →
            </Link>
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
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
                <span className="catalog-skin-label" style={{ marginRight: '0.25rem' }}>Targets:</span>
                {selectedIngredient.concerns.map((c) => (
                  <span key={c} className="badge badge-neutral">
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

        <p className="content-disclaimer" style={{ marginTop: 0 }}>
          <Icon name="bulb" size={15} />
          <span>
            Product guidance is for general skincare education only and is not medical advice. Always patch test new formulations.
          </span>
        </p>
      </div>

      {/* Product Quick View Modal */}
      <Modal
        isOpen={Boolean(selectedProduct)}
        onClose={handleCloseProductModal}
        title={selectedProduct?.product_name || 'Product Details'}
      >
        {selectedProduct && (
          <div style={{ display: 'grid', gap: '0.6rem' }}>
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
            <div className="catalog-modal-footer">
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

      {/* Sign In Prompt Modal */}
      <Modal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        title="Sign in to save your routine"
      >
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <p style={{ margin: 0 }}>
            Sign in or create a free Radiant Skincare account to save products to your morning and evening routines.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowAuthModal(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/login')}>
              Sign In
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Products;
