import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCompleteRoutineIntelligence } from '../../services/api.js';

function CompleteRoutineAnalyzerCard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getCompleteRoutineIntelligence();
      setData(res.data || null);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to run complete routine intelligence right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const audit = data?.audit || null;
  const adherence = data?.adherence || null;

  return (
    <section className="rh-panel" aria-labelledby="complete-routine-intel-title" style={{ marginTop: '1.1rem', display: 'grid', gap: '0.9rem' }}>
      <div className="rh-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 id="complete-routine-intel-title" style={{ margin: 0 }}>Complete AM &amp; PM Routine Intelligence</h2>
          <p className="rh-muted" style={{ margin: '0.2rem 0 0' }}>
            Checks all active routines together for gaps, repeated ingredients, active overlap, and saved exclusions.
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={load} disabled={loading}>
          {loading ? 'Analyzing…' : 'Refresh Analysis'}
        </button>
      </div>

      {error && (
        <div className="rh-notice rh-notice--error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={load}>Retry</button>
        </div>
      )}

      {!loading && !error && audit && (
        <>
          <div className="rh-stats">
            <div className="rh-stat">
              <div className="rh-stat-val">{audit.activeRoutineCount ?? 0}</div>
              <div className="rh-stat-label">Active Routines</div>
            </div>
            <div className="rh-stat">
              <div className="rh-stat-val">{audit.ingredientsInspected ?? 0}</div>
              <div className="rh-stat-label">Key Ingredients</div>
            </div>
            <div className="rh-stat">
              <div className="rh-stat-val">
                {typeof adherence?.last7Days?.adherencePct === 'number' ? `${adherence.last7Days.adherencePct}%` : '—'}
              </div>
              <div className="rh-stat-label">7-Day Adherence</div>
            </div>
            <div className="rh-stat">
              <div className="rh-stat-val">{adherence?.streakDays ?? 0}d</div>
              <div className="rh-stat-label">Current Streak</div>
            </div>
          </div>

          {audit.layeringNotes?.length > 0 && (
            <div className="rh-stack">
              {audit.layeringNotes.map((note, idx) => (
                <div key={idx} className="rh-notice" style={{ marginBottom: 0 }}>
                  <span>{note}</span>
                </div>
              ))}
            </div>
          )}

          {(audit.skincareGaps?.length > 0 || audit.haircareGaps?.length > 0) && (
            <div className="rh-card">
              <h3 style={{ marginTop: 0 }}>Potential Routine Gaps</h3>
              <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.7 }}>
                {[...(audit.skincareGaps || []), ...(audit.haircareGaps || [])].map((g) => (
                  <li key={g.key}>
                    <strong>{g.label}:</strong> {g.guidance}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {audit.duplicateIngredients?.length > 0 && (
            <div className="rh-card">
              <h3 style={{ marginTop: 0 }}>Ingredients Appearing in Multiple Steps ({audit.duplicateIngredients.length})</h3>
              <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.7 }}>
                {audit.duplicateIngredients.map((d) => (
                  <li key={d.ingredient}>
                    <strong>{d.ingredient}</strong> ({d.count} steps): {d.steps.map((s) => s.title).join(', ')}.{' '}
                    <span className="rh-muted">{d.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {audit.duplicateCategories?.length > 0 && (
            <div className="rh-card">
              <h3 style={{ marginTop: 0 }}>Repeated Categories in Same Time Slot ({audit.duplicateCategories.length})</h3>
              <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.7 }}>
                {audit.duplicateCategories.map((c, idx) => (
                  <li key={idx}>
                    <strong>{c.category}</strong> ({c.timeOfDay}): {c.steps.join(', ')}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {audit.exclusionAlerts?.length > 0 && (
            <div className="rh-notice rh-notice--error" role="status">
              <div>
                <strong>Matches your saved avoid/sensitivity preferences:</strong>{' '}
                {audit.exclusionAlerts.map((a) => `${a.stepTitle} (${a.matched})`).join('; ')}.{' '}
                <Link to="/ingredients">Manage preferences →</Link>
              </div>
            </div>
          )}

          {audit.compatibilityWarnings?.length > 0 && (
            <div className="rh-card">
              <h3 style={{ marginTop: 0 }}>Compatibility Notes ({audit.compatibilityWarnings.length})</h3>
              <div className="rh-stack">
                {audit.compatibilityWarnings.map((w, idx) => (
                  <div key={idx} className="ui-subtile" style={{ padding: '0.75rem 0.9rem' }}>
                    <strong>{(w.pair || []).join(' + ')} — {w.classification}</strong>
                    <p style={{ margin: '0.25rem 0' }}>{w.explanation}</p>
                    <p className="rh-muted" style={{ margin: 0, fontSize: '0.82rem' }}>{w.limitations}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="rh-muted" style={{ margin: 0, fontSize: '0.8rem' }}>
            {data?.limitations || audit.notice}
          </p>
        </>
      )}
    </section>
  );
}

export default CompleteRoutineAnalyzerCard;
