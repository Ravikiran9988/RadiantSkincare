import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import HelpTooltip from '../components/ui/HelpTooltip.jsx';
import { Icon, ProductGlyph } from '../components/GlowIcon.jsx';
import RecommendationCard from '../components/RecommendationCard.jsx';
import {
  addShelfProduct,
  getPIProductAlternatives,
  getPIProductDetail,
  getSavedProducts,
  recordRecentlyViewedProduct,
  removeSavedProduct,
  saveProduct,
} from '../services/api.js';
import { formatRelationshipLabel } from '../utils/ingredientQueryUtils.js';
import './ProductIntelligence.css';

function renderAltCard(alt) {
  return (
    <Link
      key={alt.productId}
      to={`/products/${encodeURIComponent(alt.productId)}`}
      className="ui-subtile"
      style={{ textDecoration: 'none', padding: '0.95rem', display: 'grid', gap: '0.35rem', color: 'inherit' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'flex-start' }}>
        <strong style={{ color: 'var(--color-heading)' }}>{alt.productName || alt.name}</strong>
        <span className="pi-badge pi-badge--info">{alt.productId}</span>
      </div>
      <div className="pi-muted" style={{ fontSize: '0.82rem' }}>
        {alt.subcategory || alt.category}
        {alt.texture ? ` · ${alt.texture}` : ''}
      </div>
      {alt.differenceSummary && (
        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--color-body)' }}>{alt.differenceSummary}</p>
      )}
    </Link>
  );
}

