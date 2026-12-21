import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import {
  getHaircarePlan,
  getHairProfile,
  getRoutineToday,
  listJournalEntries,
  listPersonalGoals,
} from '../services/api.js';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';

function HairDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [plan, setPlan] = useState(null);
  const [todayItems, setTodayItems] = useState([]);
  const [hairGoals, setHairGoals] = useState([]);
  const [hairJournal, setHairJournal] = useState([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([
      getHairProfile(),
      getHaircarePlan(),
      getRoutineToday(),
      listPersonalGoals(),
      listJournalEntries({ limit: 10 }),
    ])
      .then(([profRes, planRes, todayRes, goalsRes, journalRes]) => {
        if (!active) return;
        if (profRes.status === 'fulfilled' && profRes.value?.data?.hasHairProfile) {
          setProfile(profRes.value.data.profile || null);
        }
        if (planRes.status === 'fulfilled' && planRes.value?.data?.plan) {
          setPlan(planRes.value.data.plan);
        }
        if (todayRes.status === 'fulfilled') {
          const allToday = Array.isArray(todayRes.value?.data?.items) ? todayRes.value.data.items : [];
          setTodayItems(allToday.filter((i) => i?.routineType === 'haircare'));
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

  const doneToday = todayItems.filter((item) => item?.completed).length;

  return (
    <div className="dashboard-page">
      <div className="dashboard-container" style={{ display: 'grid', gap: '1.5rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Hair Care Dashboard' },
          ]}
        />

        {/* A. Compact Welcome & Hero */}
        <header
          className="card"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.25rem',
            padding: 'clamp(1.35rem, 2.8vw, 1.85rem)',
            background:
              'linear-gradient(135deg, rgba(240, 249, 255, 0.92) 0%, rgba(244, 238, 255, 0.9) 100%)',
            border: '1px solid rgba(107, 70, 193, 0.14)',
          }}
        >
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

        {/* B. My Hair Profile (Centrepiece — First-Time vs. Returning) */}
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
                    ? `Last updated: ${profile.updatedAt ? new Date(profile.updatedAt).toLocaleDateString() : 'Saved'}`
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
                  val: Array.isArray(profile.concerns) && profile.concerns.length > 0 ? profile.concerns.join(', ') : 'None recorded',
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

        {/* C & E. Today's Hair Care + Weekly Wash-Day Overview */}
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
                  {doneToday} of {todayItems.length} scheduled haircare step(s) completed today.
                </p>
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
                <p style={{ margin: 0 }}>
                  Your saved weekly haircare plan is ready to review and adjust.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  <Link to="/haircare-plan" className="btn btn-secondary btn-sm">
                    Open Wash-Day Plan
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
                Set practical haircare goals (routine consistency, wash-day rhythm, ingredient learning) without clinical
                promises.
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <Link to="/journal?tab=goals" className="btn btn-secondary btn-sm">Add Goal</Link>
              <Link to="/haircare/assessment/manual" className="btn btn-secondary btn-sm">Edit Observations</Link>
            </div>
          </section>

          <section className="card" aria-labelledby="hair-journal-title" style={{ display: 'grid', gap: '0.75rem' }}>
            <h2 id="hair-journal-title" className="card-title" style={{ margin: 0 }}>
              Hair Journal &amp; Progress
            </h2>
            {hairJournal.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.75 }}>
                {hairJournal.map((e) => (
                  <li key={e._id || e.id}>
                    <strong>{e.title || 'Hair note'}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="card-subtitle" style={{ margin: 0 }}>
                Record wash-day reflections, scalp comfort, and product notes privately in your journal.
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <Link to="/journal" className="btn btn-secondary btn-sm">Record Observation</Link>
              <Link to="/progress" className="btn btn-secondary btn-sm">View Progress</Link>
            </div>
          </section>
        </div>

        {/* F. Compact Haircare Discovery & Quick Access */}
        <section className="card" aria-labelledby="hair-discovery-title">
          <h2 id="hair-discovery-title" className="card-title" style={{ marginBottom: '0.75rem' }}>
            Explore &amp; Quick Access
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <Link to="/products" className="btn btn-secondary btn-sm"><Icon name="bottle" size={14} /> Hair Products</Link>
            <Link to="/ingredients" className="btn btn-secondary btn-sm"><Icon name="shield" size={14} /> Hair Ingredients</Link>
            <Link to="/learn" className="btn btn-secondary btn-sm"><Icon name="bulb" size={14} /> Haircare Academy</Link>
            <Link to="/shelf" className="btn btn-secondary btn-sm"><Icon name="checkCircle" size={14} /> My Shelf</Link>
            <Link to="/routines" className="btn btn-secondary btn-sm"><Icon name="clipboard" size={14} /> Routine Studio</Link>
            <Link to="/planner" className="btn btn-secondary btn-sm"><Icon name="calendar" size={14} /> Planner</Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default HairDashboard;
