import React from 'react';
import RecommendationCard from './RecommendationCard.jsx';
import './RecommendationCard.css';

function RecommendationSummaryPanel({
  data,
  loading = false,
  error = '',
  onRetry,
  onViewDetails,
  onAddToRoutine,
  addingId = null,
}) {
  if (loading) {
    return (
      <div className="card" aria-busy="true" aria-live="polite">
        <p style={{ margin: 0 }}>Evaluating your skin profile against catalog formulation rules…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rec-conflict-box" role="alert">
        <p style={{ margin: '0 0 0.5rem' }}>{error}</p>
        {onRetry && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    );
  }

  if (!data) return null;

  const {
    profileSummary = {},
    layers = {},
    conflicts = [],
    dataNotices = [],
    recommendations = [],
    insufficientInformation = [],
    excludedRecommendations = [],
    emptyReason = null,
    fallbackEssentials = [],
    educationalGuidance = {},
  } = data;

  const userReported = layers.userReported || {};
  const aiEstimated = layers.aiEstimated || {};

  return (
    <section className="rec-panel" aria-label="Personalized recommendation summary">
      <div className="rec-summary-bar">
        <p className="rec-section-label">Active recommendation inputs</p>
        <div className="rec-chip-row">
          <span className={`rec-badge ${profileSummary.effectiveSkinTypeOrigin === 'ai_estimated' ? 'rec-badge--ai' : 'rec-badge--user'}`}>
            Skin type: {profileSummary.effectiveSkinType || 'Uncertain'} (
            {profileSummary.effectiveSkinTypeOrigin === 'ai_estimated'
              ? 'AI-estimated'
              : profileSummary.effectiveSkinTypeOrigin === 'unknown'
                ? 'Not set'
                : 'User-confirmed'}
            )
          </span>
          {(userReported.concerns || []).map((concern) => (
            <span key={`u-${concern}`} className="rec-badge rec-badge--user">
              User-reported: {concern}
            </span>
          ))}
          {(aiEstimated.possibleConcerns || [])
            .filter((entry) => entry.usedForMatching)
            .map((entry, idx) => (
              <span key={`ai-${idx}`} className="rec-badge rec-badge--ai">
                {entry.label}
              </span>
            ))}
          <span className="rec-badge rec-badge--possible">
            Rule-based · No LLM required
          </span>
        </div>
      </div>

      {conflicts.length > 0 && (
        <div className="rec-conflict-box" role="alert">
          <strong>Profile &amp; estimate differences</strong>
          <ul className="rec-list" style={{ marginTop: '0.35rem', color: 'inherit' }}>
            {conflicts.map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {dataNotices.length > 0 && (
        <div className="rec-notice-box" role="status">
          <ul className="rec-list" style={{ color: 'inherit' }}>
            {dataNotices.map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {recommendations.length > 0 ? (
        <div className="rec-panel-grid">
          {recommendations.map((entry) => (
            <RecommendationCard
              key={entry.product.productId}
              evaluation={entry}
              onViewDetails={onViewDetails}
              onAddToRoutine={onAddToRoutine}
              isAdding={addingId === entry.product.productId}
            />
          ))}
        </div>
      ) : (
        <div className="card">
          <h3 className="rec-card-title" style={{ marginBottom: '0.35rem' }}>
            No tailored matches available right now
          </h3>
          <p className="rec-note" style={{ fontSize: '0.92rem' }}>
            {emptyReason || 'Try updating your skin profile or broadening your filters.'}
          </p>
          {fallbackEssentials.length > 0 && (
            <div style={{ marginTop: '0.75rem' }}>
              <p className="rec-section-label">General beginner references (not personalized)</p>
              <ul className="rec-list">
                {fallbackEssentials.map((item) => (
                  <li key={item.productId}>
                    <strong>{item.productName}</strong> ({item.productType} · {item.routine}): {item.description}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {insufficientInformation.length > 0 && (
        <details className="rec-details-toggle card">
          <summary>
            Insufficient information ({insufficientInformation.length}) — suitability could not be verified
          </summary>
          <div className="rec-panel-grid" style={{ marginTop: '0.75rem' }}>
            {insufficientInformation.map((entry) => (
              <RecommendationCard key={`ins-${entry.product.productId}`} evaluation={entry} />
            ))}
          </div>
        </details>
      )}

      {excludedRecommendations.length > 0 && (
        <details className="rec-details-toggle card">
          <summary>
            Not recommended based on known preferences or exclusions ({excludedRecommendations.length})
          </summary>
          <div className="rec-panel-grid" style={{ marginTop: '0.75rem' }}>
            {excludedRecommendations.map((entry) => (
              <RecommendationCard key={`exc-${entry.product.productId}`} evaluation={entry} />
            ))}
          </div>
        </details>
      )}

      {educationalGuidance?.disclaimer && (
        <p className="rec-note">{educationalGuidance.disclaimer}</p>
      )}
    </section>
  );
}

export default RecommendationSummaryPanel;
