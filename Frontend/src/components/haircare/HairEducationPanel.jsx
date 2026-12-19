import React, { useState } from 'react';

function HairEducationPanel({ education }) {
  const [topic, setTopic] = useState('types');

  if (!education?.guides) return null;
  const { hairTypes, porosities, scalpTypes, concerns, scalpEducation, ingredientGroups } = education.guides;

  return (
    <section className="card" aria-labelledby="hair-edu-title">
      <div className="card-header">
        <div>
          <h2 id="hair-edu-title" className="card-title">
            Haircare Education Hub
          </h2>
          <p className="card-subtitle">
            Public, non-medical educational guides on hair types, porosity, scalp comfort, cosmetic concerns, and ingredient roles.
          </p>
        </div>
      </div>

      <div className="hair-tabs" style={{ marginBottom: '1rem' }}>
        {[
          { id: 'types', label: 'Hair Types & Porosity' },
          { id: 'scalp', label: 'Scalp Care' },
          { id: 'concerns', label: 'Hair Concerns' },
          { id: 'ingredients', label: 'Ingredient Functions' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className="chip"
            aria-pressed={topic === tab.id}
            onClick={() => setTopic(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {topic === 'types' && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="hair-grid-2">
            {Object.values(hairTypes).map((entry) => (
              <article key={entry.key} className="hair-edu-card">
                <h3 className="hair-card-title">{entry.label}</h3>
                <p className="hair-body">{entry.summary}</p>
                {Array.isArray(entry.subcategories) && entry.subcategories.length > 0 && (
                  <ul className="hair-list">
                    {entry.subcategories.map((sub) => (
                      <li key={sub.code}><strong>{sub.code}:</strong> {sub.description}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>

          <h3 className="hair-card-title">Hair Porosity</h3>
          <div className="hair-grid-2">
            {Object.values(porosities).map((entry) => (
              <article key={entry.key} className="hair-edu-card">
                <h4 className="hair-card-title">{entry.label}</h4>
                <p className="hair-body">{entry.summary}</p>
                <p className="hair-muted">{entry.disclaimer}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {topic === 'scalp' && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="hair-grid-2">
            {Object.values(scalpTypes).map((entry) => (
              <article key={entry.key} className="hair-edu-card">
                <h3 className="hair-card-title">{entry.label}</h3>
                <p className="hair-body">{entry.summary}</p>
              </article>
            ))}
          </div>
          <h3 className="hair-card-title">Scalp-Care Guides</h3>
          <div className="hair-grid-2">
            {scalpEducation.map((entry) => (
              <article
                key={entry.id}
                className="hair-edu-card"
                style={entry.isNonDiagnosticNotice ? { borderColor: 'var(--color-warning-border)', background: 'var(--color-warning-bg)' } : undefined}
              >
                <h4 className="hair-card-title">{entry.title}</h4>
                <p className="hair-body">{entry.summary}</p>
                <p className="hair-muted">{entry.details}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {topic === 'concerns' && (
        <div className="hair-grid-2">
          {Object.values(concerns).map((entry) => (
            <details key={entry.key} className="hair-edu-card">
              <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--color-heading)' }}>
                {entry.displayName}
              </summary>
              <p className="hair-body" style={{ marginTop: '0.5rem' }}>{entry.description}</p>
              <p className="hair-muted"><strong>Common non-medical factors:</strong> {entry.contributingFactors.join(', ')}</p>
              <ul className="hair-list">
                {entry.careGuidance.map((tip, idx) => <li key={idx}>{tip}</li>)}
              </ul>
              <p className="hair-muted"><strong>Relevant categories:</strong> {entry.relevantCategories.join(', ')}</p>
              <p className="hair-muted"><strong>Limitations:</strong> {entry.limitations.join(' ')}</p>
            </details>
          ))}
        </div>
      )}

      {topic === 'ingredients' && (
        <div className="hair-grid-2">
          {ingredientGroups.map((entry) => (
            <article key={entry.id} className="hair-edu-card">
              <h3 className="hair-card-title">{entry.name}</h3>
              <p className="hair-muted">{entry.examples}</p>
              <p className="hair-body">{entry.cosmeticFunction}</p>
              <p className="hair-muted">{entry.considerations}</p>
              <p className="hair-muted">{entry.notUniversal}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default HairEducationPanel;
