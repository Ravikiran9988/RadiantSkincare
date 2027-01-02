import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import { Icon } from '../components/GlowIcon.jsx';
import { getPIMetadata, getSavedProducts } from '../services/api.js';
import IngredientAnalyzerTab from '../components/productIntelligence/IngredientAnalyzerTab.jsx';
import CompatibilityCheckerTab from '../components/productIntelligence/CompatibilityCheckerTab.jsx';
import ProductComparisonTab from '../components/productIntelligence/ProductComparisonTab.jsx';
import SavedIntelligenceTab from '../components/productIntelligence/SavedIntelligenceTab.jsx';
import './ProductIntelligence.css';

const TABS = [
  { id: 'compatibility', label: 'Compatibility Checker', icon: 'shield' },
  { id: 'analyzer', label: 'Ingredient Analyzer', icon: 'leaf' },
  { id: 'compare', label: 'Compare', icon: 'copy' },
  { id: 'saved', label: 'Saved', icon: 'heart' },
];

function readAuthFlag() {
  return localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));
}

const VALID_TAB_IDS = new Set(TABS.map((t) => t.id));

function ProductIntelligence({ defaultTab = 'compatibility' }) {
  const [searchParams] = useSearchParams();
  const initialParam = searchParams.get('tab');
  const idsParam = searchParams.get('ids');
  const resolvedInitialTab =
    initialParam && VALID_TAB_IDS.has(initialParam)
      ? initialParam
      : VALID_TAB_IDS.has(defaultTab)
        ? defaultTab
        : 'compatibility';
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
  const [compareIds, setCompareIds] = useState(() =>
    idsParam
      ? [...new Set(idsParam.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean))].slice(0, 4)
      : []
  );
  const [savedRefreshKey, setSavedRefreshKey] = useState(0);

  useEffect(() => {
    if (!idsParam) return;
    setCompareIds(
      [...new Set(idsParam.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean))].slice(0, 4)
    );
  }, [idsParam]);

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
    if (!readAuthFlag()) return;
    try {
      await getSavedProducts();
      setSavedRefreshKey((k) => k + 1);
    } catch {
      // ignore transient errors
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      refreshSavedProducts();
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

  const handleLoadSavedAnalysis = (rawText, domain) => {
    setAnalyzerSeed({ text: rawText || '', domain: domain || 'both' });
    setActiveTab('analyzer');
  };

  const handleLoadSavedComparison = (productIds) => {
    setCompareIds(Array.isArray(productIds) ? productIds.slice(0, 4) : []);
    setActiveTab('compare');
  };

  if (initialParam === 'explorer') {
    return <Navigate to="/products" replace />;
  }

  return (
    <div className="dashboard-page pi-page pi-page--compact">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="lavender"
          breadcrumbs={[
            { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
            { label: 'Products', to: '/products' },
            { label: defaultTab === 'analyzer' ? 'Ingredients' : 'Intelligence Tools' },
          ]}
          eyebrow="Advanced Product & Ingredient Tools"
          title="Ingredient Analyzer, Compatibility & Side-by-Side Compare"
          subtitle="Analyze INCI lists transparently, check layering compatibility rules, compare formulations from the canonical catalogue, or open the unified Product Explorer."
          actions={
            <Link to="/products" className="btn btn-primary btn-sm">
              Open Product Explorer →
            </Link>
          }
          meta={
            <>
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
            </>
          }
        />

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
      </div>
    </div>
  );
}

export default ProductIntelligence;
