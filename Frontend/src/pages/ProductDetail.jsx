import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import { Icon, ProductGlyph } from '../components/GlowIcon.jsx';
import {
  addShelfProduct,
  getPIProductAlternatives,
  getPIProductDetail,
  getSavedProducts,
  removeSavedProduct,
  saveProduct,
} from '../services/api.js';
import './ProductIntelligence.css';

function toIngredientSlug(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function ProductDetail() {
  const { productId } = useParams();
  const isAuthenticated =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [alternatives, setAlternatives] = useState([]);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([
      getPIProductDetail(productId),
      getPIProductAlternatives(productId).catch(() => ({ data: { items: [] } })),
      isAuthenticated ? getSavedProducts().catch(() => ({ data: { items: [] } })) : Promise.resolve(null),
    ])
      .then(([detailRes, altRes, savedRes]) => {
        if (!active) return;
        setData(detailRes.data || null);
        setAlternatives(altRes?.data?.items || altRes?.data?.alternatives || []);
        if (savedRes?.data?.items) {
          const targetId = String(detailRes.data?.product?.productId || productId).toUpperCase();
          setSaved(savedRes.data.items.some((item) => String(item.productId || '').toUpperCase() === targetId));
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

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in with a verified account to save products.');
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
          eyebrow={product ? `${product.domain || 'skincare'} · ${product.category || 'Reference'}` : 'Product Reference'}
          title={productTitle}
          subtitle={product?.description || 'Non-branded formulation reference details, key ingredients, and suitability guidance.'}
          actions={
            <Link to="/products" className="btn btn-secondary btn-sm">
              <Icon name="arrowLeft" size={15} /> Back to Products
            </Link>
          }
        />

        {loading && (
          <div className="card loading-state" role="status">
            <span className="spinner" aria-hidden="true" /> Loading product details…
          </div>
        )}
        {error && (
          <div className="card" role="alert">
            <h2>Product unavailable</h2>
            <p className="pi-muted">{error}</p>
            <div>
              <Link to="/products" className="btn btn-primary btn-sm">Back to Product Explorer</Link>
            </div>
          </div>
        )}

        {!loading && !error && product && (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <section className="card">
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
                  <ProductGlyph category={product.category} size={62} />
                </div>
                <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span className="badge badge-purple">{product.domain || 'skincare'}</span>
                    <span className="badge">{product.category}</span>
                    <span className="badge">
                      {product.verificationStatus === 'formulation_reference'
                        ? 'Non-branded formulation reference'
                        : product.verificationStatus || 'Reference'}
                    </span>
                  </div>
                  <p className="ui-prose" style={{ margin: 0 }}>{product.description}</p>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div>
                  <strong className="pi-muted">Brand</strong>
                  <div>{product.brand || 'Unavailable (non-branded reference)'}</div>
                </div>
                <div>
                  <strong className="pi-muted">Product Type</strong>
                  <div>{product.productType || product.subcategory || 'Unavailable'}</div>
                </div>
                <div>
                  <strong className="pi-muted">Price</strong>
                  <div>
                    {typeof product.price === 'number' && product.currency
                      ? `${product.price} ${product.currency}`
                      : 'Unavailable (not fabricated)'}
                  </div>
                </div>
                <div>
                  <strong className="pi-muted">Data Source</strong>
                  <div>{product.dataSource || 'RadiantSkincare reference catalog'}</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                <Link
                  to={`/routines?tab=builder&product=${encodeURIComponent(productTitle)}`}
                  className="btn btn-primary btn-sm"
                >
                  <Icon name="calendar" size={16} /> + Add to Routine
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busy}
                  onClick={handleAddToShelf}
                >
                  <Icon name="bottle" size={16} /> Add to My Shelf
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busy}
                  onClick={handleToggleSave}
                >
                  <Icon name="heart" size={16} /> {saved ? 'Saved' : 'Save Product'}
                </button>
                <Link to="/intelligence?tab=compare" className="btn btn-secondary btn-sm">
                  Compare Products
                </Link>
              </div>
              {!isAuthenticated && (
                <p className="pi-muted" style={{ marginTop: '0.75rem', fontSize: '0.875rem' }}>
                  Visitors can browse public reference details.{' '}
                  <Link to="/login">Sign in</Link> with an account to save products or add them to My Shelf.
                </p>
              )}
            </section>

            <section className="pi-card">
              <h2>Key Ingredients</h2>
              {Array.isArray(product.keyIngredients) && product.keyIngredients.length > 0 ? (
                <div className="pi-tags" style={{ marginTop: '0.5rem' }}>
                  {product.keyIngredients.map((ing) => (
                    <Link
                      key={ing}
                      to={`/ingredients/${encodeURIComponent(toIngredientSlug(ing))}`}
                      className="pi-badge pi-badge--purple"
                      style={{ textDecoration: 'none' }}
                    >
                      {ing} →
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="pi-muted">No ingredient list provided for this entry.</p>
              )}
            </section>

            {product.usageInstructions && (
              <section className="pi-card">
                <h2>Usage Guidance</h2>
                <p>{product.usageInstructions}</p>
                {product.precautions && (
                  <p className="pi-muted" style={{ marginTop: '0.5rem' }}>
                    <strong>Precautions:</strong> {product.precautions}
                  </p>
                )}
              </section>
            )}

            {alternatives.length > 0 && (
              <section className="pi-card">
                <h2>Related Reference Alternatives</h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '0.75rem',
                    marginTop: '0.75rem',
                  }}
                >
                  {alternatives.slice(0, 4).map((alt) => (
                    <Link
                      key={alt.productId}
                      to={`/products/${encodeURIComponent(alt.productId)}`}
                      className="pi-card"
                      style={{ textDecoration: 'none', padding: '0.9rem' }}
                    >
                      <strong>{alt.productName || alt.name}</strong>
                      <div className="pi-muted">{alt.category}</div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDetail;
