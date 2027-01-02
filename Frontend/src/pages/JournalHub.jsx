import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import { Icon } from '../components/GlowIcon.jsx';
import {
  createJournalEntry,
  createPersonalGoal,
  createProductExperience,
  deleteDailyCheckIn,
  deleteJournalEntry,
  deletePersonalGoal,
  deleteProductExperience,
  getProgressInsights,
  listDailyCheckIns,
  listJournalEntries,
  listPersonalGoals,
  listProductExperiences,
  saveDailyCheckIn,
  updatePersonalGoal,
} from '../services/api.js';
import './RoutineHub.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const TABS = [
  { id: 'journal', label: 'Beauty Journal', icon: 'clipboard' },
  { id: 'checkin', label: 'Daily Check-in', icon: 'checkCircle' },
  { id: 'goals', label: 'My Goals', icon: 'target' },
  { id: 'experiences', label: 'Product Experiences', icon: 'bottle' },
  { id: 'insights', label: 'Progress Insights', icon: 'chart' },
];

const ENTRY_TYPE_LABELS = {
  daily_skincare: 'Daily skincare reflection',
  daily_haircare: 'Daily haircare reflection',
  skin_observation: 'Skin observation',
  hair_observation: 'Hair observation',
  product_experience: 'Product experience',
  routine_experience: 'Routine experience',
  product_introduction: 'New product introduction',
  patch_test_reflection: 'Patch-test reflection',
  personal_goal: 'Personal goal',
  general_note: 'General note',
};

const VALID_JOURNAL_TABS = new Set(TABS.map((t) => t.id));

