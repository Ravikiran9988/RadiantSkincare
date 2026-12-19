import React from 'react';

function getBadgeClass(suitability) {
  if (suitability === 'Good match') return 'hair-badge--good';
  if (suitability === 'Possible match') return 'hair-badge--possible';
  if (suitability === 'Insufficient information') return 'hair-badge--insufficient';
  return 'hair-badge--excluded';
}

function HairRecommendationCard({ recommendation }) {
  if (!recommendation) return null;
  const isExcluded = String(recommendation.suitability || '').startsWith('Not recommended');
  const title = recommendation.productName || recommendation.category;

  return (
    <article className={`hair-card ${isExcluded ? 'hair-card--excluded' : ''}`}>
      <header className="hair-card-head">
        <div>
          <h3 className="hair-card-title">{title}</h3>
          <p className="hair-muted">
            {recommendation.type === 'product_match'
              ? `${recommendation.category} · Product reference`
              : 'Category-level educational guidance (no catalog product entries yet)'}
          </p>
        </div>
        <span className={`hair-badge ${getBadgeClass(recommendation.suitability)}`}>
          {recommendation.suitability}
        </span>
      </header>

      {recommendation.purpose && (
        <p className="hair-body">
          <strong>Purpose:</strong> {recommendation.purpose}
        </p>
      )}

      <p className="hair-body">
        <strong>Why relevant:</strong> {recommendation.whyRelevant}
      </p>

      {Array.isArray(recommendation.influencedBy) && recommendation.influencedBy.length > 0 && (
        <div className="hair-chip-row" aria-label="Hair profile attributes used">
          {recommendation.influencedBy.map((item) => (
            <span key={item} className="badge badge-purple">
              {item}
            </span>
          ))}
        </div>
      )}

      {Array.isArray(recommendation.concernsAddressed) && recommendation.concernsAddressed.length > 0 && (
        <p className="hair-muted">
          <strong>Concerns addressed:</strong> {recommendation.concernsAddressed.join(', ')}
        </p>
      )}

      {recommendation.usageBasics && (
        <p className="hair-body">
          <strong>General use:</strong> {recommendation.usageBasics}
        </p>
      )}

      {Array.isArray(recommendation.usagePrecautions) && recommendation.usagePrecautions.length > 0 && (
        <details className="hair-disclosure">
          <summary>Precautions, missing data &amp; alternatives</summary>
          <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.5rem' }}>
            <ul className="hair-list">
              {recommendation.usagePrecautions.map((item, idx) => (
                <li key={`p-${idx}`}>{item}</li>
              ))}
            </ul>
            {Array.isArray(recommendation.missingInformation) && recommendation.missingInformation.length > 0 && (
              <ul className="hair-list">
                {recommendation.missingInformation.map((item, idx) => (
                  <li key={`m-${idx}`}>{item}</li>
                ))}
              </ul>
            )}
            {recommendation.alternativeGuidance && (
              <p className="hair-muted">
                <strong>Alternative note:</strong> {recommendation.alternativeGuidance}
              </p>
            )}
          </div>
        </details>
      )}
    </article>
  );
}

export default HairRecommendationCard;
