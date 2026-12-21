import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import {
  fetchDashboardData,
  getHairProfile,
  getLearningProgress,
  getRoutineToday,
} from '../services/api.js';
import './Dashboard.css';

const WORKSPACES = [
  {
    to: '/skin/dashboard',
    icon: 'scan',
    title: 'Skin Care',
    desc: 'Skin profile, AI & manual type detection, AM/PM plans, and screening history.',
  },
  {
    to: '/haircare/dashboard',
    icon: 'leaf',
    title: 'Hair Care',
    desc: 'Hair profile, multi-attribute type detection, scalp notes, and wash-day plans.',
  },
  {
    to: '/products',
    icon: 'bottle',
    title: 'Product Explorer',
    desc: 'Search, filter, and compare 132 validated non-branded formulation references.',
  },
  {
    to: '/ingredients',
    icon: 'shield',
    title: 'Ingredient Intelligence',
    desc: 'Look up 52+ cosmetic ingredients, functions, and formulation notes.',
  },
  {
    to: '/routines',
    icon: 'clipboard',
    title: 'Routine Studio',
    desc: 'Build custom routines, copy educational templates, and check off daily steps.',
  },
  {
    to: '/shelf',
    icon: 'checkCircle',
    title: 'My Shelf',
    desc: 'Track products you own, opening dates, expiry reminders, and patch tests.',
  },
  {
    to: '/planner',
    icon: 'calendar',
    title: 'Personal Care Planner',
    desc: 'Unified skincare & haircare calendar with timezone-aware in-app reminders.',
  },
  {
    to: '/journal',
    icon: 'chart',
    title: 'Journal & Progress',
    desc: 'Record private check-ins, goals, observations, and descriptive summaries.',
  },
  {
    to: '/learn',
    icon: 'bulb',
    title: 'Learning Hub',
    desc: 'Structured skincare, haircare, ingredient, and product academies with quizzes.',
  },
  {
    to: '/assistant',
    icon: 'sparkle',
    title: 'AI Assistant',
    desc: 'Ask everyday skincare and haircare questions — always non-diagnostic.',
  },
];

const QUICK_ACTIONS = [
  { to: '/ai-consultation', icon: 'scan', label: 'AI Skin Detection' },
  { to: '/skin/assessment', icon: 'clipboard', label: 'Manual Skin Test' },
  { to: '/haircare/assessment', icon: 'leaf', label: 'Hair Type Test' },
  { to: '/routines?tab=builder', icon: 'checkCircle', label: 'Create Routine' },
  { to: '/shelf', icon: 'bottle', label: 'Add Product' },
  { to: '/journal', icon: 'chart', label: 'Journal Entry' },
];

