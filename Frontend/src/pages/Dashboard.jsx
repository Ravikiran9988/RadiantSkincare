import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { flattenTodayRoutines } from '../utils/routineSchedule.js';
import {
  fetchDashboardData,
  getDashboardActivity,
  getHairProfile,
  getLearningProgress,
  getRoutineToday,
} from '../services/api.js';
import './Dashboard.css';

const PLAN_MANAGE = [
  { to: '/routines', icon: 'clipboard', title: 'Routine Studio', desc: 'Build and track routines' },
  { to: '/shelf', icon: 'bottle', title: 'My Shelf', desc: 'Manage owned products' },
  { to: '/planner', icon: 'calendar', title: 'Personal Care Planner', desc: 'Daily & weekly schedule' },
  { to: '/journal', icon: 'chart', title: 'Journal & Progress', desc: 'Notes, goals & history' },
];

const EXPLORE_LEARN = [
  { to: '/products', icon: 'search', title: 'Product Explorer', desc: 'Search & compare formulations' },
  { to: '/ingredients', icon: 'shield', title: 'Ingredients', desc: 'Cosmetic functions & notes' },
  { to: '/learn', icon: 'bulb', title: 'Learning Hub', desc: 'Courses, lessons & quizzes' },
  { to: '/assistant', icon: 'sparkle', title: 'AI Assistant', desc: 'Non-medical guidance' },
];

