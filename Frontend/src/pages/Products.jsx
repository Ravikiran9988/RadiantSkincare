import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Modal from '../components/Modal.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon, ProductGlyph } from '../components/GlowIcon.jsx';
import { SKIN_CONCERNS, SKIN_TYPES } from '../data/products.js';
import beginnerTips from '../data/beginnerTips.js';
import { normalizeConcern, normalizeSkinType } from '../data/skincareRecommender.js';
import { getSkincareTips } from '../data/skincareTips.js';
import INGREDIENT_GUIDE, { checkIngredientInteractions } from '../data/ingredientIntelligence.js';
import {
  addChecklistItem,
  explainProductRecommendation,
  getPIMetadata,
  getPIProductDetail,
  getPersonalizedRecommendations,
  getSavedProducts,
  removeSavedProduct,
  saveProduct,
  searchPIProducts,
} from '../services/api.js';
import RecommendationCard from '../components/RecommendationCard.jsx';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';
import './ContentPages.css';

const TYPE_TO_GLYPH = {
  Cleanser: { variant: 'cleanser', tone: 'purple' },
  Moisturizer: { variant: 'cream', tone: 'pink' },
  Sunscreen: { variant: 'sunscreen', tone: 'green' },
  Essence: { variant: 'mist', tone: 'purple' },
  Toner: { variant: 'mist', tone: 'purple' },
  Serum: { variant: 'daily', tone: 'pink' },
  Treatment: { variant: 'mattifying', tone: 'purple' },
  Exfoliant: { variant: 'mattifying', tone: 'purple' },
  'Face mask': { variant: 'cream', tone: 'pink' },
  'Spot-care cosmetic products': { variant: 'mattifying', tone: 'purple' },
  'Eye Care': { variant: 'lipbalm', tone: 'pink' },
  'Eye care': { variant: 'lipbalm', tone: 'pink' },
  'Body Care': { variant: 'cream', tone: 'green' },
  'Complete Routine': { variant: 'sunscreen', tone: 'purple' },
  'Lip Care': { variant: 'lipbalm', tone: 'green' },
  'Lip care': { variant: 'lipbalm', tone: 'green' },
  Shampoo: { variant: 'cleanser', tone: 'purple' },
  Conditioner: { variant: 'cream', tone: 'green' },
  'Leave-in conditioner': { variant: 'mist', tone: 'purple' },
  'Hair mask': { variant: 'cream', tone: 'pink' },
  'Hair oil': { variant: 'daily', tone: 'pink' },
  'Hair serum': { variant: 'daily', tone: 'purple' },
  'Styling products': { variant: 'mattifying', tone: 'purple' },
  'Curl-care products': { variant: 'cream', tone: 'green' },
  'Cosmetic scalp-care products': { variant: 'mist', tone: 'green' },
};

const HAIR_TYPES = ['Straight', 'Wavy', 'Curly', 'Coily'];
const HAIR_POROSITIES = ['Low', 'Medium', 'High'];
const HAIR_SCALPS = ['Oily', 'Dry', 'Balanced', 'Combination', 'Sensitive'];

const PRODUCT_TOOLS = [
  { to: '/ingredients', icon: 'leaf', title: 'Ingredient Analyzer', desc: 'Paste any INCI list to decode cosmetic functions.' },
  { to: '/intelligence?tab=compatibility', icon: 'shield', title: 'Compatibility Checker', desc: 'Check active pairings before layering in one routine.' },
  { to: '/intelligence?tab=compare', icon: 'copy', title: 'Side-by-Side Compare', desc: 'Compare 2–4 formulations cleanly with zero fake winners.' },
  { to: '/intelligence?tab=saved', icon: 'heart', title: 'Saved Formulations', desc: 'Review your bookmarked products, analyses, and comparisons.' },
  { to: '/shelf', icon: 'bottle', title: 'My Product Shelf', desc: 'Track products you own, opening dates & expiry.' },
];

function getGlyph(productType) {
  return TYPE_TO_GLYPH[productType] || { variant: 'daily', tone: 'purple' };
}