function ProductDetail() {
  const { productId } = useParams();
  const isAuthenticated =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [altData, setAltData] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([
      getPIProductDetail(productId),
      getPIProductAlternatives(productId).catch(() => ({ data: null })),
      isAuthenticated ? getSavedProducts().catch(() => ({ data: { items: [] } })) : Promise.resolve(null),
    ])
      .then(([detailRes, altRes, savedRes]) => {
        if (!active) return;
        setData(detailRes.data || null);
        setAltData(altRes?.data || null);
        if (savedRes?.data?.items) {
          const targetId = String(detailRes.data?.product?.productId || productId).toUpperCase();
          setSaved(savedRes.data.items.some((item) => String(item.productId || '').toUpperCase() === targetId));
        }
        if (isAuthenticated && detailRes.data?.product?.productId) {
          recordRecentlyViewedProduct(detailRes.data.product.productId).catch(() => {});
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.response?.data?.message || 'Unable to load product details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId, isAuthenticated]);

  const product = data?.product || null;
  const ingredientLinks = Array.isArray(data?.ingredientLinks) ? data.ingredientLinks : [];
  const compatibility = data?.compatibility || null;
  const profileSuitability = data?.profileSuitability || null;
  const grouped = altData?.groupedAlternatives || {};

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in with an account to save products.');
      return;
    }
    setBusy(true);
    try {
      if (saved) {
        await removeSavedProduct(product.productId);
        setSaved(false);
        toast.success('Removed from saved products.');
      } else {
        await saveProduct(product.productId);
        setSaved(true);
        toast.success('Saved to your personal product list.');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update saved state.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddToShelf = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in with an account to add products to My Shelf.');
      return;
    }
    const displayName = product.productName || product.name || product.productId;
    setBusy(true);
    try {
      await addShelfProduct({
        sourceType: 'catalog',
        catalogProductId: product.productId,
        name: displayName,
        brand: product.brand || '',
        domain: product.domain || 'skincare',
        category: product.category || 'Other',
        status: 'using',
      });
      toast.success('Added to My Shelf.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not add product to My Shelf.');
    } finally {
      setBusy(false);
    }
  };

  const productTitle = product?.productName || product?.name || productId;

  return (
    <div className="dashboard-page pi-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant={product?.domain === 'haircare' ? 'hair' : 'skin'}
          breadcrumbs={[
            { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
            { label: 'Products', to: '/products' },
            { label: productTitle },
          ]}
          eyebrow={
            product
              ? `${product.domain === 'haircare' ? 'Hair Care' : 'Skin Care'} · ${product.subcategory || product.category}`
              : 'Product Reference'
          }
          title={productTitle}
          subtitle={product?.description || 'Non-branded formulation reference details, key ingredients, and suitability guidance.'}
          actions={
            <Link to="/products" className="btn btn-secondary btn-sm">
              <Icon name="arrowLeft" size={15} /> Back to Products Dashboard
            </Link>
          }
        />

        {loading && (
          <div className="card loading-state" role="status">
            <span className="spinner" aria-hidden="true" /> Loading complete product profile…
          </div>
        )}
        {error && (
          <div className="card" role="alert">
            <h2>Product unavailable</h2>
            <p className="pi-muted">{error}</p>
            <div>
              <Link to="/products" className="btn btn-primary btn-sm">
                Back to Products Dashboard
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && product && (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {/* 1. Overview & Actions */}
            <section className="card" aria-labelledby="pd-overview-title">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center', marginBottom: '1rem' }}>
                <div
                  style={{
                    width: '86px',
                    height: '86px',
                    borderRadius: '18px',
                    background: 'var(--color-primary-soft)',
                    color: 'var(--color-primary)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                  aria-hidden="true"
                >
                  <ProductGlyph variant={product.domain === 'haircare' ? 'mist' : 'daily'} tone={product.domain === 'haircare' ? 'green' : 'purple'} />
                </div>
                <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                  <h2 id="pd-overview-title" className="sr-only">Overview</h2>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.5rem' }}>
                    <span className="badge badge-purple">{product.domain === 'haircare' ? 'Hair Care' : 'Skin Care'}</span>
                    {product.isEverydayEssential && <span className="badge badge-green">Everyday Essential</span>}
                    <span className="badge badge-neutral">{product.category}</span>
                    {product.subcategory && <span className="badge badge-neutral">{product.subcategory}</span>}
                    <span className="badge badge-neutral">
                      {product.verificationStatus === 'formulation_reference'
                        ? 'Non-branded formulation reference'
                        : product.verificationStatus || 'Reference'}
                    </span>
                  </div>
                  <p className="ui-prose" style={{ margin: 0 }}>{product.description}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.75rem' }}>
                <Link
                  to={`/routines?tab=builder&product=${encodeURIComponent(productTitle)}`}
                  className="btn btn-primary btn-sm"
                >
                  <Icon name="calendar" size={16} /> + Add to Routine
                </Link>
                <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={handleAddToShelf}>
                  <Icon name="bottle" size={16} /> Add to My Shelf
                </button>
                <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={handleToggleSave}>
                  <Icon name="heart" size={16} /> {saved ? 'Saved' : 'Save Product'}
                </button>
                <Link
                  to={`/intelligence?tab=compare&ids=${encodeURIComponent(product.productId)}`}
                  className="btn btn-secondary btn-sm"
                >
                  Compare This Product
                </Link>
              </div>
              {!isAuthenticated && (
                <p className="pi-muted" style={{ margin: 0, fontSize: '0.875rem' }}>
                  Visitors can explore all public formulation details. <Link to="/login">Sign in</Link> to save products, track My Shelf, or evaluate your personal profile match.
                </p>
              )}
            </section>

            {/* 2 & 3. Purpose + Formulation & Texture */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.25rem' }}>
              <section className="pi-card" aria-labelledby="pd-purpose-title">
                <h2 id="pd-purpose-title" style={{ marginTop: 0 }}>Product Purpose</h2>
                <p style={{ margin: '0 0 0.65rem' }}>
                  {product.whyRecommended || product.intendedPurpose || 'Designed as a general cosmetic care step.'}
                </p>
                {profileSuitability && (
                  <RecommendationCard
                    evaluation={{
                      suitability: profileSuitability.suitability,
                      explanation: {
                        reasons: profileSuitability.reasons || [],
                        precautions: profileSuitability.cautions || [],
                        missingInformation: profileSuitability.missingInformation || [],
                        influencedBy: profileSuitability.profileInputsUsed || [],
                      },
                    }}
                  />
                )}
              </section>

              <section className="pi-card" aria-labelledby="pd-formulation-title">
                <h2 id="pd-formulation-title" style={{ marginTop: 0 }}>Formulation &amp; Texture</h2>
                <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem', margin: 0 }}>
                  <div>
                    <dt className="pi-muted"><strong>Formulation Type</strong></dt>
                    <dd style={{ margin: 0 }}>{product.formulationType || 'Formulation reference'}</dd>
                  </div>
                  <div>
                    <dt className="pi-muted"><strong>Texture</strong></dt>
                    <dd style={{ margin: 0 }}>{product.texture || 'Unspecified'}</dd>
                  </div>
                  <div>
                    <dt className="pi-muted"><strong>Brand</strong></dt>
                    <dd style={{ margin: 0 }}>{product.brand || 'Non-branded reference'}</dd>
                  </div>
                  <div>
                    <dt className="pi-muted"><strong>Price</strong></dt>
                    <dd style={{ margin: 0 }}>
                      {typeof product.price === 'number' && product.currency
                        ? `${product.price} ${product.currency}`
                        : 'Unavailable (never fabricated)'}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>

            {/* 4 & 5. Skin/Hair Suitability & Concern Relevance */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.25rem' }}>
              <section className="pi-card" aria-labelledby="pd-suitability-title">
                <h2 id="pd-suitability-title" style={{ marginTop: 0 }}>
                  {product.domain === 'haircare' ? 'Hair & Scalp Suitability' : 'Skin-Type Suitability'}
                </h2>
                {product.domain === 'haircare' ? (
                  <div style={{ display: 'grid', gap: '0.5rem' }}>
                    <div>
                      <strong className="pi-muted">Hair types:</strong> {(product.hairTypes || []).join(', ') || 'Not specified'}
                    </div>
                    <div>
                      <strong className="pi-muted">
                        Porosity: <HelpTooltip termKey="hair-porosity" />
                      </strong>{' '}
                      {(product.porosities || []).join(', ') || 'Not specified'}
                    </div>
                    <div>
                      <strong className="pi-muted">Scalp types:</strong> {(product.scalpTypes || []).join(', ') || 'Not specified'}
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {(product.skinTypes || []).map((st) => (
                      <span key={st} className="pi-badge pi-badge--purple">{st}</span>
                    ))}
                  </div>
                )}
              </section>

              <section className="pi-card" aria-labelledby="pd-concerns-title">
                <h2 id="pd-concerns-title" style={{ marginTop: 0 }}>Concern Relevance</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {(product.concerns || []).length > 0 ? (
                    product.concerns.map((c) => (
                      <span key={c} className="pi-badge pi-badge--info">{c}</span>
                    ))
                  ) : (
                    <p className="pi-muted" style={{ margin: 0 }}>No targeted concerns specified.</p>
                  )}
                </div>
              </section>
            </div>

            {/* 6. Key Ingredients & Knowledge Base Links */}
            <section className="pi-card" aria-labelledby="pd-ingredients-title">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', marginBottom: '0.6rem' }}>
                <h2 id="pd-ingredients-title" style={{ margin: 0 }}>
                  Key Ingredients <HelpTooltip termKey="inci" />
                </h2>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Link to="/ingredients" className="btn btn-secondary btn-sm">
                    Open Ingredient Analyzer
                  </Link>
                  <Link to="/intelligence?tab=compatibility" className="btn btn-secondary btn-sm">
                    Check Compatibility
                  </Link>
                </div>
              </div>
              <p className="pi-muted" style={{ marginTop: 0, fontSize: '0.88rem' }}>
                {product.ingredientListNote ||
                  'Key featured ingredients only—this is NOT a complete retail INCI ingredient list or concentration disclosure.'}
              </p>

              {product.isCompleteRoutine ? (
                <div>
                  <strong>Routine outline steps (not single ingredients):</strong>
                  <ul className="pi-list" style={{ marginTop: '0.4rem' }}>
                    {(product.routineStepLabels || []).map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </div>
              ) : ingredientLinks.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem' }}>
                  {ingredientLinks.map((ing) =>
                    ing.recognized && ing.slug ? (
                      <Link
                        key={ing.rawName}
                        to={`/ingredients/${encodeURIComponent(ing.slug)}`}
                        className="ui-subtile"
                        style={{ textDecoration: 'none', padding: '0.85rem', display: 'grid', gap: '0.3rem', color: 'inherit' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                          <strong style={{ color: 'var(--color-primary)' }}>{ing.rawName} →</strong>
                          <span className={`pi-badge pi-badge--wrap ${formatRelationshipLabel(ing.relationshipType).cls}`}>
                            {formatRelationshipLabel(ing.relationshipType).text}
                          </span>
                        </div>
                        {ing.category && <span className="pi-muted" style={{ fontSize: '0.78rem' }}>{ing.category}</span>}
                        {ing.generalFunction && (
                          <span style={{ fontSize: '0.82rem', color: 'var(--color-body)' }}>{ing.generalFunction}</span>
                        )}
                      </Link>
                    ) : (
                      <div
                        key={ing.rawName}
                        className="ui-subtile"
                        style={{ padding: '0.85rem', display: 'grid', gap: '0.25rem' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem' }}>
                          <strong>{ing.rawName}</strong>
                          <span className="pi-badge pi-badge--muted">Not in current KB</span>
                        </div>
                        <span className="pi-muted" style={{ fontSize: '0.8rem' }}>
                          {ing.note || 'Detailed profile not yet added—we never invent ingredient descriptions.'}
                        </span>
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p className="pi-muted" style={{ margin: 0 }}>No ingredient list provided for this entry.</p>
              )}
            </section>

            {/* 7 & 8. Usage Instructions & Routine Placement */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.25rem' }}>
              <section className="pi-card" aria-labelledby="pd-usage-title">
                <h2 id="pd-usage-title" style={{ marginTop: 0 }}>Usage Instructions</h2>
                <p style={{ margin: '0 0 0.5rem' }}>
                  {product.usageInstructions || 'Follow finished product packaging instructions.'}
                </p>
                {product.usageFrequency && (
                  <p style={{ margin: 0, fontSize: '0.9rem' }}>
                    <strong>Suggested cadence:</strong> {product.usageFrequency}
                  </p>
                )}
              </section>

              <section className="pi-card" aria-labelledby="pd-routine-title">
                <h2 id="pd-routine-title" style={{ marginTop: 0 }}>Routine Placement</h2>
                <p style={{ margin: '0 0 0.5rem' }}>
                  <strong>Timing:</strong>{' '}
                  <span className="badge badge-pink">{product.routineTiming || 'See product label'}</span>
                </p>
                {product.tips && (
                  <p style={{ margin: 0, fontSize: '0.9rem' }}>
                    <strong>Beginner tip:</strong> {product.tips}
                  </p>
                )}
              </section>
            </div>

            {/* 9. Precautions, Patch Test & Compatibility */}
            <section className="pi-card" aria-labelledby="pd-safety-title">
              <h2 id="pd-safety-title" style={{ marginTop: 0 }}>Precautions, Patch Test &amp; Compatibility</h2>
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                {product.patchTestGuidance && (
                  <p style={{ margin: 0 }}>
                    <strong>Patch-Test Guidance:</strong> {product.patchTestGuidance}
                  </p>
                )}
                {product.precautions && (
                  <p style={{ margin: 0 }}>
                    <strong>Precautions:</strong> {product.precautions}
                  </p>
                )}
                {compatibility?.valid && (
                  <div className="alert alert-info" role="status">
                    <div>
                      <strong>Key-Ingredient Compatibility Summary:</strong> {compatibility.overallSummary}
                      {Array.isArray(compatibility.warnings) && compatibility.warnings.length > 0 && (
                        <ul style={{ margin: '0.35rem 0 0 1.15rem' }}>
                          {compatibility.warnings.slice(0, 3).map((w, idx) => (
                            <li key={idx}>{w}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
                <p className="pi-muted" style={{ margin: 0, fontSize: '0.84rem' }}>
                  Cosmetic education only. Stop use if irritation occurs and consult a qualified healthcare professional for persistent or severe skin/scalp symptoms.
                </p>
              </div>
            </section>

            {/* 10 & 11. Complementary Steps & Grouped Alternatives */}
            {grouped.complementarySteps?.length > 0 && (
              <section className="pi-card" aria-labelledby="pd-related-title">
                <h2 id="pd-related-title" style={{ marginTop: 0 }}>Related Complementary Steps</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                  {grouped.complementarySteps.map(renderAltCard)}
                </div>
              </section>
            )}

            {(grouped.similarSameCategory?.length > 0 ||
              grouped.simplerForBeginners?.length > 0 ||
              grouped.differentKeyIngredients?.length > 0 ||
              grouped.forDifferentProfiles?.length > 0 ||
              grouped.budgetMatches?.length > 0) && (
              <section className="pi-card" style={{ display: 'grid', gap: '1.1rem' }} aria-labelledby="pd-alt-title">
                <div>
                  <h2 id="pd-alt-title" style={{ margin: 0 }}>Alternatives &amp; Comparisons</h2>
                  <p className="pi-muted" style={{ margin: '0.25rem 0 0', fontSize: '0.88rem' }}>
                    {altData?.notices?.[0] ||
                      'Alternatives are grouped honestly by category, texture, simplicity, and key ingredients—no universal winner is claimed.'}
                  </p>
                </div>

                {grouped.similarSameCategory?.length > 0 && (
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.98rem' }}>Similar in {product.category}</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                      {grouped.similarSameCategory.map(renderAltCard)}
                    </div>
                  </div>
                )}

                {grouped.simplerForBeginners?.length > 0 && (
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.98rem' }}>Simpler Beginner-Friendly Alternatives</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                      {grouped.simplerForBeginners.map(renderAltCard)}
                    </div>
                  </div>
                )}

                {grouped.differentKeyIngredients?.length > 0 && (
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.98rem' }}>Different Key-Ingredient Approaches</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                      {grouped.differentKeyIngredients.map(renderAltCard)}
                    </div>
                  </div>
                )}

                {grouped.forDifferentProfiles?.length > 0 && (
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.98rem' }}>
                      Alternatives for Different {product.domain === 'haircare' ? 'Hair Profiles / Textures' : 'Skin Types / Textures'}
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                      {grouped.forDifferentProfiles.map(renderAltCard)}
                    </div>
                  </div>
                )}

                {grouped.budgetMatches?.length > 0 && (
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.98rem' }}>Verified Lower-Price Alternatives</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
                      {grouped.budgetMatches.map(renderAltCard)}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* 12. Sources, Verification & Known Limitations */}
            <section className="pi-card" aria-labelledby="pd-source-title">
              <h2 id="pd-source-title" style={{ marginTop: 0 }}>Sources, Verification Status &amp; Limitations</h2>
              <div style={{ display: 'grid', gap: '0.5rem', fontSize: '0.9rem' }}>
                <div>
                  <strong>Status:</strong> {product.verificationStatus} · <strong>Last Verified:</strong> {product.lastVerifiedAt || 'Pending review'}
                </div>
                <div>
                  <strong>Data Source:</strong> {product.dataSource || 'RadiantSkincare canonical reference catalog'}
                </div>
                {Array.isArray(product.limitations) && product.limitations.length > 0 && (
                  <div>
                    <strong>Known Limitations:</strong>
                    <ul className="pi-list" style={{ marginTop: '0.3rem' }}>
                      {product.limitations.map((lim, i) => (
                        <li key={i}>{lim}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {product.unavailableFields?.length > 0 && (
                  <p className="pi-muted" style={{ margin: 0, fontSize: '0.82rem' }}>
                    <strong>Unavailable fields (not invented):</strong> {product.unavailableFields.join(', ')}.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDetail;
