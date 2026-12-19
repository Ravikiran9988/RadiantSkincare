import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import {
  deleteSavedAnalysis,
  deleteSavedComparison,
  getSavedAnalyses,
  getSavedComparisons,
  getSavedProducts,
  removeSavedProduct,
} from '../../services/api.js';

function SavedIntelligenceTab({
  isAuthenticated,
  refreshKey,
  onLoadAnalysis,
  onLoadComparison,
  onToggleCompare,
  onDataChanged,
}) {
  const [products, setProducts] = useState([]);
  const [analyses, setAnalyses] = useState([]);
  const [comparisons, setComparisons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    const loadAll = async () => {
      setLoading(true);
      setError('');
      try {
        const [prodRes, analRes, compRes] = await Promise.all([
          getSavedProducts(),
          getSavedAnalyses(),
          getSavedComparisons(),
        ]);
        if (!active) return;
        setProducts(prodRes.data?.items || []);
        setAnalyses(analRes.data?.items || []);
        setComparisons(compRes.data?.items || []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load your saved items.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAll();
    return () => {
      active = false;
    };
  }, [isAuthenticated, refreshKey]);

  if (!isAuthenticated) {
    return (
      <section className="pi-panel">
        <div className="pi-empty">
          <Icon name="lock" size={30} />
          <h3>Sign in to view saved intelligence</h3>
          <p>
            Save formulation references for later, keep pasted ingredient breakdowns, and reload side-by-side
            product comparisons across sessions.
          </p>
          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', marginTop: '1rem' }}>
            <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
            <Link to="/register" className="btn btn-secondary btn-sm">Create Account</Link>
          </div>
        </div>
      </section>
    );
  }

  const handleRemoveProduct = async (productId) => {
    try {
      await removeSavedProduct(productId);
      setProducts((prev) => prev.filter((item) => item.productId !== productId));
      onDataChanged?.();
      toast.info('Removed saved product.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove saved product.');
    }
  };

  const handleDeleteAnalysis = async (id) => {
    try {
      await deleteSavedAnalysis(id);
      setAnalyses((prev) => prev.filter((item) => item.id !== id));
      toast.info('Deleted saved analysis.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete saved analysis.');
    }
  };

  const handleDeleteComparison = async (id) => {
    try {
      await deleteSavedComparison(id);
      setComparisons((prev) => prev.filter((item) => item.id !== id));
      toast.info('Deleted saved comparison.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete saved comparison.');
    }
  };

  return (
    <div>
      {error && (
        <div className="pi-notice-banner pi-notice-banner--error" role="alert">
          <Icon name="alert" size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading && <p className="pi-muted">Loading your saved product intelligence...</p>}

      <section className="pi-panel" aria-labelledby="saved-products-heading">
        <h2 id="saved-products-heading" style={{ marginTop: 0 }}>Saved Products ({products.length})</h2>
        {products.length === 0 ? (
          <p className="pi-muted">No saved products yet. Save items from the Product Explorer tab.</p>
        ) : (
          <div className="pi-grid">
            {products.map((item) => (
              <article key={item.productId} className="pi-card">
                <div className="pi-card-top">
                  <div>
                    <h3 className="pi-card-title">
                      {item.product?.productName || item.productId}
                    </h3>
                    <p className="pi-card-sub">
                      {item.product ? `${item.product.category} · ${item.domain}` : 'Unavailable in current catalog'}
                    </p>
                  </div>
                  <span className="pi-badge pi-badge--info">{item.productId}</span>
                </div>
                {item.note && <p className="pi-card-desc">{item.note}</p>}
                <div className="pi-card-actions">
                  {item.product && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onToggleCompare?.(item.productId)}
                    >
                      Add to Compare
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleRemoveProduct(item.productId)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="pi-panel" aria-labelledby="saved-analyses-heading">
        <h2 id="saved-analyses-heading" style={{ marginTop: 0 }}>Saved Ingredient Analyses ({analyses.length})</h2>
        {analyses.length === 0 ? (
          <p className="pi-muted">No saved ingredient analyses yet.</p>
        ) : (
          <div className="pi-result-stack">
            {analyses.map((item) => (
              <article key={item.id} className="pi-result-item">
                <div className="pi-result-head">
                  <div>
                    <strong>{item.label}</strong>
                    <div className="pi-muted">
                      Domain: {item.domain} · Recognized: {item.analysisSnapshot?.summary?.recognizedCount ?? 0} ·
                      Unknown: {item.analysisSnapshot?.summary?.unknownCount ?? 0}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onLoadAnalysis?.(item.rawIngredientList, item.domain)}
                    >
                      Reload
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleDeleteAnalysis(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="pi-panel" aria-labelledby="saved-comparisons-heading">
        <h2 id="saved-comparisons-heading" style={{ marginTop: 0 }}>Saved Product Comparisons ({comparisons.length})</h2>
        {comparisons.length === 0 ? (
          <p className="pi-muted">No saved comparisons yet.</p>
        ) : (
          <div className="pi-result-stack">
            {comparisons.map((item) => (
              <article key={item.id} className="pi-result-item">
                <div className="pi-result-head">
                  <div>
                    <strong>{item.label}</strong>
                    <div className="pi-muted">Products: {(item.productIds || []).join(', ')}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onLoadComparison?.(item.productIds || [])}
                    >
                      Reload
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleDeleteComparison(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default SavedIntelligenceTab;
