import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import {
  createPatchTest,
  deletePatchTest,
  listPatchTests,
  updatePatchTest,
} from '../../services/api.js';

function badgeForStatus(status) {
  if (status === 'no_reaction_reported') return 'rh-badge--success';
  if (status === 'reaction_reported' || status === 'discontinued') return 'rh-badge--error';
  if (status === 'completed_with_caution') return 'rh-badge--warning';
  if (status === 'in_progress') return 'rh-badge--info';
  return 'rh-badge--muted';
}

function PatchTestsTab() {
  const [records, setRecords] = useState([]);
  const [productName, setProductName] = useState('');
  const [instructions, setInstructions] = useState('');
  const [followUpAt, setFollowUpAt] = useState('');
  const [obsMap, setObsMap] = useState({});
  const [reactionMap, setReactionMap] = useState({});

  const load = useCallback(async () => {
    try {
      const { data } = await listPatchTests();
      setRecords(data?.items || []);
    } catch {
      toast.error('Unable to load patch tests.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!productName.trim()) return;
    try {
      await createPatchTest({
        productName: productName.trim(),
        instructions: instructions.trim(),
        followUpAt: followUpAt || null,
        status: 'in_progress',
      });
      setProductName('');
      setInstructions('');
      setFollowUpAt('');
      toast.success('Patch test started.');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not start patch test.');
    }
  };

  const handleAddObservation = async (id) => {
    const text = (obsMap[id] || '').trim();
    if (!text) return;
    try {
      await updatePatchTest(id, {
        newObservation: { text, reactionNoted: Boolean(reactionMap[id]) },
      });
      setObsMap((p) => ({ ...p, [id]: '' }));
      setReactionMap((p) => ({ ...p, [id]: false }));
      toast.success('Observation recorded.');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save observation.');
    }
  };

  const handleUpdate = async (id, patch) => {
    try {
      await updatePatchTest(id, patch);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update patch test.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deletePatchTest(id);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete patch test.');
    }
  };

  return (
    <div>
      <section className="rh-panel">
        <div className="rh-notice rh-notice--warn">
          <Icon name="shield" size={18} />
          <span>
            <strong>Safety Guidance:</strong> Prefer manufacturer instructions when available. No reaction reported does not guarantee medical safety. Discontinue use immediately if irritation or an adverse reaction occurs, and consult a qualified professional for severe or persistent symptoms.
          </span>
        </div>

        <h2 style={{ marginTop: 0 }}>Start a Patch-Test Record</h2>
        <form onSubmit={handleCreate}>
          <div className="rh-form-grid">
            <div className="rh-field">
              <label htmlFor="pt-name">Product Name</label>
              <input
                id="pt-name"
                type="text"
                className="form-input"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                required
              />
            </div>
            <div className="rh-field">
              <label htmlFor="pt-followup">Follow-up Check Date (opt.)</label>
              <input
                id="pt-followup"
                type="date"
                className="form-input"
                value={followUpAt}
                onChange={(e) => setFollowUpAt(e.target.value)}
              />
            </div>
            <div className="rh-field">
              <label htmlFor="pt-instr">Label / Testing Instructions (opt.)</label>
              <input
                id="pt-instr"
                type="text"
                className="form-input"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-sm">Start Patch Test</button>
        </form>
      </section>

      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Patch-Test History ({records.length})</h2>
        {records.length === 0 ? (
          <div className="rh-empty">
            <p className="rh-muted">No patch-test records yet.</p>
          </div>
        ) : (
          <div className="rh-stack">
            {records.map((rec) => (
              <article key={rec.id} className="rh-card">
                <div className="rh-card-head">
                  <div>
                    <h3 style={{ margin: 0 }}>{rec.productName}</h3>
                    <div className="rh-muted">
                      Started: {rec.startedAt ? new Date(rec.startedAt).toLocaleDateString() : '—'}
                      {rec.followUpAt ? ` · Follow-up: ${new Date(rec.followUpAt).toLocaleDateString()}` : ''}
                    </div>
                  </div>
                  <span className={`rh-badge ${badgeForStatus(rec.status)}`}>
                    {rec.status.replace(/_/g, ' ')}
                  </span>
                </div>

                {rec.instructions && <p className="rh-muted" style={{ margin: 0 }}>Instructions: {rec.instructions}</p>}

                {rec.observations?.length > 0 && (
                  <ul style={{ margin: '0.25rem 0', paddingLeft: '1.2rem', fontSize: '0.85rem' }}>
                    {rec.observations.map((o, i) => (
                      <li key={i}>
                        {o.reactionNoted ? '⚠ Reaction noted: ' : ''}
                        {o.text} <span className="rh-muted">({new Date(o.recordedAt).toLocaleDateString()})</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="rh-actions">
                  <input
                    type="text"
                    className="form-input"
                    style={{ flex: 1, minWidth: '190px' }}
                    placeholder="Record an observation…"
                    value={obsMap[rec.id] || ''}
                    onChange={(e) => setObsMap((p) => ({ ...p, [rec.id]: e.target.value }))}
                  />
                  <label className="rh-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(reactionMap[rec.id])}
                      onChange={(e) => setReactionMap((p) => ({ ...p, [rec.id]: e.target.checked }))}
                    />
                    Reaction
                  </label>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleAddObservation(rec.id)}>
                    Add Note
                  </button>
                </div>

                <div className="rh-actions">
                  <select
                    className="form-select"
                    style={{ width: '195px', fontSize: '0.8rem' }}
                    aria-label={`Status for ${rec.productName}`}
                    value={rec.status}
                    onChange={(e) => handleUpdate(rec.id, { status: e.target.value })}
                  >
                    <option value="not_started">Not started</option>
                    <option value="in_progress">In progress</option>
                    <option value="no_reaction_reported">No reaction reported</option>
                    <option value="reaction_reported">Reaction reported</option>
                    <option value="completed_with_caution">Completed with caution</option>
                    <option value="discontinued">Discontinued</option>
                  </select>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleDelete(rec.id)}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default PatchTestsTab;