function Dashboard() {
  const [username, setUsername] = useState(() => localStorage.getItem('username') || 'there');
  const [loading, setLoading] = useState(true);
  const [skinData, setSkinData] = useState(null);
  const [hairData, setHairData] = useState(null);
  const [todayData, setTodayData] = useState(null);
  const [learningData, setLearningData] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      fetchDashboardData().catch(() => null),
      getHairProfile().catch(() => null),
      getRoutineToday().catch(() => null),
      getLearningProgress().catch(() => null),
    ])
      .then(([dashRes, hairRes, todayRes, learnRes]) => {
        if (!active) return;
        const d = dashRes?.data || null;
        if (d?.username) {
          setUsername(d.username);
          localStorage.setItem('username', d.username);
        }
        setSkinData(d);
        setHairData(hairRes?.data?.profile || hairRes?.data || null);
        setTodayData(todayRes?.data || null);
        setLearningData(learnRes?.data || null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const historyItems = Array.isArray(skinData?.history) ? skinData.history.slice(0, 5) : [];
  const routineItems = Array.isArray(todayData?.items) ? todayData.items : [];
  const completedToday = routineItems.filter((item) => item?.completed).length;
  const lessonsDone = Array.isArray(learningData?.completedLessonIds)
    ? learningData.completedLessonIds.length
    : 0;
  const hasHairProfile = Boolean(hairData?.hairType?.value || hairData?.hairType || hairData?.curlPattern);
  const hasSkinHistory = historyItems.length > 0;

  return (
    <div className="dashboard-page">
      <div className="dashboard-container" style={{ display: 'grid', gap: '1.5rem' }}>
        {/* Header */}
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
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.5rem', display: 'inline-flex' }}>
              <BrandSparkle size={13} /> RadiantSkincare · Glow with AI
            </span>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.65rem, 3vw, 2.2rem)' }}>
              Welcome back, {username}
            </h1>
            <p style={{ margin: 0, color: 'var(--color-body)' }}>
              Your personal care command centre · {todayLabel}
            </p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/planner" className="btn btn-secondary btn-sm">
              <Icon name="calendar" size={15} /> Planner
            </Link>
            <Link to="/profile" className="btn btn-primary btn-sm">
              <Icon name="user" size={15} /> Profile
            </Link>
          </div>
        </header>

        {/* Today's Overview */}
        <section aria-labelledby="today-overview-heading">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1rem',
            }}
          >
            <div className="card" style={{ display: 'grid', gap: '0.5rem' }}>
              <strong style={{ color: 'var(--color-heading)' }}>Skin Care</strong>
              <span style={{ color: 'var(--color-body)', fontSize: '0.92rem' }}>
                {loading
                  ? 'Loading…'
                  : hasSkinHistory
                    ? `${historyItems.length} recent screening record(s) saved.`
                    : 'No skin assessment recorded yet.'}
              </span>
              <Link to={hasSkinHistory ? '/skin/dashboard' : '/skin/assessment'} className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
                {hasSkinHistory ? 'Open Skin Care' : 'Detect Skin Type'}
              </Link>
            </div>

            <div className="card" style={{ display: 'grid', gap: '0.5rem' }}>
              <strong style={{ color: 'var(--color-heading)' }}>Hair Care</strong>
              <span style={{ color: 'var(--color-body)', fontSize: '0.92rem' }}>
                {loading
                  ? 'Loading…'
                  : hasHairProfile
                    ? 'Hair profile saved and ready.'
                    : 'No hair profile saved yet.'}
              </span>
              <Link to={hasHairProfile ? '/haircare/dashboard' : '/haircare/assessment'} className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
                {hasHairProfile ? 'Open Hair Care' : 'Detect Hair Type'}
              </Link>
            </div>

            <div className="card" style={{ display: 'grid', gap: '0.5rem' }}>
              <strong style={{ color: 'var(--color-heading)' }}>Today&apos;s Routines &amp; Planner</strong>
              <span style={{ color: 'var(--color-body)', fontSize: '0.92rem' }}>
                {loading
                  ? 'Loading…'
                  : routineItems.length > 0
                    ? `${completedToday} of ${routineItems.length} scheduled step(s) completed today.`
                    : 'No routines scheduled yet.'}
              </span>
              <Link to={routineItems.length > 0 ? '/routines' : '/routines?tab=templates'} className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
                {routineItems.length > 0 ? 'Open Checklist' : 'Create First Routine'}
              </Link>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="card" aria-labelledby="quick-actions-heading">
          <h2 id="quick-actions-heading" className="card-title" style={{ marginBottom: '0.75rem' }}>
            Quick Actions
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            {QUICK_ACTIONS.map((action) => (
              <Link key={action.to} to={action.to} className="btn btn-secondary btn-sm">
                <Icon name={action.icon} size={15} /> {action.label}
              </Link>
            ))}
          </div>
        </section>

        {/* Priority Detection Cards */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '1rem',
          }}
          aria-label="Skin and Hair type detection"
        >
          <article className="card" style={{ display: 'grid', gap: '0.65rem' }}>
            <h2 className="card-title" style={{ margin: 0 }}>Skin Type Detection</h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Choose consent-based AI visual screening or our guided manual questionnaire.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <Link to="/ai-consultation" className="btn btn-primary btn-sm">AI Assessment</Link>
              <Link to="/skin/assessment" className="btn btn-secondary btn-sm">Manual Test</Link>
              <Link to="/skin/dashboard" className="btn btn-secondary btn-sm">Skin Dashboard</Link>
            </div>
          </article>

          <article className="card" style={{ display: 'grid', gap: '0.65rem' }}>
            <h2 className="card-title" style={{ margin: 0 }}>Hair Type Detection</h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Guided multi-attribute check: curl pattern, thickness, density, porosity, scalp &amp; condition.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <Link to="/haircare/assessment" className="btn btn-primary btn-sm">Manual Hair Test</Link>
              <Link to="/haircare/dashboard" className="btn btn-secondary btn-sm">Hair Dashboard</Link>
            </div>
          </article>
        </section>

        {/* All 10 Workspaces */}
        <section className="card" aria-labelledby="workspaces-heading">
          <div style={{ marginBottom: '1rem' }}>
            <h2 id="workspaces-heading" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Your Personal Care Workspaces
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              All ten RadiantSkincare modules, organized cleanly in one place.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.9rem',
            }}
          >
            {WORKSPACES.map((ws) => (
              <Link
                key={ws.to}
                to={ws.to}
                className="quick-start-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  textDecoration: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Icon name={ws.icon} size={17} />
                  <strong>{ws.title}</strong>
                </div>
                <span style={{ flexGrow: 1, fontSize: '0.86rem' }}>{ws.desc}</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                  Open workspace →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Recent Activity & Learning Summary */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '1rem',
          }}
        >
          <section className="card" aria-labelledby="recent-activity-heading">
            <h2 id="recent-activity-heading" className="card-title" style={{ marginBottom: '0.5rem' }}>
              Recent Screening Activity
            </h2>
            {historyItems.length === 0 ? (
              <p className="card-subtitle" style={{ margin: 0 }}>
                No assessments yet. Start with <Link to="/skin/assessment">Skin Type Detection</Link> or{' '}
                <Link to="/ai-consultation">AI Skin Screening</Link>.
              </p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: '1.1rem', lineHeight: 1.75 }}>
                {historyItems.map((h, i) => (
                  <li key={h._id || h.id || i}>
                    {h.condition || h.prediction || h.label || 'Skin screening'}{' '}
                    {h.date || h.createdAt ? `· ${new Date(h.date || h.createdAt).toLocaleDateString()}` : ''}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card" aria-labelledby="learning-summary-heading">
            <h2 id="learning-summary-heading" className="card-title" style={{ marginBottom: '0.5rem' }}>
              Learning Hub Summary
            </h2>
            <p className="card-subtitle" style={{ margin: '0 0 0.75rem' }}>
              {loading
                ? 'Loading…'
                : lessonsDone > 0
                  ? `You have completed ${lessonsDone} lesson(s) across our academies.`
                  : 'Explore 4 beginner academies covering skincare, haircare, ingredients, and product labels.'}
            </p>
            <Link to="/learn" className="btn btn-secondary btn-sm">
              {lessonsDone > 0 ? 'Continue Learning' : 'Browse Learning Hub'}
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
