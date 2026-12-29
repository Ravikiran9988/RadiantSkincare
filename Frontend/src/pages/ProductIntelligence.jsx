import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { getPIMetadata, getSavedProducts } from '../services/api.js';
import ProductExplorerTab from '../components/productIntelligence/ProductExplorerTab.jsx';
import IngredientAnalyzerTab from '../components/productIntelligence/IngredientAnalyzerTab.jsx';
import CompatibilityCheckerTab from '../components/productIntelligence/CompatibilityCheckerTab.jsx';
import ProductComparisonTab from '../components/productIntelligence/ProductComparisonTab.jsx';
import SavedIntelligenceTab from '../components/productIntelligence/SavedIntelligenceTab.jsx';
import './ProductIntelligence.css';

const TABS = [
  { id: 'explorer', label: 'Product Explorer', icon: 'search' },
  { id: 'analyzer', label: 'Ingredient Analyzer', icon: 'leaf' },
  { id: 'compatibility', label: 'Compatibility Checker', icon: 'shield' },
  { id: 'compare', label: 'Compare', icon: 'copy' },
  { id: 'saved', label: 'Saved', icon: 'heart' },
];

function readAuthFlag() {
  return localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));
}

const VALID_TAB_IDS = new Set(TABS.map((t) => t.id));

function ProductIntelligence({ defaultTab = 'explorer' }) {
  const [searchParams] = useSearchParams();
  const initialParam = searchParams.get('tab');
  const resolvedInitialTab =
    initialParam && VALID_TAB_IDS.has(initialParam)
      ? initialParam
      : VALID_TAB_IDS.has(defaultTab)
        ? defaultTab
        : 'explorer';
  const [activeTab, setActiveTab] = useState(resolvedInitialTab);

  useEffect(() => {
    const param = searchParams.get('tab');
    if (param && VALID_TAB_IDS.has(param)) {
      setActiveTab(param);
    } else if (VALID_TAB_IDS.has(defaultTab)) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab, searchParams]);
  const [metadata, setMetadata] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(readAuthFlag);
  const [compareIds, setCompareIds] = useState([]);
  const [savedProductIds, setSavedProductIds] = useState(() => new Set());
  const [savedRefreshKey, setSavedRefreshKey] = useState(0);

  const [analyzerSeed, setAnalyzerSeed] = useState({ text: '', domain: 'both' });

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
      const ids = new Set((data?.items || []).map((item) => item.productId));
      setSavedProductIds(ids);
      setSavedRefreshKey((k) => k + 1);
    } catch {
      // Keep current saved set on transient errors
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      refreshSavedProducts();
    } else {
      setSavedProductIds(new Set());
    }
  }, [isAuthenticated, refreshSavedProducts]);

  const handleToggleCompare = (productId) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 4) {
        toast.info('You can compare up to 4 products at a time.');
        return prev;
      }
      return [...prev, productId];
    });
  };

  const handleAnalyzeFromProduct = (text, domain) => {
    setAnalyzerSeed({ text, domain: domain || 'both' });
    setActiveTab('analyzer');
  };

  const handleLoadSavedAnalysis = (rawText, domain) => {
    setAnalyzerSeed({ text: rawText || '', domain: domain || 'both' });
    setActiveTab('analyzer');
  };

  const handleLoadSavedComparison = (productIds) => {
    setCompareIds(Array.isArray(productIds) ? productIds.slice(0, 4) : []);
    setActiveTab('compare');
  };

  return (
    <div className="pi-page">
      <header className="pi-hero">
        <div className="pi-hero-inner">
          <Breadcrumbs
            items={[
              { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
              { label: defaultTab === 'analyzer' ? 'Ingredients' : 'Product Intelligence' },
            ]}
          />
          <div className="pi-eyebrow" style={{ marginTop: '0.5rem' }}>
            <BrandSparkle size={14} />
            Product Intelligence
          </div>
          <h1>Smart Catalogue, Ingredient Analyzer &amp; Compatibility Tools</h1>
          <p className="pi-hero-subtitle">
            Explore non-branded formulation references, analyze ingredient lists transparently, check pairing rules,
            and compare products side-by-side—always educational, never e-commerce or medical advice.
          </p>
          <div className="pi-meta-strip" aria-label="Catalog summary">
            <span className="pi-meta-pill">
              <Icon name="bottle" size={14} />
              {metadata?.catalogSummary?.totalProducts ?? '—'} Reference Entries
            </span>
            <span className="pi-meta-pill">
              <Icon name="leaf" size={14} />
              {metadata?.ingredientCount ?? '—'} Curated Ingredients
            </span>
            <span className="pi-meta-pill">
              <Icon name="shield" size={14} />
              {metadata?.compatibilityRuleCount ?? '—'} Compatibility Rules
            </span>
            <span className="pi-meta-pill">
              <Icon name="info" size={14} />
              No Fake Prices · No Safety Scores
            </span>
          </div>
        </div>
      </header>

      <div className="pi-shell">
        <div className="pi-tabs" role="tablist" aria-label="Product intelligence tools">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`pi-tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`pi-panel-${tab.id}`}
              className={`pi-tab-btn${activeTab === tab.id ? ' is-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon name={tab.icon} size={16} />
              <span>{tab.label}</span>
              {tab.id === 'compare' && compareIds.length > 0 && ` (${compareIds.length})`}
            </button>
          ))}
        </div>

        <div id={`pi-panel-${activeTab}`} role="tabpanel" aria-labelledby={`pi-tab-${activeTab}`}>
          {activeTab === 'explorer' && (
            <ProductExplorerTab
              metadata={metadata}
              isAuthenticated={isAuthenticated}
              savedProductIds={savedProductIds}
              onSavedChanged={refreshSavedProducts}
              compareIds={compareIds}
              onToggleCompare={handleToggleCompare}
              onAnalyzeIngredientsText={handleAnalyzeFromProduct}
            />
          )}

          {activeTab === 'analyzer' && (
            <IngredientAnalyzerTab
              isAuthenticated={isAuthenticated}
              initialText={analyzerSeed.text}
              initialDomain={analyzerSeed.domain}
              onSaved={() => setSavedRefreshKey((k) => k + 1)}
            />
          )}

          {activeTab === 'compatibility' && <CompatibilityCheckerTab />}

          {activeTab === 'compare' && (
            <ProductComparisonTab
              isAuthenticated={isAuthenticated}
              compareIds={compareIds}
              onToggleCompare={handleToggleCompare}
              onClearCompare={() => setCompareIds([])}
              onSaved={() => setSavedRefreshKey((k) => k + 1)}
            />
          )}

          {activeTab === 'saved' && (
            <SavedIntelligenceTab
              isAuthenticated={isAuthenticated}
              refreshKey={savedRefreshKey}
              onLoadAnalysis={handleLoadSavedAnalysis}
              onLoadComparison={handleLoadSavedComparison}
              onToggleCompare={handleToggleCompare}
              onDataChanged={refreshSavedProducts}
            />
          )}
        </div>

        {activeTab === 'explorer' && compareIds.length > 0 && (
          <div className="pi-compare-bar" role="region" aria-label="Selected products for comparison">
            <div>
              <strong>{compareIds.length}/4 selected to compare:</strong>{' '}
              <span className="pi-muted">{compareIds.join(', ')}</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCompareIds([])}>
                Clear
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={compareIds.length < 2}
                onClick={() => setActiveTab('compare')}
              >
                Open Comparison
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductIntelligence;
