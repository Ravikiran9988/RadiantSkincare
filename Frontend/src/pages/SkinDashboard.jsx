import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import {
  fetchDashboardData,
  getRoutineToday,
  getSkincarePlan,
  listPersonalGoals,
} from '../services/api.js';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';

const SKIN_TOOLS = [
  { to: '/skincare-plan', icon: 'sparkle', title: 'AM/PM Skincare Plan', desc: 'Review morning and evening care suggestions.' },
  { to: '/routines', icon: 'checkCircle', title: 'Routine Studio', desc: 'Build tracked routines and daily checklists.' },
  { to: '/products', icon: 'bottle', title: 'Product Explorer', desc: 'Browse 132 validated formulation references.' },
  { to: '/ingredients', icon: 'shield', title: 'Ingredients Guide', desc: 'Check cosmetic functions and cautions.' },
  { to: '/journal', icon: 'chart', title: 'Skin Journal', desc: 'Log private observations and check-ins.' },
  { to: '/progress', icon: 'calendar', title: 'Skin Progress', desc: 'Review recorded history and goals.' },
];

function SkinDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [todayItems, setTodayItems] = useState([]);
  const [plan, setPlan] = useState(null);
  const [skinGoals, setSkinGoals] = useState([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([
      fetchDashboardData(),
      getSkincarePlan(),
      getRoutineToday(),
      listPersonalGoals(),
    ])
      .then(([dashRes, planRes, todayRes, goalsRes]) => {
        if (!active) return;
        if (dashRes.status === 'fulfilled') {
          setHistory(
            Array.isArray(dashRes.value?.data?.analysisHistory)
              ? dashRes.value.data.analysisHistory
              : []
          );
        }
        if (planRes.status === 'fulfilled' && planRes.value?.data?.plan) {
          setPlan(planRes.value.data.plan);
        }
        if (todayRes.status === 'fulfilled') {
          setTodayItems(Array.isArray(todayRes.value?.data?.items) ? todayRes.value.data.items : []);
        }
        if (goalsRes.status === 'fulfilled') {
          const allGoals = Array.isArray(goalsRes.value?.data?.items) ? goalsRes.value.data.items : [];
          setSkinGoals(allGoals.filter((g) => !g.category || g.category === 'skincare'));
        }
        if (dashRes.status === 'rejected' && planRes.status === 'rejected') {
          setError('Could not load your Skin Care workspace right now.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const latest = history[0] || null;
  const doneToday = todayItems.filter((item) => item?.completed).length;

  return (
    <div className="dashboard-page">
      <div className="dashboard-container" style={{ display: 'grid', gap: '1.5rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Skin Care Dashboard' },
          ]}
        />

        {/* 1. Welcome Hero */}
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
              <BrandSparkle size={13} /> Skin Care Workspace · Glow with AI
            </span>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.65rem, 3vw, 2.2rem)' }}>
              Your Skin, Your Care
            </h1>
            <p style={{ margin: 0, color: 'var(--color-body)' }}>
              Understand your skin, explore your skin type, and build a calm care routine that fits your preferences.
            </p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/skincare-plan" className="btn btn-secondary btn-sm">
              My Skincare Plan
            </Link>
            <Link to="/routines" className="btn btn-secondary btn-sm">
              Routine Studio
            </Link>
          </div>
        </header>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        {/* 2. Discover Your Skin Type — Immediately Below Welcome Hero */}
        <section className="card" aria-labelledby="skin-detection-title">
          <div style={{ marginBottom: '1rem' }}>
            <h2 id="skin-detection-title" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Discover Your Skin Type
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Choose how you&apos;d like to understand your skin. Sensitivity is tracked separately from skin type.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '1rem',
            }}
          >
            <article className="quick-start-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Icon name="scan" size={16} /> AI Skin Assessment
                </strong>
                <span className="rh-badge">Image-based</span>
              </div>
              <span style={{ flexGrow: 1 }}>
                Upload a clear facial photograph with explicit consent to assess supported visible characteristics
                (shine, texture, redness, pores, tone). Non-diagnostic educational screening.
              </span>
              <Link to="/skin/assessment/ai" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
                Start AI Assessment →
              </Link>
            </article>

            <article className="quick-start-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Icon name="clipboard" size={16} /> Manual Skin Assessment
                </strong>
                <span className="rh-badge">No photo required</span>
              </div>
              <span style={{ flexGrow: 1 }}>
                Follow the guided Wash-and-Wait test, facial-area observations, optional Blotting Paper check,
                questionnaire, and separate sensitivity assessment.
              </span>
              <Link to="/skin/assessment/manual" className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
                Start Manual Assessment →
              </Link>
            </article>
          </div>
        </section>

        {/* 3. My Skin Profile & Status */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '1rem',
          }}
          aria-label="My Skin Profile and care status"
        >
          <div className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>My Skin Profile</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.9rem' }}>
              {loading
                ? 'Loading…'
                : latest
                  ? `${latest.result || 'Confirmed'}${latest.skinType ? ` · ${latest.skinType}` : ''}`
                  : 'Not assessed yet.'}
            </span>
            <Link to="/skin/assessment/manual" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Update Assessment →
            </Link>
          </div>

          <div className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>Skin Goals</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.9rem' }}>
              {loading
                ? 'Loading…'
                : skinGoals.length > 0
                  ? `${skinGoals.length} active skin goal(s).`
                  : 'No skin goals added yet.'}
            </span>
            <Link to="/journal?tab=goals" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Manage goals →
            </Link>
          </div>

          <div className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>Today&apos;s Skincare</strong>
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

          <div className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>AM/PM Skincare Plan</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.9rem' }}>
              {loading ? 'Loading…' : plan ? 'Saved plan ready to review.' : 'No saved plan yet.'}
            </span>
            <Link to="/skincare-plan" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              {plan ? 'Open Skincare Plan →' : 'Create plan →'}
            </Link>
          </div>
        </section>

        {/* 4. Your Skin Care Tools (3x2) */}
        <section className="card" aria-labelledby="skin-tools-grid-title">
          <div style={{ marginBottom: '1rem' }}>
            <h2 id="skin-tools-grid-title" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Your Skin Care Tools
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Explore plans, routines, products, ingredients, journal, and progress.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '0.9rem',
            }}
          >
            {SKIN_TOOLS.map((tool) => (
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

        {/* 5. Screening History */}
        <section className="card" aria-labelledby="skin-history-title">
          <h2 id="skin-history-title" className="card-title" style={{ marginBottom: '0.5rem' }}>
            Your Screening History
          </h2>
          {history.length === 0 ? (
            <p className="card-subtitle" style={{ margin: 0 }}>
              No past assessments yet. Choose either <strong>AI Skin Assessment</strong> or{' '}
              <strong>Manual Skin Assessment</strong> above to get started.
            </p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.8 }}>
              {history.slice(0, 6).map((item, idx) => (
                <li key={item._id || item.id || idx}>
                  <strong>{item.result || 'Skin Screening'}</strong>
                  {item.skinType ? ` · ${item.skinType}` : ''}
                  {typeof item.confidence === 'number' ? ` · Confidence: ${item.confidence}%` : ''}
                  {item.date ? ` · ${new Date(item.date).toLocaleDateString()}` : ''}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default SkinDashboard;
