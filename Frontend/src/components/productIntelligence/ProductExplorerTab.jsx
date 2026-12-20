import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Modal from '../Modal.jsx';
import { Icon } from '../GlowIcon.jsx';
import {
  getPIProductAlternatives,
  getPIProductDetail,
  removeSavedProduct,
  saveProduct,
  searchPIProducts,
} from '../../services/api.js';

const SKIN_TYPES = ['Oily', 'Dry', 'Normal', 'Combination', 'Sensitive'];
const SKIN_CONCERNS = [
  'Acne',
  'Oiliness',
  'Dryness',
  'Dullness',
  'Uneven Tone',
  'Dark Spots',
  'Redness',
  'Visible Pores',
  'Fine Lines',
  'Texture',
];
const HAIR_TYPES = ['Straight', 'Wavy', 'Curly', 'Coily'];
const POROSITIES = ['Low', 'Medium', 'High'];
const SCALP_TYPES = ['Oily', 'Dry', 'Balanced', 'Combination', 'Sensitive'];

function suitabilityBadgeClass(label) {
  if (label === 'Good match') return 'pi-badge--success';
  if (label === 'Possible match') return 'pi-badge--info';
  if (label === 'Use with care') return 'pi-badge--warning';
  if (String(label || '').startsWith('Not recommended')) return 'pi-badge--error';
  return 'pi-badge--muted';
}

