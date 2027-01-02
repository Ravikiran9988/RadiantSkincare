import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Modal from '../components/Modal.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import HelpTooltip from '../components/ui/HelpTooltip.jsx';
import { BrandSparkle, Icon, ProductGlyph } from '../components/GlowIcon.jsx';
import { SKIN_CONCERNS, SKIN_TYPES } from '../data/products.js';
import beginnerTips from '../data/beginnerTips.js';
import { normalizeConcern, normalizeSkinType } from '../data/skincareRecommender.js';
import { getSkincareTips } from '../data/skincareTips.js';
import INGREDIENT_GUIDE, { checkIngredientInteractions } from '../data/ingredientIntelligence.js';
import {
  DEFAULT_PRODUCT_FILTERS,
  buildActiveFilterChips,
  buildApiProductParams,
  buildProductSearchParams,
  parseProductSearchParams,
} from '../utils/productQueryUtils.js';
import {
  addChecklistItem,
  addShelfProduct,
  createComparisonSnapshot,
  explainProductRecommendation,
  getPIMetadata,
  getPIProductDetail,
  getPIRecommendations,
  getRecentlyViewedProducts,
  getSavedProducts,
  recordRecentlyViewedProduct,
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
  'Face Mask': { variant: 'cream', tone: 'pink' },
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
const HAIR_CONCERNS = [
  'Dryness',
  'Frizz',
  'Lack of shine',
  'Tangling',
  'Rough texture',
  'Breakage appearance',
  'Split ends',
  'Oily scalp appearance',
  'Dry-feeling scalp',
  'Hair manageability',
  'Curl definition',
  'Lack of volume',
  'Difficulty maintaining moisture',
  'Product buildup',
];

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Best relevance' },
  { value: 'recommended', label: 'Recommended for my profile' },
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'newest', label: 'Recently added / updated' },
  { value: 'category', label: 'Category' },
  { value: 'suitability', label: 'Relevant suitability' },
  { value: 'price_asc', label: 'Verified price (Low → High)' },
  { value: 'price_desc', label: 'Verified price (High → Low)' },
];

