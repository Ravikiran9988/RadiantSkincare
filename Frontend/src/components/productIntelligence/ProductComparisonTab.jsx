import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import {
  comparePIProducts,
  saveProductComparison,
  searchPIProducts,
} from '../../services/api.js';

function ProductComparisonTab({
  isAuthenticated,
  compareIds,
  onToggleCompare,
  onClearCompare,
  onSaved,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [comparison, setComparison] = useState(null);
  const [saveLabel, setSaveLabel] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const q = searchTerm.trim();
    if (!q) {
      setSuggestions([]);
      return undefined;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await searchPIProducts({ q, limit: 6 });
        if (active) setSuggestions(data?.items || []);
      } catch {
        if (active) setSuggestions([]);
      }
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm]);

  useEffect(() => {
    if (compareIds.length < 2) {
      setComparison(null);
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    comparePIProducts(compareIds)
      .then(({ data }) => {
        if (active) setComparison(data?.comparison || null);
      })
      .catch((err) => {
        if (active) {
          setComparison(null);
          setError(err.response?.data?.message || 'Unable to compare these products.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [compareIds]);

  const handleSave = async () => {
    if (!isAuthenticated || compareIds.length < 2) return;
    setSaving(true);
    try {
      await saveProductComparison({
        label: saveLabel.trim() || `Comparison (${compareIds.join(', ')})`,
        productIds: compareIds,
      });
      setSaveLabel('');
      toast.success('Comparison saved to your account.');
      onSaved?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save comparison.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="pi-panel" aria-labelledby="compare-heading">
      <div className="pi-section-header">
        <div>
          <h2 id="compare-heading">Side-by-Side Product Comparison</h2>
          <p>
            Select 2–4 products to inspect factual differences. Missing prices or specs are shown honestly as
            Unavailable—never treated as zero, and no fake winner is declared.
          </p>
        </div>
        {compareIds.length > 0 && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClearCompare}>
            Clear All ({compareIds.length})
          </button>
        )}
      </div>

      <div className="pi-field" style={{ marginBottom: '1rem' }}>
        <label htmlFor="pi-compare-search">Quick-add a product by name or ingredient (max 4)</label>
        <input
          id="pi-compare-search"
          type="search"
          className="form-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search cleanser, niacinamide, sunscreen..."
        />
        {suggestions.length > 0 && (
          <div className="pi-chip-row" style={{ marginTop: '0.5rem' }}>
            {suggestions.map((item) => {
              const selected = compareIds.includes(item.productId);
              return (
                <button
                  key={item.productId}
                  type="button"
                  className="chip"
                  aria-pressed={selected}
                  onClick={() => onToggleCompare(item.productId)}
                >
                  {selected ? '✓ ' : '+ '}
                  {item.productName} ({item.category})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {compareIds.length > 0 && (
        <div className="pi-tags" style={{ marginBottom: '1rem' }}>
          {compareIds.map((id) => (
            <button
              key={id}
              type="button"
              className="pi-badge pi-badge--purple"
              style={{ cursor: 'pointer' }}
              onClick={() => onToggleCompare(id)}
              aria-label={`Remove ${id} from comparison`}
            >
              {id} ×
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="pi-notice-banner pi-notice-banner--error" role="alert">
          <Icon name="alert" size={18} />
          <span>{error}</span>
        </div>
      )}

      {compareIds.length < 2 ? (
        <div className="pi-empty">
          <Icon name="copy" size={28} />
          <h3>Select at least 2 products</h3>
          <p>Use the search box above or click &ldquo;Compare&rdquo; on products in the Explorer tab (up to 4 items).</p>
        </div>
      ) : loading ? (
        <p className="pi-muted">Building comparison table...</p>
      ) : comparison ? (
        <>
          {comparison.warnings?.length > 0 && (
            <div className="pi-notice-banner pi-notice-banner--warning">
              <Icon name="alert" size={18} />
              <div>
                <strong>Comparison Scope Notice:</strong>
                <ul className="pi-list">
                  {comparison.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="pi-notice-banner">
            <Icon name="info" size={18} />
            <div>
              <div>{comparison.priceComparison?.reason}</div>
              <div className="pi-muted" style={{ marginTop: '0.25rem' }}>{comparison.winnerNote}</div>
            </div>
          </div>

          <div className="pi-table-wrap">
            <table className="pi-table">
              <thead>
                <tr>
                  <th scope="col">Attribute</th>
                  {comparison.items.map((item) => (
                    <th key={item.productId} scope="col">
                      <div>{item.productName}</div>
                      <div className="pi-muted">{item.productId} · {item.category}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="pi-table-row-label">Verification</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>
                      <span className="pi-badge pi-badge--info">{item.verificationStatus}</span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="pi-table-row-label">Brand</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>{item.brand || 'Unavailable'}</td>
                  ))}
                </tr>
                <tr>
                  <td className="pi-table-row-label">Price</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>
                      {item.price
                        ? `${item.price.amount} ${item.price.currency}${item.price.unitPrice !== null ? ` (${item.price.unitPrice}/${comparison.priceComparison.sizeUnit})` : ''}`
                        : 'Unavailable'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="pi-table-row-label">Formulation &amp; Texture</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>
                      <div>{item.formulationType || item.subcategory || 'Formulation reference'}</div>
                      <div className="pi-muted">Texture: {item.texture || 'Unspecified'}</div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="pi-table-row-label">Intended Use</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>{item.intendedUse || 'Unavailable'}</td>
                  ))}
                </tr>
                <tr>
                  <td className="pi-table-row-label">Suitability Profile</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>
                      {item.domain === 'haircare'
                        ? [
                            item.suitabilityTags?.hairTypes?.length
                              ? `Hair: ${item.suitabilityTags.hairTypes.join(', ')}`
                              : null,
                            item.suitabilityTags?.porosities?.length
                              ? `Porosity: ${item.suitabilityTags.porosities.join(', ')}`
                              : null,
                            item.suitabilityTags?.scalpTypes?.length
                              ? `Scalp: ${item.suitabilityTags.scalpTypes.join(', ')}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(' · ') || 'Unavailable'
                        : item.suitabilityTags?.skinTypes?.length
                          ? `Skin: ${item.suitabilityTags.skinTypes.join(', ')}`
                          : 'Unavailable'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="pi-table-row-label">Concerns</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>
                      {item.concerns?.length ? item.concerns.join(', ') : 'Unavailable'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="pi-table-row-label">Key Ingredients</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>
                      {item.keyIngredients?.length ? item.keyIngredients.join(', ') : 'Not listed'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="pi-table-row-label">Timing / Usage</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>
                      <div>
                        {item.routineTiming || 'See label'}
                        {item.usageFrequency ? ` · ${item.usageFrequency}` : ''}
                      </div>
                      {item.usageInstructions && <div className="pi-muted">{item.usageInstructions}</div>}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="pi-table-row-label">Precautions &amp; Patch Test</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>
                      <div>{item.precautions || 'Follow label & patch test.'}</div>
                      {item.patchTestGuidance && <div className="pi-muted" style={{ marginTop: '0.25rem' }}>{item.patchTestGuidance}</div>}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="pi-table-row-label">Known Limitations</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>
                      {item.limitations?.length ? item.limitations[0] : 'Key ingredients only; retail INCI may vary.'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="pi-table-row-label">Your Profile Match</td>
                  {comparison.items.map((item) => (
                    <td key={item.productId}>
                      {item.profileSuitability ? (
                        <span className="pi-badge pi-badge--purple">{item.profileSuitability.suitability}</span>
                      ) : (
                        <span className="pi-muted">Sign in for profile match</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="pi-detail-section">
            <h3>Shared Ingredients &amp; Factual Differences</h3>
            <p>
              <strong>Shared:</strong>{' '}
              {comparison.sharedIngredients?.length
                ? comparison.sharedIngredients.join(', ')
                : 'No shared key ingredients across all selected products.'}
            </p>
            {comparison.differences?.length > 0 && (
              <ul className="pi-list">
                {comparison.differences.map((diff, idx) => (
                  <li key={idx}>{diff}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="pi-save-bar">
            {isAuthenticated ? (
              <>
                <label htmlFor="pi-save-comp-label" className="sr-only">
                  Comparison label
                </label>
                <input
                  id="pi-save-comp-label"
                  type="text"
                  className="form-input"
                  value={saveLabel}
                  onChange={(e) => setSaveLabel(e.target.value)}
                  placeholder="Label to save this comparison..."
                  maxLength={120}
                />
                <button type="button" className="btn btn-primary btn-sm" disabled={saving} onClick={handleSave}>
                  {saving ? 'Saving...' : 'Save Comparison'}
                </button>
              </>
            ) : (
              <span>
                <Link to="/login">Sign in</Link> to save product comparisons to your account.
              </span>
            )}
          </div>
        </>
      ) : null}
    </section>
  );
}

export default ProductComparisonTab;
