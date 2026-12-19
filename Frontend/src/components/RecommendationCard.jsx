import React from 'react';
import './RecommendationCard.css';

function getSuitabilityStyle(suitability) {
  if (suitability === 'Good match') return 'rec-badge--good';
  if (suitability === 'Possible match') return 'rec-badge--possible';
  if (suitability === 'Insufficient information') return 'rec-badge--insufficient';
  return 'rec-badge--excluded';
}

function getCardTone(suitability) {
  if (suitability === 'Insufficient information') return 'rec-card--insufficient';
  if (suitability && suitability.startsWith('Not recommended')) return 'rec-card--excluded';
  return '';
}

function RecommendationCard({ evaluation, onViewDetails, onAddToRoutine, isAdding = false }) {
  if (!evaluation || !evaluation.product) return null;

  const { product, suitability, explanation = {} } = evaluation;
  const concernsAddressed = Array.isArray(explanation.concernsAddressed)
    ? explanation.concernsAddressed
    : [];
  const reasons = Array.isArray(explanation.reasons) ? explanation.reasons : [];
  const influencedBy = Array.isArray(explanation.influencedBy) ? explanation.influencedBy : [];
  const exclusionConflicts = Array.isArray(explanation.exclusionConflicts)
    ? explanation.exclusionConflicts
    : [];
  const precautions = Array.isArray(explanation.precautions) ? explanation.precautions : [];
  const limitations = Array.isArray(explanation.limitations) ? explanation.limitations : [];
  const missingInformation = Array.isArray(explanation.missingInformation)
    ? explanation.missingInformation
    : [];

  return (
    <article className={`rec-card ${getCardTone(suitability)}`}>
      <header className="rec-card-header">
        <div>
          <h3 className="rec-card-title">{product.productName}</h3>
          <p className="rec-card-meta">
            {product.productType || 'Skincare'} · {product.routine || 'Routine timing not specified'} · Non-branded formulation
          </p>
        </div>
        <span className={`rec-badge ${getSuitabilityStyle(suitability)}`}>{suitability}</span>
      </header>

      {concernsAddressed.length > 0 && (
        <div className="rec-chip-row" aria-label="Concerns addressed and data origin">
          {concernsAddressed.map((entry) => (
            <span
              key={`${entry.concern}-${entry.source}`}
              className={`rec-badge ${entry.source === 'ai_estimated' ? 'rec-badge--ai' : 'rec-badge--user'}`}
            >
              {entry.label}
            </span>
          ))}
        </div>
      )}

      {exclusionConflicts.length > 0 && (
        <div className="rec-conflict-box" role="alert">
          <strong>Preference / Exclusion Conflict</strong>
          <ul className="rec-list" style={{ marginTop: '0.35rem', color: 'inherit' }}>
            {exclusionConflicts.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {reasons.length > 0 && (
        <div>
          <p className="rec-section-label">Why this suitability was assigned</p>
          <ul className="rec-list">
            {reasons.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {influencedBy.length > 0 && (
        <div>
          <p className="rec-section-label">Profile inputs used</p>
          <p className="rec-note">{influencedBy.join(' · ')}</p>
        </div>
      )}

      {Array.isArray(product.keyIngredients) && product.keyIngredients.length > 0 ? (
        <div className="rec-chip-row" aria-label="Catalog-listed key ingredients">
          {product.keyIngredients.map((ing) => (
            <span key={ing} className="badge badge-purple">
              {ing}
            </span>
          ))}
        </div>
      ) : product.isCompleteRoutine ? (
        <p className="rec-note">
          Multi-step routine outline (individual ingredient lists are not itemized).
        </p>
      ) : (
        <p className="rec-note">Key ingredient list is unavailable for this entry.</p>
      )}

      {precautions.length > 0 && (
        <div>
          <p className="rec-section-label">Usage precautions</p>
          <ul className="rec-list">
            {precautions.slice(0, 3).map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {(limitations.length > 0 || missingInformation.length > 0) && (
        <details className="rec-details-toggle">
          <summary>Limitations &amp; unavailable catalog data</summary>
          <ul className="rec-list">
            {limitations.map((item, idx) => (
              <li key={`lim-${idx}`}>{item}</li>
            ))}
            {missingInformation.map((item, idx) => (
              <li key={`miss-${idx}`}>{item}</li>
            ))}
          </ul>
        </details>
      )}

      <p className="rec-note">
        Brand, price, retail availability, external links, and ingredient concentrations are not provided by this non-branded catalog.
      </p>

      {(onViewDetails || onAddToRoutine) && (
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {onViewDetails && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onViewDetails(product)}>
              View Details
            </button>
          )}
          {onAddToRoutine && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={isAdding || suitability?.startsWith('Not recommended')}
              onClick={() => onAddToRoutine(product)}
            >
              {isAdding ? 'Adding…' : '+ Add to Routine'}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default RecommendationCard;
