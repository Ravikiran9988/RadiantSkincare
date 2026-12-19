import React, { useEffect, useState } from 'react';
import { Icon } from '../GlowIcon.jsx';
import {
  checkPICompatibility,
  getPICompatibilityRules,
} from '../../services/api.js';

const QUICK_PICKS = [
  'Niacinamide',
  'Hyaluronic Acid',
  'Ceramides',
  'Vitamin C',
  'Salicylic Acid',
  'Glycolic Acid',
  'Retinol',
  'Benzoyl Peroxide',
  'Azelaic Acid',
  'Panthenol',
  'Dimethicone',
  'Sodium Lauryl Sulfate',
];

function badgeForClassification(cls) {
  if (cls === 'Generally compatible') return 'pi-badge--success';
  if (cls === 'Use with care') return 'pi-badge--warning';
  if (cls === 'Potential irritation concern') return 'pi-badge--error';
  return 'pi-badge--muted';
}

function CompatibilityCheckerTab() {
  const [selected, setSelected] = useState(['Niacinamide', 'Hyaluronic Acid']);
  const [inputText, setInputText] = useState('');
  const [isSensitive, setIsSensitive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [rules, setRules] = useState([]);
  const [showRules, setShowRules] = useState(false);

  useEffect(() => {
    let active = true;
    getPICompatibilityRules()
      .then(({ data }) => {
        if (active) setRules(data?.rules || []);
      })
      .catch(() => {
        if (active) setRules([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const togglePick = (name) => {
    setError('');
    setSelected((prev) => {
      if (prev.includes(name)) return prev.filter((item) => item !== name);
      if (prev.length >= 12) {
        setError('You can check up to 12 ingredients at a time.');
        return prev;
      }
      return [...prev, name];
    });
  };

  const addCustom = () => {
    const tokens = inputText
      .split(/[,\n;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;
    setSelected((prev) => {
      const merged = [...prev];
      for (const tok of tokens) {
        if (!merged.some((x) => x.toLowerCase() === tok.toLowerCase()) && merged.length < 12) {
          merged.push(tok);
        }
      }
      return merged;
    });
    setInputText('');
  };

  const handleCheck = async () => {
    setError('');
    if (selected.length < 2) {
      setError('Select or add at least 2 ingredients to evaluate compatibility.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await checkPICompatibility({
        ingredients: selected,
        isSensitive,
      });
      setResult(data?.compatibility || null);
    } catch (err) {
      setResult(null);
      setError(err.response?.data?.message || 'Unable to check compatibility right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <section className="pi-panel" aria-labelledby="compat-heading">
        <div className="pi-section-header">
          <div>
            <h2 id="compat-heading">Ingredient Compatibility Checker</h2>
            <p>
              Evaluate 2–12 cosmetic ingredients using transparent, educational pairing rules. Tolerance always
              depends on formulation pH, concentration, frequency, and your individual skin or scalp.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowRules((v) => !v)}
            aria-expanded={showRules}
          >
            {showRules ? 'Hide Rule Library' : `View All Rules (${rules.length})`}
          </button>
        </div>

        <div className="pi-field" style={{ marginBottom: '0.9rem' }}>
          <span className="pi-muted" style={{ fontWeight: 600 }}>Quick-select common ingredients:</span>
          <div className="pi-chip-row">
            {QUICK_PICKS.map((name) => (
              <button
                key={name}
                type="button"
                className="chip"
                aria-pressed={selected.includes(name)}
                onClick={() => togglePick(name)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="pi-field-row">
          <label htmlFor="pi-compat-custom" className="sr-only">
            Add custom ingredients
          </label>
          <input
            id="pi-compat-custom"
            type="text"
            className="form-input"
            style={{ flex: 1, minWidth: '220px' }}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustom();
              }
            }}
            placeholder="Add other ingredient(s), e.g., Glycolic Acid, Ferulic Acid"
          />
          <button type="button" className="btn btn-secondary btn-sm" onClick={addCustom}>
            Add
          </button>
        </div>

        <div className="pi-field" style={{ marginBottom: '1rem' }}>
          <span className="pi-muted" style={{ fontWeight: 600 }}>
            Selected ({selected.length}/12):
          </span>
          {selected.length === 0 ? (
            <span className="pi-muted">No ingredients selected yet.</span>
          ) : (
            <div className="pi-tags">
              {selected.map((name) => (
                <button
                  key={name}
                  type="button"
                  className="pi-badge pi-badge--purple"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelected((prev) => prev.filter((item) => item !== name))}
                  aria-label={`Remove ${name}`}
                >
                  {name} ×
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pi-field-row">
          <label className="pi-check">
            <input
              type="checkbox"
              checked={isSensitive}
              onChange={(e) => setIsSensitive(e.target.checked)}
            />
            Apply extra sensitivity cautions
          </label>
          <button type="button" className="btn btn-primary" disabled={loading} onClick={handleCheck}>
            <Icon name="shield" size={16} />
            {loading ? 'Checking...' : 'Check Compatibility'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSelected([]);
              setResult(null);
              setError('');
            }}
          >
            Clear Selection
          </button>
        </div>

        {error && (
          <div className="pi-notice-banner pi-notice-banner--error" role="alert">
            <Icon name="alert" size={18} />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div style={{ marginTop: '1.25rem' }}>
            <div className="pi-result-item" style={{ marginBottom: '1rem' }}>
              <div className="pi-result-head">
                <strong>Overall Summary</strong>
                <span className={`pi-badge ${badgeForClassification(result.overallSummary)}`}>
                  {result.overallSummary}
                </span>
              </div>
              <p className="pi-muted" style={{ margin: 0 }}>{result.disclaimer}</p>
            </div>

            {result.sensitivityAlerts?.length > 0 && (
              <div className="pi-notice-banner pi-notice-banner--error" role="alert">
                <Icon name="alert" size={18} />
                <div>
                  <strong>Profile Sensitivity Alerts:</strong>
                  <ul className="pi-list">
                    {result.sensitivityAlerts.map((a, idx) => (
                      <li key={idx}>{a}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {result.unresolvedIngredients?.length > 0 && (
              <div className="pi-notice-banner pi-notice-banner--warning">
                <Icon name="info" size={18} />
                <div>
                  <strong>Could not evaluate:</strong>{' '}
                  {result.unresolvedIngredients.map((u) => `${u.rawInput} (${u.status})`).join(', ')}
                </div>
              </div>
            )}

            <div className="pi-result-stack">
              {(result.pairResults || []).map((pair, idx) => (
                <article key={`${pair.ingredients?.join('-')}-${idx}`} className="pi-result-item">
                  <div className="pi-result-head">
                    <strong>{pair.ingredients?.join(' + ')}</strong>
                    <span className={`pi-badge ${badgeForClassification(pair.classification)}`}>
                      {pair.classification}
                    </span>
                  </div>
                  <p style={{ margin: '0.25rem 0' }}>{pair.explanation}</p>
                  {pair.usageGuidance && (
                    <p className="pi-muted" style={{ margin: '0.2rem 0' }}>
                      <strong>Usage guidance:</strong> {pair.usageGuidance}
                    </p>
                  )}
                  {pair.precautions?.length > 0 && (
                    <p className="pi-muted" style={{ margin: '0.2rem 0' }}>
                      <strong>Precautions:</strong> {pair.precautions.join(' · ')}
                    </p>
                  )}
                  <p className="pi-muted" style={{ margin: '0.25rem 0 0' }}>
                    Evidence: {pair.evidenceLevel} · Source: {pair.sourceReference} · Reviewed: {pair.lastReviewedAt}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {showRules && (
        <section className="pi-panel" aria-labelledby="compat-rules-heading">
          <h2 id="compat-rules-heading" style={{ marginTop: 0 }}>Curated Compatibility Rule Library</h2>
          <div className="pi-result-stack">
            {rules.map((rule) => (
              <article key={rule.id} className="pi-result-item">
                <div className="pi-result-head">
                  <strong>{(rule.ingredientNames || rule.pair).join(' + ')}</strong>
                  <span className={`pi-badge ${badgeForClassification(rule.classification)}`}>
                    {rule.classification}
                  </span>
                </div>
                <p style={{ margin: '0.25rem 0' }}>{rule.explanation}</p>
                <p className="pi-muted" style={{ margin: 0 }}>
                  {rule.sourceReference} · Evidence: {rule.evidenceLevel} · Reviewed: {rule.lastReviewedAt}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default CompatibilityCheckerTab;
