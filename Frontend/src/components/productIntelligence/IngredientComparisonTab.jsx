import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import {
  comparePIIngredients,
  listPIIngredients,
  saveIngredientComparison,
} from '../../services/api.js';
import { formatEvidenceBadge } from '../../utils/ingredientQueryUtils.js';

function IngredientComparisonTab({
  selectedIds = [],
  onToggleId,
  onClearIds,
  isAuthenticated = false,
  onSaved,
}) {
  const [searchText, setSearchText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [comparison, setComparison] = useState(null);
  const [saveLabel, setSaveLabel] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const q = searchText.trim();
    if (!q) {
      setSuggestions([]);
      return;
    }
    let active = true;
    listPIIngredients({ q, limit: 8 })
      .then(({ data }) => {
        if (active) setSuggestions(data?.items || []);
      })
      .catch(() => {
        if (active) setSuggestions([]);
      });
    return () => {
      active = false;
    };
  }, [searchText]);

  useEffect(() => {
    if (selectedIds.length < 2) {
      setComparison(null);
      setError('');
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    comparePIIngredients(selectedIds)
      .then(({ data }) => {
        if (active) setComparison(data?.comparison || null);
      })
      .catch((err) => {
        if (active) {
          setComparison(null);
          setError(err?.response?.data?.message || 'Unable to compare selected ingredients.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedIds]);

  const handleSaveComparison = async () => {
    if (!isAuthenticated || selectedIds.length < 2) return;
    setSaving(true);
    try {
      await saveIngredientComparison({
        label: saveLabel.trim() || `Comparison (${selectedIds.join(' vs ')})`,
        ingredientIds: selectedIds,
      });
      setSaveLabel('');
      toast.success('Ingredient comparison saved to your account.');
      onSaved?.();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save ingredient comparison.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="pi-panel" aria-labelledby="ing-compare-heading">
      <div className="pi-section-header">
        <div>
          <h2 id="ing-compare-heading">Compare Ingredients Side by Side (2–4)</h2>
          <p>
            Compare cosmetic functions, domain relevance, evidence classifications, precautions, and related
            product examples—no artificial scores or universal winners.
          </p>
        </div>
        {selectedIds.length > 0 && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClearIds}>
            Clear Selection
          </button>
        )}
      </div>

      <div className="pi-field" style={{ marginBottom: '0.85rem' }}>
        <label htmlFor="ing-compare-search">Add ingredient to compare</label>
        <input
          id="ing-compare-search"
          type="search"
          className="form-input"
          placeholder="Search ingredient name or INCI (e.g., Niacinamide, Salicylic Acid, Glycolic Acid)…"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        {suggestions.length > 0 && (
          <div className="pi-chip-row" style={{ marginTop: '0.45rem' }}>
            {suggestions.map((ing) => {
              const active = selectedIds.includes(ing.id);
              return (
                <button
                  key={ing.id}
                  type="button"
                  className="chip"
                  aria-pressed={active}
                  onClick={() => {
                    onToggleId?.(ing.id);
                    setSearchText('');
                  }}
                >
                  {active ? `✓ ${ing.name}` : `+ ${ing.name}`}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="pi-tags" style={{ marginBottom: '1rem' }}>
        {selectedIds.map((id) => (
          <button
            key={id}
            type="button"
            className="pi-badge pi-badge--purple"
            style={{ border: 'none', cursor: 'pointer' }}
            onClick={() => onToggleId?.(id)}
            aria-label={`Remove ${id} from comparison`}
          >
            {id} ×
          </button>
        ))}
        {selectedIds.length === 0 && (
          <span className="pi-muted">
            Select 2–4 ingredients from the directory or search above. Quick examples:{' '}
            <button
              type="button"
              className="chip"
              onClick={() => {
                onClearIds?.();
                onToggleId?.('glycolic-acid');
                onToggleId?.('lactic-acid');
                onToggleId?.('gluconolactone');
              }}
            >
              Glycolic vs Lactic vs Gluconolactone
            </button>{' '}
            <button
              type="button"
              className="chip"
              onClick={() => {
                onClearIds?.();
                onToggleId?.('dimethicone');
                onToggleId?.('amodimethicone');
              }}
            >
              Dimethicone vs Amodimethicone
            </button>
          </span>
        )}
      </div>

      {loading && <p className="pi-muted" role="status">Comparing selected ingredients…</p>}
      {error && (
        <div className="pi-notice-banner pi-notice-banner--error" role="alert">
          <Icon name="alert" size={18} />
          <span>{error}</span>
        </div>
      )}

      {comparison && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="pi-notice-banner">
            <Icon name="info" size={18} />
            <div>
              <strong>Substitutability Context:</strong> {comparison.substitutabilityNote}
              {comparison.differences?.length > 0 && (
                <ul className="pi-list" style={{ marginTop: '0.35rem' }}>
                  {comparison.differences.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="pi-compare-table">
              <thead>
                <tr>
                  <th scope="col">Attribute</th>
                  {comparison.items.map((item) => (
                    <th key={item.id} scope="col">
                      <Link to={`/ingredients/${encodeURIComponent(item.id)}`} style={{ color: 'var(--color-primary)' }}>
                        {item.name}
                      </Link>
                      <div className="pi-muted" style={{ fontWeight: 400, fontSize: '0.78rem' }}>
                        {item.inciName}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Category</th>
                  {comparison.items.map((i) => <td key={i.id}>{i.category}</td>)}
                </tr>
                <tr>
                  <th scope="row">Domain</th>
                  {comparison.items.map((i) => <td key={i.id} style={{ textTransform: 'capitalize' }}>{i.domain}</td>)}
                </tr>
                <tr>
                  <th scope="row">Cosmetic Functions</th>
                  {comparison.items.map((i) => <td key={i.id}>{(i.cosmeticFunctions || []).join(', ') || '—'}</td>)}
                </tr>
                <tr>
                  <th scope="row">Simple Explanation</th>
                  {comparison.items.map((i) => <td key={i.id}>{i.simpleExplanation}</td>)}
                </tr>
                <tr>
                  <th scope="row">Skin Relevance</th>
                  {comparison.items.map((i) => <td key={i.id}>{i.skincareRelevance || 'Not primarily used for skin'}</td>)}
                </tr>
                <tr>
                  <th scope="row">Hair / Scalp Relevance</th>
                  {comparison.items.map((i) => (
                    <td key={i.id}>
                      {i.haircareRelevance || i.scalpRelevance || 'Not primarily used for hair/scalp'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Typical Uses</th>
                  {comparison.items.map((i) => <td key={i.id}>{(i.commonUses || []).join(', ') || '—'}</td>)}
                </tr>
                <tr>
                  <th scope="row">Formulation Context</th>
                  {comparison.items.map((i) => <td key={i.id}>{i.formulationContext || '—'}</td>)}
                </tr>
                <tr>
                  <th scope="row">Evidence Label</th>
                  {comparison.items.map((i) => {
                    const ev = formatEvidenceBadge(i.evidenceLevel);
                    return (
                      <td key={i.id}>
                        <span className={`pi-badge ${ev.cls}`}>{ev.shortText}</span>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th scope="row">Precautions</th>
                  {comparison.items.map((i) => (
                    <td key={i.id}>
                      {i.precautions?.length > 0 ? i.precautions.join(' ') : 'Low sensitivity risk reported; patch test finished products.'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Related Products</th>
                  {comparison.items.map((i) => (
                    <td key={i.id}>
                      {i.sampleProducts?.length > 0 ? (
                        <div style={{ display: 'grid', gap: '0.25rem' }}>
                          {i.sampleProducts.slice(0, 3).map((p) => (
                            <Link key={p.productId} to={`/products/${encodeURIComponent(p.productId)}`} style={{ fontSize: '0.82rem' }}>
                              {p.productName} →
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <span className="pi-muted">No direct catalogue key-ingredient links yet</span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="pi-save-bar">
            {isAuthenticated ? (
              <>
                <label htmlFor="save-ing-comp-label" className="sr-only">Comparison label</label>
                <input
                  id="save-ing-comp-label"
                  type="text"
                  className="form-input"
                  placeholder="Save label (e.g., AHA vs PHA comparison)"
                  value={saveLabel}
                  onChange={(e) => setSaveLabel(e.target.value)}
                  maxLength={120}
                />
                <button type="button" className="btn btn-primary btn-sm" disabled={saving} onClick={handleSaveComparison}>
                  {saving ? 'Saving…' : 'Save Comparison'}
                </button>
              </>
            ) : (
              <span>
                <Link to="/login">Sign in</Link> to save ingredient comparisons for later review.
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default IngredientComparisonTab;