function readAuthFlag() {
  return localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));
}

function Products() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isAuthenticated, setIsAuthenticated] = useState(readAuthFlag);

  const initialDomainParam = searchParams.get('domain');
  const [domain, setDomain] = useState(
    ['all', 'skincare', 'haircare'].includes(initialDomainParam) ? initialDomainParam : 'all'
  );
  const [activeSkinType, setActiveSkinType] = useState('All');
  const [activeConcern, setActiveConcern] = useState('All');
  const [activeCategory, setActiveCategory] = useState(() => searchParams.get('category') || '');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [hairType, setHairType] = useState('');
  const [porosity, setPorosity] = useState('');
  const [scalpType, setScalpType] = useState('');
  const [fragranceFreeOnly, setFragranceFreeOnly] = useState(false);
  const [beginnerOnly, setBeginnerOnly] = useState(false);
  const [sort, setSort] = useState('relevance');
  const [page, setPage] = useState(1);

  const [metadata, setMetadata] = useState(null);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 24, total: 0, totalPages: 1 });
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);

  const [personalizedMatches, setPersonalizedMatches] = useState([]);
  const [savedProductIds, setSavedProductIds] = useState(() => new Set());
  const [compareIds, setCompareIds] = useState([]);
  const [savingId, setSavingId] = useState('');
  const [addingId, setAddingId] = useState(null);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedIngredient, setSelectedIngredient] = useState(INGREDIENT_GUIDE[0]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [productExplanation, setProductExplanation] = useState(null);
  const [explanationLoading, setExplanationLoading] = useState(false);
  const [explanationError, setExplanationError] = useState('');

  useEffect(() => {
    const syncAuth = () => setIsAuthenticated(readAuthFlag());
    window.addEventListener('storage', syncAuth);
    window.addEventListener('auth:expired', syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('auth:expired', syncAuth);
    };
  }, []);

  useEffect(() => {
    const domParam = searchParams.get('domain');
    if (domParam && ['all', 'skincare', 'haircare'].includes(domParam)) {
      setDomain(domParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const state = location.state;
    if (!state) return;
    const normSkin = normalizeSkinType(state.skinType);
    const normConcern = normalizeConcern(state.concern);
    if (normSkin) {
      setDomain('skincare');
      setActiveSkinType(normSkin);
    }
    if (normConcern) {
      setDomain('skincare');
      setActiveConcern(normConcern);
    }
  }, [location.state]);

  useEffect(() => {
    let active = true;
    getPIMetadata()
      .then(({ data }) => {
        if (active) setMetadata(data || null);
      })
      .catch(() => {
        if (active) setMetadata(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshSavedProducts = useCallback(async () => {
    if (!readAuthFlag()) {
      setSavedProductIds(new Set());
      return;
    }
    try {
      const { data } = await getSavedProducts();
      setSavedProductIds(
        new Set((data?.items || []).map((item) => String(item.productId || '').toUpperCase()))
      );
    } catch {
      // keep existing set
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) refreshSavedProducts();
    else setSavedProductIds(new Set());
  }, [isAuthenticated, refreshSavedProducts]);

  const isBeginnerMode =
    beginnerOnly || activeSkinType === 'Not Sure' || activeConcern === 'Not Sure';

  const hasMatcherInput =
    domain !== 'haircare' &&
    !isBeginnerMode &&
    (activeSkinType !== 'All' || activeConcern !== 'All');

  useEffect(() => {
    setPage(1);
  }, [
    domain,
    activeSkinType,
    activeConcern,
    activeCategory,
    searchQuery,
    hairType,
    porosity,
    scalpType,
    fragranceFreeOnly,
    beginnerOnly,
    sort,
  ]);

  // Unified canonical catalog fetch (Single Source of Truth)
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setCatalogLoading(true);
      setCatalogError('');
      try {
        const params = { domain, sort, page, limit: 24 };
        if (activeCategory) params.category = activeCategory;
        if (searchQuery.trim()) params.q = searchQuery.trim();
        if (domain !== 'haircare') {
          if (activeSkinType !== 'All' && activeSkinType !== 'Not Sure') {
            params.skinType = activeSkinType;
          }
          if (activeConcern !== 'All' && activeConcern !== 'Not Sure') {
            params.skinConcern = activeConcern;
          }
        }
        if (domain !== 'skincare') {
          if (hairType) params.hairType = hairType;
          if (porosity) params.porosity = porosity;
          if (scalpType) params.scalpType = scalpType;
        }
        if (fragranceFreeOnly) params.fragranceFreeOnly = 'true';
        if (isBeginnerMode) params.beginnerOnly = 'true';

        const { data } = await searchPIProducts(params);
        if (!active) return;
        setItems(data?.items || []);
        setPagination(data?.pagination || { page: 1, limit: 24, total: 0, totalPages: 1 });
      } catch (err) {
        if (active) {
          setItems([]);
          setCatalogError(err.response?.data?.message || 'Unable to load the unified product catalogue right now.');
        }
      } finally {
        if (active) setCatalogLoading(false);
      }
    }, 140);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    domain,
    activeSkinType,
    activeConcern,
    activeCategory,
    searchQuery,
    hairType,
    porosity,
    scalpType,
    fragranceFreeOnly,
    isBeginnerMode,
    sort,
    page,
    reloadNonce,
  ]);

  // Authenticated profile-backed recommendations preview when criteria selected
  useEffect(() => {
    if (!isAuthenticated || !hasMatcherInput) {
      setPersonalizedMatches([]);
      return undefined;
    }
    let active = true;
    const params = { limit: 6 };
    if (activeSkinType !== 'All') params.skinType = activeSkinType;
    if (activeConcern !== 'All') params.concerns = activeConcern;
    if (activeCategory) params.productType = activeCategory;

    getPersonalizedRecommendations(params)
      .then(({ data }) => {
        if (!active) return;
        setPersonalizedMatches(Array.isArray(data?.recommendations) ? data.recommendations : []);
      })
      .catch(() => {
        if (active) setPersonalizedMatches([]);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, hasMatcherInput, activeSkinType, activeConcern, activeCategory]);

  const routineTips = useMemo(() => {
    if (!hasMatcherInput || activeSkinType === 'All') return [];
    const concernArg = activeConcern === 'All' ? '' : activeConcern;
    return getSkincareTips(activeSkinType, concernArg);
  }, [hasMatcherInput, activeSkinType, activeConcern]);

  const availableCategories = useMemo(() => {
    const sk = metadata?.categories?.skincare || [];
    const hr = metadata?.categories?.haircare || [];
    if (domain === 'skincare') return [...sk, 'Complete Routine'];
    if (domain === 'haircare') return hr;
    return [...new Set([...sk, 'Complete Routine', ...hr])];
  }, [metadata, domain]);

  const matchedIdSet = useMemo(
    () => new Set(personalizedMatches.map((m) => String(m.product?.productId || m.productId || '').toUpperCase())),
    [personalizedMatches]
  );

  const browseItems = useMemo(() => {
    if (matchedIdSet.size === 0) return items;
    return items.filter((p) => !matchedIdSet.has(String(p.productId || '').toUpperCase()));
  }, [items, matchedIdSet]);

  const handleDomainChange = (nextDomain) => {
    setDomain(nextDomain);
    setActiveCategory('');
    if (nextDomain === 'haircare') {
      setActiveSkinType('All');
      setActiveConcern('All');
    } else if (nextDomain === 'skincare') {
      setHairType('');
      setPorosity('');
      setScalpType('');
    }
    const nextParams = new URLSearchParams(searchParams);
    if (nextDomain === 'all') nextParams.delete('domain');
    else nextParams.set('domain', nextDomain);
    setSearchParams(nextParams, { replace: true });
  };

  const clearFilters = () => {
    setDomain('all');
    setActiveSkinType('All');
    setActiveConcern('All');
    setActiveCategory('');
    setSearchQuery('');
    setHairType('');
    setPorosity('');
    setScalpType('');
    setFragranceFreeOnly(false);
    setBeginnerOnly(false);
    setSort('relevance');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    domain !== 'all' ||
    activeSkinType !== 'All' ||
    activeConcern !== 'All' ||
    Boolean(activeCategory) ||
    Boolean(searchQuery.trim()) ||
    Boolean(hairType) ||
    Boolean(porosity) ||
    Boolean(scalpType) ||
    fragranceFreeOnly ||
    beginnerOnly;

  const handleOpenProductModal = async (product) => {
    const prodId = product.productId || product.product_id;
    setSelectedProduct(product);
    setDetailData(null);
    setProductExplanation(null);
    setExplanationError('');
    setExplanationLoading(false);
    if (!prodId) return;
    setDetailLoading(true);
    try {
      const { data } = await getPIProductDetail(prodId);
      setDetailData(data || null);
    } catch {
      setDetailData(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCloseProductModal = () => {
    setSelectedProduct(null);
    setDetailData(null);
    setDetailLoading(false);
    setProductExplanation(null);
    setExplanationError('');
    setExplanationLoading(false);
  };

  const handleCheckSuitability = async (product) => {
    if (!readAuthFlag()) {
      setShowAuthModal(true);
      return;
    }
    const prodId = product.productId || product.product_id;
    setExplanationLoading(true);
    setExplanationError('');
    setProductExplanation(null);
    try {
      if ((detailData?.product?.domain || product.domain) === 'haircare') {
        const res = await getPIProductDetail(prodId);
        const suit = res.data?.profileSuitability;
        if (suit) {
          setProductExplanation({
            suitability: suit.suitability,
            explanation: {
              reasons: suit.reasons || [],
              precautions: suit.cautions || [],
              missingInformation: suit.missingInformation || [],
              influencedBy: suit.profileInputsUsed || [],
            },
          });
        }
        return;
      }
      const params = {};
      if (activeSkinType !== 'All' && activeSkinType !== 'Not Sure') params.skinType = activeSkinType;
      if (activeConcern !== 'All' && activeConcern !== 'Not Sure') params.concerns = activeConcern;
      const { data } = await explainProductRecommendation(prodId, params);
      setProductExplanation(data?.evaluation || null);
    } catch (err) {
      setExplanationError(err.response?.data?.message || 'Unable to load suitability explanation right now.');
    } finally {
      setExplanationLoading(false);
    }
  };

  const handleAddToRoutine = async (product) => {
    if (!readAuthFlag()) {
      setShowAuthModal(true);
      return;
    }
    const prodId = product.productId || product.product_id;
    const prodName = product.productName || product.product_name;
    const prodType = product.category || product.product_type || 'Care';
    const timing = product.routineTiming || product.routine || 'AM | PM';

    setAddingId(prodId);
    try {
      const { data } = await addChecklistItem({
        step: `${prodName} (${prodType})`,
        timeOfDay: ['AM', 'PM', 'AM | PM'].includes(timing) ? timing : 'AM | PM',
        productId: prodId,
        productName: prodName,
      });
      if (data?.alreadyExists) toast.info(`${prodName} is already in your routine.`);
      else toast.success(`Added ${prodName} to your routine.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add product to routine.');
    } finally {
      setAddingId(null);
    }
  };

  const handleToggleSave = async (productId) => {
    if (!readAuthFlag()) {
      setShowAuthModal(true);
      return;
    }
    const upper = String(productId).toUpperCase();
    setSavingId(upper);
    try {
      if (savedProductIds.has(upper)) {
        await removeSavedProduct(upper);
        toast.info('Removed from saved products.');
      } else {
        await saveProduct(upper);
        toast.success('Saved to your Product Intelligence list.');
      }
      await refreshSavedProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update saved status.');
    } finally {
      setSavingId('');
    }
  };

  const handleToggleCompare = (productId) => {
    const upper = String(productId).toUpperCase();
    setCompareIds((prev) => {
      if (prev.includes(upper)) return prev.filter((id) => id !== upper);
      if (prev.length >= 4) {
        toast.info('You can compare up to 4 formulations at a time.');
        return prev;
      }
      return [...prev, upper];
    });
  };

  const activeDetailProduct = detailData?.product || selectedProduct;
  const activeKeyIngredients = useMemo(
    () => activeDetailProduct?.keyIngredients || activeDetailProduct?.key_ingredients || [],
    [activeDetailProduct]
  );
  const selectedProductWarnings = useMemo(
    () => checkIngredientInteractions(activeKeyIngredients),
    [activeKeyIngredients]
  );

  const summary = metadata?.catalogSummary;
  const totalLabel = summary?.totalProducts ?? (pagination.total || '—');

  const renderProductCard = (rawItem, recMeta = null) => {
    const product = rawItem?.product ? rawItem.product : rawItem;
    const prodId = product.productId || product.product_id;
    const prodName = product.productName || product.product_name;
    const prodType = product.category || product.legacyProductType || product.product_type || 'Formulation';
    const glyph = getGlyph(prodType);
    const keyIngs = product.keyIngredients || product.key_ingredients || [];
    const upperId = String(prodId || '').toUpperCase();
    const isSaved = savedProductIds.has(upperId);
    const isCompared = compareIds.includes(upperId);
    const suitLabel = recMeta?.suitability || product.profileSuitability?.suitability || null;

    return (
      <article key={prodId} className="card-hover catalog-card">
        <div className="catalog-card-top">
          <div className={`catalog-glyph-box catalog-glyph-box--${glyph.tone}`} aria-hidden="true">
            <ProductGlyph variant={glyph.variant} tone={glyph.tone} />
          </div>
          <div className="catalog-heading-meta">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.25rem' }}>
              <span className="badge badge-neutral">
                {product.domain === 'haircare' ? 'Hair Care' : 'Skin Care'}
              </span>
              <span className="badge badge-neutral">{prodType}</span>
              {(product.routineTiming || product.routine) && (
                <span className="badge badge-pink">{product.routineTiming || product.routine}</span>
              )}
              {suitLabel && <span className="badge badge-purple">{suitLabel}</span>}
            </div>
            <h2 className="catalog-name">{prodName}</h2>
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
            {product.domain === 'haircare' ? (
              <>
                <span className="catalog-skin-label">Suitable hair profile</span>
                <span>
                  {(product.hairTypes || []).join(' · ')}
                  {Array.isArray(product.porosities) && product.porosities.length > 0
                    ? ` · ${product.porosities.join('/')} porosity`
                    : ''}
                </span>
              </>
            ) : (
              <>
                <span className="catalog-skin-label">Suitable skin types</span>
                <span>{(product.skinTypes || product.skin_types || []).join(' · ')}</span>
              </>
            )}
          </div>

          <div className="catalog-card-actions">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '0.4rem' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={addingId === prodId}
                onClick={() => handleAddToRoutine(product)}
              >
                {addingId === prodId ? 'Adding…' : '+ Routine'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-pressed={isSaved}
                disabled={savingId === upperId}
                onClick={() => handleToggleSave(prodId)}
              >
                {isSaved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-pressed={isCompared}
                onClick={() => handleToggleCompare(prodId)}
              >
                {isCompared ? 'Compared' : 'Compare'}
              </button>
            </div>
            <div className="catalog-card-secondary">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleOpenProductModal(product)}
              >
                Quick View
              </button>
              <Link to={`/products/${encodeURIComponent(prodId)}`} className="btn btn-secondary btn-sm">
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

        {/* 1. Canonical Workspace Hero */}
        <header className="workspace-hero-card workspace-hero-card--skin">
          <div style={{ maxWidth: '640px' }}>
            <span className="eyebrow" style={{ marginBottom: '0.45rem', display: 'inline-flex' }}>
              <BrandSparkle size={13} /> Canonical Product Explorer · {totalLabel} formulations
            </span>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.65rem, 3vw, 2.2rem)' }}>
              Your Products, Your Routine
            </h1>
            <p style={{ margin: 0, color: 'var(--color-body)' }}>
              One unified skincare &amp; haircare reference catalogue synced with Product Intelligence — non-branded formulation references, never a store.
            </p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/ingredients" className="btn btn-primary btn-sm">
              Ingredient Analyzer
            </Link>
            <Link to="/intelligence?tab=compatibility" className="btn btn-secondary btn-sm">
              Compatibility Checker
            </Link>
            <Link to="/intelligence?tab=compare" className="btn btn-secondary btn-sm">
              Compare Formulations
            </Link>
          </div>
        </header>

        {/* 2. Domain Switcher + Filter Card */}
        <section className="card products-toolbar" aria-label="Filter and match products">
          <div className="products-toolbar-top">
            <div>
              <h2 className="card-title" style={{ marginBottom: '0.15rem' }}>
                Filter &amp; Explore Unified Formulations
              </h2>
              <p className="card-subtitle" style={{ margin: 0 }} aria-live="polite">
                {catalogLoading
                  ? 'Loading unified catalogue…'
                  : `Showing ${items.length} of ${pagination.total} formulations${
                      hasActiveFilters ? ' matching your filters' : ''
                    }`}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="chip"
                aria-pressed={beginnerOnly}
                onClick={() => setBeginnerOnly((v) => !v)}
              >
                Beginner Essentials
              </button>
              <button
                type="button"
                className="chip"
                aria-pressed={fragranceFreeOnly}
                onClick={() => setFragranceFreeOnly((v) => !v)}
              >
                Fragrance-Free Claimed
              </button>
              {hasActiveFilters && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
                  Clear all filters
                </button>
              )}
            </div>
          </div>

          <div className="filter-group" role="group" aria-label="Product domain">
            <span className="filter-label">Domain</span>
            <div className="filter-chips">
              <button
                type="button"
                className="chip"
                aria-pressed={domain === 'all'}
                onClick={() => handleDomainChange('all')}
              >
                All ({summary?.totalProducts ?? '—'})
              </button>
              <button
                type="button"
                className="chip"
                aria-pressed={domain === 'skincare'}
                onClick={() => handleDomainChange('skincare')}
              >
                Skin Care ({summary?.skincareCount ?? '—'})
              </button>
              <button
                type="button"
                className="chip"
                aria-pressed={domain === 'haircare'}
                onClick={() => handleDomainChange('haircare')}
              >
                Hair Care ({summary?.haircareCount ?? '—'})
              </button>
            </div>
          </div>

          <div className="products-filter-row">
            <div className="form-field">
              <label className="form-label" htmlFor="product-search">
                Search products or ingredients
              </label>
              <input
                id="product-search"
                type="search"
                className="form-input"
                placeholder="Search cleanser, niacinamide, shampoo…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="category-filter-select">
                Category
              </label>
              <select
                id="category-filter-select"
                className="form-select"
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {domain !== 'haircare' && (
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
            )}

            {domain === 'haircare' && (
              <div className="form-field">
                <label className="form-label" htmlFor="hair-type-select">
                  Hair type
                </label>
                <select
                  id="hair-type-select"
                  className="form-select"
                  value={hairType}
                  onChange={(e) => setHairType(e.target.value)}
                >
                  <option value="">Any hair type</option>
                  {HAIR_TYPES.map((ht) => (
                    <option key={ht} value={ht}>
                      {ht}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {domain !== 'haircare' ? (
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
          ) : (
            <div className="products-filter-row">
              <div className="form-field">
                <label className="form-label" htmlFor="porosity-filter-select">
                  Hair porosity
                </label>
                <select
                  id="porosity-filter-select"
                  className="form-select"
                  value={porosity}
                  onChange={(e) => setPorosity(e.target.value)}
                >
                  <option value="">Any porosity</option>
                  {HAIR_POROSITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="scalp-filter-select">
                  Scalp profile
                </label>
                <select
                  id="scalp-filter-select"
                  className="form-select"
                  value={scalpType}
                  onChange={(e) => setScalpType(e.target.value)}
                >
                  <option value="">Any scalp profile</option>
                  {HAIR_SCALPS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </section>

        {/* 3. Beginner Guidance Notice */}
        {isBeginnerMode && (
          <section className="card" aria-labelledby="beginner-essentials-title">
            <h2 id="beginner-essentials-title" className="card-title">
              Not Sure Where to Start? Everyday Essentials
            </h2>
            <p className="card-subtitle" style={{ marginBottom: '0.75rem' }}>
              Showing gentle beginner-friendly essentials across Skin Care and Hair Care while you learn your profile.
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

        {/* 4. Personalized Profile Recommendations (Authenticated) */}
        {personalizedMatches.length > 0 && (
          <section className="card" style={{ display: 'grid', gap: '1rem' }} aria-labelledby="smart-matches-title">
            <div className="products-results-bar">
              <div>
                <h2 id="smart-matches-title" className="card-title" style={{ marginBottom: '0.15rem' }}>
                  Top Profile Matches ({personalizedMatches.length})
                </h2>
                <p className="card-subtitle" style={{ margin: 0 }}>
                  Rule-based matches for{' '}
                  {activeSkinType !== 'All' ? `${activeSkinType} skin` : 'your selected filters'}
                  {activeConcern !== 'All' ? ` targeting ${activeConcern}` : ''}.
                </p>
              </div>
              <Link to="/skincare-plan" className="btn btn-secondary btn-sm">
                Build Skincare Plan →
              </Link>
            </div>

            <div className="catalog-grid">
              {personalizedMatches.map((entry) => renderProductCard(entry, entry))}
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

        {/* 5. Main Unified Catalogue Grid */}
        <section style={{ display: 'grid', gap: '1rem' }} aria-labelledby="catalog-browse-heading">
          {catalogError ? (
            <div className="card">
              <div className="alert alert-error" role="alert">
                <span>{catalogError}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setReloadNonce((n) => n + 1)}
              >
                Retry Loading Catalogue
              </button>
            </div>
          ) : catalogLoading ? (
            <div className="card">
              <p className="card-subtitle" style={{ margin: 0 }}>
                Loading unified formulations…
              </p>
            </div>
          ) : items.length === 0 ? (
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
          ) : (
            <>
              {personalizedMatches.length > 0 && (
                <div className="products-results-bar">
                  <h2 id="catalog-browse-heading" className="card-title" style={{ margin: 0 }}>
                    Full Unified Catalogue ({pagination.total})
                  </h2>
                </div>
              )}
              {personalizedMatches.length === 0 && (
                <h2 id="catalog-browse-heading" className="sr-only">
                  Browse unified formulations
                </h2>
              )}
              <div className="catalog-grid">
                {browseItems.map((product) => renderProductCard(product))}
              </div>
              {pagination.totalPages > 1 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.75rem',
                    marginTop: '0.5rem',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  <span style={{ fontSize: '0.9rem', color: 'var(--color-muted)' }}>
                    Page {pagination.page} of {pagination.totalPages} ({pagination.total} formulations)
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* 6. Connected Product & Ingredient Tools */}
        <section className="card" aria-labelledby="product-tools-title">
          <div style={{ marginBottom: '0.85rem' }}>
            <h2 id="product-tools-title" className="card-title" style={{ marginBottom: '0.2rem' }}>
              Advanced Product &amp; Ingredient Tools
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Inspect ingredient lists, evaluate compatibility rules, compare formulas side by side, or track products on your shelf.
            </p>
          </div>
          <div className="quick-start-grid">
            {PRODUCT_TOOLS.map((tool) => (
              <Link key={tool.to} to={tool.to} className="quick-start-card" style={{ textDecoration: 'none' }}>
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
                Explore popular actives and filter the unified catalogue by any ingredient inside the Ingredient Analyzer.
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
              <div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSearchQuery(selectedIngredient.name);
                    setDomain('all');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Filter Formulations with {selectedIngredient.name}
                </button>
              </div>
            </div>
          )}
        </section>

        <p className="content-disclaimer" style={{ marginTop: 0 }}>
          <Icon name="bulb" size={15} />
          <span>
            Product guidance is strictly educational and non-commercial. RadiantSkincare never invents prices, brands, or medical claims. Always patch test new formulations.
          </span>
        </p>

        {compareIds.length > 0 && (
          <div className="pi-compare-bar" role="region" aria-label="Selected formulations for comparison">
            <div>
              <strong>{compareIds.length}/4 selected to compare:</strong>{' '}
              <span className="pi-muted">{compareIds.join(', ')}</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCompareIds([])}>
                Clear
              </button>
              <Link
                to={`/intelligence?tab=compare&ids=${encodeURIComponent(compareIds.join(','))}`}
                className={`btn btn-primary btn-sm${compareIds.length < 2 ? ' disabled' : ''}`}
                aria-disabled={compareIds.length < 2}
                onClick={(e) => {
                  if (compareIds.length < 2) {
                    e.preventDefault();
                    toast.info('Select at least 2 formulations to compare.');
                  }
                }}
              >
                Open Comparison
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Product Quick View Modal */}
      <Modal
        isOpen={Boolean(selectedProduct)}
        onClose={handleCloseProductModal}
        title={activeDetailProduct?.productName || activeDetailProduct?.product_name || 'Product Details'}
      >
        {activeDetailProduct && (
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {detailLoading && (
              <p className="card-subtitle" style={{ margin: 0 }}>Loading full details…</p>
            )}
            <p style={{ margin: 0 }}>
              <strong>Domain:</strong> {activeDetailProduct.domain === 'haircare' ? 'Hair Care' : 'Skin Care'} ·{' '}
              <strong>Category:</strong> {activeDetailProduct.category || activeDetailProduct.product_type}
              {(activeDetailProduct.routineTiming || activeDetailProduct.routine) && (
                <> · <strong>Timing:</strong> {activeDetailProduct.routineTiming || activeDetailProduct.routine}</>
              )}
            </p>
            <p style={{ margin: 0 }}>{activeDetailProduct.description}</p>
            <div>
              <strong>Key Ingredients:</strong>{' '}
              {activeKeyIngredients.length > 0 ? activeKeyIngredients.join(', ') : 'Not listed'}
            </div>
            {activeDetailProduct.whyRecommended && (
              <div>
                <strong>Why Recommended:</strong> {activeDetailProduct.whyRecommended}
              </div>
            )}
            {activeDetailProduct.usageInstructions && (
              <div>
                <strong>How to Use:</strong> {activeDetailProduct.usageInstructions}
              </div>
            )}
            {activeDetailProduct.tips && (
              <div>
                <strong>Tips:</strong> {activeDetailProduct.tips}
              </div>
            )}
            {activeDetailProduct.precautions && (
              <div>
                <strong>Safety Notes:</strong> {activeDetailProduct.precautions}
              </div>
            )}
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
                onClick={() => handleCheckSuitability(activeDetailProduct)}
              >
                {explanationLoading ? 'Checking Suitability…' : 'Check Suitability for My Profile'}
              </button>
              {explanationError && (
                <div className="rec-conflict-box" role="alert">
                  {explanationError}
                </div>
              )}
              {productExplanation && <RecommendationCard evaluation={productExplanation} />}
            </div>
            <div className="catalog-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={handleCloseProductModal}>
                Close
              </button>
              <Link
                to={`/products/${encodeURIComponent(activeDetailProduct.productId || activeDetailProduct.product_id)}`}
                className="btn btn-secondary"
              >
                Full Details
              </Link>
              <button
                type="button"
                className="btn btn-primary"
                disabled={addingId === (activeDetailProduct.productId || activeDetailProduct.product_id)}
                onClick={() => handleAddToRoutine(activeDetailProduct)}
              >
                {addingId === (activeDetailProduct.productId || activeDetailProduct.product_id) ? 'Adding…' : '+ Add to Routine'}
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
            Sign in or create a free RadiantSkincare account to bookmark products and add steps to your personal routines.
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