function ProductExplorerTab({
  metadata,
  isAuthenticated,
  savedProductIds,
  onSavedChanged,
  compareIds,
  onToggleCompare,
  onAnalyzeIngredientsText,
}) {
  const [domain, setDomain] = useState('all');
  const [category, setCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [skinType, setSkinType] = useState('');
  const [skinConcern, setSkinConcern] = useState('');
  const [hairType, setHairType] = useState('');
  const [porosity, setPorosity] = useState('');
  const [scalpType, setScalpType] = useState('');
  const [ingredient, setIngredient] = useState('');
  const [fragranceFreeOnly, setFragranceFreeOnly] = useState(false);
  const [hasVerifiedPrice, setHasVerifiedPrice] = useState(false);
  const [sort, setSort] = useState('relevance');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 18, total: 0, totalPages: 1 });
  const [sortNotices, setSortNotices] = useState([]);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState(null);
  const [alternativesData, setAlternativesData] = useState(null);
  const [savingId, setSavingId] = useState('');

  const availableCategories =
    domain === 'skincare'
      ? metadata?.categories?.skincare || []
      : domain === 'haircare'
        ? metadata?.categories?.haircare || []
        : [...(metadata?.categories?.skincare || []), ...(metadata?.categories?.haircare || [])];

  useEffect(() => {
    setPage(1);
  }, [domain, category, searchQuery, skinType, skinConcern, hairType, porosity, scalpType, ingredient, fragranceFreeOnly, hasVerifiedPrice, sort]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = { domain, sort, page, limit: 18 };
        if (category) params.category = category;
        if (searchQuery.trim()) params.q = searchQuery.trim();
        if (skinType) params.skinType = skinType;
        if (skinConcern) params.skinConcern = skinConcern;
        if (hairType) params.hairType = hairType;
        if (porosity) params.porosity = porosity;
        if (scalpType) params.scalpType = scalpType;
        if (ingredient.trim()) params.ingredient = ingredient.trim();
        if (fragranceFreeOnly) params.fragranceFreeOnly = 'true';
        if (hasVerifiedPrice) params.hasVerifiedPrice = 'true';

        const { data } = await searchPIProducts(params);
        if (!active) return;
        setItems(data?.items || []);
        setPagination(data?.pagination || { page: 1, limit: 18, total: 0, totalPages: 1 });
        setSortNotices(data?.sortNotices || []);
      } catch (err) {
        if (active) {
          setItems([]);
          setError(err.response?.data?.message || 'Unable to load products right now.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [domain, category, searchQuery, skinType, skinConcern, hairType, porosity, scalpType, ingredient, fragranceFreeOnly, hasVerifiedPrice, sort, page]);

  const openDetails = async (productId) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailData(null);
    setAlternativesData(null);
    try {
      const [detRes, altRes] = await Promise.all([
        getPIProductDetail(productId),
        getPIProductAlternatives(productId),
      ]);
      setDetailData(detRes.data || null);
      setAlternativesData(altRes.data || null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load product details.');
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleSave = async (productId) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to save products for later.');
      return;
    }
    setSavingId(productId);
    try {
      if (savedProductIds.has(productId)) {
        await removeSavedProduct(productId);
        toast.info('Removed from saved products.');
      } else {
        await saveProduct(productId);
        toast.success('Saved to your Product Intelligence list.');
      }
      onSavedChanged?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update saved status.');
    } finally {
      setSavingId('');
    }
  };

  const clearFilters = () => {
    setDomain('all');
    setCategory('');
    setSearchQuery('');
    setSkinType('');
    setSkinConcern('');
    setHairType('');
    setPorosity('');
    setScalpType('');
    setIngredient('');
    setFragranceFreeOnly(false);
    setHasVerifiedPrice(false);
    setSort('relevance');
    setPage(1);
  };

  const detailProduct = detailData?.product || null;

  return (
    <section className="pi-panel" aria-labelledby="explorer-heading">
      <div className="pi-section-header">
        <div>
          <h2 id="explorer-heading">Product Discovery &amp; Formulation Catalogue</h2>
          <p>
            Search and filter curated skincare and haircare entries. Active records are clearly labeled as
            non-branded <strong>formulation references</strong>—never fabricated retail products, prices, or store links.
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
          Reset Filters
        </button>
      </div>

      {metadata?.catalogSummary?.haircareCount === 0 && domain === 'haircare' && (
        <div className="pi-notice-banner pi-notice-banner--warning">
          <Icon name="info" size={18} />
          <span>{metadata.catalogSummary.haircareNotice}</span>
        </div>
      )}

      <div className="pi-chip-row" style={{ marginBottom: '1rem' }} role="group" aria-label="Domain filter">
        {[
          { key: 'all', label: `All (${metadata?.catalogSummary?.totalProducts ?? '…'})` },
          { key: 'skincare', label: `Skincare (${metadata?.catalogSummary?.skincareCount ?? '…'})` },
          { key: 'haircare', label: `Haircare (${metadata?.catalogSummary?.haircareCount ?? 0})` },
        ].map((opt) => (
          <button
            key={opt.key}
            type="button"
            className="chip"
            aria-pressed={domain === opt.key}
            onClick={() => {
              setDomain(opt.key);
              setCategory('');
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="pi-filters">
        <div className="pi-field">
          <label htmlFor="pi-search">Search name, brand, category, or ingredient</label>
          <input
            id="pi-search"
            type="search"
            className="form-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="e.g., Ceramides, Sunscreen, Gel"
          />
        </div>

        <div className="pi-field">
          <label htmlFor="pi-category">Category</label>
          <select
            id="pi-category"
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="pi-field">
          <label htmlFor="pi-ingredient">Key Ingredient</label>
          <input
            id="pi-ingredient"
            type="text"
            className="form-input"
            value={ingredient}
            onChange={(e) => setIngredient(e.target.value)}
            placeholder="e.g., Niacinamide"
          />
        </div>

        <div className="pi-field">
          <label htmlFor="pi-sort">Sort By</label>
          <select
            id="pi-sort"
            className="form-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="relevance">Relevance</option>
            <option value="name">Name (A–Z)</option>
            <option value="price_asc">Verified Price (Low to High)</option>
            <option value="price_desc">Verified Price (High to Low)</option>
          </select>
        </div>

        {domain !== 'haircare' && (
          <>
            <div className="pi-field">
              <label htmlFor="pi-skin-type">Skin Type</label>
              <select
                id="pi-skin-type"
                className="form-select"
                value={skinType}
                onChange={(e) => setSkinType(e.target.value)}
              >
                <option value="">Any Skin Type</option>
                {SKIN_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="pi-field">
              <label htmlFor="pi-skin-concern">Skin Concern</label>
              <select
                id="pi-skin-concern"
                className="form-select"
                value={skinConcern}
                onChange={(e) => setSkinConcern(e.target.value)}
              >
                <option value="">Any Concern</option>
                {SKIN_CONCERNS.map((sc) => (
                  <option key={sc} value={sc}>
                    {sc}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {domain === 'haircare' && (
          <>
            <div className="pi-field">
              <label htmlFor="pi-hair-type">Hair Type</label>
              <select
                id="pi-hair-type"
                className="form-select"
                value={hairType}
                onChange={(e) => setHairType(e.target.value)}
              >
                <option value="">Any Hair Type</option>
                {HAIR_TYPES.map((ht) => (
                  <option key={ht} value={ht}>
                    {ht}
                  </option>
                ))}
              </select>
            </div>
            <div className="pi-field">
              <label htmlFor="pi-porosity">Porosity</label>
              <select
                id="pi-porosity"
                className="form-select"
                value={porosity}
                onChange={(e) => setPorosity(e.target.value)}
              >
                <option value="">Any Porosity</option>
                {POROSITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="pi-field">
              <label htmlFor="pi-scalp">Scalp Type</label>
              <select
                id="pi-scalp"
                className="form-select"
                value={scalpType}
                onChange={(e) => setScalpType(e.target.value)}
              >
                <option value="">Any Scalp Type</option>
                {SCALP_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </div>

      <div className="pi-field-row">
        <label className="pi-check">
          <input
            type="checkbox"
            checked={fragranceFreeOnly}
            onChange={(e) => setFragranceFreeOnly(e.target.checked)}
          />
          Verified fragrance-free only
        </label>
        <label className="pi-check">
          <input
            type="checkbox"
            checked={hasVerifiedPrice}
            onChange={(e) => setHasVerifiedPrice(e.target.checked)}
          />
          Verified price available only
        </label>
        <span className="pi-muted" style={{ marginLeft: 'auto' }}>
          Showing {items.length} of {pagination.total} entries
        </span>
      </div>

      {sortNotices.length > 0 && (
        <div className="pi-notice-banner pi-notice-banner--warning">
          <Icon name="info" size={18} />
          <span>{sortNotices.join(' ')}</span>
        </div>
      )}

      {error && (
        <div className="pi-notice-banner pi-notice-banner--error" role="alert">
          <Icon name="alert" size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <p className="pi-muted">Loading catalog entries...</p>
      ) : items.length === 0 ? (
        <div className="pi-empty">
          <Icon name="search" size={28} />
          <h3>No matching products</h3>
          <p>
            {domain === 'haircare'
              ? 'No verified haircare product entries exist in the active catalog yet. Visit Haircare Intelligence for category-level guidance.'
              : hasVerifiedPrice || fragranceFreeOnly
                ? 'Active entries are non-branded formulation references without verified prices or unverified fragrance claims. Clear those filters to browse all references.'
                : 'Try adjusting your search keywords or resetting filters.'}
          </p>
          {domain === 'haircare' && (
            <Link to="/haircare" className="btn btn-secondary btn-sm" style={{ marginTop: '0.75rem' }}>
              Open Haircare Intelligence
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="pi-grid">
            {items.map((product) => {
              const isCompared = compareIds.includes(product.productId);
              const isSaved = savedProductIds.has(product.productId);
              const suit = product.profileSuitability;
              return (
                <article key={product.productId} className="pi-card">
                  <div className="pi-card-top">
                    <div>
                      <h3 className="pi-card-title">{product.productName}</h3>
                      <p className="pi-card-sub">
                        {product.category} · {product.routineTiming || 'AM | PM'} · {product.productId}
                      </p>
                    </div>
                    <span className="pi-badge pi-badge--info">
                      {product.verificationStatus === 'formulation_reference' ? 'Reference' : product.verificationStatus}
                    </span>
                  </div>

                  {suit && (
                    <div className="pi-tags">
                      <span className={`pi-badge ${suitabilityBadgeClass(suit.suitability)}`}>
                        {suit.suitability}
                      </span>
                    </div>
                  )}

                  <p className="pi-card-desc">{product.description}</p>

                  {product.keyIngredients?.length > 0 && (
                    <div className="pi-tags" aria-label="Key ingredients">
                      {product.keyIngredients.slice(0, 4).map((ing) => (
                        <span key={ing} className="pi-badge pi-badge--purple">
                          {ing}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pi-muted">
                    Brand: {product.brand || 'Non-branded reference'} · Price:{' '}
                    {typeof product.price === 'number' && product.currency
                      ? `${product.price} ${product.currency}`
                      : 'Unavailable'}
                  </div>

                  <div className="pi-card-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => openDetails(product.productId)}
                    >
                      Quick View
                    </button>
                    <Link
                      to={`/products/${encodeURIComponent(product.productId)}`}
                      className="btn btn-secondary btn-sm"
                    >
                      Full Page
                    </Link>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      aria-pressed={isCompared}
                      onClick={() => onToggleCompare(product.productId)}
                    >
                      {isCompared ? '✓ Comparing' : 'Compare'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={savingId === product.productId}
                      aria-pressed={isSaved}
                      onClick={() => handleToggleSave(product.productId)}
                    >
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {pagination.totalPages > 1 && (
            <nav className="pi-pagination" aria-label="Catalog pagination">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span className="pi-muted">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}

      <Modal
        isOpen={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={detailProduct?.productName || 'Product Details'}
      >
        {detailLoading ? (
          <p className="pi-muted">Loading detailed intelligence...</p>
        ) : detailProduct ? (
          <div>
            <div className="pi-tags" style={{ marginBottom: '0.75rem' }}>
              <span className="pi-badge pi-badge--purple">{detailProduct.category}</span>
              <span className="pi-badge pi-badge--info">{detailProduct.verificationStatus}</span>
              {detailData?.profileSuitability && (
                <span className={`pi-badge ${suitabilityBadgeClass(detailData.profileSuitability.suitability)}`}>
                  {detailData.profileSuitability.suitability}
                </span>
              )}
            </div>

            <p>{detailProduct.description}</p>
            <p className="pi-muted">
              Brand: {detailProduct.brand || 'Non-branded formulation reference'} · Price:{' '}
              {typeof detailProduct.price === 'number' && detailProduct.currency
                ? `${detailProduct.price} ${detailProduct.currency}`
                : 'Unavailable (not purchasable)'}
            </p>

            {detailData?.profileSuitability && (
              <div className="pi-detail-section">
                <h3>Your Profile Compatibility</h3>
                <ul className="pi-list">
                  {(detailData.profileSuitability.reasons || []).map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
                {detailData.profileSuitability.cautions?.length > 0 && (
                  <p className="pi-muted" style={{ marginTop: '0.4rem' }}>
                    <strong>Cautions:</strong> {detailData.profileSuitability.cautions.join(' · ')}
                  </p>
                )}
              </div>
            )}

            <div className="pi-detail-section">
              <h3>Usage &amp; Precautions</h3>
              <p>
                <strong>Timing:</strong> {detailProduct.routineTiming || 'See product label'}
              </p>
              <p>
                <strong>How to use:</strong> {detailProduct.usageInstructions || 'Follow product label instructions.'}
              </p>
              <p>
                <strong>Precautions:</strong> {detailProduct.precautions || 'Patch test new products before full use.'}
              </p>
            </div>

            {detailProduct.keyIngredients?.length > 0 && (
              <div className="pi-detail-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <h3 style={{ margin: 0 }}>Listed Key Ingredients</h3>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      onAnalyzeIngredientsText?.(detailProduct.keyIngredients.join(', '), detailProduct.domain);
                      setDetailOpen(false);
                    }}
                  >
                    Open in Analyzer
                  </button>
                </div>
                <div className="pi-tags" style={{ marginTop: '0.5rem' }}>
                  {detailProduct.keyIngredients.map((ing) => (
                    <span key={ing} className="pi-badge pi-badge--purple">
                      {ing}
                    </span>
                  ))}
                </div>
                {detailData?.compatibility?.pairResults?.length > 0 && (
                  <div className="pi-muted" style={{ marginTop: '0.5rem' }}>
                    <strong>Internal pairing summary:</strong> {detailData.compatibility.overallSummary}
                  </div>
                )}
              </div>
            )}

            {alternativesData?.alternatives?.length > 0 && (
              <div className="pi-detail-section">
                <h3>Category &amp; Formulation Alternatives</h3>
                <p className="pi-muted">
                  {alternativesData.pricingComparisonAvailable
                    ? 'Verified prices compared strictly in matching currencies.'
                    : 'Verified prices unavailable—grouped by category, concern focus, and ingredient roles.'}
                </p>
                <div className="pi-result-stack" style={{ marginTop: '0.5rem' }}>
                  {alternativesData.alternatives.slice(0, 4).map((alt) => (
                    <div key={alt.productId} className="pi-result-item">
                      <div className="pi-result-head">
                        <strong>{alt.productName}</strong>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onToggleCompare(alt.productId)}
                        >
                          {compareIds.includes(alt.productId) ? '✓ Comparing' : 'Compare'}
                        </button>
                      </div>
                      <p className="pi-muted" style={{ margin: 0 }}>{alt.differenceSummary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </section>
  );
}

export default ProductExplorerTab;
