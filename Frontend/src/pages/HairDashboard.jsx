import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { getHaircarePlan, getHairProfile, getRoutineToday } from '../services/api.js';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';

const HAIR_TOOLS = [
  { to: '/haircare/assessment', icon: 'leaf', title: 'Hair Type Detection', desc: 'Assess curl pattern, thickness, density, porosity, scalp & condition.' },
  { to: '/haircare', icon: 'bulb', title: 'Hair Education & Quiz', desc: 'Explore haircare fundamentals and self-assessment guides.' },
  { to: '/haircare-plan', icon: 'clipboard', title: 'Weekly Care Plan', desc: 'Organize wash days and optional conditioning steps.' },
  { to: '/routines', icon: 'checkCircle', title: 'Routine Studio', desc: 'Build tracked wash-day routines and checklists.' },
  { to: '/learn', icon: 'sparkle', title: 'Learning Hub', desc: 'Read Haircare Academy lessons and take quizzes.' },
  { to: '/journal', icon: 'chart', title: 'Journal & Progress', desc: 'Log private scalp and hair observations over time.' },
];

function HairDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [plan, setPlan] = useState(null);
  const [todayItems, setTodayItems] = useState([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([getHairProfile(), getHaircarePlan(), getRoutineToday()])
      .then(([profRes, planRes, todayRes]) => {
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
            { label: 'Hair Care', to: '/haircare/overview' },
            { label: 'Workspace' },
          ]}
        />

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
              'linear-gradient(135deg, rgba(244, 238, 255, 0.92) 0%, rgba(255, 240, 246, 0.88) 100%)',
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
              Dedicated haircare guidance independent from your skin profile — curl pattern, porosity, scalp feel, and
              calm wash-day routines.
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

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1rem',
          }}
          aria-label="Hair care status"
        >
          <div className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>Hair Profile</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.9rem' }}>
              {loading
                ? 'Loading…'
                : profile
                  ? `${profile.hairType?.value || 'Not specified'} · Porosity: ${profile.porosity?.value || 'Not specified'}`
                  : 'Not assessed yet.'}
            </span>
            <Link to="/haircare/assessment" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              {profile ? 'Review attributes →' : 'Start Hair Assessment →'}
            </Link>
          </div>

          <div className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>Weekly Care Plan</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.9rem' }}>
              {loading ? 'Loading…' : plan ? 'Saved weekly plan ready.' : 'No weekly plan saved yet.'}
            </span>
            <Link to="/haircare-plan" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              {plan ? 'Open Weekly Plan →' : 'Create plan →'}
            </Link>
          </div>

          <div className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>Today&apos;s Routines</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.9rem' }}>
              {loading
                ? 'Loading…'
                : todayItems.length > 0
                  ? `${doneToday} of ${todayItems.length} scheduled step(s) done.`
                  : 'No routines scheduled yet.'}
            </span>
            <Link to="/routines" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Open Routine Studio →
            </Link>
          </div>
        </section>

        <section className="card" aria-labelledby="hair-detection-title">
          <div style={{ marginBottom: '0.85rem' }}>
            <h2 id="hair-detection-title" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Discover Your Hair Type
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Guided 6-attribute manual assessment. No validated hair-vision AI model is currently connected, so we
              never pretend a photo measures porosity, density, or scalp health.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <Link to="/haircare/assessment" className="btn btn-primary btn-sm">
              Start Manual Hair Assessment
            </Link>
            <Link to="/haircare" className="btn btn-secondary btn-sm">
              Open Hair Education Quiz
            </Link>
          </div>
        </section>

        <section className="card" aria-labelledby="hair-tools-grid-title">
          <div style={{ marginBottom: '1rem' }}>
            <h2 id="hair-tools-grid-title" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Your Hair Care Tools
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Balanced 3 × 2 grid of dedicated haircare tools.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '0.9rem',
            }}
          >
            {HAIR_TOOLS.map((tool) => (
              <Link
                key={tool.to}
                to={tool.to}
                className="quick-start-card"
                style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', textDecoration: 'none' }}
              >
                <strong style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Icon name={tool.icon} size={16} /> {tool.title}
                </strong>
                <span style={{ fontSize: '0.86rem', flexGrow: 1 }}>{tool.desc}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default HairDashboard;
