import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import {
  getHaircarePlan,
  getHairProfile,
  getRoutineToday,
  listPersonalGoals,
} from '../services/api.js';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';

const HAIR_WORKSPACES = [
  { to: '/haircare/assessment', icon: 'leaf', title: 'Hair Profile & Detection', desc: 'Review or update all 6 independent hair characteristics.' },
  { to: '/haircare', icon: 'bulb', title: 'Hair & Scalp Education', desc: 'Explore curl pattern, porosity, and scalp care guides.' },
  { to: '/haircare-plan', icon: 'calendar', title: 'Wash-Day Planner', desc: 'Organize wash cadence, conditioning, and optional masks.' },
  { to: '/routines', icon: 'checkCircle', title: 'Hair Routine Studio', desc: 'Track wash-day steps and recurring haircare schedules.' },
  { to: '/products', icon: 'bottle', title: 'Hair Products', desc: 'Explore reference formulations (hair catalog expanding honestly).' },
  { to: '/ingredients', icon: 'shield', title: 'Hair Ingredients', desc: 'Understand cosmetic functions, buildup notes, and cautions.' },
  { to: '/journal?tab=goals', icon: 'target', title: 'Hair Goals', desc: 'Create and track personal wash-day and care goals.' },
  { to: '/journal', icon: 'chart', title: 'Hair Journal & Progress', desc: 'Record scalp feel, dryness, and wash-day reflections.' },
];

function HairDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [plan, setPlan] = useState(null);
  const [todayItems, setTodayItems] = useState([]);
  const [hairGoals, setHairGoals] = useState([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([
      getHairProfile(),
      getHaircarePlan(),
      getRoutineToday(),
      listPersonalGoals(),
    ])
      .then(([profRes, planRes, todayRes, goalsRes]) => {
        if (!active) return;
        if (profRes.status === 'fulfilled' && profRes.value?.data?.hasHairProfile) {
          setProfile(profRes.value.data.profile || null);
        }
        if (planRes.status === 'fulfilled' && planRes.value?.data?.plan) {
          setPlan(planRes.value.data.plan);
        }
        if (todayRes.status === 'fulfilled') {
          setTodayItems(Array.isArray(todayRes.value?.data?.items) ? todayRes.value.data.items : []);
        }
        if (goalsRes.status === 'fulfilled') {
          const allGoals = Array.isArray(goalsRes.value?.data?.items) ? goalsRes.value.data.items : [];
          setHairGoals(allGoals.filter((g) => g.category === 'haircare'));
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

  const CHARACTERISTICS = [
    {
      label: 'Curl Pattern',
      value: profile?.hairType?.value || 'Not assessed',
      hint: 'Type 1 straight, Type 2 wavy, Type 3 curly, or Type 4 coily.',
    },
    {
      label: 'Strand Thickness',
      value: profile?.strandThickness?.value || profile?.texture?.value || 'Not assessed',
      hint: 'Fine, medium, or coarse individual strand feel.',
    },
    {
      label: 'Hair Density',
      value: profile?.density?.value || 'Not assessed',
      hint: 'Low, medium, or high scalp visibility (non-clinical).',
    },
    {
      label: 'Hair Porosity',
      value: profile?.porosity?.value || 'Not assessed',
      hint: 'Moisture absorption & drying observations (not float test).',
    },
    {
      label: 'Scalp Profile',
      value: profile?.scalpType?.value || 'Not assessed',
      hint: 'Normal, oily, dry, or sensitive tendency.',
    },
    {
      label: 'Hair Condition',
      value:
        Array.isArray(profile?.concerns) && profile.concerns.length > 0
          ? profile.concerns.slice(0, 2).join(', ')
          : 'Not recorded',
      hint: 'Frizz, dryness, breakage, or manageability observations.',
    },
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-container" style={{ display: 'grid', gap: '1.5rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Hair Care', to: '/haircare/overview' },
            { label: 'Workspace' },
          ]}
        />

        {/* Workspace Header */}
        <header
          className="card"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.25rem',
            padding: 'clamp(1.4rem, 3vw, 2rem)',
            background:
              'linear-gradient(135deg, rgba(240, 249, 255, 0.92) 0%, rgba(244, 238, 255, 0.9) 100%)',
            border: '1px solid rgba(107, 70, 193, 0.14)',
          }}
        >
          <div style={{ maxWidth: '620px' }}>
            <span className="eyebrow" style={{ marginBottom: '0.5rem', display: 'inline-flex' }}>
              <BrandSparkle size={13} /> Hair Care Workspace · Glow with AI
            </span>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.65rem, 3vw, 2.2rem)' }}>
              Your Hair, Your Care
            </h1>
            <p style={{ margin: 0, color: 'var(--color-body)' }}>
              Understand your hair characteristics, explore your scalp profile, and build a personalised haircare
              routine — completely independent from your skin profile.
            </p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/haircare/assessment" className="btn btn-primary btn-sm">
              Discover Hair Type
            </Link>
            <Link to="/haircare-plan" className="btn btn-secondary btn-sm">
              Weekly Care Plan
            </Link>
          </div>
        </header>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        {/* Top Live Status Row */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
          }}
          aria-label="Hair care status overview"
        >
          <div className="card" style={{ display: 'grid', gap: '0.35rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>Hair Type</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.92rem' }}>
              {loading ? 'Loading…' : profile?.hairType?.value || 'Not assessed yet'}
            </span>
            <Link to="/haircare/assessment" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Update assessment →
            </Link>
          </div>

          <div className="card" style={{ display: 'grid', gap: '0.35rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>Scalp Profile</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.92rem' }}>
              {loading ? 'Loading…' : profile?.scalpType?.value || 'Not assessed yet'}
            </span>
            <Link to="/haircare" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Scalp guidance →
            </Link>
          </div>

          <div className="card" style={{ display: 'grid', gap: '0.35rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>Hair Goals</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.92rem' }}>
              {loading
                ? 'Loading…'
                : hairGoals.length > 0
                  ? `${hairGoals.length} active hair goal(s).`
                  : 'No hair goals saved yet.'}
            </span>
            <Link to="/journal?tab=goals" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Manage goals →
            </Link>
          </div>

          <div className="card" style={{ display: 'grid', gap: '0.35rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>Today&apos;s Routines</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.92rem' }}>
              {loading
                ? 'Loading…'
                : todayItems.length > 0
                  ? `${doneToday} of ${todayItems.length} scheduled step(s) done.`
                  : plan
                    ? 'Weekly plan saved — schedule in Routine Studio.'
                    : 'No wash-day routines scheduled yet.'}
            </span>
            <Link to="/routines" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Open Routine Studio →
            </Link>
          </div>
        </section>

        {/* Prominent Hair Type Detection Centre */}
        <section className="card" aria-labelledby="hair-detection-centre">
          <div style={{ marginBottom: '1rem' }}>
            <h2 id="hair-detection-centre" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Discover Your Hair Type
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Choose a guided manual check or review our honest AI visual assessment status.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '1rem',
            }}
          >
            <article className="quick-start-card" style={{ display: 'grid', gap: '0.6rem' }}>
              <strong><Icon name="leaf" size={16} /> Manual Hair Assessment</strong>
              <span>
                Guided 6-attribute check covering curl pattern, strand thickness, density, porosity, scalp feel, and
                condition observations.
              </span>
              <Link to="/haircare/assessment" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
                Start Manual Assessment
              </Link>
            </article>

            <article className="quick-start-card" style={{ display: 'grid', gap: '0.6rem' }}>
              <strong><Icon name="scan" size={16} /> AI Hair Assessment (Not Connected)</strong>
              <span>
                No validated hair-vision AI model is currently connected in this build. A photo alone cannot reliably
                determine porosity, thickness, density, or scalp health.
              </span>
              <Link to="/haircare" className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
                Open Hair Education Quiz
              </Link>
            </article>
          </div>
        </section>

        {/* 6 Independent Hair Characteristics Grid (3x2) */}
        <section className="card" aria-labelledby="hair-characteristics-title">
          <div style={{ marginBottom: '1rem' }}>
            <h2 id="hair-characteristics-title" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Your Hair Characteristics
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Each attribute is tracked independently so you can update one characteristic anytime without restarting.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '0.9rem',
            }}
          >
            {CHARACTERISTICS.map((c) => (
              <div
                key={c.label}
                style={{
                  padding: '1rem',
                  borderRadius: '14px',
                  border: '1px solid rgba(107, 70, 193, 0.14)',
                  background: 'var(--surface-card, #ffffff)',
                  display: 'grid',
                  gap: '0.3rem',
                }}
              >
                <strong style={{ color: 'var(--color-heading)' }}>{c.label}</strong>
                <span style={{ fontWeight: 600, color: 'var(--color-primary)', fontSize: '0.92rem' }}>
                  {loading ? 'Loading…' : c.value}
                </span>
                <span style={{ color: 'var(--color-muted)', fontSize: '0.82rem' }}>{c.hint}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Balanced 4x2 Hair Care Workspaces */}
        <section className="card" aria-labelledby="hair-workspaces-grid-title">
          <div style={{ marginBottom: '1rem' }}>
            <h2 id="hair-workspaces-grid-title" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Hair Care Workspaces
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Every haircare workflow opens its own dedicated page.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '0.9rem',
            }}
          >
            {HAIR_WORKSPACES.map((ws) => (
              <Link
                key={ws.to}
                to={ws.to}
                className="quick-start-card"
                style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', textDecoration: 'none' }}
              >
                <strong style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Icon name={ws.icon} size={16} /> {ws.title}
                </strong>
                <span style={{ fontSize: '0.86rem', flexGrow: 1 }}>{ws.desc}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default HairDashboard;