const REC_GROUP_TABS = [
  { id: 'goodMatches', label: 'Good matches', badgeClass: 'badge-green' },
  { id: 'possibleMatches', label: 'Possible matches', badgeClass: 'badge-purple' },
  { id: 'useWithCare', label: 'Use with care', badgeClass: 'badge-pink' },
  { id: 'notRecommended', label: 'Not recommended', badgeClass: 'badge-neutral' },
  { id: 'insufficientInfo', label: 'Insufficient info', badgeClass: 'badge-neutral' },
];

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
  const recSectionRef = useRef(null);
  const catalogSectionRef = useRef(null);

  const [isAuthenticated, setIsAuthenticated] = useState(readAuthFlag);
  const [filters, setFilters] = useState(() => parseProductSearchParams(searchParams));
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(() => {
    const init = parseProductSearchParams(searchParams);
    return Boolean(
      init.subcategory ||
        init.texture ||
        init.ingredient ||
        init.routineTiming ||
        init.verificationStatus ||
        init.hasVerifiedPrice ||
        init.minimalIngredientOnly
    );
  });

  const [metadata, setMetadata] = useState(null);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 24, total: 0, totalPages: 1 });
  const [sortNotices, setSortNotices] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);

  const [recData, setRecData] = useState(null);
  const [recLoading, setRecLoading] = useState(false);
  const [activeRecTab, setActiveRecTab] = useState('goodMatches');

  const [savedItems, setSavedItems] = useState([]);
  const [savedProductIds, setSavedProductIds] = useState(() => new Set());
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [compareIds, setCompareIds] = useState([]);
  const [comparisonShareUrl, setComparisonShareUrl] = useState('');
  const [savingId, setSavingId] = useState('');
  const [addingId, setAddingId] = useState(null);
  const [shelfAddingId, setShelfAddingId] = useState(null);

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

  // Honor external navigation state (e.g., from Skin Analysis results handoff)
  useEffect(() => {
    const state = location.state;
    if (!state) return;
    const normSkin = normalizeSkinType(state.skinType);
    const normConcern = normalizeConcern(state.concern);
    if (normSkin || normConcern) {
      setFilters((prev) => ({
        ...prev,
        domain: 'skincare',
        skinType: normSkin || prev.skinType,
        skinConcern: normConcern || prev.skinConcern,
        page: 1,
      }));
    }
  }, [location.state]);

  // Keep filters in sync when URL query changes from Navbar or Links
  useEffect(() => {
    const parsed = parseProductSearchParams(searchParams);
    setFilters((prev) => {
      const prevStr = buildProductSearchParams(prev).toString();
      const nextStr = buildProductSearchParams(parsed).toString();
      return prevStr === nextStr ? prev : parsed;
    });
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch, { resetPage = true } = {}) => {
      // Keep navigation updates outside the state updater: React may invoke updater
      // functions during render, and updating the router from inside causes warnings.
      const next = {
        ...filters,
        ...patch,
        page: resetPage ? 1 : patch.page ?? filters.page,
      };
      setFilters(next);
      setSearchParams(buildProductSearchParams(next), { replace: true });
    },
    [filters, setSearchParams]
  );

  const removeSingleFilter = (key) => {
    const resetMap = {
      domain: { domain: 'all', category: '', subcategory: '', hairType: '', porosity: '', scalpType: '', hairConcern: '' },
      q: { q: '' },
      category: { category: '' },
      subcategory: { subcategory: '' },
      texture: { texture: '' },
      skinType: { skinType: 'All' },
      skinConcern: { skinConcern: 'All' },
      hairType: { hairType: '' },
      porosity: { porosity: '' },
      scalpType: { scalpType: '' },
      hairConcern: { hairConcern: '' },
      ingredient: { ingredient: '' },
      routineTiming: { routineTiming: '' },
      verificationStatus: { verificationStatus: '' },
      fragranceFreeOnly: { fragranceFreeOnly: false },
      minimalIngredientOnly: { minimalIngredientOnly: false },
      beginnerOnly: { beginnerOnly: false },
      hasVerifiedPrice: { hasVerifiedPrice: false },
    };
    updateFilters(resetMap[key] || {});
  };

  const clearFilters = () => {
    setFilters({ ...DEFAULT_PRODUCT_FILTERS });
    setSearchParams({}, { replace: true });
  };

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

  const refreshPersonalCollections = useCallback(async () => {
    if (!readAuthFlag()) {
      setSavedItems([]);
      setSavedProductIds(new Set());
      setRecentlyViewed([]);
      return;
    }
    try {
      const [savedRes, recentRes] = await Promise.all([
        getSavedProducts().catch(() => ({ data: { items: [] } })),
        getRecentlyViewedProducts().catch(() => ({ data: { items: [] } })),
      ]);
      const list = savedRes?.data?.items || [];
      setSavedItems(list);
      setSavedProductIds(new Set(list.map((i) => String(i.productId || '').toUpperCase())));
      setRecentlyViewed(recentRes?.data?.items || []);
    } catch {
      // keep existing state
    }
  }, []);

  useEffect(() => {
    refreshPersonalCollections();
  }, [isAuthenticated, refreshPersonalCollections]);

  // Unified canonical catalog fetch
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setCatalogLoading(true);
      setCatalogError('');
      try {
        const params = buildApiProductParams(filters, 24);
        const { data } = await searchPIProducts(params);
        if (!active) return;
        setItems(data?.items || []);
        setPagination(data?.pagination || { page: 1, limit: 24, total: 0, totalPages: 1 });
        setSortNotices(Array.isArray(data?.sortNotices) ? data.sortNotices : []);
      } catch (err) {
        if (active) {
          setItems([]);
          setSortNotices([]);
          setCatalogError(err.response?.data?.message || 'Unable to load the unified product catalogue right now.');
        }
      } finally {
        if (active) setCatalogLoading(false);
      }
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters, reloadNonce]);

  // 5-tier profile/manual recommendation groups
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setRecLoading(true);
      try {
        const params = { domain: filters.domain, limit: 6 };
        if (filters.category) params.category = filters.category;
        if (filters.domain !== 'haircare') {
          if (filters.skinType !== 'All' && filters.skinType !== 'Not Sure') params.skinType = filters.skinType;
          if (filters.skinConcern !== 'All' && filters.skinConcern !== 'Not Sure') params.skinConcern = filters.skinConcern;
        }
        if (filters.domain !== 'skincare' && filters.domain !== 'essentials') {
          if (filters.hairType) params.hairType = filters.hairType;
          if (filters.porosity) params.porosity = filters.porosity;
          if (filters.scalpType) params.scalpType = filters.scalpType;
          if (filters.hairConcern) params.hairConcern = filters.hairConcern;
        }
        if (filters.fragranceFreeOnly) params.fragranceFreeOnly = 'true';

        const { data } = await getPIRecommendations(params);
        if (!active) return;
        setRecData(data || null);
        // Auto-select first populated group if current tab is empty
        const counts = data?.counts || {};
        if ((counts.goodMatches || 0) > 0) setActiveRecTab('goodMatches');
        else if ((counts.possibleMatches || 0) > 0) setActiveRecTab('possibleMatches');
        else if ((counts.useWithCare || 0) > 0) setActiveRecTab('useWithCare');
      } catch {
        if (active) setRecData(null);
      } finally {
        if (active) setRecLoading(false);
      }
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    isAuthenticated,
    filters.domain,
    filters.category,
    filters.skinType,
    filters.skinConcern,
    filters.hairType,
    filters.porosity,
    filters.scalpType,
    filters.hairConcern,
    filters.fragranceFreeOnly,
  ]);

  const isBeginnerMode =
    filters.beginnerOnly || filters.skinType === 'Not Sure' || filters.skinConcern === 'Not Sure';

  const routineTips = useMemo(() => {
    if (filters.domain === 'haircare' || isBeginnerMode || filters.skinType === 'All') return [];
    const concernArg = filters.skinConcern === 'All' ? '' : filters.skinConcern;
    return getSkincareTips(filters.skinType, concernArg);
  }, [filters.domain, filters.skinType, filters.skinConcern, isBeginnerMode]);

  const availableCategories = useMemo(() => {
    const sk = metadata?.categories?.skincare || [];
    const hr = metadata?.categories?.haircare || [];
    if (filters.domain === 'skincare' || filters.domain === 'essentials') {
      return [...new Set([...sk, 'Complete Routine'])];
    }
    if (filters.domain === 'haircare') return hr;
    return [...new Set([...sk, 'Complete Routine', ...hr])];
  }, [metadata, filters.domain]);

  const availableSubcategories = useMemo(() => {
    const byDom = metadata?.subcategoriesByDomain;
    if (!byDom) return [];
    return byDom[filters.domain] || byDom.all || [];
  }, [metadata, filters.domain]);

  const activeChips = useMemo(() => buildActiveFilterChips(filters), [filters]);
  const summary = metadata?.catalogSummary;
  const totalLabel = summary?.totalProducts ?? (pagination.total || '—');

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
      if (readAuthFlag()) {
        recordRecentlyViewedProduct(prodId)
          .then(() => refreshPersonalCollections())
          .catch(() => {});
      }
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
      if (filters.skinType !== 'All' && filters.skinType !== 'Not Sure') params.skinType = filters.skinType;
      if (filters.skinConcern !== 'All' && filters.skinConcern !== 'Not Sure') params.concerns = filters.skinConcern;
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

  const handleAddToShelf = async (product) => {
    if (!readAuthFlag()) {
      setShowAuthModal(true);
      return;
    }
    const prodId = product.productId || product.product_id;
    const prodName = product.productName || product.product_name;
    setShelfAddingId(prodId);
    try {
      await addShelfProduct({
        sourceType: 'catalog',
        catalogProductId: prodId,
        name: prodName,
        brand: product.brand || '',
        domain: product.domain || 'skincare',
        category: product.category || 'Other',
        status: 'using',
      });
      toast.success(`Added ${prodName} to My Shelf.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add product to My Shelf.');
    } finally {
      setShelfAddingId(null);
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
      await refreshPersonalCollections();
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

  const renderProductCard = (product, evaluationOverride = null) => {
    const prodId = product.productId || product.product_id;
    const prodName = product.productName || product.product_name;
    const prodType = product.category || product.legacyProductType || product.product_type || 'Formulation';
    const glyph = getGlyph(prodType);
    const keyIngs = product.keyIngredients || product.key_ingredients || [];
    const upperId = String(prodId || '').toUpperCase();
    const isSaved = savedProductIds.has(upperId);
    const isCompared = compareIds.includes(upperId);
    const suitLabel = evaluationOverride?.suitability || product.profileSuitability?.suitability || null;
    const suitReasons = evaluationOverride?.reasons || product.profileSuitability?.reasons || [];

    return (
      <article key={prodId} className="card-hover catalog-card">
        <div className="catalog-card-top">
          <div className={`catalog-glyph-box catalog-glyph-box--${glyph.tone}`} aria-hidden="true">
            <ProductGlyph variant={glyph.variant} tone={glyph.tone} />
          </div>
          <div className="catalog-heading-meta">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.32rem', marginBottom: '0.25rem' }}>
              <span className="badge badge-neutral">
                {product.domain === 'haircare' ? 'Hair Care' : 'Skin Care'}
              </span>
              {product.isEverydayEssential && <span className="badge badge-green">Essential</span>}
              <span className="badge badge-neutral">{product.subcategory || prodType}</span>
              {product.texture && product.texture !== 'Formulation' && product.texture !== 'Routine outline' && (
                <span className="badge badge-neutral">{product.texture}</span>
              )}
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
          {suitReasons.length > 0 ? (
            <p className="catalog-purpose">
              <strong>Match note:</strong> {suitReasons[0]}
            </p>
          ) : (
            product.intendedPurpose && (
              <p className="catalog-purpose">
                <strong>Purpose:</strong> {product.intendedPurpose}
              </p>
            )
          )}

          {keyIngs.length > 0 && (
            <div className="catalog-tags" aria-label="Key ingredients">
              {keyIngs.slice(0, 3).map((ing) => (
                <button
                  key={ing}
                  type="button"
                  className="badge badge-purple"
                  style={{ border: 'none', cursor: 'pointer' }}
                  title={`Filter catalogue by ${ing}`}
                  onClick={() => updateFilters({ ingredient: ing })}
                >
                  {ing}
                </button>
              ))}
              {keyIngs.length > 3 && <span className="badge badge-neutral">+{keyIngs.length - 3}</span>}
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
                  {Array.isArray(product.scalpTypes) && product.scalpTypes.length > 0
                    ? ` · ${product.scalpTypes.slice(0, 2).join('/')} scalp`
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

  const activeRecItems = recData?.groups?.[activeRecTab] || [];
  const recCounts = recData?.counts || {};

  return (
    <div className="dashboard-page">
      <div className="dashboard-container" style={{ display: 'grid', gap: '1.5rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
            { label: 'Products Dashboard' },
          ]}
        />

        {/* A. Dashboard Overview Hero */}
        <header className="workspace-hero-card workspace-hero-card--skin workspace-hero-card--catalog-compact">
          <div style={{ maxWidth: '660px' }}>
            <span className="eyebrow" style={{ marginBottom: '0.45rem', display: 'inline-flex' }}>
              <BrandSparkle size={13} /> Glow with AI · Products Discovery Dashboard
            </span>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.65rem, 3vw, 2.25rem)' }}>
              Products Discovery &amp; Intelligence
            </h1>
            <p style={{ margin: 0, color: 'var(--color-body)' }}>
              Explore {totalLabel} non-branded skincare, haircare, and everyday formulation references. Compare ingredients, check profile suitability, and save favorites—educational discovery only, never a store.
            </p>
          </div>
          <div className="dashboard-header-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => recSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
            >
              For My Profile
            </button>
            <Link to="/ingredients" className="btn btn-secondary btn-sm">
              Ingredient Analyzer
            </Link>
            <Link to="/intelligence?tab=compare" className="btn btn-secondary btn-sm">
              Compare Tool
            </Link>
          </div>
        </header>

        {/* Overview Catalogue Stats Strip (Interactive Domain Switchers) */}
        <section className="products-stats-grid" aria-label="Catalogue overview counts">
          <button
            type="button"
            className={`products-stat-card${filters.domain === 'all' ? ' is-active' : ''}`}
            onClick={() => updateFilters({ domain: 'all', category: '', subcategory: '' })}
          >
            <span className="products-stat-icon" aria-hidden="true">
              <Icon name="sparkle" size={20} />
            </span>
            <div>
              <div className="products-stat-label">All Formulations</div>
              <div className="products-stat-value">{summary?.totalProducts ?? '—'}</div>
              <div className="products-stat-sub">Non-branded references</div>
            </div>
          </button>

          <button
            type="button"
            className={`products-stat-card${filters.domain === 'skincare' ? ' is-active' : ''}`}
            onClick={() =>
              updateFilters({
                domain: 'skincare',
                category: '',
                subcategory: '',
                hairType: '',
                porosity: '',
                scalpType: '',
                hairConcern: '',
              })
            }
          >
            <span className="products-stat-icon products-stat-icon--pink" aria-hidden="true">
              <Icon name="drop" size={20} />
            </span>
            <div>
              <div className="products-stat-label">Skin Care</div>
              <div className="products-stat-value">{summary?.skincareCount ?? '—'}</div>
              <div className="products-stat-sub">Cleansers, serums, SPF &amp; more</div>
            </div>
          </button>

          <button
            type="button"
            className={`products-stat-card${filters.domain === 'haircare' ? ' is-active' : ''}`}
            onClick={() =>
              updateFilters({
                domain: 'haircare',
                category: '',
                subcategory: '',
                skinType: 'All',
                skinConcern: 'All',
              })
            }
          >
            <span className="products-stat-icon products-stat-icon--green" aria-hidden="true">
              <Icon name="leaf" size={20} />
            </span>
            <div>
              <div className="products-stat-label">Hair Care</div>
              <div className="products-stat-value">{summary?.haircareCount ?? '—'}</div>
              <div className="products-stat-sub">All 9 hair &amp; scalp categories</div>
            </div>
          </button>

          <button
            type="button"
            className={`products-stat-card${filters.domain === 'essentials' ? ' is-active' : ''}`}
            onClick={() =>
              updateFilters({
                domain: 'essentials',
                category: '',
                subcategory: '',
                hairType: '',
                porosity: '',
                scalpType: '',
                hairConcern: '',
              })
            }
          >
            <span className="products-stat-icon" aria-hidden="true">
              <Icon name="checkCircle" size={20} />
            </span>
            <div>
              <div className="products-stat-label">Everyday Essentials</div>
              <div className="products-stat-value">{summary?.essentialsCount ?? '—'}</div>
              <div className="products-stat-sub">Simple beginner staples</div>
            </div>
          </button>
        </section>

        {/* Beginner 3-step guide + Glossary Tooltips */}
        <section className="card" aria-label="How to choose a suitable formulation">
          <div className="products-guide-strip">
            <div className="products-guide-step">
              <span className="products-guide-num">1</span>
              <div>
                <strong>Choose Skin, Hair, or Essentials</strong>
                <div className="catalog-purpose">Skin types and hair types are always evaluated separately.</div>
              </div>
            </div>
            <div className="products-guide-step">
              <span className="products-guide-num">2</span>
              <div>
                <strong>
                  Check key ingredients
                  <HelpTooltip termKey="inci" />
                </strong>
                <div className="catalog-purpose">We flag featured ingredients—always verify the full retail INCI label.</div>
              </div>
            </div>
            <div className="products-guide-step">
              <span className="products-guide-num">3</span>
              <div>
                <strong>Compare, Save &amp; Patch Test</strong>
                <div className="catalog-purpose">Add 2–4 products to compare side by side before choosing what fits your routine.</div>
              </div>
            </div>
          </div>
        </section>

        {/* Authenticated Shortcuts: Recently Viewed & Saved */}
        {isAuthenticated && (recentlyViewed.length > 0 || savedItems.length > 0) && (
          <section className="card" style={{ display: 'grid', gap: '0.85rem' }} aria-label="Your saved and recently viewed products">
            <div className="products-toolbar-top">
              <h2 className="card-title" style={{ margin: 0 }}>
                Your Product Shortcuts
              </h2>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Link to="/intelligence?tab=saved" className="btn btn-secondary btn-sm">
                  Saved ({savedItems.length})
                </Link>
                <Link to="/shelf" className="btn btn-secondary btn-sm">
                  My Shelf
                </Link>
              </div>
            </div>
            <div className="products-recent-strip">
              {(recentlyViewed.length > 0 ? recentlyViewed : savedItems).slice(0, 4).map((entry) => {
                const prod = entry.product;
                if (!prod) return null;
                return (
                  <Link
                    key={`${recentlyViewed.length > 0 ? 'rv' : 'sv'}-${entry.productId}`}
                    to={`/products/${encodeURIComponent(entry.productId)}`}
                    className="products-mini-card"
                  >
                    <Icon name={prod.domain === 'haircare' ? 'leaf' : 'bottle'} size={18} />
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: 'block', fontSize: '0.86rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {prod.productName}
                      </strong>
                      <span className="catalog-purpose" style={{ WebkitLineClamp: 1 }}>
                        {recentlyViewed.length > 0 ? 'Recently viewed' : 'Saved'} · {prod.category}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* B & C & D & E. Domain Switcher + Search + Filters + Sorting */}
        <section className="card products-toolbar" aria-label="Filter and search products">
          <div className="products-toolbar-top">
            <div>
              <h2 className="card-title" style={{ marginBottom: '0.15rem' }}>
                Search &amp; Filter Formulations
              </h2>
              <p className="card-subtitle" style={{ margin: 0 }} aria-live="polite">
                {catalogLoading
                  ? 'Loading unified catalogue…'
                  : `Showing ${items.length} of ${pagination.total} formulations${
                      activeChips.length > 0 ? ' matching your filters' : ''
                    }`}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="chip"
                aria-pressed={filters.beginnerOnly}
                onClick={() => updateFilters({ beginnerOnly: !filters.beginnerOnly })}
              >
                Beginner Friendly
              </button>
              <button
                type="button"
                className="chip"
                aria-pressed={filters.fragranceFreeOnly}
                onClick={() => updateFilters({ fragranceFreeOnly: !filters.fragranceFreeOnly })}
              >
                Fragrance-Free Claimed
              </button>
              <button
                type="button"
                className="chip"
                aria-pressed={filters.minimalIngredientOnly}
                onClick={() => updateFilters({ minimalIngredientOnly: !filters.minimalIngredientOnly })}
              >
                Minimal Ingredient List
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-expanded={showAdvancedFilters}
                onClick={() => setShowAdvancedFilters((v) => !v)}
              >
                {showAdvancedFilters ? 'Hide Advanced Filters' : 'More Filters'}
              </button>
            </div>
          </div>

          <div className="filter-group" role="group" aria-label="Product section">
            <span className="filter-label">Section</span>
            <div className="filter-chips">
              {[
                { id: 'all', label: `All Products (${summary?.totalProducts ?? '—'})` },
                { id: 'skincare', label: `Skin Care (${summary?.skincareCount ?? '—'})` },
                { id: 'haircare', label: `Hair Care (${summary?.haircareCount ?? '—'})` },
                { id: 'essentials', label: `Everyday Essentials (${summary?.essentialsCount ?? '—'})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className="chip"
                  aria-pressed={filters.domain === tab.id}
                  onClick={() =>
                    updateFilters({
                      domain: tab.id,
                      category: '',
                      subcategory: '',
                      ...(tab.id === 'haircare'
                        ? { skinType: 'All', skinConcern: 'All' }
                        : tab.id === 'skincare' || tab.id === 'essentials'
                          ? { hairType: '', porosity: '', scalpType: '', hairConcern: '' }
                          : {}),
                    })
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="products-filter-row products-filter-row--4">
            <div className="form-field">
              <label className="form-label" htmlFor="product-search">
                Search name, ingredient, concern, or texture
              </label>
              <input
                id="product-search"
                type="search"
                className="form-input"
                placeholder="e.g. niacinamide, cleansing balm, curl gel, SPF…"
                value={filters.q}
                onChange={(e) => updateFilters({ q: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="category-filter-select">
                Category
              </label>
              <select
                id="category-filter-select"
                className="form-select"
                value={filters.category}
                onChange={(e) => updateFilters({ category: e.target.value })}
              >
                <option value="">All Categories</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                    {summary?.categoryCounts?.[cat] ? ` (${summary.categoryCounts[cat]})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {filters.domain !== 'haircare' ? (
              <div className="form-field">
                <label className="form-label" htmlFor="concern-filter-select">
                  Skin concern
                </label>
                <select
                  id="concern-filter-select"
                  className="form-select"
                  value={filters.skinConcern}
                  onChange={(e) => updateFilters({ skinConcern: e.target.value })}
                >
                  <option value="All">All concerns</option>
                  {SKIN_CONCERNS.map((concern) => (
                    <option key={concern} value={concern}>
                      {concern}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="form-field">
                <label className="form-label" htmlFor="hair-concern-select">
                  Hair concern
                </label>
                <select
                  id="hair-concern-select"
                  className="form-select"
                  value={filters.hairConcern}
                  onChange={(e) => updateFilters({ hairConcern: e.target.value })}
                >
                  <option value="">All hair concerns</option>
                  {HAIR_CONCERNS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-field">
              <label className="form-label" htmlFor="sort-filter-select">
                Sort by
              </label>
              <select
                id="sort-filter-select"
                className="form-select"
                value={filters.sort}
                onChange={(e) => updateFilters({ sort: e.target.value })}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filters.domain !== 'haircare' ? (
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
                    aria-pressed={filters.skinType === type}
                    onClick={() => updateFilters({ skinType: type })}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="products-filter-row">
              <div className="form-field">
                <label className="form-label" htmlFor="hair-type-select">
                  Hair type
                </label>
                <select
                  id="hair-type-select"
                  className="form-select"
                  value={filters.hairType}
                  onChange={(e) => updateFilters({ hairType: e.target.value })}
                >
                  <option value="">Any hair type</option>
                  {HAIR_TYPES.map((ht) => (
                    <option key={ht} value={ht}>
                      {ht}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="porosity-filter-select">
                  Hair porosity <HelpTooltip termKey="hair-porosity" />
                </label>
                <select
                  id="porosity-filter-select"
                  className="form-select"
                  value={filters.porosity}
                  onChange={(e) => updateFilters({ porosity: e.target.value })}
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
                  value={filters.scalpType}
                  onChange={(e) => updateFilters({ scalpType: e.target.value })}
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

          {showAdvancedFilters && (
            <div className="products-filter-row products-filter-row--4" aria-label="Advanced formulation filters">
              <div className="form-field">
                <label className="form-label" htmlFor="subcategory-filter-select">
                  Subcategory
                </label>
                <select
                  id="subcategory-filter-select"
                  className="form-select"
                  value={filters.subcategory}
                  onChange={(e) => updateFilters({ subcategory: e.target.value })}
                >
                  <option value="">All subcategories</option>
                  {availableSubcategories.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="texture-filter-select">
                  Texture
                </label>
                <select
                  id="texture-filter-select"
                  className="form-select"
                  value={filters.texture}
                  onChange={(e) => updateFilters({ texture: e.target.value })}
                >
                  <option value="">Any texture</option>
                  {(metadata?.textures || []).map((tex) => (
                    <option key={tex} value={tex}>
                      {tex}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ingredient-filter-input">
                  Key ingredient contains
                </label>
                <input
                  id="ingredient-filter-input"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Ceramides, Panthenol"
                  value={filters.ingredient}
                  onChange={(e) => updateFilters({ ingredient: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="timing-filter-select">
                  Routine timing
                </label>
                <select
                  id="timing-filter-select"
                  className="form-select"
                  value={filters.routineTiming}
                  onChange={(e) => updateFilters({ routineTiming: e.target.value })}
                >
                  <option value="">Any timing</option>
                  {(metadata?.routineTimings || ['AM', 'PM', 'AM | PM', 'Wash Day', 'Between Washes']).map((rt) => (
                    <option key={rt} value={rt}>
                      {rt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Quick search suggestions when query is empty */}
          {!filters.q && Array.isArray(summary?.topIngredients) && summary.topIngredients.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem' }}>
              <span className="filter-label">Popular:</span>
              {summary.topIngredients.slice(0, 8).map((ing) => (
                <button
                  key={ing.name}
                  type="button"
                  className="chip"
                  style={{ fontSize: '0.78rem', padding: '0.25rem 0.6rem' }}
                  onClick={() => updateFilters({ ingredient: ing.name })}
                >
                  {ing.name} ({ing.count})
                </button>
              ))}
            </div>
          )}

          {/* Active filter chips */}
          {activeChips.length > 0 && (
            <div className="products-active-chips" role="region" aria-label="Active filters">
              <span className="filter-label">Active:</span>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  className="products-active-chip"
                  aria-label={`Remove filter ${chip.label}`}
                  onClick={() => removeSingleFilter(chip.key)}
                >
                  <span>{chip.label}</span>
                  <span aria-hidden="true">×</span>
                </button>
              ))}
              <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
                Clear all filters
              </button>
            </div>
          )}
        </section>

        {/* Honest Sort Notices */}
        {sortNotices.length > 0 && (
          <div className="alert alert-info" role="status">
            <div>
              {sortNotices.map((n, i) => (
                <div key={i}>{n}</div>
              ))}
            </div>
          </div>
        )}

        {/* Beginner Guidance Notice */}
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

        {/* 5-Tier Personalized Recommendations Section */}
        <section
          ref={recSectionRef}
          className="card"
          style={{ display: 'grid', gap: '1rem' }}
          aria-labelledby="smart-matches-title"
        >
          <div className="products-results-bar">
            <div>
              <h2 id="smart-matches-title" className="card-title" style={{ marginBottom: '0.15rem' }}>
                Personalized Recommendation Groups
              </h2>
              <p className="card-subtitle" style={{ margin: 0 }}>
                {recData?.profileCompleteness?.hasAnyProfile
                  ? 'Grouped transparently using separate Skin & Hair rules—never fabricated % certainty scores.'
                  : 'Complete your Skin or Hair profile (or pick filters above) to sort formulations into personalized match groups.'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {!recData?.profileCompleteness?.skincareReady && (
                <Link to={isAuthenticated ? '/skin/dashboard' : '/login'} className="btn btn-secondary btn-sm">
                  Set Skin Profile
                </Link>
              )}
              {!recData?.profileCompleteness?.haircareReady && (
                <Link to={isAuthenticated ? '/haircare/dashboard' : '/login'} className="btn btn-secondary btn-sm">
                  Set Hair Profile
                </Link>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
              >
                Jump to Catalogue ↓
              </button>
            </div>
          </div>

          <div className="products-rec-tabs" role="tablist" aria-label="Recommendation suitability tiers">
            {REC_GROUP_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeRecTab === tab.id}
                className="chip"
                aria-pressed={activeRecTab === tab.id}
                onClick={() => setActiveRecTab(tab.id)}
              >
                {tab.label} ({recCounts[tab.id] ?? 0})
              </button>
            ))}
          </div>

          {recLoading ? (
            <p className="card-subtitle" style={{ margin: 0 }}>
              Evaluating compatibility groups…
            </p>
          ) : activeRecItems.length === 0 ? (
            <p className="card-subtitle" style={{ margin: 0 }}>
              No items in this group for the current profile/filters.{' '}
              {!isAuthenticated ? (
                <>
                  <Link to="/login">Sign in</Link> or select manual skin/hair filters above to evaluate suitability.
                </>
              ) : (
                'Try switching suitability tiers or adjusting your filters.'
              )}
            </p>
          ) : (
            <div className="catalog-grid">
              {activeRecItems.map(({ product, evaluation }) => renderProductCard(product, evaluation))}
            </div>
          )}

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
                Routine guidance for {filters.skinType} skin
              </strong>
              <ul style={{ margin: '0 0 0 1.15rem', lineHeight: 1.65, fontSize: '0.9rem' }}>
                {routineTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Main Unified Catalogue Grid */}
        <section
          ref={catalogSectionRef}
          style={{ display: 'grid', gap: '1rem' }}
          aria-labelledby="catalog-browse-heading"
        >
          <div className="products-results-bar">
            <h2 id="catalog-browse-heading" className="card-title" style={{ margin: 0 }}>
              Full Catalogue ({pagination.total})
            </h2>
            {!summary?.pricedCount && (
              <span className="badge badge-neutral">Non-branded educational references · No prices invented</span>
            )}
          </div>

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
            <div className="catalog-grid" role="status" aria-label="Loading products">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="products-skeleton-card" aria-hidden="true" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state catalog-empty card">
              <span className="empty-state-icon" aria-hidden="true">
                <Icon name="search" size={20} />
              </span>
              <span>
                <strong>No formulations match those filters.</strong> Try removing one filter, switching sections, or broadening your search term.
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <div className="catalog-grid">
                {items.map((product) => renderProductCard(product))}
              </div>
              {pagination.totalPages > 1 && (
                <nav
                  aria-label="Catalogue pagination"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    marginTop: '0.5rem',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={filters.page <= 1}
                    onClick={() => {
                      updateFilters({ page: Math.max(1, filters.page - 1) }, { resetPage: false });
                      catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Previous
                  </button>
                  <span style={{ fontSize: '0.9rem', color: 'var(--color-muted)' }}>
                    Page {pagination.page} of {pagination.totalPages} ({pagination.total} formulations)
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={filters.page >= pagination.totalPages}
                    onClick={() => {
                      updateFilters({ page: Math.min(pagination.totalPages, filters.page + 1) }, { resetPage: false });
                      catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </section>

        {/* Connected Product & Ingredient Tools */}
        <section className="card" aria-labelledby="product-tools-title">
          <div style={{ marginBottom: '0.85rem' }}>
            <h2 id="product-tools-title" className="card-title" style={{ marginBottom: '0.2rem' }}>
              Connected Product &amp; Ingredient Tools
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Reuse our existing ingredient encyclopedia analyzer, compatibility checker, comparison table, and shelf tracker.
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

        {/* Ingredient Intelligence Quick Spotlight (reuses existing KB only) */}
        <section className="card" aria-labelledby="ingredient-intel-title">
          <div className="card-header">
            <div>
              <h2 id="ingredient-intel-title" className="card-title">
                Quick Ingredient Spotlights
              </h2>
              <p className="card-subtitle">
                Jump directly into filtering formulations by key ingredients, or open our 231-ingredient encyclopedia for INCI names, evidence levels, and compatibility checks.
              </p>
            </div>
            <Link to="/ingredients" className="btn btn-secondary btn-sm">
              Open Ingredient Analyzer →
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
                    updateFilters({ ingredient: selectedIngredient.name, domain: 'all' });
                    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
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
            Cosmetic education only—not medical diagnosis or clinical treatment. RadiantSkincare does not sell products or fabricate brands, prices, ratings, or guarantees. Persistent or severe skin/scalp symptoms should be reviewed by a qualified healthcare professional.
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
              {compareIds.length >= 2 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={async () => {
                    try {
                      const res = await createComparisonSnapshot(compareIds);
                      setComparisonShareUrl(`${window.location.origin}/share/${res.data.token}`);
                      toast.success('Read-only comparison snapshot created.');
                    } catch (err) {
                      toast.error(err.response?.data?.message || 'Could not create comparison snapshot.');
                    }
                  }}
                >
                  Share snapshot
                </button>
              )}
            </div>
            {comparisonShareUrl && <p className="pi-muted" style={{ margin: '0.5rem 0 0', overflowWrap: 'anywhere' }}>Copy snapshot link: <a href={comparisonShareUrl}>{comparisonShareUrl}</a></p>}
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
          <div style={{ display: 'grid', gap: '0.7rem' }}>
            {detailLoading && <p className="card-subtitle" style={{ margin: 0 }}>Loading full details…</p>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <span className="badge badge-neutral">{activeDetailProduct.domain === 'haircare' ? 'Hair Care' : 'Skin Care'}</span>
              <span className="badge badge-neutral">{activeDetailProduct.subcategory || activeDetailProduct.category}</span>
              {activeDetailProduct.texture && <span className="badge badge-purple">{activeDetailProduct.texture}</span>}
              {(activeDetailProduct.routineTiming || activeDetailProduct.routine) && (
                <span className="badge badge-pink">{activeDetailProduct.routineTiming || activeDetailProduct.routine}</span>
              )}
            </div>
            <p style={{ margin: 0 }}>{activeDetailProduct.description}</p>
            <div>
              <strong>Key Ingredients (featured only, not full INCI):</strong>{' '}
              {Array.isArray(detailData?.ingredientLinks) && detailData.ingredientLinks.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.35rem' }}>
                  {detailData.ingredientLinks.map((il) =>
                    il.recognized && il.slug ? (
                      <Link
                        key={il.rawName}
                        to={`/ingredients/${encodeURIComponent(il.slug)}`}
                        className="badge badge-purple"
                        style={{ textDecoration: 'none' }}
                      >
                        {il.rawName} →
                      </Link>
                    ) : (
                      <span key={il.rawName} className="badge badge-neutral" title={il.note || 'Unverified in current KB'}>
                        {il.rawName} (not in KB)
                      </span>
                    )
                  )}
                </div>
              ) : activeKeyIngredients.length > 0 ? (
                activeKeyIngredients.join(', ')
              ) : (
                'Not itemized'
              )}
            </div>
            {activeDetailProduct.usageInstructions && (
              <div>
                <strong>How to Use:</strong> {activeDetailProduct.usageInstructions}
                {activeDetailProduct.usageFrequency && <> ({activeDetailProduct.usageFrequency})</>}
              </div>
            )}
            {activeDetailProduct.patchTestGuidance && (
              <div>
                <strong>Patch Test:</strong> {activeDetailProduct.patchTestGuidance}
              </div>
            )}
            {activeDetailProduct.precautions && (
              <div>
                <strong>Precautions:</strong> {activeDetailProduct.precautions}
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
              <button
                type="button"
                className="btn btn-secondary"
                disabled={shelfAddingId === (activeDetailProduct.productId || activeDetailProduct.product_id)}
                onClick={() => handleAddToShelf(activeDetailProduct)}
              >
                {shelfAddingId === (activeDetailProduct.productId || activeDetailProduct.product_id) ? 'Adding…' : 'Add to Shelf'}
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
            Sign in or create a free RadiantSkincare account to bookmark products, view recently viewed shortcuts, add items to My Shelf, and build routines.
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
