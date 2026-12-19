import React, { useEffect, useState } from 'react';
import { getRoutineCalendar } from '../../services/api.js';

function CalendarTab() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getRoutineCalendar()
      .then(({ data: res }) => {
        if (active) setData(res || null);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const days = data?.days || [];

  return (
    <section className="rh-panel" aria-labelledby="rh-cal-heading">
      <div className="rh-header">
        <div>
          <h2 id="rh-cal-heading">Routine Calendar (14-Day View)</h2>
          <p>
            Timezone: <strong>{data?.timeZone || 'UTC'}</strong> · Shows scheduled routines, completed steps, and skipped steps using real saved logs.
          </p>
        </div>
      </div>

      {loading ? (
        <p className="rh-muted">Loading calendar…</p>
      ) : days.length === 0 ? (
        <div className="rh-empty">
          <p className="rh-muted">No calendar entries available yet.</p>
        </div>
      ) : (
        <div className="rh-calendar-grid">
          {days.map((day, idx) => (
            <article key={day.dateKey} className={`rh-day-cell${idx === 3 ? ' is-today' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <strong>{day.weekday}</strong>
                <span className="rh-muted">{day.dateKey}</span>
              </div>
              <div className="rh-muted" style={{ marginBottom: '0.35rem' }}>
                {day.summary.completedSteps}/{day.summary.totalSteps} done
                {day.summary.skippedSteps > 0 ? ` · ${day.summary.skippedSteps} skipped` : ''}
              </div>
              {day.routines.length === 0 ? (
                <span className="rh-muted">No active routines</span>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {day.routines.map((r) => (
                    <div key={r.routineId} className="rh-badge rh-badge--purple" style={{ justifyContent: 'space-between' }}>
                      <span>{r.name}</span>
                      <span>{r.completedCount}/{r.stepCount}</span>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default CalendarTab;
