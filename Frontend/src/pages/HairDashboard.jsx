import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { flattenTodayRoutines } from '../utils/routineSchedule.js';
import {
  getHaircarePlan,
  getHairProfile,
  getRoutineToday,
  listDailyCheckIns,
  listJournalEntries,
  listPersonalGoals,
  saveDailyCheckIn,
} from '../services/api.js';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';

const DISCOVERY_CARDS = [
  { to: '/products?domain=haircare', icon: 'bottle', title: 'Hair Products', desc: 'Browse 84 haircare formulation references.' },
  { to: '/ingredients', icon: 'shield', title: 'Hair Ingredients', desc: 'Understand cosmetic functions and cautions.' },
  { to: '/learn', icon: 'bulb', title: 'Haircare Academy', desc: 'Structured lessons and knowledge checks.' },
  { to: '/shelf', icon: 'checkCircle', title: 'My Shelf', desc: 'Track products you own and opening dates.' },
];

function HairDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [plan, setPlan] = useState(null);
  const [todayItems, setTodayItems] = useState([]);
  const [hairGoals, setHairGoals] = useState([]);
  const [hairJournal, setHairJournal] = useState([]);
  const [hairCheckIns, setHairCheckIns] = useState([]);
  const [logForm, setLogForm] = useState({ frizz: '', scalpComfort: '', washDayExperience: '' });
  const [savingLog, setSavingLog] = useState(false);

  const loadHairCheckIns = useCallback(async () => {
    try {
      const { data } = await listDailyCheckIns({ type: 'haircare' });
      const items = Array.isArray(data?.items) ? data.items : [];
      setHairCheckIns(items.slice(0, 5));
    } catch {
      // Keep non-fatal empty state
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([
      getHairProfile(),
      getHaircarePlan(),
      getRoutineToday(),
      listPersonalGoals(),
      listJournalEntries({ limit: 12 }),
      listDailyCheckIns({ type: 'haircare' }),
    ])
      .then(([profRes, planRes, todayRes, goalsRes, journalRes, ciRes]) => {
        if (!active) return;
        if (profRes.status === 'fulfilled' && profRes.value?.data?.hasHairProfile) {
          setProfile(profRes.value.data.profile || null);
        }
        if (planRes.status === 'fulfilled' && planRes.value?.data?.plan) {
          setPlan(planRes.value.data.plan);
        }
        if (todayRes.status === 'fulfilled') {
          setTodayItems(
            flattenTodayRoutines(todayRes.value?.data).filter((i) => i.routineType === 'haircare')
          );
        }
        if (goalsRes.status === 'fulfilled') {
          const allGoals = Array.isArray(goalsRes.value?.data?.items) ? goalsRes.value.data.items : [];
          setHairGoals(allGoals.filter((g) => g.category === 'haircare'));
        }
        if (journalRes.status === 'fulfilled') {
          const allEntries = Array.isArray(journalRes.value?.data?.items) ? journalRes.value.data.items : [];
          setHairJournal(
            allEntries
              .filter((e) => String(e.entryType || '').includes('hair') || e.category === 'hair')
              .slice(0, 4)
          );
        }
        if (ciRes.status === 'fulfilled') {
          setHairCheckIns((Array.isArray(ciRes.value?.data?.items) ? ciRes.value.data.items : []).slice(0, 5));
        }
        if (profRes.status === 'rejected' && planRes.status === 'rejected') {
          setError('Could not load your Hair Care workspace right now.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveHairLog = async (e) => {
    e.preventDefault();
    if (!logForm.frizz && !logForm.scalpComfort && !logForm.washDayExperience.trim()) {
      toast.info('Record at least one hair observation before saving.');
      return;
    }
    setSavingLog(true);
    try {
      const todayKey = new Date().toISOString().slice(0, 10);
      await saveDailyCheckIn({
        type: 'haircare',
        dateKey: todayKey,
        frizz: logForm.frizz || null,
        scalpComfort: logForm.scalpComfort || null,
        washDayExperience: logForm.washDayExperience.trim(),
      });
      toast.success('Haircare progress log saved.');
      setLogForm({ frizz: '', scalpComfort: '', washDayExperience: '' });
      loadHairCheckIns();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to save haircare check-in.');
    } finally {
      setSavingLog(false);
    }
  };

  const doneToday = todayItems.filter((item) => item?.completed).length;
  const savedConcerns = Array.isArray(profile?.concerns) ? profile.concerns : [];
  const assessmentHistory = Array.isArray(profile?.history)
    ? profile.history
    : Array.isArray(profile?.assessmentHistory)
      ? profile.assessmentHistory
      : [];
  const planSteps = Array.isArray(plan?.steps) ? plan.steps : [];
  const washSchedule = plan?.washSchedule || plan?.weeklySchedule || null;

  return (
    <div className="dashboard-page dashboard-page--compact-workspaces">
      <div className="dashboard-container" style={{ display: 'grid', gap: '1.5rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Hair Care Dashboard' },
          ]}
        />

        {/* A. Compact Welcome & Hero */}
        <header className="workspace-hero-card workspace-hero-card--hair">
          <div style={{ maxWidth: '620px' }}>
            <span className="eyebrow" style={{ marginBottom: '0.45rem', display: 'inline-flex' }}>
              <BrandSparkle size={13} /> Hair Care Command Centre · Glow with AI
            </span>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.65rem, 3vw, 2.2rem)' }}>
              Your Hair, Your Care
            </h1>
            <p style={{ margin: 0, color: 'var(--color-body)' }}>
              Understand your hair, care for your scalp, and build a routine that works with your hair&apos;s needs.
            </p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/haircare/assessment/manual" className="btn btn-primary btn-sm">
              {profile ? 'Update Hair Profile' : 'Complete Hair Profile'}
            </Link>
            <Link to="/learn" className="btn btn-secondary btn-sm">
              Explore Haircare Guides
            </Link>
          </div>
        </header>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        {/* B. My Hair Profile */}
        <section className="card" aria-labelledby="my-hair-profile-title">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <div>
              <h2 id="my-hair-profile-title" className="card-title" style={{ marginBottom: '0.2rem' }}>
                My Hair Profile
              </h2>
              <p className="card-subtitle" style={{ margin: 0 }}>
                {loading
                  ? 'Loading your hair profile…'
                  : profile
                    ? `User-confirmed attributes · Last updated ${
                        profile.updatedAt ? new Date(profile.updatedAt).toLocaleDateString() : 'recently'
                      }`
                    : 'Guided self-assessment across six independent characteristics — no AI model required.'}
              </p>
            </div>
            {profile && (
              <Link to="/haircare/assessment/manual" className="btn btn-secondary btn-sm">
                Update Hair Profile
              </Link>
            )}
          </div>

          {!loading && !profile ? (
            <div
              style={{
                padding: '1.25rem',
                borderRadius: '14px',
                border: '1px solid rgba(107, 70, 193, 0.16)',
                background: 'var(--color-primary-soft, #f3e8ff)',
                display: 'grid',
                gap: '0.85rem',
              }}
            >
              <p style={{ margin: 0, lineHeight: 1.6 }}>
                Discover your <strong>Curl Pattern</strong>, <strong>Strand Thickness</strong>,{' '}
                <strong>Hair Density</strong>, <strong>Hair Porosity</strong>, <strong>Scalp Profile</strong>, and{' '}
                <strong>Hair Condition</strong> step by step through practical observation.
              </p>
              <div>
                <Link to="/haircare/assessment/manual" className="btn btn-primary">
                  <Icon name="leaf" size={16} /> Start Manual Hair Assessment
                </Link>
              </div>
            </div>
          ) : profile ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: '0.85rem',
              }}
            >
              {[
                { label: 'Curl Pattern', val: profile.hairType?.value || 'Not specified' },
                { label: 'Strand Thickness', val: profile.strandThickness?.value || 'Not specified' },
                { label: 'Hair Density', val: profile.density?.value || 'Not specified' },
                { label: 'Hair Porosity', val: profile.porosity?.value || 'Not specified' },
                { label: 'Scalp Profile', val: profile.scalpType?.value || 'Not specified' },
                {
                  label: 'Hair Condition',
                  val: savedConcerns.length > 0 ? savedConcerns.join(', ') : 'None recorded',
                },
              ].map((attr) => (
                <div
                  key={attr.label}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '12px',
                    border: '1px solid rgba(107, 70, 193, 0.14)',
                  }}
                >
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>{attr.label}</div>
                  <strong style={{ color: 'var(--color-heading)' }}>{attr.val}</strong>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        {/* C & E. Today's Hair Care + Wash-Day Weekly Plan */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '1.15rem',
          }}
        >
          <section className="card" aria-labelledby="todays-haircare-title" style={{ display: 'grid', gap: '0.75rem' }}>
            <h2 id="todays-haircare-title" className="card-title" style={{ margin: 0 }}>
              Today&apos;s Hair Care
            </h2>
            {loading ? (
              <p className="card-subtitle" style={{ margin: 0 }}>Loading today&apos;s routine…</p>
            ) : todayItems.length > 0 ? (
              <>
                <p style={{ margin: 0, fontWeight: 600 }}>
                  {doneToday} of {todayItems.length} scheduled step(s) completed today
                </p>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.4rem' }}>
                  {todayItems.slice(0, 5).map((item, idx) => (
                    <li
                      key={item.stepId || idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        fontSize: '0.88rem',
                        padding: '0.45rem 0.65rem',
                        borderRadius: '8px',
                        border: '1px solid rgba(107, 70, 193, 0.12)',
                      }}
                    >
                      <span>{item.stepTitle || item.routineTitle || 'Haircare step'}</span>
                      <span className="rh-badge">{item.completed ? 'Done' : 'Pending'}</span>
                    </li>
                  ))}
                </ul>
                <Link to="/routines" className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
                  Open Routine Studio
                </Link>
              </>
            ) : (
              <>
                <p className="card-subtitle" style={{ margin: 0 }}>
                  You haven&apos;t created a haircare routine yet.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  <Link to="/routines?tab=templates" className="btn btn-primary btn-sm">
                    Create Hair Routine
                  </Link>
                  <Link to="/haircare-plan" className="btn btn-secondary btn-sm">
                    Build Wash-Day Plan
                  </Link>
                </div>
              </>
            )}
          </section>

          <section className="card" aria-labelledby="weekly-washday-title" style={{ display: 'grid', gap: '0.75rem' }}>
            <h2 id="weekly-washday-title" className="card-title" style={{ margin: 0 }}>
              Wash-Day &amp; Weekly Plan
            </h2>
            {loading ? (
              <p className="card-subtitle" style={{ margin: 0 }}>Loading weekly plan…</p>
            ) : plan ? (
              <>
                {washSchedule?.frequency && (
                  <p style={{ margin: 0, fontWeight: 600 }}>
                    Wash frequency: {washSchedule.frequency}
                  </p>
                )}
                {planSteps.length > 0 ? (
                  <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.7, fontSize: '0.9rem' }}>
                    {planSteps.slice(0, 4).map((s, idx) => (
                      <li key={s.id || idx}>{s.title || s.name || s.category || 'Care step'}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="card-subtitle" style={{ margin: 0 }}>
                    Weekly care preferences saved — add or review steps in Wash-Day Plan.
                  </p>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  <Link to="/haircare-plan" className="btn btn-secondary btn-sm">
                    Edit Wash-Day Plan
                  </Link>
                  <Link to="/planner" className="btn btn-secondary btn-sm">
                    View Calendar
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="card-subtitle" style={{ margin: 0 }}>
                  Organise your wash cadence, conditioning, and optional mask steps at your own pace.
                </p>
                <Link to="/haircare-plan" className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
                  Build My Wash-Day Plan
                </Link>
              </>
            )}
          </section>
        </div>

        {/* D & G. Hair Concerns & Goals + Hair Journal & Progress */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '1.15rem',
          }}
        >
          <section className="card" aria-labelledby="hair-goals-title" style={{ display: 'grid', gap: '0.75rem' }}>
            <h2 id="hair-goals-title" className="card-title" style={{ margin: 0 }}>
              Hair Concerns &amp; Goals
            </h2>
            {savedConcerns.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {savedConcerns.map((c) => (
                  <span key={c} className="rh-badge">{c}</span>
                ))}
              </div>
            )}
            {hairGoals.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.75 }}>
                {hairGoals.slice(0, 4).map((g) => (
                  <li key={g._id || g.id}>
                    <strong>{g.title}</strong> ({g.status || 'active'})
                  </li>
                ))}
              </ul>
            ) : (
              <p className="card-subtitle" style={{ margin: 0 }}>
                No personal hair goals saved yet. Set practical goals without clinical promises.
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <Link to="/journal?tab=goals" className="btn btn-secondary btn-sm">Add Goal</Link>
              <Link to="/haircare/assessment/manual" className="btn btn-secondary btn-sm">Edit Concerns</Link>
            </div>
          </section>

          <section className="card" aria-labelledby="hair-journal-title" style={{ display: 'grid', gap: '0.75rem' }}>
            <h2 id="hair-journal-title" className="card-title" style={{ margin: 0 }}>
              Hair Journal &amp; Structured Progress Log
            </h2>
            <form onSubmit={handleSaveHairLog} style={{ display: 'grid', gap: '0.55rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.5rem' }}>
                <select
                  className="form-select"
                  aria-label="Frizz level"
                  value={logForm.frizz}
                  onChange={(e) => setLogForm((p) => ({ ...p, frizz: e.target.value }))}
                >
                  <option value="">Frizz level…</option>
                  <option value="low">Low</option>
                  <option value="moderate">Moderate</option>
                  <option value="high">High</option>
                </select>
                <select
                  className="form-select"
                  aria-label="Scalp comfort"
                  value={logForm.scalpComfort}
                  onChange={(e) => setLogForm((p) => ({ ...p, scalpComfort: e.target.value }))}
                >
                  <option value="">Scalp comfort…</option>
                  <option value="low">Low comfort</option>
                  <option value="moderate">Moderate</option>
                  <option value="high">Comfortable</option>
                </select>
              </div>
              <input
                type="text"
                className="form-input"
                maxLength={300}
                aria-label="Optional wash-day note"
                placeholder="Wash-day note (optional — e.g., light detangling, soft finish)"
                value={logForm.washDayExperience}
                onChange={(e) => setLogForm((p) => ({ ...p, washDayExperience: e.target.value }))}
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }} disabled={savingLog}>
                {savingLog ? 'Saving…' : 'Log Today’s Hair Check-in'}
              </button>
            </form>
            {hairCheckIns.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.65, fontSize: '0.88rem' }}>
                {hairCheckIns.map((ci) => (
                  <li key={ci._id || ci.id || ci.dateKey}>
                    <strong>{ci.dateKey}</strong>
                    {ci.frizz ? ` · Frizz: ${ci.frizz}` : ''}
                    {ci.scalpComfort ? ` · Scalp: ${ci.scalpComfort}` : ''}
                    {ci.washDayExperience ? ` — ${ci.washDayExperience}` : ''}
                  </li>
                ))}
              </ul>
            )}
            {hairJournal.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.75 }}>
                {hairJournal.map((e) => (
                  <li key={e._id || e.id}>
                    <strong>{e.title || 'Hair observation'}</strong>
                    {e.createdAt ? ` · ${new Date(e.createdAt).toLocaleDateString()}` : ''}
                  </li>
                ))}
              </ul>
            ) : hairCheckIns.length === 0 ? (
              <p className="card-subtitle" style={{ margin: 0 }}>
                Record wash-day reflections, scalp comfort, and frizz observations privately above or in your full journal.
              </p>
            ) : null}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <Link to="/journal" className="btn btn-secondary btn-sm">Full Journal</Link>
              <Link to="/progress" className="btn btn-secondary btn-sm">View Progress</Link>
            </div>
          </section>
        </div>

        {/* Assessment History */}
        <section className="card" aria-labelledby="hair-history-title">
          <h2 id="hair-history-title" className="card-title" style={{ marginBottom: '0.45rem' }}>
            Hair Assessment History
          </h2>
          {assessmentHistory.length === 0 ? (
            <p className="card-subtitle" style={{ margin: 0 }}>
              Previous manual hair assessments and profile updates will appear here once recorded.
            </p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.75 }}>
              {assessmentHistory.slice(0, 5).map((item, idx) => (
                <li key={item.id || idx}>
                  <strong>{item.hairType || 'Profile update'}</strong>
                  {item.changeSource ? ` · ${item.changeSource.replace(/_/g, ' ')}` : ''}
                  {item.changedAt ? ` · ${new Date(item.changedAt).toLocaleDateString()}` : ''}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* F. Visual Discovery Cards */}
        <section className="card" aria-labelledby="hair-discovery-title">
          <h2 id="hair-discovery-title" className="card-title" style={{ marginBottom: '0.85rem' }}>
            Explore &amp; Quick Access
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.9rem',
            }}
          >
            {DISCOVERY_CARDS.map((card) => (
              <Link
                key={card.to}
                to={card.to}
                className="quick-start-card"
                style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', textDecoration: 'none' }}
              >
                <strong style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Icon name={card.icon} size={16} /> {card.title}
                </strong>
                <span style={{ fontSize: '0.86rem', flexGrow: 1 }}>{card.desc}</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                  Open →
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default HairDashboard;
