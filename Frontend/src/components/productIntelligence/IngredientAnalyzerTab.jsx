import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import {
  analyzePIIngredients,
  listPIIngredients,
  saveIngredientAnalysis,
} from '../../services/api.js';

const EVIDENCE_LABELS = {
  established_cosmetic: { text: 'Well-established function', cls: 'pi-badge--success' },
  supported_by_research: { text: 'Supported by research', cls: 'pi-badge--info' },
  common_practice: { text: 'Common formulation practice', cls: 'pi-badge--info' },
  limited_or_uncertain: { text: 'Emerging / limited evidence', cls: 'pi-badge--warning' },
  insufficient_information: { text: 'Insufficient information', cls: 'pi-badge--muted' },
};

const SAMPLE_LIST = 'Aqua, Glycerin, Niacinamide, Panthenol, Ceramides, Sodium Hyaluronate, Alcohol, Fragrance, Mystery Peptide 99';

function IngredientAnalyzerTab({
  isAuthenticated,
  initialText = '',
  initialDomain = 'both',
  onSaved,
}) {
  const [text, setText] = useState(initialText);
  const [domain, setDomain] = useState(initialDomain);
  const [exclusionsInput, setExclusionsInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const [saveLabel, setSaveLabel] = useState('');
  const [saving, setSaving] = useState(false);

  // Mini searchable Ingredient Knowledge Base browser
  const [kbQuery, setKbQuery] = useState('');
  const [kbDomain, setKbDomain] = useState('all');
  const [kbCategory, setKbCategory] = useState('');
  const [kbCategories, setKbCategories] = useState([]);
  const [kbItems, setKbItems] = useState([]);
  const [kbLoading, setKbLoading] = useState(false);

  useEffect(() => {
    if (initialText) {
      setText(initialText);
      setDomain(initialDomain || 'both');
    }
  }, [initialText, initialDomain]);

  useEffect(() => {
    let active = true;
    const loadKb = async () => {
      setKbLoading(true);
      try {
        const params = { domain: kbDomain, limit: 24 };
        if (kbQuery.trim()) params.q = kbQuery.trim();
        if (kbCategory) params.category = kbCategory;
        const { data } = await listPIIngredients(params);
        if (!active) return;
        setKbItems(data?.items || []);
        if (Array.isArray(data?.categories)) setKbCategories(data.categories);
      } catch {
        if (active) setKbItems([]);
      } finally {
        if (active) setKbLoading(false);
      }
    };
    loadKb();
    return () => {
      active = false;
    };
  }, [kbQuery, kbDomain, kbCategory]);

  const handleAnalyze = async (event) => {
    event?.preventDefault();
    setError('');
    if (!text.trim()) {
      setError('Paste or enter at least one ingredient name to analyze.');
      return;
    }
    setLoading(true);
    try {
      const exclusions = exclusionsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const { data } = await analyzePIIngredients({
        ingredientList: text,
        domain,
        exclusions,
      });
      setResult(data?.analysis || null);
    } catch (err) {
      setResult(null);
      setError(err.response?.data?.message || 'Unable to analyze this ingredient list right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated || !result) return;
    setSaving(true);
    try {
      await saveIngredientAnalysis({
        label: saveLabel.trim() || `Ingredient Analysis (${new Date().toLocaleDateString()})`,
        ingredientList: text,
        domain,
      });
      setSaveLabel('');
      toast.success('Ingredient analysis saved to your account.');
      onSaved?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save ingredient analysis.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <section className="pi-panel" aria-labelledby="analyzer-heading">
        <div className="pi-section-header">
          <div>
            <h2 id="analyzer-heading">Ingredient List Analyzer</h2>
            <p>
              Paste an INCI or key-ingredient list (commas, semicolons, bullets, or new lines). We distinguish
              recognized, ambiguous, and unknown terms without guessing concentrations or safety scores.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setText(SAMPLE_LIST);
              setError('');
            }}
          >
            Try Example List
          </button>
        </div>

        <form onSubmit={handleAnalyze}>
          <div className="pi-field" style={{ marginBottom: '0.9rem' }}>
            <label htmlFor="pi-ingredient-textarea">Ingredient List</label>
            <textarea
              id="pi-ingredient-textarea"
              className="pi-textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={5000}
              placeholder="e.g., Aqua, Glycerin, Niacinamide, Ceramides, Hyaluronic Acid..."
            />
            <span className="pi-muted">{text.length} / 5000 characters · Parenthetical notes and % text are stripped for lookup only—never used to infer concentration.</span>
          </div>

          <div className="pi-filters">
            <div className="pi-field">
              <label htmlFor="pi-analyzer-domain">Focus Domain</label>
              <select
                id="pi-analyzer-domain"
                className="form-select"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
              >
                <option value="both">Skincare &amp; Haircare</option>
                <option value="skincare">Skincare</option>
                <option value="haircare">Haircare</option>
              </select>
            </div>
            <div className="pi-field">
              <label htmlFor="pi-analyzer-exclusions">Optional Extra Exclusions (comma-separated)</label>
              <input
                id="pi-analyzer-exclusions"
                type="text"
                className="form-input"
                value={exclusionsInput}
                onChange={(e) => setExclusionsInput(e.target.value)}
                placeholder="e.g., fragrance, salicylic acid"
              />
            </div>
          </div>

          {error && (
            <div className="pi-notice-banner pi-notice-banner--error" role="alert">
              <Icon name="alert" size={18} />
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Icon name="search" size={16} />
              {loading ? 'Analyzing...' : 'Analyze Ingredients'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setText('');
                setResult(null);
                setError('');
              }}
            >
              Clear
            </button>
          </div>
        </form>

        {result && (
          <div style={{ marginTop: '1.5rem' }}>
            <div className="pi-stats" aria-label="Analysis summary">
              <div className="pi-stat">
                <div className="pi-stat-value">{result.summary?.totalItemsParsed ?? 0}</div>
                <div className="pi-stat-label">Items Parsed</div>
              </div>
              <div className="pi-stat">
                <div className="pi-stat-value">{result.summary?.recognizedCount ?? 0}</div>
                <div className="pi-stat-label">Recognized</div>
              </div>
              <div className="pi-stat">
                <div className="pi-stat-value">{result.summary?.ambiguousCount ?? 0}</div>
                <div className="pi-stat-label">Ambiguous</div>
              </div>
              <div className="pi-stat">
                <div className="pi-stat-value">{result.summary?.unknownCount ?? 0}</div>
                <div className="pi-stat-label">Unrecognized</div>
              </div>
              <div className="pi-stat">
                <div className="pi-stat-value">N/A</div>
                <div className="pi-stat-label">No Safety Score Computed</div>
              </div>
            </div>

            {result.summary?.groupCounts && Object.keys(result.summary.groupCounts).length > 0 && (
              <div className="pi-tags" style={{ marginBottom: '1rem' }} aria-label="Ingredient groups">
                {Object.entries(result.summary.groupCounts).map(([group, count]) => (
                  <span key={group} className="pi-badge pi-badge--purple">
                    {group}: {count}
                  </span>
                ))}
              </div>
            )}

            {result.exclusionMatches?.length > 0 && (
              <div className="pi-notice-banner pi-notice-banner--error" role="alert">
                <Icon name="alert" size={18} />
                <div>
                  <strong>Exclusion Match(es) Detected:</strong>{' '}
                  {result.exclusionMatches.map((m) => `"${m.excluded}" (matched "${m.matched}")`).join(' · ')}
                </div>
              </div>
            )}

            {result.cautionHighlights?.length > 0 && (
              <div className="pi-notice-banner pi-notice-banner--warning">
                <Icon name="shield" size={18} />
                <div>
                  <strong>Caution Highlights:</strong>
                  <ul className="pi-list">
                    {result.cautionHighlights.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="pi-notice-banner">
              <Icon name="info" size={18} />
              <div>
                <strong>Important Limitations:</strong>
                <ul className="pi-list">
                  {(result.notices || []).map((n, idx) => (
                    <li key={idx}>{n}</li>
                  ))}
                </ul>
              </div>
            </div>

            {result.summary?.groupedByFunction && Object.keys(result.summary.groupedByFunction).length > 0 && (
              <div className="pi-detail-section" style={{ marginBottom: '1rem' }}>
                <h3>Grouped by Cosmetic Function</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.6rem' }}>
                  {Object.entries(result.summary.groupedByFunction).map(([fnName, members]) => (
                    <div key={fnName} className="pi-result-item">
                      <strong>{fnName} ({members.length})</strong>
                      <div className="pi-tags" style={{ marginTop: '0.35rem' }}>
                        {members.map((m) => (
                          <Link key={`${fnName}-${m.id}`} to={`/ingredients/${encodeURIComponent(m.id)}`} className="pi-badge pi-badge--info" style={{ textDecoration: 'none' }}>
                            {m.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.recognized?.length > 0 && (
              <div className="pi-detail-section">
                <h3>Recognized Ingredients ({result.recognized.length})</h3>
                <div className="pi-result-stack">
                  {result.recognized.map((ing) => {
                    const ev = EVIDENCE_LABELS[ing.evidenceLevel] || {
                      text: ing.evidenceLabel || ing.evidenceLevel || 'Reference',
                      cls: 'pi-badge--muted',
                    };
                    return (
                      <article key={ing.id} className="pi-result-item">
                        <div className="pi-result-head">
                          <div>
                            <Link to={`/ingredients/${encodeURIComponent(ing.slug || ing.id)}`} style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                              {ing.name} →
                            </Link>{' '}
                            <span className="pi-muted">(matched: {ing.matchedInput})</span>
                          </div>
                          <div className="pi-tags">
                            <span className="pi-badge pi-badge--purple">{ing.category}</span>
                            <span className={`pi-badge ${ev.cls}`}>{ev.text}</span>
                          </div>
                        </div>
                        <p style={{ margin: '0.25rem 0' }}>{ing.generalFunction}</p>
                        {ing.usageGuidance && (
                          <p className="pi-muted" style={{ margin: '0.2rem 0' }}>
                            <strong>Usage context:</strong> {ing.usageGuidance}
                          </p>
                        )}
                        {ing.precautions && (
                          <p className="pi-muted" style={{ margin: '0.2rem 0' }}>
                            <strong>Precautions:</strong> {ing.precautions}
                          </p>
                        )}
                        <p className="pi-muted" style={{ margin: '0.25rem 0 0' }}>
                          Source: {ing.sourceReference} · Reviewed: {ing.lastReviewedAt}
                        </p>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {result.ambiguous?.length > 0 && (
              <div className="pi-detail-section">
                <h3>Ambiguous Terms ({result.ambiguous.length})</h3>
                <div className="pi-result-stack">
                  {result.ambiguous.map((item, idx) => (
                    <div key={`${item.rawInput}-${idx}`} className="pi-result-item">
                      <div className="pi-result-head">
                        <strong>{item.rawInput}</strong>
                        <span className="pi-badge pi-badge--warning">Ambiguous</span>
                      </div>
                      <p style={{ margin: 0 }}>{item.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.unknown?.length > 0 && (
              <div className="pi-detail-section">
                <h3>Unrecognized Ingredients ({result.unknown.length})</h3>
                <div className="pi-tags">
                  {result.unknown.map((item, idx) => (
                    <span key={`${item.rawInput}-${idx}`} className="pi-badge pi-badge--muted" title={item.reason}>
                      {item.rawInput}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pi-save-bar">
              {isAuthenticated ? (
                <>
                  <label htmlFor="pi-save-analysis-label" className="sr-only">
                    Label for saved analysis
                  </label>
                  <input
                    id="pi-save-analysis-label"
                    type="text"
                    className="form-input"
                    value={saveLabel}
                    onChange={(e) => setSaveLabel(e.target.value)}
                    placeholder="Label to save (e.g., Hydrating Serum Label)"
                    maxLength={120}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={saving}
                    onClick={handleSave}
                  >
                    {saving ? 'Saving...' : 'Save Analysis'}
                  </button>
                </>
              ) : (
                <span>
                  Want to keep this breakdown? <Link to="/login">Sign in</Link> to save ingredient analyses to your account.
                </span>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="pi-panel" aria-labelledby="kb-heading">
        <div className="pi-section-header">
          <div>
            <h2 id="kb-heading">Ingredient Knowledge Base</h2>
            <p>Browse curated skincare and haircare ingredient entries with evidence level and review dates.</p>
          </div>
        </div>

        <div className="pi-filters">
          <div className="pi-field">
            <label htmlFor="pi-kb-search">Search Ingredient</label>
            <input
              id="pi-kb-search"
              type="search"
              className="form-input"
              value={kbQuery}
              onChange={(e) => setKbQuery(e.target.value)}
              placeholder="e.g., niacinamide, ceramides, SLS"
            />
          </div>
          <div className="pi-field">
            <label htmlFor="pi-kb-domain">Domain</label>
            <select
              id="pi-kb-domain"
              className="form-select"
              value={kbDomain}
              onChange={(e) => setKbDomain(e.target.value)}
            >
              <option value="all">All Domains</option>
              <option value="skincare">Skincare</option>
              <option value="haircare">Haircare</option>
              <option value="both">Both</option>
            </select>
          </div>
          <div className="pi-field">
            <label htmlFor="pi-kb-category">Category</label>
            <select
              id="pi-kb-category"
              className="form-select"
              value={kbCategory}
              onChange={(e) => setKbCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {kbCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {kbLoading ? (
          <p className="pi-muted">Loading ingredient knowledge base...</p>
        ) : kbItems.length === 0 ? (
          <div className="pi-empty">
            <h3>No matching ingredients</h3>
            <p>Try broadening your search term or resetting the category filter.</p>
          </div>
        ) : (
          <div className="pi-grid">
            {kbItems.map((ing) => {
              const ev = EVIDENCE_LABELS[ing.evidenceLevel] || {
                text: ing.evidenceLevel || 'Reference',
                cls: 'pi-badge--muted',
              };
              return (
                <article key={ing.id} className="pi-card">
                  <div className="pi-card-top">
                    <div>
                      <h3 className="pi-card-title">{ing.name}</h3>
                      <p className="pi-card-sub">
                        {ing.category} · {ing.domain}
                      </p>
                    </div>
                    <span className={`pi-badge ${ev.cls}`}>{ev.text}</span>
                  </div>
                  <p className="pi-card-desc">{ing.generalFunction}</p>
                  {ing.irritationConsiderations && (
                    <p className="pi-muted" style={{ margin: 0 }}>
                      <strong>Sensitivity note:</strong> {ing.irritationConsiderations}
                    </p>
                  )}
                  <p className="pi-muted" style={{ marginTop: 'auto', marginBottom: 0 }}>
                    {ing.sourceReference} · Reviewed {ing.lastReviewedAt}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default IngredientAnalyzerTab;