function JournalHub({ defaultTab = 'journal' }) {
  const [searchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  const initialTab =
    paramTab && VALID_JOURNAL_TABS.has(paramTab)
      ? paramTab
      : VALID_JOURNAL_TABS.has(defaultTab)
        ? defaultTab
        : 'journal';
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const p = searchParams.get('tab');
    if (p && VALID_JOURNAL_TABS.has(p)) {
      setActiveTab(p);
    } else if (VALID_JOURNAL_TABS.has(defaultTab)) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab, searchParams]);

  // Journal state
  const [entries, setEntries] = useState([]);
  const [jSearch, setJSearch] = useState('');
  const [jType, setJType] = useState('');
  const [jForm, setJForm] = useState({ title: '', entryType: 'general_note', notes: '', tags: '' });

  // Check-in state
  const [checkIns, setCheckIns] = useState([]);
  const [cForm, setCForm] = useState({
    type: 'skincare',
    hydration: '',
    dryness: '',
    oiliness: '',
    sensitivity: '',
    frizz: '',
    manageability: '',
    scalpComfort: '',
    notes: '',
  });

  // Goals state
  const [goals, setGoals] = useState([]);
  const [gForm, setGForm] = useState({ title: '', category: 'skincare', targetFrequency: '', description: '' });

  // Product Experiences state
  const [experiences, setExperiences] = useState([]);
  const [eForm, setEForm] = useState({
    productName: '',
    domain: 'skincare',
    startedDate: '',
    perceivedSuitability: 'undecided',
    discomfortReported: false,
    notes: '',
  });

  // Insights state
  const [insightsDays, setInsightsDays] = useState(30);
  const [insights, setInsights] = useState(null);
  const insightsRequestRef = useRef(0);

  const loadJournal = useCallback(async () => {
    try {
      const params = {};
      if (jSearch.trim()) params.q = jSearch.trim();
      if (jType) params.type = jType;
      const { data } = await listJournalEntries(params);
      setEntries(data?.items || []);
    } catch {
      toast.error('Unable to load journal entries.');
    }
  }, [jSearch, jType]);

  const loadCheckIns = useCallback(async () => {
    try {
      const { data } = await listDailyCheckIns();
      setCheckIns(data?.items || []);
    } catch {
      toast.error('Unable to load check-ins.');
    }
  }, []);

  const loadGoals = useCallback(async () => {
    try {
      const { data } = await listPersonalGoals();
      setGoals(data?.items || []);
    } catch {
      toast.error('Unable to load goals.');
    }
  }, []);

  const loadExperiences = useCallback(async () => {
    try {
      const { data } = await listProductExperiences();
      setExperiences(data?.items || []);
    } catch {
      toast.error('Unable to load product experiences.');
    }
  }, []);

  const loadInsights = useCallback(async () => {
    const requestId = ++insightsRequestRef.current;
    try {
      const { data } = await getProgressInsights(insightsDays);
      if (requestId === insightsRequestRef.current) {
        setInsights(data?.insights || null);
      }
    } catch {
      if (requestId === insightsRequestRef.current) {
        toast.error('Unable to load progress insights.');
      }
    }
  }, [insightsDays]);

  useEffect(() => {
    if (activeTab === 'journal') loadJournal();
    else if (activeTab === 'checkin') loadCheckIns();
    else if (activeTab === 'goals') loadGoals();
    else if (activeTab === 'experiences') loadExperiences();
    else if (activeTab === 'insights') loadInsights();
  }, [activeTab, loadJournal, loadCheckIns, loadGoals, loadExperiences, loadInsights]);

  const submitJournal = async (e) => {
    e.preventDefault();
    if (!jForm.title.trim()) return;
    try {
      await createJournalEntry(jForm);
      setJForm({ title: '', entryType: 'general_note', notes: '', tags: '' });
      toast.success('Journal entry saved.');
      await loadJournal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save entry.');
    }
  };

  const submitCheckIn = async (e) => {
    e.preventDefault();
    try {
      await saveDailyCheckIn(cForm);
      toast.success('Daily check-in recorded.');
      await loadCheckIns();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save check-in.');
    }
  };

  const submitGoal = async (e) => {
    e.preventDefault();
    if (!gForm.title.trim()) return;
    try {
      await createPersonalGoal(gForm);
      setGForm({ title: '', category: 'skincare', targetFrequency: '', description: '' });
      toast.success('Goal added.');
      await loadGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create goal.');
    }
  };

  const submitExperience = async (e) => {
    e.preventDefault();
    if (!eForm.productName.trim()) return;
    try {
      await createProductExperience(eForm);
      setEForm({
        productName: '',
        domain: 'skincare',
        startedDate: '',
        perceivedSuitability: 'undecided',
        discomfortReported: false,
        notes: '',
      });
      toast.success('Product experience saved privately.');
      await loadExperiences();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save product experience.');
    }
  };

  const handleDeleteJournalEntry = async (id) => {
    try {
      await deleteJournalEntry(id);
      toast.success('Journal entry deleted.');
      await loadJournal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete journal entry.');
    }
  };

  const handleDeleteCheckIn = async (id) => {
    try {
      await deleteDailyCheckIn(id);
      toast.success('Check-in deleted.');
      await loadCheckIns();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete check-in.');
    }
  };

  const handleGoalStatus = async (id, status) => {
    try {
      await updatePersonalGoal(id, { status });
      toast.success(status === 'completed' ? 'Goal completed.' : status === 'paused' ? 'Goal paused.' : 'Goal resumed.');
      await loadGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update goal.');
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await deletePersonalGoal(id);
      toast.success('Goal deleted.');
      await loadGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete goal.');
    }
  };

  const handleDeleteExperience = async (id) => {
    try {
      await deleteProductExperience(id);
      toast.success('Product experience deleted.');
      await loadExperiences();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete product experience.');
    }
  };

  const chartData =
    insights?.dailyActivity?.length > 0
      ? {
          labels: insights.dailyActivity.map((d) => d.dateKey.slice(5)),
          datasets: [
            {
              label: 'Completed steps',
              data: insights.dailyActivity.map((d) => d.completed),
              backgroundColor: 'rgba(107, 70, 193, 0.78)',
              borderRadius: 6,
            },
            {
              label: 'Skipped steps',
              data: insights.dailyActivity.map((d) => d.skipped),
              backgroundColor: 'rgba(236, 72, 153, 0.48)',
              borderRadius: 6,
            },
          ],
        }
      : null;

  return (
    <div className="dashboard-page rh-page rh-page--compact-cards">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="lavender"
          breadcrumbs={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Journal & Progress' },
          ]}
          eyebrow="Personalization & Reflection"
          title="My Beauty Journal, Check-ins & Progress Insights"
          subtitle="Record private skincare and haircare observations, reflect on routines and products, set flexible goals, and review honest summaries built from your saved records."
        />

        <div className="rh-tabs" role="tablist" aria-label="Beauty journal sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`rh-tab-btn${activeTab === t.id ? ' is-active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              <Icon name={t.icon} size={16} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {activeTab === 'journal' && (
          <div>
            <section className="rh-panel">
              <h2 style={{ marginTop: 0 }}>New Private Journal Entry</h2>
              <div className="rh-notice">
                <Icon name="lock" size={18} />
                <span>
                  Text entries are private to your account. Optional private photo journaling is currently deferred until secure private object storage is configured.
                </span>
              </div>
              <form onSubmit={submitJournal}>
                <div className="rh-form-grid">
                  <div className="rh-field">
                    <label htmlFor="j-title">Title</label>
                    <input
                      id="j-title"
                      type="text"
                      className="form-input"
                      required
                      value={jForm.title}
                      onChange={(e) => setJForm((p) => ({ ...p, title: e.target.value }))}
                      placeholder="e.g., Tried a simpler evening routine"
                    />
                  </div>
                  <div className="rh-field">
                    <label htmlFor="j-type">Entry Type</label>
                    <select
                      id="j-type"
                      className="form-select"
                      value={jForm.entryType}
                      onChange={(e) => setJForm((p) => ({ ...p, entryType: e.target.value }))}
                    >
                      {Object.entries(ENTRY_TYPE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>
                  <div className="rh-field">
                    <label htmlFor="j-tags">Tags (comma-separated, opt.)</label>
                    <input
                      id="j-tags"
                      type="text"
                      className="form-input"
                      value={jForm.tags}
                      onChange={(e) => setJForm((p) => ({ ...p, tags: e.target.value }))}
                      placeholder="dryness, winter, wash-day"
                    />
                  </div>
                </div>
                <div className="rh-field" style={{ marginBottom: '0.85rem' }}>
                  <label htmlFor="j-notes">Notes (optional)</label>
                  <textarea
                    id="j-notes"
                    className="form-input"
                    rows={3}
                    value={jForm.notes}
                    onChange={(e) => setJForm((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Write any personal observation..."
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">Save Entry</button>
              </form>
            </section>

            <section className="rh-panel">
              <div className="rh-header">
                <h2 style={{ margin: 0 }}>Journal History ({entries.length})</h2>
                <div className="rh-actions">
                  <input
                    type="search"
                    className="form-input rh-filter-input"
                    placeholder="Search entries..."
                    aria-label="Search journal entries"
                    value={jSearch}
                    onChange={(e) => setJSearch(e.target.value)}
                  />
                  <select
                    className="form-select rh-filter-select"
                    aria-label="Filter journal entries by type"
                    value={jType}
                    onChange={(e) => setJType(e.target.value)}
                  >
                    <option value="">All types</option>
                    {Object.entries(ENTRY_TYPE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
              </div>
              {entries.length === 0 ? (
                <div className="rh-empty">
                  <p className="rh-muted">Your beauty journal is empty. Add a quick reflection above to start tracking your experiences.</p>
                </div>
              ) : (
                <div className="rh-stack">
                  {entries.map((item) => (
                    <article key={item.id} className="rh-card">
                      <div className="rh-card-head">
                        <div>
                          <h3 style={{ margin: 0 }}>{item.title}</h3>
                          <div className="rh-muted">
                            {item.entryDate} · {ENTRY_TYPE_LABELS[item.entryType] || item.entryType}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDeleteJournalEntry(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                      {item.notes && <p style={{ margin: '0.25rem 0', fontSize: '0.9rem' }}>{item.notes}</p>}
                      {item.tags?.length > 0 && (
                        <div className="rh-days-row">
                          {item.tags.map((tag) => (
                            <span key={tag} className="rh-badge rh-badge--purple">#{tag}</span>
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'checkin' && (
          <div>
            <section className="rh-panel">
              <h2 style={{ marginTop: 0 }}>Quick Daily Check-in</h2>
              <p className="rh-muted">Optional self-reported observations—not objective measurements or medical assessments.</p>
              <form onSubmit={submitCheckIn}>
                <div className="rh-form-grid">
                  <div className="rh-field">
                    <label htmlFor="c-type">Check-in Type</label>
                    <select
                      id="c-type"
                      className="form-select"
                      value={cForm.type}
                      onChange={(e) => setCForm((p) => ({ ...p, type: e.target.value }))}
                    >
                      <option value="skincare">Skincare</option>
                      <option value="haircare">Haircare</option>
                    </select>
                  </div>
                  {cForm.type === 'skincare' ? (
                    <>
                      {['hydration', 'dryness', 'oiliness', 'sensitivity'].map((field) => (
                        <div key={field} className="rh-field">
                          <label htmlFor={`c-${field}`} style={{ textTransform: 'capitalize' }}>{field}</label>
                          <select
                            id={`c-${field}`}
                            className="form-select"
                            value={cForm[field]}
                            onChange={(e) => setCForm((p) => ({ ...p, [field]: e.target.value }))}
                          >
                            <option value="">Skip</option>
                            <option value="low">Low</option>
                            <option value="mild">Mild</option>
                            <option value="moderate">Moderate</option>
                            <option value="high">High</option>
                          </select>
                        </div>
                      ))}
                    </>
                  ) : (
                    <>
                      {['frizz', 'manageability', 'scalpComfort'].map((field) => (
                        <div key={field} className="rh-field">
                          <label htmlFor={`c-${field}`}>{field === 'scalpComfort' ? 'Scalp comfort' : field}</label>
                          <select
                            id={`c-${field}`}
                            className="form-select"
                            value={cForm[field]}
                            onChange={(e) => setCForm((p) => ({ ...p, [field]: e.target.value }))}
                          >
                            <option value="">Skip</option>
                            <option value="low">Low</option>
                            <option value="mild">Mild</option>
                            <option value="moderate">Moderate</option>
                            <option value="high">High</option>
                          </select>
                        </div>
                      ))}
                    </>
                  )}
                </div>
                <div className="rh-field" style={{ marginBottom: '0.85rem' }}>
                  <label htmlFor="c-notes">Notes (optional)</label>
                  <input
                    id="c-notes"
                    type="text"
                    className="form-input"
                    value={cForm.notes}
                    onChange={(e) => setCForm((p) => ({ ...p, notes: e.target.value }))}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">Save Today&apos;s Check-in</button>
              </form>
            </section>

            <section className="rh-panel">
              <h2 style={{ marginTop: 0 }}>Recent Check-ins ({checkIns.length})</h2>
              {checkIns.length === 0 ? (
                <p className="rh-muted">No check-ins recorded yet.</p>
              ) : (
                <div className="rh-stack">
                  {checkIns.map((c) => (
                    <div key={c.id} className="rh-step-row">
                      <div>
                        <strong>{c.dateKey} · {c.type}</strong>
                        <div className="rh-muted">{c.notes || 'Observation logged'}</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleDeleteCheckIn(c.id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'goals' && (
          <div>
            <section className="rh-panel">
              <h2 style={{ marginTop: 0 }}>Create a Flexible Goal</h2>
              <form onSubmit={submitGoal}>
                <div className="rh-form-grid">
                  <div className="rh-field">
                    <label htmlFor="g-title">Goal Title</label>
                    <input
                      id="g-title"
                      type="text"
                      className="form-input"
                      required
                      value={gForm.title}
                      onChange={(e) => setGForm((p) => ({ ...p, title: e.target.value }))}
                      placeholder="e.g., Remember daytime sunscreen"
                    />
                  </div>
                  <div className="rh-field">
                    <label htmlFor="g-cat">Category</label>
                    <select
                      id="g-cat"
                      className="form-select"
                      value={gForm.category}
                      onChange={(e) => setGForm((p) => ({ ...p, category: e.target.value }))}
                    >
                      <option value="skincare">Skincare</option>
                      <option value="haircare">Haircare</option>
                      <option value="custom">Custom</option>
                    </select>
                  </div>
                  <div className="rh-field">
                    <label htmlFor="g-freq">Target Frequency (opt.)</label>
                    <input
                      id="g-freq"
                      type="text"
                      className="form-input"
                      value={gForm.targetFrequency}
                      onChange={(e) => setGForm((p) => ({ ...p, targetFrequency: e.target.value }))}
                      placeholder="e.g., 5 days/week"
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-sm">Add Goal</button>
              </form>
            </section>

            <section className="rh-panel">
              <h2 style={{ marginTop: 0 }}>My Goals ({goals.length})</h2>
              {goals.length === 0 ? (
                <p className="rh-muted">No goals yet. Goals are optional and do not guarantee specific cosmetic outcomes.</p>
              ) : (
                <div className="rh-grid">
                  {goals.map((g) => (
                    <article key={g.id} className="rh-card">
                      <div className="rh-card-head">
                        <div>
                          <h3 style={{ margin: 0 }}>{g.title}</h3>
                          <div className="rh-muted">{g.category} {g.targetFrequency ? `· ${g.targetFrequency}` : ''}</div>
                        </div>
                        <span className={`rh-badge ${g.status === 'completed' ? 'rh-badge--success' : g.status === 'active' ? 'rh-badge--purple' : 'rh-badge--muted'}`}>
                          {g.status}
                        </span>
                      </div>
                      <div className="rh-actions" style={{ marginTop: 'auto' }}>
                        {g.status === 'active' && (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => handleGoalStatus(g.id, 'completed')}>Complete</button>
                        )}
                        {g.status === 'active' && (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleGoalStatus(g.id, 'paused')}>Pause</button>
                        )}
                        {g.status === 'paused' && (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleGoalStatus(g.id, 'active')}>Resume</button>
                        )}
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleDeleteGoal(g.id)}>Delete</button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'experiences' && (
          <div>
            <section className="rh-panel">
              <h2 style={{ marginTop: 0 }}>Log a Private Product Experience</h2>
              <p className="rh-muted">Private personal notes only—never turned into public reviews or ratings.</p>
              <form onSubmit={submitExperience}>
                <div className="rh-form-grid">
                  <div className="rh-field">
                    <label htmlFor="e-name">Product Name</label>
                    <input
                      id="e-name"
                      type="text"
                      className="form-input"
                      required
                      value={eForm.productName}
                      onChange={(e) => setEForm((p) => ({ ...p, productName: e.target.value }))}
                    />
                  </div>
                  <div className="rh-field">
                    <label htmlFor="e-domain">Domain</label>
                    <select
                      id="e-domain"
                      className="form-select"
                      value={eForm.domain}
                      onChange={(e) => setEForm((p) => ({ ...p, domain: e.target.value }))}
                    >
                      <option value="skincare">Skincare</option>
                      <option value="haircare">Haircare</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="rh-field">
                    <label htmlFor="e-start">Started Date (opt.)</label>
                    <input
                      id="e-start"
                      type="date"
                      className="form-input"
                      value={eForm.startedDate}
                      onChange={(e) => setEForm((p) => ({ ...p, startedDate: e.target.value }))}
                    />
                  </div>
                  <div className="rh-field">
                    <label htmlFor="e-suit">Perceived Suitability</label>
                    <select
                      id="e-suit"
                      className="form-select"
                      value={eForm.perceivedSuitability}
                      onChange={(e) => setEForm((p) => ({ ...p, perceivedSuitability: e.target.value }))}
                    >
                      <option value="undecided">Undecided</option>
                      <option value="liked">Liked</option>
                      <option value="neutral">Neutral</option>
                      <option value="mixed">Mixed</option>
                      <option value="did_not_suit">Did not suit</option>
                      <option value="discomfort_reported">Discomfort reported</option>
                    </select>
                  </div>
                </div>
                <div className="rh-field" style={{ marginBottom: '0.85rem' }}>
                  <label htmlFor="e-notes">Experience Notes (opt.)</label>
                  <input
                    id="e-notes"
                    type="text"
                    className="form-input"
                    value={eForm.notes}
                    onChange={(e) => setEForm((p) => ({ ...p, notes: e.target.value }))}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">Save Experience</button>
              </form>
            </section>

            <section className="rh-panel">
              <h2 style={{ marginTop: 0 }}>My Product Experiences ({experiences.length})</h2>
              {experiences.length === 0 ? (
                <p className="rh-muted">No product experiences recorded yet.</p>
              ) : (
                <div className="rh-stack">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="rh-step-row">
                      <div>
                        <strong>{exp.productName}</strong> ({exp.domain})
                        <div className="rh-muted">
                          {exp.startedDate ? `Started ${exp.startedDate} · ` : ''}
                          {exp.perceivedSuitability.replace(/_/g, ' ')}
                          {exp.notes ? ` · ${exp.notes}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleDeleteExperience(exp.id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'insights' && (
          <section className="rh-panel">
            <div className="rh-header">
              <div>
                <h2 style={{ margin: 0 }}>Progress Insights</h2>
                <p className="rh-muted">{insights?.boundariesNotice || 'Descriptive summaries built from your actual saved records.'}</p>
              </div>
              <select
                className="form-select rh-filter-select"
                value={insightsDays}
                onChange={(e) => setInsightsDays(Number(e.target.value))}
                aria-label="Date range"
              >
                <option value={7}>Last 7 days</option>
                <option value={14}>Last 14 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
            </div>

            {insights?.insufficientData ? (
              <div className="rh-empty">
                <h3>Not enough data yet</h3>
                <p className="rh-muted">{insights.insufficientDataMessage}</p>
              </div>
            ) : insights ? (
              <>
                <div className="rh-stats">
                  <div className="rh-stat">
                    <div className="rh-stat-val">{insights.habits?.amDaysLast7 ?? 0}/7</div>
                    <div className="rh-stat-label">Morning Days (7d)</div>
                  </div>
                  <div className="rh-stat">
                    <div className="rh-stat-val">{insights.habits?.pmDaysLast7 ?? 0}/7</div>
                    <div className="rh-stat-label">Evening Days (7d)</div>
                  </div>
                  <div className="rh-stat">
                    <div className="rh-stat-val">{insights.habits?.totalJournalEntries ?? 0}</div>
                    <div className="rh-stat-label">Journal Entries</div>
                  </div>
                  <div className="rh-stat">
                    <div className="rh-stat-val">{insights.habits?.goals?.completed ?? 0}</div>
                    <div className="rh-stat-label">Goals Completed</div>
                  </div>
                </div>

                {insights.weeklyReport && (
                  <div className="rh-card" style={{ marginBottom: '1.25rem', background: 'var(--color-surface-subtle)', display: 'grid', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                      <h3 style={{ margin: 0 }}>Weekly Beauty Report ({insights.weeklyReport.period?.startKey} – {insights.weeklyReport.period?.endKey})</h3>
                      <span className="rh-badge rh-badge--muted">Descriptive only</span>
                    </div>
                    <p className="rh-muted" style={{ margin: 0, fontSize: '0.86rem' }}>
                      Completed <strong>{insights.weeklyReport.routineAdherence?.completedSteps ?? 0}</strong> step(s) across{' '}
                      <strong>{insights.weeklyReport.routineAdherence?.activeDays ?? 0}</strong> day(s)
                      {' '}(previous 7d: {insights.weeklyReport.routineAdherence?.previousWeekCompletedSteps ?? 0}).{' '}
                      Journal entries: <strong>{insights.weeklyReport.journalEntriesCount ?? 0}</strong> ·{' '}
                      Check-ins: <strong>{insights.weeklyReport.checkInsCount ?? 0}</strong> ·{' '}
                      Products introduced: <strong>{insights.weeklyReport.introducedProducts?.length ?? 0}</strong>.
                    </p>
                    {insights.weeklyReport.introducedProducts?.length > 0 && (
                      <div style={{ fontSize: '0.84rem' }}>
                        <strong>Introduced this week:</strong>{' '}
                        {insights.weeklyReport.introducedProducts.map((p) => `${p.productName} (${p.startedDate})`).join(', ')}
                      </div>
                    )}
                    <p className="rh-muted" style={{ margin: 0, fontSize: '0.78rem' }}>{insights.weeklyReport.notice}</p>
                  </div>
                )}

                {insights.summaries?.length > 0 && (
                  <div className="rh-stack" style={{ marginBottom: '1.25rem' }}>
                    {insights.summaries.map((s, idx) => (
                      <div key={idx} className="rh-notice" style={{ marginBottom: 0 }}>
                        <Icon name="info" size={18} />
                        <div>
                          <div>{s.text}</div>
                          <div className="rh-muted">Source: {s.source}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {chartData && (
                  <div style={{ maxWidth: '720px', marginTop: '1rem' }}>
                    <h3 style={{ marginTop: 0 }}>Recorded Routine Activity</h3>
                    <Bar
                      data={chartData}
                      options={{
                        responsive: true,
                        plugins: { legend: { position: 'bottom' } },
                        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
                      }}
                    />
                  </div>
                )}
              </>
            ) : null}
          </section>
        )}
      </div>
    </div>
  );
}

export default JournalHub;
