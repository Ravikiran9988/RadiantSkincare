import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import { Icon } from '../components/GlowIcon.jsx';
import { getPIIngredientDetail } from '../services/api.js';
import './ProductIntelligence.css';

function IngredientDetail() {
  const { ingredientId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ingredient, setIngredient] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getPIIngredientDetail(ingredientId)
      .then(({ data }) => {
        if (!active) return;
        setIngredient(data?.ingredient || null);
        setRelatedProducts(Array.isArray(data?.relatedProducts) ? data.relatedProducts : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            'This ingredient does not yet have a dedicated verified record in our knowledge base.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ingredientId]);

  return (
    <div className="dashboard-page pi-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant={ingredient?.domain === 'haircare' ? 'hair' : 'lavender'}
          breadcrumbs={[
            { label: 'Home', to: '/' },
            { label: 'Ingredients', to: '/ingredients' },
            { label: ingredient?.name || ingredientId },
          ]}
          eyebrow={ingredient?.category || 'Ingredient Intelligence'}
          title={ingredient?.name || ingredientId}
          subtitle={ingredient?.description || ingredient?.summary || 'Educational cosmetic ingredient reference record.'}
          actions={
            <Link to="/ingredients" className="btn btn-secondary btn-sm">
              <Icon name="arrowLeft" size={15} /> Back to Ingredients
            </Link>
          }
        />

        {loading && (
          <div className="card loading-state" role="status">
            <span className="spinner" aria-hidden="true" /> Loading ingredient information…
          </div>
        )}
        {error && (
          <div className="card" role="alert">
            <h2>Ingredient record not found</h2>
            <p className="pi-muted">{error}</p>
            <div>
              <Link to="/ingredients" className="btn btn-primary btn-sm">
                Open Ingredient Analyzer
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && ingredient && (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <section className="card">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <span className="badge badge-purple">{ingredient.category || 'Cosmetic ingredient'}</span>
                {ingredient.domain && <span className="badge">{ingredient.domain}</span>}
                {ingredient.evidenceLevel && (
                  <span className="badge">Evidence: {ingredient.evidenceLevel}</span>
                )}
              </div>
              {Array.isArray(ingredient.aliases) && ingredient.aliases.length > 0 && (
                <p className="pi-muted" style={{ marginBottom: '0.75rem' }}>
                  Also known as: {ingredient.aliases.join(', ')}
                </p>
              )}
              <p className="ui-prose">{ingredient.description || ingredient.summary || 'Educational reference record.'}</p>

              <p className="pi-muted" style={{ marginTop: '1rem', fontSize: '0.875rem' }}>
                Educational cosmetic information only — not medical advice. Individual skin or scalp tolerance varies.
              </p>
            </section>

            <section className="card">
              <h2>Functions &amp; Typical Usage</h2>
              {Array.isArray(ingredient.functions) && ingredient.functions.length > 0 ? (
                <div className="pi-tags" style={{ marginTop: '0.5rem' }}>
                  {ingredient.functions.map((fn) => (
                    <span key={fn} className="pi-badge pi-badge--info">{fn}</span>
                  ))}
                </div>
              ) : (
                <p className="pi-muted">Function metadata is currently unavailable for this ingredient.</p>
              )}
              {ingredient.usageGuidance && (
                <p style={{ marginTop: '0.75rem' }}>{ingredient.usageGuidance}</p>
              )}
            </section>

            {(ingredient.cautions || (Array.isArray(ingredient.avoidWith) && ingredient.avoidWith.length > 0)) && (
              <section className="pi-card">
                <h2>Cautions &amp; Formulation Notes</h2>
                {ingredient.cautions && <p>{ingredient.cautions}</p>}
                {Array.isArray(ingredient.avoidWith) && ingredient.avoidWith.length > 0 && (
                  <p className="pi-muted" style={{ marginTop: '0.5rem' }}>
                    <strong>Use with care alongside:</strong> {ingredient.avoidWith.join(', ')}
                  </p>
                )}
              </section>
            )}

            <section className="pi-card">
              <h2>Related Reference Products ({relatedProducts.length})</h2>
              {relatedProducts.length > 0 ? (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '0.75rem',
                    marginTop: '0.75rem',
                  }}
                >
                  {relatedProducts.map((p) => (
                    <Link
                      key={p.productId}
                      to={`/products/${encodeURIComponent(p.productId)}`}
                      className="pi-card"
                      style={{ textDecoration: 'none', padding: '0.9rem' }}
                    >
                      <strong>{p.name}</strong>
                      <div className="pi-muted">{p.category} · {p.domain}</div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="pi-muted">
                  No catalog reference products currently list this exact ingredient name.
                </p>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default IngredientDetail;
