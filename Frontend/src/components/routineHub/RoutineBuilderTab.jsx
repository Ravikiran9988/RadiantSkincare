import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import ActionDialogModal from '../ui/ActionDialogModal.jsx';
import {
  createTrackedRoutine,
  deleteTrackedRoutine,
  duplicateTrackedRoutine,
  getHaircareRoutineHubDraft,
  getSkincareRoutineHubDraft,
  listTrackedRoutines,
  updateTrackedRoutine,
  updateTrackedRoutineStatus,
} from '../../services/api.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const EMPTY_FORM = {
  id: null,
  name: '',
  type: 'skincare',
  description: '',
  timeOfDay: 'AM',
  preferredTime: '08:00',
  scheduledDays: [...WEEKDAYS],
  estimatedMinutes: '',
  sourcePlanType: null,
  sourcePlanId: null,
  sourcePlanVersion: null,
  sourceContractVersion: null,
  steps: [
    { stepId: 'init-1', order: 1, title: '', category: 'Cleanser', timeOfDay: 'AM', productId: null, productName: '', instructions: '', frequency: '' },
  ],
};

function RoutineBuilderTab() {
  const [routines, setRoutines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [intelligence, setIntelligence] = useState(null);
  const [confirmDeleteRoutine, setConfirmDeleteRoutine] = useState(null);
  const [deletingRoutine, setDeletingRoutine] = useState(false);

  const loadRoutines = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await listTrackedRoutines();
      setRoutines(data?.items || []);
    } catch {
      toast.error('Failed to load your routines.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoutines();
  }, [loadRoutines]);

  const loadDraft = async (kind, filter) => {
    try {
      const { data } =
        kind === 'skincare'
          ? await getSkincareRoutineHubDraft(filter)
          : await getHaircareRoutineHubDraft(filter);
      if (data?.draft) {
        setForm({
          id: null,
          ...data.draft,
          estimatedMinutes: '',
        });
        toast.info(`Loaded ${kind} routine draft for review. Click Save Routine to activate.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || `No saved ${kind} plan found to convert.`);
    }
  };

  const toggleDay = (day) => {
    setForm((prev) => {
      const exists = prev.scheduledDays.includes(day);
      const next = exists ? prev.scheduledDays.filter((d) => d !== day) : [...prev.scheduledDays, day];
      return { ...prev, scheduledDays: next.length > 0 ? next : prev.scheduledDays };
    });
  };

  const updateStep = (idx, patch) => {
    setForm((prev) => ({
      ...prev,
      steps: prev.steps.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const moveStep = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= form.steps.length) return;
    const copy = [...form.steps];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setForm((prev) => ({
      ...prev,
      steps: copy.map((s, i) => ({ ...s, order: i + 1 })),
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error('Please enter a routine name.');
      return;
    }
    const cleanSteps = form.steps.filter((s) => s.title.trim());
    if (cleanSteps.length === 0) {
      toast.error('Add at least one step with a title.');
      return;
    }

    setSaving(true);
    setIntelligence(null);
    try {
      const payload = {
        ...form,
        estimatedMinutes: form.estimatedMinutes === '' ? null : Number(form.estimatedMinutes),
        steps: cleanSteps.map((s, i) => ({ ...s, order: i + 1 })),
      };
      const { data } = form.id
        ? await updateTrackedRoutine(form.id, payload)
        : await createTrackedRoutine(payload);
      setIntelligence(data?.intelligence || null);
      toast.success(form.id ? 'Routine updated.' : 'Routine created and activated.');
      setForm(EMPTY_FORM);
      await loadRoutines();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save routine.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (r) => {
    setForm({
      id: r.id,
      name: r.name,
      type: r.type,
      description: r.description || '',
      timeOfDay: r.timeOfDay || 'custom',
      preferredTime: r.preferredTime || '08:00',
      scheduledDays: r.scheduledDays || [...WEEKDAYS],
      estimatedMinutes: r.estimatedMinutes ?? '',
      sourcePlanType: r.sourcePlanType || null,
      sourcePlanId: r.sourcePlanId || null,
      sourcePlanVersion: r.sourcePlanVersion || null,
      sourceContractVersion: r.sourceContractVersion || null,
      steps: (r.steps || []).map((s, i) => ({ ...s, order: i + 1 })),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStatus = async (id, status) => {
    try {
      await updateTrackedRoutineStatus(id, status);
      toast.info(`Routine marked ${status}.`);
      await loadRoutines();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status.');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await duplicateTrackedRoutine(id);
      toast.success('Routine duplicated (paused).');
      await loadRoutines();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not duplicate routine.');
    }
  };

  const handleDelete = async () => {
    if (!confirmDeleteRoutine) return;
    setDeletingRoutine(true);
    try {
      await deleteTrackedRoutine(confirmDeleteRoutine.id);
      toast.info('Routine deleted.');
      setConfirmDeleteRoutine(null);
      await loadRoutines();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete routine.');
    } finally {
      setDeletingRoutine(false);
    }
  };

  return (
    <div>
      <section className="rh-panel" aria-labelledby="rh-builder-heading">
        <div className="rh-header">
          <div>
            <h2 id="rh-builder-heading">{form.id ? 'Edit Tracked Routine' : 'Create or Convert a Routine'}</h2>
            <p>
              Import a draft from your saved Skincare Plan or Haircare Plan, review/edit every step, then confirm to activate.
            </p>
          </div>
          <div className="rh-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => loadDraft('skincare', 'AM')}>
              Draft: Skincare AM
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => loadDraft('skincare', 'PM')}>
              Draft: Skincare PM
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => loadDraft('haircare', 'wash_day')}>
              Draft: Hair Wash Day
            </button>
          </div>
        </div>

        {form.sourcePlanType && (
          <div className="rh-notice">
            <Icon name="info" size={18} />
            <span>
              Loaded from saved <strong>{form.sourcePlanType}</strong> plan (v{form.sourcePlanVersion}, contract{' '}
              <code>{form.sourceContractVersion}</code>). Saving creates an editable tracked routine—it will not overwrite your plan.
            </span>
          </div>
        )}

        {intelligence && (intelligence.exclusionAlerts?.length > 0 || intelligence.compatibilityWarnings?.length > 0) && (
          <div className="rh-notice rh-notice--warn">
            <Icon name="alert" size={18} />
            <div>
              <strong>Routine Intelligence Notes (Task 05):</strong>
              {intelligence.exclusionAlerts?.map((a, i) => (
                <div key={`ex-${i}`}>Exclusion alert on &ldquo;{a.stepTitle}&rdquo;: matches &ldquo;{a.excluded}&rdquo;.</div>
              ))}
              {intelligence.compatibilityWarnings?.map((w, i) => (
                <div key={`cw-${i}`}>
                  {w.ingredients?.join(' + ')}: <strong>{w.classification}</strong> — {w.usageGuidance}
                </div>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSave}>
          <div className="rh-form-grid">
            <div className="rh-field">
              <label htmlFor="rh-name">Routine Name</label>
              <input
                id="rh-name"
                type="text"
                className="form-input"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Morning Hydration"
                required
              />
            </div>
            <div className="rh-field">
              <label htmlFor="rh-type">Type</label>
              <select
                id="rh-type"
                className="form-select"
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
              >
                <option value="skincare">Skincare</option>
                <option value="haircare">Haircare</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div className="rh-field">
              <label htmlFor="rh-slot">Time Slot</label>
              <select
                id="rh-slot"
                className="form-select"
                value={form.timeOfDay}
                onChange={(e) => setForm((p) => ({ ...p, timeOfDay: e.target.value }))}
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
                <option value="AM | PM">AM | PM</option>
                <option value="wash_day">Wash Day</option>
                <option value="between_wash">Between Wash</option>
                <option value="weekly">Weekly</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div className="rh-field">
              <label htmlFor="rh-time">Preferred Time</label>
              <input
                id="rh-time"
                type="time"
                className="form-input"
                value={form.preferredTime}
                onChange={(e) => setForm((p) => ({ ...p, preferredTime: e.target.value }))}
              />
            </div>
          </div>

          <div className="rh-field" style={{ marginBottom: '1rem' }}>
            <span className="rh-muted" style={{ fontWeight: 600 }}>Scheduled Days</span>
            <div className="rh-days-row">
              {WEEKDAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  className="chip"
                  aria-pressed={form.scheduledDays.includes(day)}
                  onClick={() => toggleDay(day)}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="rh-stack" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Steps ({form.steps.length})</strong>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    steps: [
                      ...p.steps,
                      {
                        stepId: `custom-${Date.now()}`,
                        order: p.steps.length + 1,
                        title: '',
                        category: 'General',
                        timeOfDay: p.timeOfDay,
                        productName: '',
                        instructions: '',
                        frequency: '',
                      },
                    ],
                  }))
                }
              >
                + Add Step
              </button>
            </div>

            {form.steps.map((step, idx) => (
              <div key={step.stepId || idx} className="rh-step-row">
                <div className="rh-form-grid" style={{ flex: 1, marginBottom: 0 }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder={`Step ${idx + 1} title`}
                    value={step.title}
                    onChange={(e) => updateStep(idx, { title: e.target.value })}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Category (e.g., Cleanser)"
                    value={step.category}
                    onChange={(e) => updateStep(idx, { category: e.target.value })}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Product name (optional)"
                    value={step.productName || ''}
                    onChange={(e) => updateStep(idx, { productName: e.target.value })}
                  />
                </div>
                <div className="rh-actions">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => moveStep(idx, -1)} disabled={idx === 0} aria-label="Move step up">
                    ↑
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => moveStep(idx, 1)} disabled={idx === form.steps.length - 1} aria-label="Move step down">
                    ↓
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setForm((p) => ({ ...p, steps: p.steps.filter((_, i) => i !== idx) }))}
                    aria-label="Remove step"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rh-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : form.id ? 'Update Routine' : 'Save & Activate Routine'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setForm(EMPTY_FORM)}>
              Reset Form
            </button>
          </div>
        </form>
      </section>

      <section className="rh-panel" aria-labelledby="rh-saved-list-heading">
        <h2 id="rh-saved-list-heading" style={{ marginTop: 0 }}>Your Tracked Routines ({routines.length})</h2>
        {loading ? (
          <p className="rh-muted">Loading routines…</p>
        ) : routines.length === 0 ? (
          <div className="rh-empty">
            <p className="rh-muted">No tracked routines yet. Use the form above or import a plan draft.</p>
          </div>
        ) : (
          <div className="rh-grid">
            {routines.map((r) => (
              <article key={r.id} className="rh-card">
                <div className="rh-card-head">
                  <div>
                    <h3 style={{ margin: 0 }}>{r.name}</h3>
                    <p className="rh-muted" style={{ margin: '2px 0 0' }}>
                      {r.type} · {r.timeOfDay} · {r.preferredTime}
                    </p>
                  </div>
                  <span className={`rh-badge ${r.status === 'active' ? 'rh-badge--success' : r.status === 'paused' ? 'rh-badge--warning' : 'rh-badge--muted'}`}>
                    {r.status}
                  </span>
                </div>
                {r.isOutdated && (
                  <div className="rh-badge rh-badge--warning">
                    Source {r.sourcePlanType} plan updated (v{r.sourcePlanVersion} → newer)
                  </div>
                )}
                <div className="rh-muted">
                  Days: {(r.scheduledDays || []).join(', ')} · Steps: {r.steps?.length || 0}
                </div>
                <div className="rh-actions" style={{ marginTop: 'auto' }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEdit(r)}>Edit</button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleDuplicate(r.id)}>Duplicate</button>
                  {r.status === 'active' ? (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleStatus(r.id, 'paused')}>Pause</button>
                  ) : r.status === 'paused' ? (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleStatus(r.id, 'active')}>Resume</button>
                  ) : null}
                  {r.status !== 'archived' && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleStatus(r.id, 'archived')}>Archive</button>
                  )}
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmDeleteRoutine(r)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <ActionDialogModal
        isOpen={Boolean(confirmDeleteRoutine)}
        onClose={() => setConfirmDeleteRoutine(null)}
        onConfirm={handleDelete}
        title="Delete tracked routine"
        message={
          confirmDeleteRoutine
            ? `Delete "${confirmDeleteRoutine.name}" and all of its completion logs?`
            : ''
        }
        confirmLabel="Delete Routine"
        variant="danger"
        busy={deletingRoutine}
      />
    </div>
  );
}

export default RoutineBuilderTab;
