import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import HelpTooltip from '../components/ui/HelpTooltip.jsx';
import { Icon } from '../components/GlowIcon.jsx';
import {
  formatEvidenceBadge,
  formatRelationshipLabel,
} from '../utils/ingredientQueryUtils.js';
import {
  getPIIngredientDetail,
  getSavedIngredients,
  recordRecentlyViewedIngredient,
  removeSavedIngredient,
  saveIngredient,
} from '../services/api.js';
import './ProductIntelligence.css';

function renderProductCard(p) {
  const rel = formatRelationshipLabel(p.relationshipType);
  return (
    <Link
      key={p.productId}
      to={`/products/${encodeURIComponent(p.productId)}`}
      className="ui-subtile"
      style={{ textDecoration: 'none', padding: '0.9rem', display: 'grid', gap: '0.35rem', color: 'inherit' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', alignItems: 'flex-start' }}>
        <strong style={{ color: 'var(--color-heading)', minWidth: 0 }}>{p.name}</strong>
        <span className="pi-badge pi-badge--info">{p.productId}</span>
      </div>
      <div className="pi-muted" style={{ fontSize: '0.82rem' }}>
        {p.subcategory || p.category} · {p.domain === 'haircare' ? 'Hair Care' : 'Skin Care'}
        {p.texture ? ` · ${p.texture}` : ''}
      </div>
      <span className={`pi-badge pi-badge--wrap ${rel.cls}`} style={{ width: 'fit-content' }}>
        {rel.text}
      </span>
    </Link>
  );
}

function IngredientDetail() {
  const { ingredientId } = useParams();
  const isAuthenticated =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const [productDomain, setProductDomain] = useState('all');
  const [productQuery, setProductQuery] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([
      getPIIngredientDetail(ingredientId),
      isAuthenticated ? getSavedIngredients().catch(() => ({ data: { items: [] } })) : Promise.resolve(null),
    ])
      .then(([detailRes, savedRes]) => {
        if (!active) return;
        setData(detailRes.data || null);
        const targetId = String(detailRes.data?.ingredient?.id || ingredientId).toLowerCase();
        if (savedRes?.data?.items) {
          setSaved(savedRes.data.items.some((i) => String(i.ingredientId || '').toLowerCase() === targetId));
        }
        if (isAuthenticated && detailRes.data?.ingredient?.id) {
          recordRecentlyViewedIngredient(detailRes.data.ingredient.id).catch(() => {});
        }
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
  }, [ingredientId, isAuthenticated]);

  const ingredient = data?.ingredient || null;
  const relatedIngredients = Array.isArray(data?.relatedIngredientRecords) ? data.relatedIngredientRecords : [];
  const relatedContent = Array.isArray(data?.relatedContent) ? data.relatedContent : [];
  const compatRules = Array.isArray(data?.compatibilityRules) ? data.compatibilityRules : [];
  const skincareProducts = Array.isArray(data?.skincareProducts) ? data.skincareProducts : [];
  const haircareProducts = Array.isArray(data?.haircareProducts) ? data.haircareProducts : [];
  const prodStats = data?.relatedProductStats || { totalMatchedCount: 0, skincareCount: 0, haircareCount: 0 };

  const allShownProducts = [
    ...(productDomain === 'haircare' ? [] : skincareProducts),
    ...(productDomain === 'skincare' ? [] : haircareProducts),
  ].filter((p) => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return true;
    return `${p.name} ${p.category} ${p.subcategory || ''} ${p.productId}`.toLowerCase().includes(q);
  });

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to save ingredients.');
      return;
    }
    setBusy(true);
    try {
      if (saved) {
        await removeSavedIngredient(ingredient.id);
        setSaved(false);
        toast.info('Removed from saved ingredients.');
      } else {
        await saveIngredient(ingredient.id);
        setSaved(true);
        toast.success('Saved ingredient to your account.');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update saved state.');
    } finally {
      setBusy(false);
    }
  };

  const evBadge = formatEvidenceBadge(ingredient?.evidenceLevel);
  const precautionsList = Array.isArray(ingredient?.precautions)
    ? ingredient.precautions
    : ingredient?.precautions
      ? [ingredient.precautions]
      : [];

  return (
    <div className="dashboard-page pi-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant={ingredient?.domain === 'haircare' ? 'hair' : 'lavender'}
          breadcrumbs={[
            { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
            { label: 'Ingredients', to: '/ingredients' },
            { label: ingredient?.name || ingredientId },
          ]}
          eyebrow={ingredient ? `${ingredient.category} · ${ingredient.domain}` : 'Ingredient Intelligence'}
          title={ingredient?.name || ingredientId}
          subtitle={
            ingredient?.simpleExplanation ||
            ingredient?.generalFunction ||
            'Educational cosmetic ingredient reference record.'
          }
          actions={
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <Link to="/ingredients" className="btn btn-secondary btn-sm">
                <Icon name="arrowLeft" size={15} /> Back to Encyclopedia
              </Link>
              {ingredient && (
                <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={handleToggleSave}>
                  <Icon name="heart" size={15} /> {saved ? 'Saved' : 'Save Ingredient'}
                </button>
              )}
            </div>
          }
        />

        {loading && (
          <div className="card loading-state" role="status">
            <span className="spinner" aria-hidden="true" /> Loading ingredient profile…
          </div>
        )}

        {error && (
          <div className="card" role="alert">
            <h2>Ingredient record not found</h2>
            <p className="pi-muted">{error}</p>
            <Link to="/ingredients" className="btn btn-primary btn-sm">
              Back to Ingredients Dashboard
            </Link>
          </div>
        )}

        {!loading && !error && ingredient && (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {/* 1. Overview & 2. INCI / Common Names */}
            <section className="card" aria-labelledby="ing-overview-heading">
              <h2 id="ing-overview-heading" style={{ marginTop: 0 }}>Overview &amp; Nomenclature</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.85rem' }}>
                <span className="badge badge-purple">{ingredient.category}</span>
                {ingredient.subcategory && ingredient.subcategory !== ingredient.category && (
                  <span className="badge badge-neutral">{ingredient.subcategory}</span>
                )}
                <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
                  Domain: {ingredient.domain}
                </span>
                <span className={`pi-badge ${evBadge.cls}`}>{evBadge.text}</span>
                {ingredient.requiresCautionForSensitive && (
                  <span className="badge badge-pink">Patch test recommended</span>
                )}
              </div>
              <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '0.75rem', margin: 0 }}>
                <div>
                  <dt className="pi-muted"><strong>INCI Name <HelpTooltip termKey="inci" /></strong></dt>
                  <dd style={{ margin: 0 }}>{ingredient.inciName || ingredient.name}</dd>
                </div>
                <div>
                  <dt className="pi-muted"><strong>Common Names / Aliases</strong></dt>
                  <dd style={{ margin: 0 }}>
                    {[...new Set([...(ingredient.commonNames || []), ...(ingredient.aliases || [])])].join(', ') || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="pi-muted"><strong>Role Type</strong></dt>
                  <dd style={{ margin: 0, textTransform: 'capitalize' }}>{(ingredient.ingredientType || 'other').replace(/_/g, ' ')}</dd>
                </div>
                <div>
                  <dt className="pi-muted"><strong>Last Reviewed</strong></dt>
                  <dd style={{ margin: 0 }}>{ingredient.lastReviewedAt || 'Pending review'}</dd>
                </div>
              </dl>
            </section>

            {/* 3. Simple Explanation & 4. Technical Description & 5. Main Cosmetic Functions */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '1.25rem' }}>
              <section className="pi-card" aria-labelledby="ing-simple-heading">
                <h2 id="ing-simple-heading" style={{ marginTop: 0 }}>Simple Explanation</h2>
                <p style={{ margin: '0 0 0.75rem' }}>{ingredient.simpleExplanation || ingredient.generalFunction}</p>
                {ingredient.technicalDescription && (
                  <details>
                    <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--color-primary)' }}>
                      Read Technical Description
                    </summary>
                    <p className="pi-muted" style={{ margin: '0.5rem 0 0', fontSize: '0.9rem' }}>
                      {ingredient.technicalDescription}
                    </p>
                  </details>
                )}
              </section>

              <section className="pi-card" aria-labelledby="ing-functions-heading">
                <h2 id="ing-functions-heading" style={{ marginTop: 0 }}>Main Cosmetic Functions</h2>
                <div className="pi-tags" style={{ marginBottom: '0.75rem' }}>
                  {(ingredient.cosmeticFunctions || [ingredient.category]).map((fn) => (
                    <span key={fn} className="pi-badge pi-badge--info">{fn}</span>
                  ))}
                </div>
                <p className="pi-muted" style={{ margin: 0, fontSize: '0.88rem' }}>
                  Cosmetic ingredients are not all "actives"—solvents, emulsifiers, thickeners, and preservatives are essential for texture and safety.
                </p>
              </section>
            </div>

            {/* 6, 7, 8. Skin / Hair / Scalp Uses */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '1.25rem' }}>
              <section className="pi-card" aria-labelledby="ing-skin-heading">
                <h2 id="ing-skin-heading" style={{ marginTop: 0, fontSize: '1.08rem' }}>Skin-Related Uses</h2>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  {ingredient.skincareRelevance || 'Not primarily used in facial skincare formulations.'}
                </p>
              </section>
              <section className="pi-card" aria-labelledby="ing-hair-heading">
                <h2 id="ing-hair-heading" style={{ marginTop: 0, fontSize: '1.08rem' }}>Hair-Related Uses</h2>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  {ingredient.haircareRelevance || 'Not primarily used in hair-strand conditioning formulas.'}
                </p>
              </section>
              <section className="pi-card" aria-labelledby="ing-scalp-heading">
                <h2 id="ing-scalp-heading" style={{ marginTop: 0, fontSize: '1.08rem' }}>Scalp-Related Uses</h2>
                <p style={{ margin: 0, fontSize: '0.92rem' }}>
                  {ingredient.scalpRelevance || 'No specific scalp-care role noted; patch test if scalp is sensitive.'}
                </p>
              </section>
            </div>

            {/* 9, 10, 11. Common Categories, Suitability, Usage & Formulation Context */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '1.25rem' }}>
              <section className="pi-card" aria-labelledby="ing-uses-heading">
                <h2 id="ing-uses-heading" style={{ marginTop: 0 }}>Common Product Categories &amp; Suitability</h2>
                <div className="pi-tags" style={{ marginBottom: '0.75rem' }}>
                  {(ingredient.commonUses || []).map((u) => (
                    <span key={u} className="badge badge-neutral">{u}</span>
                  ))}
                </div>
                {ingredient.suitabilityConsiderations && (
                  <p style={{ margin: '0 0 0.5rem', fontSize: '0.92rem' }}>
                    <strong>Suitability:</strong> {ingredient.suitabilityConsiderations}
                  </p>
                )}
                {ingredient.skinTypeConsiderations?.length > 0 && (
                  <p className="pi-muted" style={{ margin: '0 0 0.35rem', fontSize: '0.86rem' }}>
                    <strong>Skin considerations:</strong> {ingredient.skinTypeConsiderations.join(', ')}
                  </p>
                )}
                {ingredient.hairTypeConsiderations?.length > 0 && (
                  <p className="pi-muted" style={{ margin: 0, fontSize: '0.86rem' }}>
                    <strong>Hair considerations:</strong> {ingredient.hairTypeConsiderations.join(', ')}
                  </p>
                )}
              </section>

              <section className="pi-card" aria-labelledby="ing-usage-heading">
                <h2 id="ing-usage-heading" style={{ marginTop: 0 }}>Usage &amp; Formulation Context</h2>
                <p style={{ margin: '0 0 0.6rem', fontSize: '0.92rem' }}>{ingredient.usageGuidance}</p>
                {ingredient.formulationContext && (
                  <p className="pi-muted" style={{ margin: 0, fontSize: '0.88rem' }}>
                    <strong>Formulation note:</strong> {ingredient.formulationContext}
                  </p>
                )}
              </section>
            </div>

            {/* 12. Precautions & Limitations */}
            <section className="pi-card" aria-labelledby="ing-precautions-heading">
              <h2 id="ing-precautions-heading" style={{ marginTop: 0 }}>Precautions &amp; Limitations</h2>
              {precautionsList.length > 0 ? (
                <ul className="pi-list" style={{ marginBottom: '0.65rem' }}>
                  {precautionsList.map((p, idx) => <li key={idx}>{p}</li>)}
                </ul>
              ) : (
                <p style={{ margin: '0 0 0.65rem' }}>
                  Low sensitivity risk reported on its own in typical cosmetic use. Individual reactions still vary by finished formula.
                </p>
              )}
              {ingredient.limitations?.length > 0 && (
                <ul className="pi-list">
                  {ingredient.limitations.map((l, idx) => <li key={idx}>{l}</li>)}
                </ul>
              )}
              <p className="pi-muted" style={{ margin: '0.65rem 0 0', fontSize: '0.84rem' }}>
                Educational cosmetic reference only. For persistent, severe, or worsening symptoms, consult a qualified healthcare professional or dermatologist.
              </p>
            </section>

            {/* 13. Compatibility Information */}
            <section className="pi-card" aria-labelledby="ing-compat-heading">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <h2 id="ing-compat-heading" style={{ margin: 0 }}>Compatibility &amp; Layering Notes</h2>
                <Link to="/ingredients?tab=compatibility" className="btn btn-secondary btn-sm">
                  Open Compatibility Checker
                </Link>
              </div>
              {compatRules.length > 0 ? (
                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  {compatRules.map((rule) => (
                    <div key={rule.id} className="pi-result-item">
                      <div className="pi-result-head">
                        <strong>{(rule.ingredientNames || rule.pair).join(' + ')}</strong>
                        <span className="pi-badge pi-badge--info">{rule.classification}</span>
                      </div>
                      <p style={{ margin: '0.25rem 0' }}>{rule.explanation}</p>
                      <p className="pi-muted" style={{ margin: 0, fontSize: '0.84rem' }}>{rule.usageGuidance}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="pi-muted" style={{ margin: 0 }}>
                  {ingredient.compatibilitySummary || 'No specific pairwise conflict rules are recorded for this ingredient. Follow finished-product directions.'}
                </p>
              )}
            </section>

            {/* 14 & 15. Evidence Level & Authoritative References */}
            <section className="pi-card" aria-labelledby="ing-sources-heading">
              <h2 id="ing-sources-heading" style={{ marginTop: 0 }}>Evidence Classification &amp; References</h2>
              <div style={{ marginBottom: '0.65rem' }}>
                <span className={`pi-badge ${evBadge.cls}`}>{evBadge.text}</span>
                {ingredient.evidenceMeta?.description && (
                  <p className="pi-muted" style={{ margin: '0.4rem 0 0', fontSize: '0.88rem' }}>
                    {ingredient.evidenceMeta.description}
                  </p>
                )}
              </div>
              {ingredient.sources?.length > 0 ? (
                <ul className="pi-list">
                  {ingredient.sources.map((src, i) => (
                    <li key={i}>
                      {src.url ? (
                        <a href={src.url} target="_blank" rel="noopener noreferrer">{src.title}</a>
                      ) : (
                        <strong>{src.title}</strong>
                      )}{' '}
                      {src.publisher ? `— ${src.publisher}` : ''}
                      {src.note && <div className="pi-muted" style={{ fontSize: '0.82rem' }}>{src.note}</div>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pi-muted" style={{ margin: 0 }}>Source summary: {ingredient.sourceReference || 'Pending review'}</p>
              )}
            </section>

            {/* 16 & 18. Ingredient Learning Graph */}
            {data?.learningGraph && (
              <section className="pi-card" aria-labelledby="ing-graph-heading">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <div>
                    <h2 id="ing-graph-heading" style={{ margin: 0 }}>Ingredient Learning Graph</h2>
                    <p className="pi-muted" style={{ margin: '0.2rem 0 0', fontSize: '0.85rem' }}>
                      Connected cosmetic functions, product references, compatibility rules, guides, and structured lessons.
                    </p>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '0.65rem', marginBottom: '0.85rem' }}>
                  <div className="ui-subtile" style={{ padding: '0.65rem 0.8rem' }}>
                    <span className="pi-muted" style={{ fontSize: '0.76rem' }}>Functions</span>
                    <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>{data.learningGraph.functions?.length || 0}</div>
                  </div>
                  <div className="ui-subtile" style={{ padding: '0.65rem 0.8rem' }}>
                    <span className="pi-muted" style={{ fontSize: '0.76rem' }}>Linked Products</span>
                    <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>{data.learningGraph.linkedProductCount || 0}</div>
                  </div>
                  <div className="ui-subtile" style={{ padding: '0.65rem 0.8rem' }}>
                    <span className="pi-muted" style={{ fontSize: '0.76rem' }}>Compatibility Rules</span>
                    <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>{data.learningGraph.linkedRuleCount || 0}</div>
                  </div>
                  <div className="ui-subtile" style={{ padding: '0.65rem 0.8rem' }}>
                    <span className="pi-muted" style={{ fontSize: '0.76rem' }}>Guides &amp; Lessons</span>
                    <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>
                      {(data.learningGraph.linkedGuidesCount || 0) + (data.learningGraph.linkedLessonsCount || 0)}
                    </div>
                  </div>
                </div>
                {data.learningGraph.learningLessons?.length > 0 && (
                  <div style={{ display: 'grid', gap: '0.45rem' }}>
                    <strong style={{ fontSize: '0.86rem', color: 'var(--color-heading)' }}>Related Learning Hub Lessons</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      {data.learningGraph.learningLessons.map((les) => (
                        <Link
                          key={`${les.courseCode}-${les.lessonSlug}`}
                          to={les.to}
                          className="chip"
                          style={{ textDecoration: 'none' }}
                        >
                          {les.title} →
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* 16 & 18. Related Ingredients & Comparison Shortcuts */}
            {relatedIngredients.length > 0 && (
              <section className="pi-card" aria-labelledby="ing-related-heading">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <h2 id="ing-related-heading" style={{ margin: 0 }}>Related Ingredients &amp; Comparisons</h2>
                  <Link to="/ingredients?tab=compare" className="btn btn-secondary btn-sm">
                    Open Compare Tool
                  </Link>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '0.75rem' }}>
                  {relatedIngredients.map((rel) => (
                    <Link
                      key={rel.id}
                      to={`/ingredients/${encodeURIComponent(rel.id)}`}
                      className="ui-subtile"
                      style={{ textDecoration: 'none', padding: '0.85rem', display: 'grid', gap: '0.25rem', color: 'inherit' }}
                    >
                      <strong style={{ color: 'var(--color-primary)' }}>{rel.name} →</strong>
                      <span className="pi-muted" style={{ fontSize: '0.8rem' }}>{rel.category} · {rel.domain}</span>
                      <span style={{ fontSize: '0.84rem', color: 'var(--color-body)' }}>{rel.simpleExplanation}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Related Educational Guides & Daily Tips */}
            {relatedContent.length > 0 && (
              <section className="pi-card" aria-labelledby="ing-guides-heading">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <h2 id="ing-guides-heading" style={{ margin: 0 }}>Related Guides &amp; Daily Tips ({relatedContent.length})</h2>
                  <Link to="/discover" className="btn btn-secondary btn-sm">
                    Open Discover Hub →
                  </Link>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '0.75rem' }}>
                  {relatedContent.map((art) => (
                    <Link
                      key={art.contentId}
                      to={`/discover?article=${encodeURIComponent(art.contentId)}`}
                      className="ui-subtile"
                      style={{ textDecoration: 'none', padding: '0.85rem', display: 'grid', gap: '0.25rem', color: 'inherit' }}
                    >
                      <span className="pi-muted" style={{ fontSize: '0.74rem', textTransform: 'capitalize' }}>
                        {String(art.domain || '').replace(/_/g, ' ')} · {art.category} · {art.readingMinutes || 1} min
                      </span>
                      <strong style={{ color: 'var(--color-primary)' }}>{art.title}</strong>
                      <span style={{ fontSize: '0.83rem', color: 'var(--color-body)' }}>{art.summary}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* 17. Products Containing This Ingredient */}
            <section className="pi-card" aria-labelledby="ing-products-heading">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <div>
                  <h2 id="ing-products-heading" style={{ margin: 0 }}>
                    Products Listing This Ingredient ({prodStats.totalMatchedCount})
                  </h2>
                  <p className="pi-muted" style={{ margin: '0.2rem 0 0', fontSize: '0.86rem' }}>
                    Most references disclose <strong>key featured ingredients</strong> rather than a full retail INCI list.
                  </p>
                </div>
                <Link to={`/products?ingredient=${encodeURIComponent(ingredient.name)}`} className="btn btn-secondary btn-sm">
                  View in Products Dashboard →
                </Link>
              </div>

              {prodStats.totalMatchedCount > 0 ? (
                <>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="chip"
                      aria-pressed={productDomain === 'all'}
                      onClick={() => setProductDomain('all')}
                    >
                      All ({prodStats.totalMatchedCount})
                    </button>
                    <button
                      type="button"
                      className="chip"
                      aria-pressed={productDomain === 'skincare'}
                      onClick={() => setProductDomain('skincare')}
                    >
                      Skin Care ({prodStats.skincareCount})
                    </button>
                    <button
                      type="button"
                      className="chip"
                      aria-pressed={productDomain === 'haircare'}
                      onClick={() => setProductDomain('haircare')}
                    >
                      Hair Care ({prodStats.haircareCount})
                    </button>
                    <label htmlFor="ing-rel-prod-search" className="sr-only">Filter related products</label>
                    <input
                      id="ing-rel-prod-search"
                      type="search"
                      className="form-input"
                      style={{ maxWidth: '260px' }}
                      placeholder="Filter related products…"
                      value={productQuery}
                      onChange={(e) => setProductQuery(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: '0.75rem' }}>
                    {allShownProducts.map(renderProductCard)}
                  </div>
                </>
              ) : (
                <p className="pi-muted" style={{ margin: 0 }}>
                  No current catalogue reference products declare this ingredient as a key featured ingredient.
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
