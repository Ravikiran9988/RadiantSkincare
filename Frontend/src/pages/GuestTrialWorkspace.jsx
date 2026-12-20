import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import GuestTrialBanner from '../components/ui/GuestTrialBanner.jsx';
import { Icon } from '../components/GlowIcon.jsx';
import { getRoutineTemplates } from '../services/api.js';
import { loadGuestTrial, saveGuestTrial } from '../utils/guestTrialStore.js';
import './RoutineHub.css';

const SKIN_TYPES = ['Oily', 'Dry', 'Normal', 'Combination', 'Sensitive', 'Not sure'];
const SKIN_CONCERNS = ['Dryness', 'Oiliness', 'Dullness', 'Uneven Tone', 'Sensitivity', 'Visible Pores'];
const HAIR_TYPES = ['Straight (Type 1)', 'Wavy (Type 2)', 'Curly (Type 3)', 'Coily (Type 4)', 'Not sure'];
const POROSITY_OPTIONS = ['Low', 'Medium / Normal', 'High', 'Not sure'];
const SCALP_OPTIONS = ['Balanced', 'Oily', 'Dry', 'Sensitive', 'Not sure'];

function GuestTrialWorkspace({ section = 'skin' }) {
  const [trial, setTrial] = useState(loadGuestTrial);
  const [templates, setTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  // Local form states
  const [newStep, setNewStep] = useState('');
  const [shelfForm, setShelfForm] = useState({ name: '', category: 'Cleanser', notes: '' });
  const [journalForm, setJournalForm] = useState({ title: '', category: 'skin', notes: '' });

  const persist = (next) => {
    setTrial(next);
    saveGuestTrial(next);
  };

  useEffect(() => {
    if (section !== 'routines') return;
    let active = true;
    setLoadingTemplates(true);
    getRoutineTemplates()
      .then(({ data }) => {
        if (active) setTemplates(Array.isArray(data?.items) ? data.items : []);
      })
      .catch(() => {
        if (active) setTemplates([]);
      })
      .finally(() => {
        if (active) setLoadingTemplates(false);
      });
    return () => {
      active = false;
    };
  }, [section]);

  const toggleSkinConcern = (concern) => {
    const current = trial.skinProfile.concerns || [];
    const nextConcerns = current.includes(concern)
      ? current.filter((c) => c !== concern)
      : [...current, concern];
    persist({ ...trial, skinProfile: { ...trial.skinProfile, concerns: nextConcerns } });
  };

  const handleCopyTemplate = (tpl) => {
    const routine = {
      id: `trial-${Date.now()}`,
      title: tpl.title,
      domain: tpl.domain,
      steps: (tpl.steps || []).map((s, idx) => ({
        id: `step-${Date.now()}-${idx}`,
        title: s.title || `Step ${idx + 1}`,
        done: false,
      })),
    };
    persist({ ...trial, routines: [routine, ...trial.routines] });
    toast.success(`Added "${tpl.title}" to your temporary session routines.`);
  };

  const handleToggleStep = (routineId, stepId) => {
    const nextRoutines = trial.routines.map((r) =>
      r.id !== routineId
        ? r
        : {
            ...r,
            steps: r.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
          }
    );
    persist({ ...trial, routines: nextRoutines });
  };

  const handleAddStep = (routineId) => {
    const text = newStep.trim();
    if (!text) return;
    const nextRoutines = trial.routines.map((r) =>
      r.id !== routineId
        ? r
        : {
            ...r,
            steps: [...r.steps, { id: `step-${Date.now()}`, title: text, done: false }],
          }
    );
    persist({ ...trial, routines: nextRoutines });
    setNewStep('');
  };

  const handleDeleteRoutine = (routineId) => {
    persist({ ...trial, routines: trial.routines.filter((r) => r.id !== routineId) });
  };

  const handleAddShelfItem = (e) => {
    e.preventDefault();
    if (!shelfForm.name.trim()) return;
    const item = {
      id: `shelf-${Date.now()}`,
      name: shelfForm.name.trim(),
      category: shelfForm.category,
      notes: shelfForm.notes.trim(),
    };
    persist({ ...trial, shelf: [item, ...trial.shelf] });
    setShelfForm({ name: '', category: 'Cleanser', notes: '' });
    toast.success('Added to your temporary shelf.');
  };

  const handleAddJournalEntry = (e) => {
    e.preventDefault();
    if (!journalForm.title.trim()) return;
    const entry = {
      id: `journal-${Date.now()}`,
      title: journalForm.title.trim(),
      category: journalForm.category,
      notes: journalForm.notes.trim(),
      createdAt: new Date().toLocaleDateString(),
    };
    persist({ ...trial, journal: [entry, ...trial.journal] });
    setJournalForm({ title: '', category: 'skin', notes: '' });
    toast.success('Added temporary journal note.');
  };

  const sectionMeta = {
    skin: { title: 'Skin Care Trial Workspace', label: 'Skin Care' },
    hair: { title: 'Hair Care Trial Workspace', label: 'Hair Care' },
    routines: { title: 'Routine Studio Trial', label: 'Routine Studio' },
    shelf: { title: 'My Shelf Trial', label: 'My Shelf' },
    journal: { title: 'Beauty Journal Trial', label: 'Beauty Journal' },
  }[section] || { title: 'Guest Trial Workspace', label: 'this workspace' };

  return (
    <div className="rh-page">
      <div className="rh-shell" style={{ paddingTop: '1.5rem', paddingBottom: '3.5rem', display: 'grid', gap: '1.25rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Guest Hub', to: '/guest/dashboard' },
            { label: sectionMeta.label },
          ]}
        />

        <GuestTrialBanner featureLabel={sectionMeta.label} />

        {/* Quick trial nav */}
        <div className="rh-tabs" role="tablist" aria-label="Guest trial workspaces">
          {[
            { to: '/guest/trial/skin', label: 'Skin Care', id: 'skin' },
            { to: '/guest/trial/hair', label: 'Hair Care', id: 'hair' },
            { to: '/guest/trial/routines', label: 'Routine Studio', id: 'routines' },
            { to: '/guest/trial/shelf', label: 'My Shelf', id: 'shelf' },
            { to: '/guest/trial/journal', label: 'Journal', id: 'journal' },
          ].map((tab) => (
            <Link
              key={tab.id}
              to={tab.to}
              className={`rh-tab-btn${section === tab.id ? ' is-active' : ''}`}
              style={{ textDecoration: 'none' }}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        {/* SKIN TRIAL */}
        {section === 'skin' && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.6rem' }}>{sectionMeta.title}</h1>
              <p className="rh-muted" style={{ margin: 0 }}>
                Try setting up a skin profile and personal care goal. Everything stays strictly inside your temporary
                browser session.
              </p>
            </div>
            <div style={{ display: 'grid', gap: '0.75rem', maxWidth: '640px' }}>
              <label style={{ display: 'grid', gap: '0.35rem' }}>
                <strong>Self-reported skin type</strong>
                <select
                  className="form-select"
                  value={trial.skinProfile.skinType}
                  onChange={(e) =>
                    persist({ ...trial, skinProfile: { ...trial.skinProfile, skinType: e.target.value } })
                  }
                >
                  <option value="">Select skin type…</option>
                  {SKIN_TYPES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </label>

              <div>
                <strong>Cosmetic concerns (optional)</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.45rem' }}>
                  {SKIN_CONCERNS.map((c) => {
                    const active = (trial.skinProfile.concerns || []).includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => toggleSkinConcern(c)}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label style={{ display: 'grid', gap: '0.35rem' }}>
                <strong>Personal skin goal</strong>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Stay consistent with gentle cleansing & sunscreen"
                  value={trial.skinProfile.goal}
                  onChange={(e) =>
                    persist({ ...trial, skinProfile: { ...trial.skinProfile, goal: e.target.value } })
                  }
                />
              </label>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <Link to="/products" className="btn btn-primary btn-sm">Browse Reference Products</Link>
              <Link to="/ingredients" className="btn btn-secondary btn-sm">Explore Ingredients</Link>
              <Link to="/guest/trial/routines" className="btn btn-secondary btn-sm">Try Routine Studio</Link>
            </div>
          </section>
        )}

        {/* HAIR TRIAL */}
        {section === 'hair' && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.6rem' }}>{sectionMeta.title}</h1>
              <p className="rh-muted" style={{ margin: 0 }}>
                Explore Hair Care independently from Skin Care. Results are user-reported observations — no fabricated AI
                hair density or clinical scalp measurements.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
              <label style={{ display: 'grid', gap: '0.35rem' }}>
                <strong>Hair type</strong>
                <select
                  className="form-select"
                  value={trial.hairProfile.hairType}
                  onChange={(e) =>
                    persist({ ...trial, hairProfile: { ...trial.hairProfile, hairType: e.target.value } })
                  }
                >
                  <option value="">Select hair type…</option>
                  {HAIR_TYPES.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </label>
              <label style={{ display: 'grid', gap: '0.35rem' }}>
                <strong>Porosity (self-reported)</strong>
                <select
                  className="form-select"
                  value={trial.hairProfile.porosity}
                  onChange={(e) =>
                    persist({ ...trial, hairProfile: { ...trial.hairProfile, porosity: e.target.value } })
                  }
                >
                  <option value="">Select porosity…</option>
                  {POROSITY_OPTIONS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label style={{ display: 'grid', gap: '0.35rem' }}>
                <strong>Scalp feel</strong>
                <select
                  className="form-select"
                  value={trial.hairProfile.scalp}
                  onChange={(e) =>
                    persist({ ...trial, hairProfile: { ...trial.hairProfile, scalp: e.target.value } })
                  }
                >
                  <option value="">Select scalp feel…</option>
                  {SCALP_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <label style={{ display: 'grid', gap: '0.35rem', maxWidth: '640px' }}>
              <strong>Personal hair goal</strong>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Gentle detangling and consistent wash-day rhythm"
                value={trial.hairProfile.goal}
                onChange={(e) =>
                  persist({ ...trial, hairProfile: { ...trial.hairProfile, goal: e.target.value } })
                }
              />
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <Link to="/haircare" className="btn btn-primary btn-sm">Open Hair Education &amp; Quiz</Link>
              <Link to="/guest/trial/routines" className="btn btn-secondary btn-sm">Try Wash-Day Template</Link>
            </div>
          </section>
        )}

        {/* ROUTINE STUDIO TRIAL */}
        {section === 'routines' && (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <section className="rh-card">
              <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.6rem' }}>{sectionMeta.title}</h1>
              <p className="rh-muted" style={{ margin: '0 0 1rem' }}>
                Copy a real educational template into your temporary session, add your own steps, and test checking items
                off. Sign up anytime to save routines permanently.
              </p>
              {loadingTemplates && <p className="rh-muted">Loading templates…</p>}
              {!loadingTemplates && templates.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem' }}>
                  {templates.map((tpl) => (
                    <article key={tpl.id} className="rh-card" style={{ padding: '0.95rem', display: 'grid', gap: '0.5rem' }}>
                      <span className="rh-badge">{tpl.domain}</span>
                      <strong>{tpl.title}</strong>
                      <span className="rh-muted" style={{ fontSize: '0.86rem' }}>{tpl.description}</span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleCopyTemplate(tpl)}
                      >
                        <Icon name="copy" size={14} /> Try This Template
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {trial.routines.length > 0 && (
              <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
                <h2 style={{ margin: 0 }}>Your Temporary Routines ({trial.routines.length})</h2>
                {trial.routines.map((r) => (
                  <article key={r.id} className="rh-card" style={{ padding: '1rem', display: 'grid', gap: '0.6rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <strong>{r.title} ({r.domain})</strong>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleDeleteRoutine(r.id)}>
                        Remove
                      </button>
                    </div>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.4rem' }}>
                      {r.steps.map((s) => (
                        <li key={s.id}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={s.done}
                              onChange={() => handleToggleStep(r.id, s.id)}
                            />
                            <span style={{ textDecoration: s.done ? 'line-through' : 'none' }}>{s.title}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Add a custom step…"
                        value={newStep}
                        onChange={(e) => setNewStep(e.target.value)}
                        style={{ flex: '1 1 200px' }}
                      />
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleAddStep(r.id)}>
                        Add Step
                      </button>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </div>
        )}

        {/* MY SHELF TRIAL */}
        {section === 'shelf' && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.6rem' }}>{sectionMeta.title}</h1>
              <p className="rh-muted" style={{ margin: 0 }}>
                Organize temporary product items inside your browser session. Verified accounts get persistent expiry and
                patch-test tracking.
              </p>
            </div>
            <form onSubmit={handleAddShelfItem} style={{ display: 'grid', gap: '0.75rem', maxWidth: '580px' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Product name (e.g., Gentle Gel Cleanser)"
                value={shelfForm.name}
                onChange={(e) => setShelfForm({ ...shelfForm, name: e.target.value })}
                required
              />
              <select
                className="form-select"
                value={shelfForm.category}
                onChange={(e) => setShelfForm({ ...shelfForm, category: e.target.value })}
              >
                <option>Cleanser</option>
                <option>Moisturizer</option>
                <option>Sunscreen</option>
                <option>Serum</option>
                <option>Shampoo</option>
                <option>Conditioner</option>
              </select>
              <input
                type="text"
                className="form-input"
                placeholder="Optional note"
                value={shelfForm.notes}
                onChange={(e) => setShelfForm({ ...shelfForm, notes: e.target.value })}
              />
              <div>
                <button type="submit" className="btn btn-primary btn-sm">Add to Trial Shelf</button>
              </div>
            </form>
            {trial.shelf.length === 0 ? (
              <p className="rh-muted">No temporary products added yet.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.75rem' }}>
                {trial.shelf.map((item) => (
                  <article key={item.id} className="rh-card" style={{ padding: '0.9rem', display: 'grid', gap: '0.4rem' }}>
                    <span className="rh-badge">{item.category}</span>
                    <strong>{item.name}</strong>
                    {item.notes && <span className="rh-muted" style={{ fontSize: '0.86rem' }}>{item.notes}</span>}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => persist({ ...trial, shelf: trial.shelf.filter((x) => x.id !== item.id) })}
                    >
                      Remove
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* JOURNAL TRIAL */}
        {section === 'journal' && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.6rem' }}>{sectionMeta.title}</h1>
              <p className="rh-muted" style={{ margin: 0 }}>
                Try writing temporary skincare or haircare reflections. Entries stay strictly in this session and are
                cleared when you exit guest mode.
              </p>
            </div>
            <form onSubmit={handleAddJournalEntry} style={{ display: 'grid', gap: '0.75rem', maxWidth: '580px' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Entry title"
                value={journalForm.title}
                onChange={(e) => setJournalForm({ ...journalForm, title: e.target.value })}
                required
              />
              <select
                className="form-select"
                value={journalForm.category}
                onChange={(e) => setJournalForm({ ...journalForm, category: e.target.value })}
              >
                <option value="skin">Skin Journal</option>
                <option value="hair">Hair Journal</option>
                <option value="general">General Note</option>
              </select>
              <textarea
                className="form-input"
                rows={3}
                placeholder="Temporary observation note…"
                value={journalForm.notes}
                onChange={(e) => setJournalForm({ ...journalForm, notes: e.target.value })}
              />
              <div>
                <button type="submit" className="btn btn-primary btn-sm">Add Temporary Note</button>
              </div>
            </form>
            {trial.journal.length === 0 ? (
              <p className="rh-muted">No temporary journal notes yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {trial.journal.map((entry) => (
                  <article key={entry.id} className="rh-card" style={{ padding: '0.95rem', display: 'grid', gap: '0.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <strong>{entry.title}</strong>
                      <span className="rh-badge">{entry.category} · {entry.createdAt}</span>
                    </div>
                    {entry.notes && <p className="rh-muted" style={{ margin: 0 }}>{entry.notes}</p>}
                    <div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => persist({ ...trial, journal: trial.journal.filter((x) => x.id !== entry.id) })}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default GuestTrialWorkspace;
