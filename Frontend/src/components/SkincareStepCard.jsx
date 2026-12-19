import React from 'react';
import { Icon } from './GlowIcon.jsx';

function SkincareStepCard({
  step,
  budgetRange = 'any',
  onSelectAlternative,
  onRemoveStep,
  removing = false,
}) {
  if (!step) return null;

  const usage = step.usageGuidance || {};
  const alternatives = Array.isArray(step.alternatives) ? step.alternatives : [];
  const cautions = Array.isArray(step.cautions) ? step.cautions : [];

  return (
    <article className="plan-step-card">
      <header className="plan-step-header">
        <div className="plan-step-title-wrap">
          <span className="plan-step-order" aria-label={`Step ${step.order}`}>
            {step.order}
          </span>
          <div>
            <h3 className="plan-step-title">{step.stepName}</h3>
            <p className="plan-step-meta">
              {step.category} · {step.timeOfDay}
              {step.nonPersonalized ? ' · Non-personalized starter reference' : ''}
            </p>
          </div>
        </div>
        <div className="plan-chip-row">
          <span className={`plan-badge ${step.isCore ? 'plan-badge--core' : 'plan-badge--optional'}`}>
            {step.isCore ? 'Core step' : 'Optional'}
          </span>
          {step.selectedSuitability && (
            <span
              className={`plan-badge ${
                step.selectedSuitability === 'Good match'
                  ? 'plan-badge--ok'
                  : step.selectedSuitability === 'Insufficient information'
                    ? 'plan-badge--warn'
                    : 'plan-badge--info'
              }`}
            >
              {step.selectedSuitability}
            </span>
          )}
        </div>
      </header>

      <p className="plan-step-body">
        <strong>Purpose:</strong> {step.purpose}
      </p>
      <p className="plan-step-body">
        <strong>Why included:</strong> {step.whyRelevant}
      </p>

      <div className="plan-product-box">
        <div className="plan-product-head">
          <strong>
            {step.selectedProductUnavailable
              ? 'Previously selected product is no longer in catalog'
              : step.suggestedProductName
                ? `Suggested reference: ${step.suggestedProductName}`
                : 'No specific catalog match currently available'}
          </strong>
          {step.suggestedProductId && !step.selectedProductUnavailable && (
            <span className="plan-muted">Non-branded · Price unavailable</span>
          )}
        </div>
        {Array.isArray(step.selectedKeyIngredients) && step.selectedKeyIngredients.length > 0 && (
          <div className="plan-chip-row" aria-label="Listed key ingredients">
            {step.selectedKeyIngredients.map((ing) => (
              <span key={ing} className="badge badge-purple">
                {ing}
              </span>
            ))}
          </div>
        )}
        {budgetRange && budgetRange !== 'any' && (
          <p className="plan-muted">
            Budget preference ({budgetRange.replace('_', ' ')}): catalog entries do not include verified retail prices, so budget filtering cannot be applied.
          </p>
        )}
        {step.selectedProductUnavailable && (
          <p className="plan-muted">
            Choose an alternative below or regenerate your plan to refresh this step.
          </p>
        )}
      </div>

      <details className="plan-disclosure">
        <summary>
          <span>How to use &amp; safety precautions</span>
          <Icon name="info" size={16} />
        </summary>
        <div className="plan-disclosure-body">
          <p className="plan-step-body">
            <strong>Application order:</strong> {usage.applicationOrder || 'Follow product label instructions.'}
          </p>
          <p className="plan-step-body">
            <strong>Application area:</strong> {usage.applicationArea || 'Follow product label instructions.'}
          </p>
          <p className="plan-step-body">
            <strong>Frequency:</strong> {usage.frequency || 'Follow product label directions.'}
          </p>
          <p className="plan-step-body">
            <strong>Recommended amount:</strong> {usage.recommendedAmount || usage.recommendedAmountNote || 'Follow the amount printed on the product label.'}
          </p>
          <p className="plan-step-body">
            <strong>{usage.generalGuidanceLabel || 'General educational guidance'}:</strong> {usage.generalGuidance}
          </p>
          <p className="plan-step-body">
            <strong>Catalog / manufacturer instructions:</strong>{' '}
            {usage.manufacturerInstructionsAvailable
              ? usage.manufacturerInstructions
              : usage.manufacturerInstructionsNote}
          </p>
          {usage.manufacturerInstructionsAvailable && (
            <p className="plan-muted">{usage.manufacturerInstructionsNote}</p>
          )}
          <p className="plan-step-body">
            <strong>Patch-test guidance:</strong> {usage.patchTestGuidance}
          </p>
          {(cautions.length > 0 || (Array.isArray(usage.precautions) && usage.precautions.length > 0)) && (
            <div>
              <strong className="plan-stat-label">Precautions</strong>
              <ul className="plan-inline-list">
                {[...new Set([...cautions, ...(usage.precautions || [])])].map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </details>

      {alternatives.length > 0 && (
        <details className="plan-disclosure">
          <summary>
            <span>Explore alternatives ({alternatives.length})</span>
            <Icon name="sparkle" size={16} />
          </summary>
          <div className="plan-disclosure-body">
            <div className="plan-alt-list">
              {alternatives.map((alt) => (
                <div key={alt.productId} className="plan-alt-item">
                  <div>
                    <strong>{alt.productName}</strong>
                    <p className="plan-muted">{alt.differenceNote}</p>
                    <p className="plan-muted">
                      Price: not available in catalog · Suitability: {alt.suitability || 'See details'}
                    </p>
                  </div>
                  {onSelectAlternative && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onSelectAlternative(step.timeOfDay, step.stepId, alt)}
                    >
                      Use option
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </details>
      )}

      {!step.isCore && onRemoveStep && (
        <div className="plan-step-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={removing}
            onClick={() => onRemoveStep(step.stepId, step.timeOfDay)}
          >
            {removing ? 'Removing…' : 'Remove optional step'}
          </button>
        </div>
      )}
    </article>
  );
}

export default SkincareStepCard;
