import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import {
  getRoutineAudit,
  getRoutineToday,
  logRoutineStep,
  undoRoutineStepLog,
} from '../../services/api.js';

function TodayTab({ onGoBuilder, onGoReminders }) {
  const [data, setData] = useState(null);
  const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyKey, setBusyKey] = useState('');
  const [skipReasonMap, setSkipReasonMap] = useState({});

  const loadToday = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [res, auditRes] = await Promise.all([
        getRoutineToday(),
        getRoutineAudit().catch(() => null),
      ]);
      setData(res.data || null);
      setAudit(auditRes?.data?.audit || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load today\'s schedule.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadToday();
  }, [loadToday]);

  const handleComplete = async (routineId, stepId) => {
    const key = `${routineId}:${stepId}`;
    setBusyKey(key);
    try {
      await logRoutineStep({
        routineId,
        stepId,
        dateKey: data.dateKey,
        status: 'completed',
      });
      await loadToday();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not mark step complete.');
    } finally {
      setBusyKey('');
    }
  };

  const handleSkip = async (routineId, stepId) => {
    const key = `${routineId}:${stepId}`;
    setBusyKey(key);
    try {
      await logRoutineStep({
        routineId,
        stepId,
        dateKey: data.dateKey,
        status: 'skipped',
        reason: skipReasonMap[key] || '',
      });
      await loadToday();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not skip step.');
    } finally {
      setBusyKey('');
    }
  };

  const handleUndo = async (routineId, stepId) => {
    const key = `${routineId}:${stepId}`;
    setBusyKey(key);
    try {
      await undoRoutineStepLog({
        routineId,
        stepId,
        dateKey: data.dateKey,
      });
      await loadToday();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not undo step.');
    } finally {
      setBusyKey('');
    }
  };

  if (loading) {
    return (
      <section className="rh-panel">
        <p className="rh-muted">Loading today&apos;s routine checklist…</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rh-panel">
        <div className="rh-notice rh-notice--error" role="alert">
          <Icon name="alert" size={18} />
          <span>{error}</span>
        </div>
      </section>
    );
  }

  const summary = data?.summary || { totalSteps: 0, completedSteps: 0, skippedSteps: 0, pendingSteps: 0, completionPct: 0 };
  const activeRoutines = data?.activeRoutines || [];
  const pausedRoutines = data?.pausedRoutines || [];

  return (
    <section className="rh-panel" aria-labelledby="rh-today-heading">
      <div className="rh-header">
        <div>
          <h2 id="rh-today-heading">Today&apos;s Checklist ({data?.weekday}, {data?.dateKey})</h2>
          <p>Timezone: {data?.timeZone || 'UTC'} · Track actual steps honestly—missed steps are never auto-completed.</p>
        </div>
        <div className="rh-actions">
          {data?.unreadReminderCount > 0 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onGoReminders}>
              {data.unreadReminderCount} Unread Reminder(s)
            </button>
          )}
          <button type="button" className="btn btn-primary btn-sm" onClick={onGoBuilder}>
            Manage Routines
          </button>
        </div>
      </div>

      <div className="rh-stats">
        <div className="rh-stat">
          <div className="rh-stat-val">{summary.completionPct}%</div>
          <div className="rh-stat-label">Completed Today</div>
        </div>
        <div className="rh-stat">
          <div className="rh-stat-val">{summary.completedSteps}</div>
          <div className="rh-stat-label">Completed Steps</div>
        </div>
        <div className="rh-stat">
          <div className="rh-stat-val">{summary.pendingSteps}</div>
          <div className="rh-stat-label">Pending Steps</div>
        </div>
        <div className="rh-stat">
          <div className="rh-stat-val">{summary.skippedSteps}</div>
          <div className="rh-stat-label">Skipped Steps</div>
        </div>
      </div>

      <div className="rh-progress-track" aria-label={`Daily completion ${summary.completionPct}%`}>
        <div className="rh-progress-fill" style={{ width: `${summary.completionPct}%` }} />
      </div>

      {activeRoutines.length === 0 ? (
        <div className="rh-empty">
          <h3>No active routines scheduled for {data?.weekday}</h3>
          <p className="rh-muted">Create a custom routine or convert your saved Skincare / Haircare plan in the Builder tab.</p>
          <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }} onClick={onGoBuilder}>
            Open Routine Builder
          </button>
        </div>
      ) : (
        <div className="rh-stack">
          {activeRoutines.map((routine) => (
            <div key={routine.routineId} className="rh-card">
              <div className="rh-card-head">
                <div>
                  <h3 style={{ margin: 0 }}>{routine.name}</h3>
                  <p className="rh-muted" style={{ margin: '2px 0 0' }}>
                    {routine.type} · {routine.timeOfDay} · {routine.preferredTime}
                    {routine.estimatedMinutes ? ` · ~${routine.estimatedMinutes} min` : ''}
                  </p>
                </div>
                <span className="rh-badge rh-badge--purple">{routine.steps.length} step(s)</span>
              </div>

              <div className="rh-stack">
                {routine.steps.map((step) => {
                  const key = `${routine.routineId}:${step.stepId}`;
                  const isBusy = busyKey === key;
                  return (
                    <div
                      key={step.stepId}
                      className={`rh-step-row${step.status === 'completed' ? ' is-done' : step.status === 'skipped' ? ' is-skipped' : ''}`}
                    >
                      <div style={{ flex: 1, minWidth: '210px' }}>
                        <div style={{ fontWeight: 600 }}>
                          {step.order}. {step.title}
                        </div>
                        <div className="rh-muted">
                          {step.category}
                          {step.productName ? ` · ${step.productName}` : ''}
                          {step.frequency ? ` · ${step.frequency}` : ''}
                        </div>
                        {step.status === 'completed' && step.completedAt && (
                          <div className="rh-muted">Completed at {new Date(step.completedAt).toLocaleTimeString()}</div>
                        )}
                        {step.status === 'skipped' && step.reason && (
                          <div className="rh-muted">Skipped reason: {step.reason}</div>
                        )}
                      </div>

                      <div className="rh-actions">
                        {step.status === 'pending' ? (
                          <>
                            <input
                              type="text"
                              className="form-input"
                              style={{ width: '140px', padding: '0.32rem 0.5rem', fontSize: '0.78rem' }}
                              placeholder="Skip reason (opt.)"
                              value={skipReasonMap[key] || ''}
                              onChange={(e) => setSkipReasonMap((prev) => ({ ...prev, [key]: e.target.value }))}
                              aria-label={`Optional skip reason for ${step.title}`}
                            />
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={isBusy}
                              onClick={() => handleComplete(routine.routineId, step.stepId)}
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={isBusy}
                              onClick={() => handleSkip(routine.routineId, step.stepId)}
                            >
                              Skip
                            </button>
                          </>
                        ) : (
                          <>
                            <span className={`rh-badge ${step.status === 'completed' ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                              {step.status === 'completed' ? 'Completed' : 'Skipped'}
                            </span>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={isBusy}
                              onClick={() => handleUndo(routine.routineId, step.stepId)}
                            >
                              Undo
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {pausedRoutines.length > 0 && (
        <div className="rh-notice rh-notice--warn" style={{ marginTop: '1rem', marginBottom: 0 }}>
          <Icon name="info" size={18} />
          <span>
            Paused for {data?.weekday}: {pausedRoutines.map((r) => r.name).join(', ')}. Resume in the Builder tab whenever ready.
          </span>
        </div>
      )}

      {audit && audit.activeRoutineCount > 0 && (
        <div className="ui-subtile" style={{ marginTop: '1.1rem', padding: '1rem', display: 'grid', gap: '0.6rem' }} aria-label="Routine gap and conflict check">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Icon name="shield" size={16} /> Routine Gap &amp; Layering Check
            </strong>
            <span className={`rh-badge ${(audit.exclusionAlerts?.length || audit.compatibilityWarnings?.length) ? 'rh-badge--warning' : 'rh-badge--info'}`}>
              {audit.ingredientsInspected} ingredient(s) inspected
            </span>
          </div>
          {(audit.skincareGaps?.length > 0 || audit.haircareGaps?.length > 0) && (
            <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.86rem', display: 'grid', gap: '0.25rem' }}>
              {[...(audit.skincareGaps || []), ...(audit.haircareGaps || [])].map((g) => (
                <li key={g.key}><strong>Possible gap — {g.label}:</strong> {g.guidance}</li>
              ))}
            </ul>
          )}
          {audit.exclusionAlerts?.length > 0 && (
            <div className="rh-notice rh-notice--warn" style={{ margin: 0 }}>
              <Icon name="alert" size={16} />
              <span>
                <strong>Exclusion match:</strong>{' '}
                {audit.exclusionAlerts.map((a) => `${a.stepTitle} (${a.excluded})`).join(', ')}
              </span>
            </div>
          )}
          {audit.compatibilityWarnings?.length > 0 && (
            <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.86rem', display: 'grid', gap: '0.25rem' }}>
              {audit.compatibilityWarnings.slice(0, 4).map((w, idx) => (
                <li key={w.ruleId || idx}>
                  <strong>{w.classification}:</strong> {(w.pair || []).join(' + ')} — {w.usageGuidance || w.explanation}
                </li>
              ))}
            </ul>
          )}
          {audit.layeringNotes?.map((note, idx) => (
            <p key={idx} className="rh-muted" style={{ margin: 0, fontSize: '0.84rem' }}>{note}</p>
          ))}
          <p className="rh-muted" style={{ margin: 0, fontSize: '0.78rem' }}>{audit.notice}</p>
        </div>
      )}
    </section>
  );
}

export default TodayTab;