function Dashboard() {
  const [username, setUsername] = useState(() => localStorage.getItem('username') || 'there');
  const [loading, setLoading] = useState(true);
  const [skinData, setSkinData] = useState(null);
  const [hairProfile, setHairProfile] = useState(null);
  const [todayItems, setTodayItems] = useState([]);
  const [learningData, setLearningData] = useState(null);
  const [timeline, setTimeline] = useState({ items: [], counts: { all: 0 } });
  const [activityCategory, setActivityCategory] = useState('all');

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([
      fetchDashboardData(),
      getHairProfile(),
      getRoutineToday(),
      getLearningProgress(),
      getDashboardActivity({ limit: 20 }),
    ])
      .then(([dashRes, hairRes, todayRes, learnRes, activityRes]) => {
        if (!active) return;
        if (dashRes.status === 'fulfilled' && dashRes.value?.data) {
          const d = dashRes.value.data;
          if (d.username) {
            setUsername(d.username);
            localStorage.setItem('username', d.username);
          }
          setSkinData(d);
        }
        if (hairRes.status === 'fulfilled' && hairRes.value?.data?.hasHairProfile) {
          setHairProfile(hairRes.value.data.profile || null);
        }
        if (todayRes.status === 'fulfilled') {
          setTodayItems(flattenTodayRoutines(todayRes.value?.data));
        }
        if (learnRes.status === 'fulfilled') {
          setLearningData(learnRes.value?.data || null);
        }
        if (activityRes.status === 'fulfilled' && activityRes.value?.data) {
          setTimeline({
            items: Array.isArray(activityRes.value.data.items) ? activityRes.value.data.items : [],
            counts: activityRes.value.data.counts || { all: 0 },
          });
        }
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

  const skinHistory = Array.isArray(skinData?.analysisHistory) ? skinData.analysisHistory : [];
  const latestSkin = skinHistory[0] || null;
  const skinToday = todayItems.filter((i) => i?.routineType === 'skincare');
  const hairToday = todayItems.filter((i) => i?.routineType === 'haircare');
  const lessonsDone = Array.isArray(learningData?.completedLessonIds)
    ? learningData.completedLessonIds.length
    : 0;
  const quizAttempts = Array.isArray(learningData?.attempts) ? learningData.attempts : [];

  const fallbackActivityItems = [
    ...skinHistory.slice(0, 3).map((item, idx) => ({
      id: `skin-${item._id || item.id || idx}`,
      category: 'skin',
      title: item.result || 'Skin screening recorded',
      detail: item.skinType ? `Pattern: ${item.skinType}` : '',
      module: 'Skin Care',
      to: '/skin/dashboard',
      date: item.date || item.createdAt || null,
    })),
    ...quizAttempts.slice(0, 2).map((a) => ({
      id: `quiz-${a.id}`,
      category: 'learning',
      title: `Quiz attempt (${a.scorePct}%${a.passed ? ' · Passed' : ''})`,
      detail: '',
      module: 'Learning Hub',
      to: '/learn',
      date: a.attemptedAt || null,
    })),
  ].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

  const allTimelineItems = timeline.items.length > 0 ? timeline.items : fallbackActivityItems;
  const activityItems = (
    activityCategory === 'all'
      ? allTimelineItems
      : allTimelineItems.filter((item) => item.category === activityCategory)
  ).slice(0, 8);

  return (
    <div className="dashboard-page">
      <div className="dashboard-container" style={{ display: 'grid', gap: '1.5rem' }}>
        {/* 1. Welcome Header */}
        <header
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.45rem', display: 'inline-flex' }}>
              <BrandSparkle size={13} /> RadiantSkincare · Your Personal Space
            </span>
            <h1 style={{ margin: '0 0 0.25rem', fontSize: 'clamp(1.75rem, 3.2vw, 2.3rem)' }}>
              Welcome back, {username}
            </h1>
            <p style={{ margin: 0, color: 'var(--color-muted)' }}>
              Your personal-care journey, organised in one place · {todayLabel}
            </p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/planner" className="btn btn-secondary btn-sm">
              <Icon name="calendar" size={15} /> Planner
            </Link>
            <Link to="/profile" className="btn btn-secondary btn-sm">
              <Icon name="user" size={15} /> Profile
            </Link>
          </div>
        </header>

        {/* 2. Two Primary Personal-Care Workspaces */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.15rem',
          }}
          aria-label="Primary personal care workspaces"
        >
          <article className="card dashboard-workspace-card workspace-hero-card--skin">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.35rem', color: 'var(--color-heading)' }}>Skin Care</h2>
              <span className="card-icon" aria-hidden="true">
                <Icon name="scan" size={20} />
              </span>
            </div>
            <p style={{ margin: 0, color: 'var(--color-body)', lineHeight: 1.55 }}>
              Discover your skin type, manage your profile, explore assessments, and organise your skincare journey.
            </p>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-muted)' }}>
              {loading
                ? 'Loading status…'
                : latestSkin
                  ? `Latest: ${latestSkin.result || 'Screening'}${latestSkin.skinType ? ` · ${latestSkin.skinType}` : ''}`
                  : 'Status: No assessment recorded yet'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginTop: 'auto' }}>
              <Link to="/skin/dashboard" className="btn btn-primary btn-sm">
                Open Skin Care →
              </Link>
              <Link to="/skin/assessment/ai" className="btn btn-secondary btn-sm">
                AI Detection
              </Link>
              <Link to="/skin/assessment/manual" className="btn btn-secondary btn-sm">
                Manual Test
              </Link>
            </div>
          </article>

          <article className="card dashboard-workspace-card workspace-hero-card--hair">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.35rem', color: 'var(--color-heading)' }}>Hair Care</h2>
              <span className="card-icon card-icon--green" aria-hidden="true">
                <Icon name="leaf" size={20} />
              </span>
            </div>
            <p style={{ margin: 0, color: 'var(--color-body)', lineHeight: 1.55 }}>
              Discover your hair characteristics, understand your scalp profile, and organise your haircare journey.
            </p>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--color-muted)' }}>
              {loading
                ? 'Loading status…'
                : hairProfile?.hairType?.value
                  ? `Profile: ${hairProfile.hairType.value}`
                  : 'Status: No hair profile saved yet'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginTop: 'auto' }}>
              <Link to="/haircare/dashboard" className="btn btn-primary btn-sm">
                Open Hair Care →
              </Link>
              <Link to="/haircare/assessment/manual" className="btn btn-secondary btn-sm">
                Manual Hair Test
              </Link>
            </div>
          </article>
        </section>

        {/* 3. Your Day */}
        <section className="card" aria-labelledby="your-day-heading" style={{ display: 'grid', gap: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <h2 id="your-day-heading" className="card-title" style={{ margin: 0 }}>
              Your Day
            </h2>
            <Link to="/planner" style={{ fontSize: '0.86rem', fontWeight: 600 }}>
              Open Planner →
            </Link>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '0.85rem',
            }}
          >
            <div className="dashboard-status-pill">
              <strong style={{ display: 'block', marginBottom: '0.2rem', color: 'var(--color-heading)' }}>Skin Routine</strong>
              <span style={{ fontSize: '0.88rem', color: 'var(--color-muted)' }}>
                {loading
                  ? 'Loading…'
                  : skinToday.length > 0
                    ? `${skinToday.filter((i) => i.completed).length} of ${skinToday.length} done`
                    : 'No schedule'}
              </span>
            </div>
            <div className="dashboard-status-pill">
              <strong style={{ display: 'block', marginBottom: '0.2rem', color: 'var(--color-heading)' }}>Hair Routine</strong>
              <span style={{ fontSize: '0.88rem', color: 'var(--color-muted)' }}>
                {loading
                  ? 'Loading…'
                  : hairToday.length > 0
                    ? `${hairToday.filter((i) => i.completed).length} of ${hairToday.length} done`
                    : 'No schedule'}
              </span>
            </div>
            <div className="dashboard-status-pill">
              <strong style={{ display: 'block', marginBottom: '0.2rem', color: 'var(--color-heading)' }}>Learning Progress</strong>
              <span style={{ fontSize: '0.88rem', color: 'var(--color-muted)' }}>
                {loading
                  ? 'Loading…'
                  : lessonsDone > 0
                    ? `${lessonsDone} lesson(s) completed`
                    : 'Start a beginner academy'}
              </span>
            </div>
          </div>
          {!loading && todayItems.length === 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--color-muted)' }}>No routines scheduled yet.</span>
              <Link to="/routines?tab=templates" className="btn btn-primary btn-sm">
                Create First Routine →
              </Link>
            </div>
          )}
        </section>

        {/* 4. Plan & Manage + Explore & Learn */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.15rem',
          }}
        >
          <section className="card" aria-labelledby="plan-manage-heading">
            <h2 id="plan-manage-heading" className="card-title" style={{ marginBottom: '0.85rem' }}>
              Plan &amp; Manage
            </h2>
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {PLAN_MANAGE.map((item) => (
                <Link key={item.to} to={item.to} className="dashboard-link-row">
                  <span className="dashboard-link-row-icon" aria-hidden="true">
                    <Icon name={item.icon} size={18} />
                  </span>
                  <div className="dashboard-link-row-body">
                    <strong className="dashboard-link-row-title">{item.title}</strong>
                    <span className="dashboard-link-row-desc">{item.desc}</span>
                  </div>
                  <span className="dashboard-link-row-arrow" aria-hidden="true">
                    <Icon name="arrowRight" size={14} />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className="card" aria-labelledby="explore-learn-heading">
            <h2 id="explore-learn-heading" className="card-title" style={{ marginBottom: '0.85rem' }}>
              Explore &amp; Learn
            </h2>
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {EXPLORE_LEARN.map((item) => (
                <Link key={item.to} to={item.to} className="dashboard-link-row">
                  <span className="dashboard-link-row-icon" aria-hidden="true">
                    <Icon name={item.icon} size={18} />
                  </span>
                  <div className="dashboard-link-row-body">
                    <strong className="dashboard-link-row-title">{item.title}</strong>
                    <span className="dashboard-link-row-desc">{item.desc}</span>
                  </div>
                  <span className="dashboard-link-row-arrow" aria-hidden="true">
                    <Icon name={item.icon === 'sparkle' ? 'arrowRight' : 'arrowRight'} size={14} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* 5. Unified Recent Activity Timeline */}
        <section className="card" aria-labelledby="recent-activity-heading" style={{ display: 'grid', gap: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <h2 id="recent-activity-heading" className="card-title" style={{ margin: 0 }}>
              Your Recent Activity
            </h2>
            <div className="filter-chips" role="group" aria-label="Filter activity timeline">
              {[
                { key: 'all', label: 'All' },
                { key: 'skin', label: 'Skin' },
                { key: 'hair', label: 'Hair' },
                { key: 'routine', label: 'Routines' },
                { key: 'journal', label: 'Journal' },
                { key: 'learning', label: 'Learning' },
                { key: 'products', label: 'Products' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className="chip"
                  aria-pressed={activityCategory === tab.key}
                  onClick={() => setActivityCategory(tab.key)}
                >
                  {tab.label}
                  {typeof timeline.counts?.[tab.key] === 'number' && timeline.counts[tab.key] > 0
                    ? ` (${timeline.counts[tab.key]})`
                    : ''}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <p className="card-subtitle" style={{ margin: 0 }}>Loading personal-care timeline…</p>
          ) : activityItems.length === 0 ? (
            <p className="card-subtitle" style={{ margin: 0 }}>
              {activityCategory === 'all'
                ? 'Recent skin assessments, hair profiles, routine logs, journal entries, saved products, and learning activity will appear here as you use RadiantSkincare.'
                : `No ${activityCategory} activity recorded yet.`}
            </p>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.55rem' }}>
              {activityItems.map((act) => (
                <li key={act.id}>
                  <Link to={act.to} className="dashboard-activity-link">
                    <span>
                      <strong>{act.title}</strong> · <span style={{ color: 'var(--color-muted)' }}>{act.module}</span>
                      {act.detail ? (
                        <span style={{ display: 'block', fontSize: '0.84rem', color: 'var(--color-muted)' }}>
                          {act.detail}
                        </span>
                      ) : null}
                    </span>
                    <span style={{ fontSize: '0.84rem', color: 'var(--color-muted)', whiteSpace: 'nowrap' }}>
                      {act.date ? new Date(act.date).toLocaleDateString() : ''}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
