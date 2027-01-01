import React from 'react';
import { Link } from 'react-router-dom';

function formatLabel(value) {
  return String(value || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function FeaturedTipsPair({ skincareTip, haircareTip, dateKey, isAuthenticated, onSave, onComplete }) {
  const cards = [
    { label: 'Skincare Tip of the Day', badgeCls: 'rh-badge--purple', item: skincareTip },
    { label: 'Haircare Tip of the Day', badgeCls: 'rh-badge--info', item: haircareTip },
  ].filter((c) => c.item);

  if (cards.length === 0) return null;

  return (
    <section className="rh-panel" aria-label="Featured tips of the day">
      <div className="rh-header" style={{ marginBottom: '0.75rem' }}>
        <div>
          <h2 style={{ margin: 0 }}>Featured Tips of the Day</h2>
          <p className="rh-muted" style={{ margin: '0.15rem 0 0' }}>
            Consistent daily rotation{dateKey ? ` · ${dateKey}` : ''} — never randomized on refresh.
          </p>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1rem' }}>
        {cards.map(({ label, badgeCls, item }) => (
          <article key={item.contentId} className="rh-card" style={{ display: 'grid', gap: '0.5rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
              <span className={`rh-badge ${badgeCls}`}>{label}</span>
              <span className="rh-badge rh-badge--muted">{item.readingMinutes || 1} min</span>
              {item.isCompletedTip && <span className="rh-badge rh-badge--success">Completed</span>}
            </div>
            <h3 style={{ margin: 0 }}>{item.title}</h3>
            <p className="rh-muted" style={{ margin: 0 }}>{item.summary}</p>
            {item.actionPrompt && (
              <div style={{ fontSize: '0.84rem', color: 'var(--color-primary)', fontWeight: 500 }}>
                Try today: {item.actionPrompt}
              </div>
            )}
            <div className="rh-actions" style={{ marginTop: 'auto' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onSave('tip', item.contentId, item.title, item.category, item.domain)}
              >
                {item.isSaved ? 'Saved' : 'Save Tip'}
              </button>
              {isAuthenticated && !item.isCompletedTip && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onComplete(item.contentId)}
                >
                  Mark Done
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function DailyTipsPanel({
  tips,
  domainFilter,
  onDomainChange,
  isAuthenticated,
  onOpenArticle,
  onSave,
  onComplete,
}) {
  const filters = [
    { id: 'all', label: 'All Tips' },
    { id: 'skincare', label: 'Skincare Tips' },
    { id: 'haircare', label: 'Haircare Tips' },
    { id: 'ingredients', label: 'Ingredient Tips' },
    { id: 'self_care', label: 'Daily Beauty Habits' },
  ];

  return (
    <section className="rh-panel" aria-label="Daily Tips Library">
      <div className="rh-header">
        <div>
          <h2 style={{ margin: 0 }}>Daily Tips Library ({tips.length})</h2>
          <p className="rh-muted">Practical, reviewed, non-medical cosmetic habits across skincare, haircare, ingredients, and everyday care.</p>
        </div>
      </div>
      <div className="filter-chips" style={{ marginBottom: '1rem' }}>
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            className="chip"
            aria-pressed={domainFilter === f.id}
            onClick={() => onDomainChange(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {tips.length === 0 ? (
        <div className="rh-empty">
          <p className="rh-muted">No tips found for this category yet.</p>
        </div>
      ) : (
        <div className="rh-grid">
          {tips.map((tip) => (
            <article key={tip.contentId} className="rh-card">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center', marginBottom: '0.25rem' }}>
                <span className="rh-badge rh-badge--purple">{formatLabel(tip.category)}</span>
                <span className="rh-badge rh-badge--muted">{tip.readingMinutes || 1} min</span>
                {tip.isCompletedTip && <span className="rh-badge rh-badge--success">Done</span>}
              </div>
              <h3 style={{ margin: '0.2rem 0' }}>{tip.title}</h3>
              <p className="rh-muted" style={{ margin: 0 }}>{tip.summary}</p>
              {tip.actionPrompt && (
                <div style={{ fontSize: '0.82rem', color: 'var(--color-primary)' }}>
                  Habit: {tip.actionPrompt}
                </div>
              )}
              {Array.isArray(tip.relatedIngredients) && tip.relatedIngredients.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {tip.relatedIngredients.slice(0, 2).map((ingId) => (
                    <Link
                      key={ingId}
                      to={`/ingredients/${encodeURIComponent(ingId)}`}
                      className="rh-badge rh-badge--info"
                      style={{ textDecoration: 'none' }}
                    >
                      {formatLabel(ingId.replace(/-/g, ' '))}
                    </Link>
                  ))}
                </div>
              )}
              <div className="rh-actions" style={{ marginTop: 'auto' }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenArticle(tip)}>
                  Read
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onSave('tip', tip.contentId, tip.title, tip.category, tip.domain)}
                >
                  {tip.isSaved ? 'Saved' : 'Save'}
                </button>
                {isAuthenticated && !tip.isCompletedTip && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onComplete(tip.contentId)}
                  >
                    Done
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function EditorialCollectionsPanel({ collections, onOpenContentId }) {
  return (
    <section className="rh-panel" aria-label="Editorial collections">
      <div className="rh-header">
        <div>
          <h2 style={{ margin: 0 }}>Editorial Collections ({collections.length})</h2>
          <p className="rh-muted">Curated pathways linking published tips and guides across RadiantSkincare.</p>
        </div>
      </div>
      {collections.length === 0 ? (
        <div className="rh-empty">
          <p className="rh-muted">Collections will appear once articles are published.</p>
        </div>
      ) : (
        <div className="rh-grid">
          {collections.map((col) => (
            <article key={col.collectionId} className="rh-card" style={{ display: 'grid', gap: '0.6rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                <span className="rh-badge rh-badge--purple">{col.badge}</span>
                <span className="rh-badge rh-badge--muted">{col.itemCount} items</span>
              </div>
              <h3 style={{ margin: 0 }}>{col.title}</h3>
              <p className="rh-muted" style={{ margin: 0 }}>{col.description}</p>
              <ul style={{ margin: '0.2rem 0 0', paddingLeft: '1.1rem', display: 'grid', gap: '0.3rem' }}>
                {col.items.map((item) => (
                  <li key={item.contentId} style={{ fontSize: '0.86rem' }}>
                    <button
                      type="button"
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        color: 'var(--color-primary)',
                        textAlign: 'left',
                        cursor: 'pointer',
                        textDecoration: 'underline',
                      }}
                      onClick={() => onOpenContentId(item.contentId)}
                    >
                      {item.title}
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
