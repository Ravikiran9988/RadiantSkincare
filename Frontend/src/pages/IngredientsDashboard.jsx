import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import HelpTooltip from '../components/ui/HelpTooltip.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import IngredientAnalyzerTab from '../components/productIntelligence/IngredientAnalyzerTab.jsx';
import CompatibilityCheckerTab from '../components/productIntelligence/CompatibilityCheckerTab.jsx';
import IngredientComparisonTab from '../components/productIntelligence/IngredientComparisonTab.jsx';
import IngredientPreferencesCard from '../components/productIntelligence/IngredientPreferencesCard.jsx';
import {
  DEFAULT_INGREDIENT_FILTERS,
  buildApiIngredientParams,
  buildIngredientFilterChips,
  buildIngredientSearchParams,
  formatEvidenceBadge,
  parseIngredientSearchParams,
} from '../utils/ingredientQueryUtils.js';
import {
  deleteSavedIngredientComparison,
  getIngredientSuggestions,
  getPIIngredientMetadata,
  getRecentlyViewedIngredients,
  getSavedIngredientComparisons,
  getSavedIngredients,
  listPIIngredients,
  removeSavedIngredient,
  saveIngredient,
} from '../services/api.js';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';
import './ContentPages.css';
import './ProductIntelligence.css';

const TABS = [
  { id: 'browse', label: 'Encyclopedia', icon: 'leaf' },
  { id: 'analyzer', label: 'INCI Analyzer', icon: 'search' },
  { id: 'compatibility', label: 'Compatibility', icon: 'shield' },
  { id: 'compare', label: 'Compare (2–4)', icon: 'copy' },
  { id: 'saved', label: 'Saved', icon: 'heart' },
];

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Best relevance' },
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'category', label: 'Category' },
  { value: 'evidence', label: 'Evidence classification' },
  { value: 'recently_reviewed', label: 'Recently reviewed' },
];

const EVIDENCE_FILTER_OPTIONS = [
  { value: '', label: 'All evidence levels' },
  { value: 'established_cosmetic', label: 'Well-established function' },
  { value: 'supported_by_research', label: 'Supported by research' },
  { value: 'common_practice', label: 'Common formulation practice' },
  { value: 'limited_or_uncertain', label: 'Emerging / limited evidence' },
  { value: 'insufficient_information', label: 'Insufficient information' },
];

const SKIN_TYPE_FILTERS = ['', 'Dry', 'Oily', 'Combination', 'Normal', 'Sensitive'];
const HAIR_TYPE_FILTERS = ['', 'Straight', 'Wavy', 'Curly', 'Coily', 'Fine', 'Color-treated', 'High porosity'];

function readAuthFlag() {
  return localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));
}

function IngredientsDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const directoryRef = useRef(null);

  const [isAuthenticated, setIsAuthenticated] = useState(readAuthFlag);
  const [filters, setFilters] = useState(() => parseIngredientSearchParams(searchParams));
  const [showAdvanced, setShowAdvanced] = useState(() => {
    const init = parseIngredientSearchParams(searchParams);
    return Boolean(
      init.fn ||
        init.ingredientType ||
        init.evidenceLevel ||
        init.skinType ||
        init.hairType ||
        init.scalpType ||
        init.hasCaution
    );
  });

  const [meta, setMeta] = useState(null);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 24, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);

  const [savedItems, setSavedItems] = useState([]);
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [savedComparisons, setSavedComparisons] = useState([]);
  const [compareIds, setCompareIds] = useState([]);
  const [savingId, setSavingId] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const q = String(filters.q || '').trim();
    if (q.length < 2) {
      setSuggestions([]);
      return undefined;
    }
    let active = true;
    const t = window.setTimeout(() => {
      getIngredientSuggestions(q)
        .then(({ data }) => {
          if (active) setSuggestions(Array.isArray(data?.suggestions) ? data.suggestions : []);
        })
        .catch(() => {
          if (active) setSuggestions([]);
        });
    }, 220);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, [filters.q]);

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
    const parsed = parseIngredientSearchParams(searchParams);
    setFilters((prev) => {
      const a = buildIngredientSearchParams(prev).toString();
      const b = buildIngredientSearchParams(parsed).toString();
      return a === b ? prev : parsed;
    });
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch, { resetPage = true } = {}) => {
      // Router updates must happen outside React state updater functions.
      const next = {
        ...filters,
        ...patch,
        page: resetPage ? 1 : patch.page ?? filters.page,
      };
      setFilters(next);
      setSearchParams(buildIngredientSearchParams(next), { replace: true });
    },
    [filters, setSearchParams]
  );

  const clearAllFilters = () => {
    const next = { ...DEFAULT_INGREDIENT_FILTERS, tab: filters.tab };
    setFilters(next);
    setSearchParams(buildIngredientSearchParams(next), { replace: true });
  };

  const removeChip = (key) => {
    const reset = {
      domain: { domain: 'all' },
      q: { q: '' },
      category: { category: '' },
      fn: { fn: '' },
      ingredientType: { ingredientType: '' },
      evidenceLevel: { evidenceLevel: '' },
      skinType: { skinType: '' },
      hairType: { hairType: '' },
      scalpType: { scalpType: '' },
      hasCaution: { hasCaution: '' },
    };
    updateFilters(reset[key] || {});
  };

  useEffect(() => {
    let active = true;
    getPIIngredientMetadata()
      .then(({ data }) => {
        if (active) setMeta(data || null);
      })
      .catch(() => {
        if (active) setMeta(null);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadIngredients = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await listPIIngredients(buildApiIngredientParams(filters, 24));
        if (!active) return;
        setItems(data?.items || []);
        if (data?.pagination) setPagination(data.pagination);
      } catch (err) {
        if (!active) return;
        setItems([]);
        setError(err?.response?.data?.message || 'Unable to load ingredients right now.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadIngredients();
    return () => {
      active = false;
    };
  }, [filters, reloadNonce]);

  const loadPersonalData = useCallback(async () => {
    if (!readAuthFlag()) {
      setSavedItems([]);
      setSavedIds(new Set());
      setRecentlyViewed([]);
      setSavedComparisons([]);
      return;
    }
    const [savedRes, recentRes, compRes] = await Promise.all([
      getSavedIngredients().catch(() => ({ data: { items: [] } })),
      getRecentlyViewedIngredients().catch(() => ({ data: { items: [] } })),
      getSavedIngredientComparisons().catch(() => ({ data: { items: [] } })),
    ]);
    const list = savedRes?.data?.items || [];
    setSavedItems(list);
    setSavedIds(new Set(list.map((s) => String(s.ingredientId || '').toLowerCase())));
    setRecentlyViewed(recentRes?.data?.items || []);
    setSavedComparisons(compRes?.data?.items || []);
  }, []);

  useEffect(() => {
    loadPersonalData();
  }, [isAuthenticated, loadPersonalData]);

  const handleToggleSave = async (id) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to save ingredients to your personal list.');
      return;
    }
    const lower = String(id).toLowerCase();
    setSavingId(lower);
    try {
      if (savedIds.has(lower)) {
        await removeSavedIngredient(lower);
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(lower);
          return next;
        });
        setSavedItems((prev) => prev.filter((s) => String(s.ingredientId).toLowerCase() !== lower));
        toast.info('Removed from saved ingredients.');
      } else {
        await saveIngredient(lower);
        toast.success('Saved ingredient to your account.');
        loadPersonalData();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update saved state.');
    } finally {
      setSavingId('');
    }
  };

  const handleToggleCompare = (id) => {
    const lower = String(id).toLowerCase();
    setCompareIds((prev) => {
      if (prev.includes(lower)) return prev.filter((x) => x !== lower);
      if (prev.length >= 4) {
        toast.info('You can compare up to 4 ingredients side by side.');
        return prev;
      }
      return [...prev, lower];
    });
  };

  const activeChips = useMemo(() => buildIngredientFilterChips(filters), [filters]);
  const stats = meta?.stats || null;
  const totalCountLabel = stats?.totalIngredients ?? '—';
  const categories = meta?.categories || [];
  const functions = meta?.functions || [];
  const ingredientTypes = meta?.ingredientTypes || [];
  const spotlights = meta?.featuredSpotlights || [];

  return (
    <div className="dashboard-page ingredients-dashboard-page">
      <div className="dashboard-container" style={{ display: 'grid', gap: '1.5rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
            { label: 'Ingredients Dashboard' },
          ]}
        />

        {/* Hero Overview */}
        <header className="workspace-hero-card workspace-hero-card--lavender workspace-hero-card--catalog-compact">
          <div style={{ maxWidth: '680px' }}>
            <span className="eyebrow" style={{ marginBottom: '0.45rem', display: 'inline-flex' }}>
              <BrandSparkle size={13} /> Glow with AI · Ingredient Intelligence Dashboard
            </span>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.65rem, 3vw, 2.25rem)' }}>
              Ingredient Encyclopedia &amp; Intelligence
            </h1>
            <p style={{ margin: 0, color: 'var(--color-body)' }}>
              Explore {totalCountLabel} evidence-aware skincare, haircare, scalp-care, and formulation ingredients.
              Decode INCI lists, understand cosmetic functions, check layering compatibility, and trace real product links.
            </p>
          </div>
          <div className="dashboard-header-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => updateFilters({ tab: 'analyzer' }, { resetPage: false })}
            >
              Analyze INCI List
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => updateFilters({ tab: 'compatibility' }, { resetPage: false })}
            >
              Compatibility Checker
            </button>
            <Link to="/products" className="btn btn-secondary btn-sm">
              Products Dashboard
            </Link>
          </div>
        </header>

        {/* Live Domain Stats Strip */}
        <section className="products-stats-grid" aria-label="Ingredient knowledge base counts">
          <button
            type="button"
            className={`products-stat-card${filters.domain === 'all' && filters.tab === 'browse' ? ' is-active' : ''}`}
            onClick={() => updateFilters({ tab: 'browse', domain: 'all', category: '' })}
          >
            <span className="products-stat-icon" aria-hidden="true"><Icon name="leaf" size={20} /></span>
            <div>
              <div className="products-stat-label">All Ingredients</div>
              <div className="products-stat-value">{stats?.totalIngredients ?? '—'}</div>
              <div className="products-stat-sub">Distinct curated records</div>
            </div>
          </button>

          <button
            type="button"
            className={`products-stat-card${filters.domain === 'skincare' && filters.tab === 'browse' ? ' is-active' : ''}`}
            onClick={() => updateFilters({ tab: 'browse', domain: 'skincare', hairType: '', scalpType: '' })}
          >
            <span className="products-stat-icon products-stat-icon--pink" aria-hidden="true"><Icon name="drop" size={20} /></span>
            <div>
              <div className="products-stat-label">Skincare-Relevant</div>
              <div className="products-stat-value">{stats?.skincareCount ?? '—'}</div>
              <div className="products-stat-sub">Incl. dual-domain records</div>
            </div>
          </button>

          <button
            type="button"
            className={`products-stat-card${filters.domain === 'haircare' && filters.tab === 'browse' ? ' is-active' : ''}`}
            onClick={() => updateFilters({ tab: 'browse', domain: 'haircare', skinType: '' })}
          >
            <span className="products-stat-icon products-stat-icon--green" aria-hidden="true"><Icon name="sparkle" size={20} /></span>
            <div>
              <div className="products-stat-label">Haircare &amp; Scalp</div>
              <div className="products-stat-value">{stats?.haircareCount ?? '—'}</div>
              <div className="products-stat-sub">Conditioners, oils, scalp care</div>
            </div>
          </button>

          <button
            type="button"
            className={`products-stat-card${filters.domain === 'both' && filters.tab === 'browse' ? ' is-active' : ''}`}
            onClick={() => updateFilters({ tab: 'browse', domain: 'both', skinType: '', hairType: '', scalpType: '' })}
          >
            <span className="products-stat-icon" aria-hidden="true"><Icon name="checkCircle" size={20} /></span>
            <div>
              <div className="products-stat-label">Shared Skin &amp; Hair</div>
              <div className="products-stat-value">{stats?.bothCount ?? '—'}</div>
              <div className="products-stat-sub">Relevant to both care areas</div>
            </div>
          </button>
        </section>

        {meta?.productLinkStats && (
          <p className="pi-muted" style={{ margin: '-0.7rem 0 0.15rem', textAlign: 'right', fontSize: '0.8rem' }}>
            Catalog coverage: {meta.productLinkStats.totalMatchedKeyLinks ?? '—'} matched ingredient links across {meta.productLinkStats.productsCovered ?? '—'} products
            {meta.productLinkStats.ingredientsLinkedToProducts != null && (
              <> · {meta.productLinkStats.ingredientsLinkedToProducts} distinct ingredients linked</>
            )}.
          </p>
        )}

        {/* Beginner 3-Step Guide */}
        <section className="card" aria-label="Beginner guide to reading cosmetic ingredients">
          <div className="products-guide-strip">
            <div className="products-guide-step">
              <span className="products-guide-num">1</span>
              <div>
                <strong>Look beyond "active" hype</strong>
                <div className="catalog-purpose">Solvents, emulsifiers, thickeners, and preservatives keep products safe and stable.</div>
              </div>
            </div>
            <div className="products-guide-step">
              <span className="products-guide-num">2</span>
              <div>
                <strong>
                  Understand INCI names
                  <HelpTooltip termKey="inci" />
                </strong>
                <div className="catalog-purpose">Presence alone never reveals exact concentration or guarantees finished-product safety.</div>
              </div>
            </div>
            <div className="products-guide-step">
              <span className="products-guide-num">3</span>
              <div>
                <strong>Check context &amp; patch test</strong>
                <div className="catalog-purpose">Compare similar ingredients and review layering guidance before adding multiple actives.</div>
              </div>
            </div>
          </div>
        </section>

        {/* Personal Shortcuts Strip (Authenticated) */}
        {isAuthenticated && (recentlyViewed.length > 0 || savedItems.length > 0) && (
          <section className="card" style={{ display: 'grid', gap: '0.75rem' }} aria-label="Your saved and recently viewed ingredients">
            <div className="products-toolbar-top">
              <h2 className="card-title" style={{ margin: 0 }}>Your Ingredient Shortcuts</h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => updateFilters({ tab: 'saved' }, { resetPage: false })}
              >
                View All Saved ({savedItems.length})
              </button>
            </div>
            <div className="products-recent-strip">
              {(recentlyViewed.length > 0 ? recentlyViewed : savedItems).slice(0, 4).map((entry) => {
                const ing = entry.ingredient;
                if (!ing) return null;
                return (
                  <Link
                    key={`${recentlyViewed.length > 0 ? 'rvi' : 'svi'}-${entry.ingredientId}`}
                    to={`/ingredients/${encodeURIComponent(entry.ingredientId)}`}
                    className="products-mini-card"
                  >
                    <Icon name="leaf" size={18} />
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: 'block', fontSize: '0.86rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {ing.name}
                      </strong>
                      <span className="catalog-purpose" style={{ WebkitLineClamp: 1 }}>
                        {recentlyViewed.length > 0 ? 'Recently viewed' : 'Saved'} · {ing.category}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Primary Mode Tabs */}
        <div className="pi-tabs" role="tablist" aria-label="Ingredient intelligence workspaces">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`ing-tab-${tab.id}`}
              aria-selected={filters.tab === tab.id}
              aria-controls={`ing-panel-${tab.id}`}
              className={`pi-tab-btn${filters.tab === tab.id ? ' is-active' : ''}`}
              onClick={() => updateFilters({ tab: tab.id }, { resetPage: false })}
            >
              <Icon name={tab.icon} size={16} />
              <span>{tab.label}</span>
              {tab.id === 'compare' && compareIds.length > 0 && ` (${compareIds.length})`}
              {tab.id === 'saved' && isAuthenticated && savedItems.length > 0 && ` (${savedItems.length})`}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div id={`ing-panel-${filters.tab}`} role="tabpanel" aria-labelledby={`ing-tab-${filters.tab}`}>
          {filters.tab === 'browse' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              {/* Category Discovery Grid */}
              {categories.length > 0 && (
                <section className="card" aria-label="Explore ingredient categories">
                  <div className="products-toolbar-top" style={{ marginBottom: '0.75rem' }}>
                    <h2 className="card-title" style={{ margin: 0 }}>Browse by Cosmetic Role</h2>
                    {filters.category && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => updateFilters({ category: '' })}>
                        All Categories
                      </button>
                    )}
                  </div>
                  <div className="filter-chips">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className="chip"
                        aria-pressed={filters.category === cat}
                        onClick={() => {
                          updateFilters({ category: filters.category === cat ? '' : cat });
                          directoryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                      >
                        {cat} ({stats?.categoryCounts?.[cat] ?? 0})
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Featured Spotlights */}
              {spotlights.length > 0 && !filters.q && !filters.category && filters.page === 1 && (
                <section className="card" aria-label="Featured ingredient spotlights">
                  <div className="products-toolbar-top" style={{ marginBottom: '0.85rem' }}>
                    <div>
                      <h2 className="card-title" style={{ margin: 0 }}>Featured Ingredient Spotlights</h2>
                      <p className="card-subtitle" style={{ margin: 0 }}>Popular skincare and haircare ingredients beginners often encounter on labels.</p>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                    {spotlights.slice(0, 6).map((sp) => {
                      const ev = formatEvidenceBadge(sp.evidenceLevel);
                      return (
                        <Link
                          key={sp.id}
                          to={`/ingredients/${encodeURIComponent(sp.id)}`}
                          className="pi-card"
                          style={{ textDecoration: 'none', display: 'grid', gap: '0.35rem' }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', alignItems: 'flex-start' }}>
                            <strong style={{ color: 'var(--color-heading)' }}>{sp.name}</strong>
                            <span className={`pi-badge ${ev.cls}`}>{sp.domain}</span>
                          </div>
                          <span className="pi-muted" style={{ fontSize: '0.78rem' }}>{sp.inciName}</span>
                          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--color-body)' }}>{sp.simpleExplanation}</p>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Search, Filters & Sort Toolbar */}
              <section ref={directoryRef} className="card products-toolbar" aria-label="Search and filter ingredients">
                <div className="products-toolbar-top">
                  <div>
                    <h2 className="card-title" style={{ marginBottom: '0.15rem' }}>Search &amp; Filter Encyclopedia</h2>
                    <p className="card-subtitle" style={{ margin: 0 }} aria-live="polite">
                      {loading
                        ? 'Loading ingredient encyclopedia…'
                        : `Showing ${items.length} of ${pagination.total} ingredients`}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    aria-expanded={showAdvanced}
                    onClick={() => setShowAdvanced((v) => !v)}
                  >
                    {showAdvanced ? 'Hide Advanced Filters' : 'More Filters'}
                  </button>
                </div>

                <div className="products-filter-row products-filter-row--4">
                  <div className="form-field">
                    <label className="form-label" htmlFor="ing-search-input">
                      Search name, INCI, alias, or function
                    </label>
                    <input
                      id="ing-search-input"
                      type="search"
                      className="form-input"
                      placeholder="e.g. niacinamide, BTMS, amodimethicone, humectant…"
                      value={filters.q}
                      onChange={(e) => updateFilters({ q: e.target.value })}
                    />
                    {suggestions.length > 0 && filters.q.trim().length >= 2 && (
                      <div className="filter-chips" style={{ marginTop: '0.35rem' }} aria-label="Ingredient search suggestions">
                        {suggestions.slice(0, 5).map((s) => (
                          <Link
                            key={s.id}
                            to={`/ingredients/${encodeURIComponent(s.id)}`}
                            className="chip"
                            style={{ textDecoration: 'none', fontSize: '0.76rem' }}
                          >
                            {s.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="ing-domain-select">Domain</label>
                    <select
                      id="ing-domain-select"
                      className="form-select"
                      value={filters.domain}
                      onChange={(e) => updateFilters({ domain: e.target.value })}
                    >
                      <option value="all">All Domains ({stats?.totalIngredients ?? '—'})</option>
                      <option value="skincare">Skincare ({stats?.skincareCount ?? '—'})</option>
                      <option value="haircare">Haircare &amp; Scalp ({stats?.haircareCount ?? '—'})</option>
                      <option value="both">Both Domains ({stats?.bothCount ?? '—'})</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="ing-category-select">Category</label>
                    <select
                      id="ing-category-select"
                      className="form-select"
                      value={filters.category}
                      onChange={(e) => updateFilters({ category: e.target.value })}
                    >
                      <option value="">All Categories</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat} ({stats?.categoryCounts?.[cat] ?? 0})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="ing-sort-select">Sort by</label>
                    <select
                      id="ing-sort-select"
                      className="form-select"
                      value={filters.sort}
                      onChange={(e) => updateFilters({ sort: e.target.value })}
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {showAdvanced && (
                  <div className="products-filter-row products-filter-row--4">
                    <div className="form-field">
                      <label className="form-label" htmlFor="ing-fn-select">Cosmetic function</label>
                      <select
                        id="ing-fn-select"
                        className="form-select"
                        value={filters.fn}
                        onChange={(e) => updateFilters({ fn: e.target.value })}
                      >
                        <option value="">All functions</option>
                        {functions.map((f) => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                    <div className="form-field">
                      <label className="form-label" htmlFor="ing-evidence-select">Evidence label</label>
                      <select
                        id="ing-evidence-select"
                        className="form-select"
                        value={filters.evidenceLevel}
                        onChange={(e) => updateFilters({ evidenceLevel: e.target.value })}
                      >
                        {EVIDENCE_FILTER_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label className="form-label" htmlFor="ing-type-select">Ingredient role type</label>
                      <select
                        id="ing-type-select"
                        className="form-select"
                        value={filters.ingredientType}
                        onChange={(e) => updateFilters({ ingredientType: e.target.value })}
                      >
                        <option value="">All types</option>
                        {ingredientTypes.map((tp) => (
                          <option key={tp} value={tp}>{tp.replace(/_/g, ' ')}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label className="form-label" htmlFor="ing-caution-select">Caution profile</label>
                      <select
                        id="ing-caution-select"
                        className="form-select"
                        value={filters.hasCaution}
                        onChange={(e) => updateFilters({ hasCaution: e.target.value })}
                      >
                        <option value="">Any caution status</option>
                        <option value="true">Has caution / sensitivity notes</option>
                        <option value="false">Lower sensitivity profile</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label className="form-label" htmlFor="ing-skin-select">Skin relevance</label>
                      <select
                        id="ing-skin-select"
                        className="form-select"
                        value={filters.skinType}
                        onChange={(e) => updateFilters({ skinType: e.target.value })}
                      >
                        {SKIN_TYPE_FILTERS.map((s) => (
                          <option key={s || 'any'} value={s}>{s || 'Any skin type'}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label className="form-label" htmlFor="ing-hair-select">Hair relevance</label>
                      <select
                        id="ing-hair-select"
                        className="form-select"
                        value={filters.hairType}
                        onChange={(e) => updateFilters({ hairType: e.target.value })}
                      >
                        {HAIR_TYPE_FILTERS.map((h) => (
                          <option key={h || 'any'} value={h}>{h || 'Any hair type'}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label className="form-label" htmlFor="ing-scalp-select">Scalp relevance</label>
                      <select
                        id="ing-scalp-select"
                        className="form-select"
                        value={filters.scalpType}
                        onChange={(e) => updateFilters({ scalpType: e.target.value })}
                      >
                        <option value="">Any scalp focus</option>
                        <option value="scalp">Scalp-care relevant</option>
                      </select>
                    </div>
                  </div>
                )}

                {activeChips.length > 0 && (
                  <div className="products-active-chips" role="list" aria-label="Active filters">
                    {activeChips.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        className="chip"
                        aria-label={`Remove filter ${chip.label}`}
                        onClick={() => removeChip(chip.key)}
                      >
                        {chip.label} ×
                      </button>
                    ))}
                    <button type="button" className="btn btn-secondary btn-sm" onClick={clearAllFilters}>
                      Clear all filters
                    </button>
                  </div>
                )}
              </section>

              {/* Loading / Error / Empty / Grid */}
              {loading && (
                <div className="catalog-grid" role="status" aria-label="Loading ingredients">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="products-skeleton-card" />
                  ))}
                </div>
              )}

              {!loading && error && (
                <div className="card" role="alert">
                  <h2>Could not load ingredients</h2>
                  <p className="pi-muted">{error}</p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setReloadNonce((n) => n + 1)}>
                    Retry
                  </button>
                </div>
              )}

              {!loading && !error && items.length === 0 && (
                <div className="card pi-empty">
                  <h3>No ingredients match your filters</h3>
                  <p>Try widening your search term or clearing one or more active filters.</p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={clearAllFilters}>
                    Clear All Filters
                  </button>
                </div>
              )}

              {!loading && !error && items.length > 0 && (
                <>
                  <div className="pi-grid">
                    {items.map((ing) => {
                      const ev = formatEvidenceBadge(ing.evidenceLevel);
                      const isSaved = savedIds.has(String(ing.id).toLowerCase());
                      const isCompared = compareIds.includes(String(ing.id).toLowerCase());
                      return (
                        <article key={ing.id} className="pi-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                              <span className="badge badge-purple" style={{ textTransform: 'capitalize' }}>
                                {ing.domain === 'both' ? 'Skin & Hair' : ing.domain}
                              </span>
                              <span className={`pi-badge ${ev.cls}`}>{ev.shortText}</span>
                            </div>
                            <h3 className="pi-card-title" style={{ margin: '0 0 0.15rem' }}>
                              <Link to={`/ingredients/${encodeURIComponent(ing.id)}`} style={{ color: 'var(--color-heading)', textDecoration: 'none' }}>
                                {ing.name}
                              </Link>
                            </h3>
                            <p className="pi-card-sub" style={{ margin: 0 }}>
                              {ing.inciName && ing.inciName !== ing.name ? `${ing.inciName} · ` : ''}
                              {ing.category}
                            </p>
                          </div>

                          <p className="pi-card-desc" style={{ margin: 0 }}>
                            {ing.simpleExplanation || ing.generalFunction}
                          </p>

                          <div className="pi-tags">
                            {(ing.cosmeticFunctions || []).slice(0, 2).map((fn) => (
                              <button
                                key={fn}
                                type="button"
                                className="badge badge-neutral"
                                style={{ border: 'none', cursor: 'pointer' }}
                                onClick={() => updateFilters({ fn })}
                                title={`Filter by function: ${fn}`}
                              >
                                {fn}
                              </button>
                            ))}
                            {ing.requiresCautionForSensitive && (
                              <span className="badge badge-pink">Patch test</span>
                            )}
                          </div>

                          <div style={{ marginTop: 'auto', display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '0.4rem', paddingTop: '0.35rem' }}>
                            <Link to={`/ingredients/${encodeURIComponent(ing.id)}`} className="btn btn-primary btn-sm">
                              View Details
                            </Link>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              aria-pressed={isSaved}
                              disabled={savingId === String(ing.id).toLowerCase()}
                              onClick={() => handleToggleSave(ing.id)}
                            >
                              {isSaved ? 'Saved' : 'Save'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              aria-pressed={isCompared}
                              onClick={() => handleToggleCompare(ing.id)}
                            >
                              {isCompared ? 'Compared' : 'Compare'}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  {pagination.totalPages > 1 && (
                    <nav className="pagination" aria-label="Ingredient pagination">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={pagination.page <= 1}
                        onClick={() => {
                          updateFilters({ page: pagination.page - 1 }, { resetPage: false });
                          directoryRef.current?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        Previous
                      </button>
                      <span className="pagination-info">
                        Page {pagination.page} of {pagination.totalPages} ({pagination.total} ingredients)
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() => {
                          updateFilters({ page: pagination.page + 1 }, { resetPage: false });
                          directoryRef.current?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        Next
                      </button>
                    </nav>
                  )}
                </>
              )}
            </div>
          )}

          {filters.tab === 'analyzer' && (
            <IngredientAnalyzerTab
              isAuthenticated={isAuthenticated}
              onSaved={() => toast.info('Find saved analyses in your Products Intelligence tab.')}
            />
          )}

          {filters.tab === 'compatibility' && <CompatibilityCheckerTab />}

          {filters.tab === 'compare' && (
            <IngredientComparisonTab
              selectedIds={compareIds}
              onToggleId={handleToggleCompare}
              onClearIds={() => setCompareIds([])}
              isAuthenticated={isAuthenticated}
              onSaved={loadPersonalData}
            />
          )}

          {filters.tab === 'saved' && (
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              {!isAuthenticated ? (
                <section className="card pi-empty">
                  <Icon name="lock" size={28} />
                  <h3>Sign in to save ingredients &amp; comparisons</h3>
                  <p>Keep personal ingredient bookmarks, recently viewed items, and side-by-side comparisons private to your account.</p>
                  <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center' }}>
                    <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
                    <Link to="/register" className="btn btn-secondary btn-sm">Create Account</Link>
                  </div>
                </section>
              ) : (
                <>
                  <IngredientPreferencesCard />

                  <section className="card">
                    <h2 style={{ marginTop: 0 }}>Saved Ingredients ({savedItems.length})</h2>
                    {savedItems.length === 0 ? (
                      <p className="pi-muted">No saved ingredients yet. Click Save on any ingredient card or detail page.</p>
                    ) : (
                      <div className="pi-grid">
                        {savedItems.map((entry) => (
                          <article key={entry.ingredientId} className="pi-card" style={{ display: 'grid', gap: '0.5rem' }}>
                            <strong>{entry.ingredient?.name || entry.ingredientId}</strong>
                            <span className="pi-muted" style={{ fontSize: '0.84rem' }}>
                              {entry.ingredient?.category || 'Unavailable'} · {entry.ingredient?.simpleExplanation || ''}
                            </span>
                            <div style={{ display: 'flex', gap: '0.45rem' }}>
                              <Link to={`/ingredients/${encodeURIComponent(entry.ingredientId)}`} className="btn btn-primary btn-sm">
                                View
                              </Link>
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleToggleSave(entry.ingredientId)}>
                                Remove
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="card">
                    <h2 style={{ marginTop: 0 }}>Saved Ingredient Comparisons ({savedComparisons.length})</h2>
                    {savedComparisons.length === 0 ? (
                      <p className="pi-muted">No saved ingredient comparisons yet. Open Compare (2–4) to create one.</p>
                    ) : (
                      <div style={{ display: 'grid', gap: '0.65rem' }}>
                        {savedComparisons.map((sc) => (
                          <div key={sc.id} className="pi-result-item" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                            <div>
                              <strong>{sc.label}</strong>
                              <div className="pi-muted" style={{ fontSize: '0.84rem' }}>{(sc.ingredientIds || []).join(' vs ')}</div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => {
                                  setCompareIds((sc.ingredientIds || []).slice(0, 4));
                                  updateFilters({ tab: 'compare' }, { resetPage: false });
                                }}
                              >
                                Reload
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={async () => {
                                  await deleteSavedIngredientComparison(sc.id).catch(() => {});
                                  loadPersonalData();
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>
          )}
        </div>

        {/* Sticky Compare Bar */}
        {compareIds.length > 0 && filters.tab === 'browse' && (
          <div className="pi-compare-bar compare-bar" role="region" aria-label="Selected ingredients to compare">
            <div className="compare-bar-items">
              <strong>{compareIds.length}/4 selected to compare:</strong>{' '}
              <span>{compareIds.join(', ')}</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={compareIds.length < 2}
                onClick={() => updateFilters({ tab: 'compare' }, { resetPage: false })}
              >
                Open Ingredient Comparison
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCompareIds([])}>
                Clear
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default IngredientsDashboard;
