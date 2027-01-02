import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { flattenTodayRoutines } from '../utils/routineSchedule.js';
import {
  fetchDashboardData,
  getDashboardActivity,
  getDashboardTodayOverview,
  getCurrentUser,
  getDailyTip,
  getHairProfile,
  getLearningProgress,
  getRoutineToday,
} from '../services/api.js';
import './Dashboard.css';

const DASHBOARD_MODULE_GROUPS = [
  {
    title: 'Skin Care',
    icon: 'scan',
    description: 'Your skin profile, assessments and daily care plan.',
    items: [
      { to: '/skin/dashboard', icon: 'scan', title: 'Skin Dashboard', desc: 'Profile, screening history and care tools' },
      { to: '/skin/assessment', icon: 'clipboard', title: 'Skin Assessment Hub', desc: 'Choose a skin self-assessment method' },
      { to: '/skin/assessment/manual', icon: 'checkCircle', title: 'Manual Skin Assessment', desc: 'Guided wash-and-wait questionnaire' },
      { to: '/skincare-plan', icon: 'sparkle', title: 'Skincare Plan', desc: 'AM/PM plan and active steps' },
    ],
  },
  {
    title: 'Hair Care',
    icon: 'leaf',
    description: 'Hair education, profile, assessments and care plan.',
    items: [
      { to: '/haircare', icon: 'bulb', title: 'Hair Education Hub', desc: 'Hair and scalp learning guides' },
      { to: '/haircare?tab=assessment', icon: 'clipboard', title: 'Guided Hair Assessment', desc: 'Preview or complete a six-attribute check' },
      { to: '/haircare?tab=profile', icon: 'user', title: 'Hair Profile', desc: 'Review or update your hair characteristics' },
      { to: '/haircare?tab=recommendations', icon: 'sparkle', title: 'Hair Recommendations', desc: 'Personalized category guidance' },
      { to: '/haircare/assessment', icon: 'scan', title: 'Hair Assessment Centre', desc: 'Update six independent hair attributes' },
      { to: '/haircare/assessment/manual', icon: 'checkCircle', title: 'Guided Manual Hair Assessment', desc: 'Step-by-step hair self-assessment' },
      { to: '/haircare/dashboard', icon: 'leaf', title: 'Hair Dashboard', desc: 'Profile, history and care tools' },
      { to: '/haircare-plan', icon: 'leaf', title: 'Haircare Plan', desc: 'Wash-day plan and care steps' },
    ],
  },
  {
    title: 'AI Tools',
    icon: 'sparkle',
    description: 'Open each specialist assistant and available detection tool.',
    items: [
      { to: '/assistant', icon: 'sparkle', title: 'AI Beauty Assistant', desc: 'All-round beauty guidance' },
      { to: '/assistant?mode=skin', icon: 'scan', title: 'AI Skin Assistant', desc: 'Skin routines and ingredient guidance' },
      { to: '/assistant?mode=hair', icon: 'leaf', title: 'AI Hair Assistant', desc: 'Hair and scalp care guidance' },
      { to: '/ai-consultation', icon: 'scan', title: 'AI Skin Detection', desc: 'Photo-based skin type screening' },
      { disabled: true, icon: 'leaf', title: 'AI Hair Detection', desc: 'A validated hair-vision model is not connected yet' },
    ],
  },
  {
    title: 'Products & Ingredients',
    icon: 'bottle',
    description: 'Explore products and open every ingredient or formulation tool.',
    items: [
      { to: '/products', icon: 'search', title: 'Product Explorer', desc: 'Browse and filter skincare and haircare products' },
      { to: '/ingredients', icon: 'leaf', title: 'Ingredient Encyclopedia', desc: 'Browse cosmetic functions and ingredient notes' },
      { to: '/ingredients?tab=analyzer', icon: 'search', title: 'INCI Analyzer', desc: 'Decode ingredient lists by cosmetic function' },
      { to: '/ingredients?tab=compatibility', icon: 'shield', title: 'Ingredient Compatibility', desc: 'Review ingredient pairing guidance' },
      { to: '/ingredients?tab=compare', icon: 'copy', title: 'Ingredient Comparison', desc: 'Compare two to four ingredients' },
      { to: '/ingredients?tab=saved', icon: 'heart', title: 'Saved Ingredients', desc: 'Revisit saved ingredients and comparisons' },
      { to: '/discover?tab=ingredients', icon: 'sparkle', title: 'Ingredient Spotlights', desc: 'Featured ingredient discoveries' },
      { to: '/intelligence?tab=compatibility', icon: 'shield', title: 'Product Compatibility Checker', desc: 'Check active pairings before layering' },
      { to: '/intelligence?tab=analyzer', icon: 'search', title: 'Product Ingredient Analyzer', desc: 'Analyze product INCI formulations' },
      { to: '/intelligence?tab=compare', icon: 'copy', title: 'Product Comparison', desc: 'Compare formulations side by side' },
      { to: '/intelligence?tab=saved', icon: 'heart', title: 'Saved Product Intelligence', desc: 'Review saved analyses and comparisons' },
    ],
  },
  {
    title: 'Discover',
    icon: 'search',
    description: 'Explore curated guidance, engagement and saved content.',
    items: [
      { to: '/discover', icon: 'sparkle', title: 'For You', desc: 'Personalized beauty and care feed' },
      { to: '/discover?tab=tips', icon: 'bulb', title: 'Daily Tips', desc: 'Skincare and haircare tips' },
      { to: '/discover?tab=collections', icon: 'layers', title: 'Collections', desc: 'Curated beauty and care collections' },
      { to: '/discover?tab=challenges', icon: 'target', title: 'Challenges', desc: 'Participate in care habit challenges' },
      { to: '/discover?tab=achievements', icon: 'award', title: 'Achievements', desc: 'Review earned engagement milestones' },
      { to: '/discover?tab=saved', icon: 'heart', title: 'Saved & Interests', desc: 'Manage saved content and interests' },
    ],
  },
  {
    title: 'Learning Hub',
    icon: 'bulb',
    description: 'All learning views, from academies to revision and progress.',
    items: [
      { to: '/learn', icon: 'bulb', title: 'Overview & Academies', desc: 'Explore personal-care academies' },
      { to: '/learn?tab=paths', icon: 'target', title: 'Learning Paths', desc: 'Follow structured learning journeys' },
      { to: '/learn?tab=browse', icon: 'search', title: 'Browse Courses', desc: 'Search the course catalogue' },
      { to: '/learn?tab=flashcards', icon: 'layers', title: 'Flashcards', desc: 'Review key concepts' },
      { to: '/learn?tab=revision', icon: 'refresh', title: 'Revision Mode', desc: 'Revisit previously studied topics' },
      { to: '/learn?tab=quizzes', icon: 'checkCircle', title: 'Knowledge Checks', desc: 'Practice with quizzes' },
      { to: '/learn/dashboard', icon: 'award', title: 'My Learning', desc: 'Your saved learning and progress' },
    ],
  },
  {
    title: 'My Care',
    icon: 'clipboard',
    description: 'Manage routines, check-ins, goals, reminders and personal records.',
    items: [
      { to: '/routines', icon: 'clipboard', title: 'Routine Studio', desc: 'Overview of your daily routines' },
      { to: '/routines?tab=builder', icon: 'copy', title: 'Routine Builder', desc: 'Create and organize routines' },
      { to: '/routines?tab=templates', icon: 'layers', title: 'Routine Templates', desc: 'Start from a guided routine template' },
      { to: '/routines?tab=calendar', icon: 'calendar', title: 'Routine Calendar', desc: 'View scheduled routine activity' },
      { to: '/routines?tab=patch', icon: 'shield', title: 'Patch Tests', desc: 'Record personal patch-test observations' },
      { to: '/routines?tab=reminders', icon: 'clock', title: 'History & Reminders', desc: 'Review routine history and reminders' },
      { to: '/shelf', icon: 'bottle', title: 'My Shelf', desc: 'Track owned products and expiry dates' },
      { to: '/planner', icon: 'calendar', title: 'Personal Care Planner', desc: 'Daily and weekly schedule' },
      { to: '/journal', icon: 'chart', title: 'Beauty Journal', desc: 'Private skincare and haircare entries' },
      { to: '/journal?tab=checkin', icon: 'checkCircle', title: 'Daily Check-in', desc: 'Record daily skin and hair observations' },
      { to: '/journal?tab=goals', icon: 'target', title: 'My Goals', desc: 'Track personal care goals' },
      { to: '/journal?tab=experiences', icon: 'bottle', title: 'Product Experiences', desc: 'Record product use and observations' },
      { to: '/progress', icon: 'chart', title: 'Progress Insights', desc: 'Review personal progress summaries' },
      { to: '/care-tools', icon: 'sparkle', title: 'Care Tools', desc: 'Sun protection and educational tools' },
      { to: '/notifications', icon: 'alert', title: 'Notifications', desc: 'Reminders and routine updates' },
    ],
  },
  {
    title: 'Account & Setup',
    icon: 'user',
    description: 'Manage your account and revisit initial setup.',
    items: [
      { to: '/profile', icon: 'user', title: 'Profile & Privacy', desc: 'Preferences, security and data exports' },
      { to: '/onboarding', icon: 'checkCircle', title: 'Personalization Setup', desc: 'Review your initial care preferences' },
      { to: '/admin', icon: 'shield', title: 'Admin Console', desc: 'Role-restricted administration and CMS', adminOnly: true },
    ],
  },
];

function Dashboard() {
  const [username, setUsername] = useState(() => localStorage.getItem('username') || 'there');
  const [loading, setLoading] = useState(true);
  const [skinData, setSkinData] = useState(null);
  const [hairProfile, setHairProfile] = useState(null);
  const [todayItems, setTodayItems] = useState([]);
  const [todayOverview, setTodayOverview] = useState(null);
  const [dailyTips, setDailyTips] = useState(null);
  const [learningData, setLearningData] = useState(null);
  const [timeline, setTimeline] = useState({ items: [], counts: { all: 0 } });
  const [activityCategory, setActivityCategory] = useState('all');
  const [loadError, setLoadError] = useState('');
  const [viewerRole, setViewerRole] = useState('user');
  const [activeModuleCategory, setActiveModuleCategory] = useState(DASHBOARD_MODULE_GROUPS[0].title);

  const loadDashboard = React.useCallback(() => {
    setLoading(true);
    setLoadError('');
    return Promise.allSettled([
      fetchDashboardData(),
      getHairProfile(),
      getRoutineToday(),
      getLearningProgress(),
      getDashboardActivity({ limit: 20 }),
      getDashboardTodayOverview(),
      getDailyTip(),
      getCurrentUser(),
    ])
      .then(([dashRes, hairRes, todayRes, learnRes, activityRes, overviewRes, tipRes, userRes]) => {
        if (dashRes.status === 'fulfilled' && dashRes.value?.data) {
          const d = dashRes.value.data;
          if (d.username) {
            setUsername(d.username);
            localStorage.setItem('username', d.username);
          }
          setSkinData(d);
        } else if (dashRes.status === 'rejected') {
          setLoadError('Unable to reach your dashboard right now. Check your connection and retry.');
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
        if (overviewRes.status === 'fulfilled' && overviewRes.value?.data) {
          setTodayOverview(overviewRes.value.data);
        }
        if (tipRes.status === 'fulfilled' && tipRes.value?.data) {
          setDailyTips(tipRes.value.data);
        }
        if (userRes.status === 'fulfilled') {
          setViewerRole(userRes.value?.data?.role === 'admin' ? 'admin' : 'user');
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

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

  const activeModuleGroup = DASHBOARD_MODULE_GROUPS.find((group) => group.title === activeModuleCategory)
    || DASHBOARD_MODULE_GROUPS[0];
  const visibleModuleItems = activeModuleGroup.items.filter((item) => !item.adminOnly || viewerRole === 'admin');

  return (
    <div className="dashboard-page dashboard-page--compact-workspaces">
      <div className="dashboard-container dashboard-shell">
        {/* 1. Welcome Header */}
        <header className="dashboard-welcome">
          <div className="dashboard-welcome-copy">
            <span className="eyebrow dashboard-welcome-eyebrow">
              <BrandSparkle size={13} /> RadiantSkincare · Your Personal Space
            </span>
            <h1 className="dashboard-welcome-title">
              <span className="dashboard-welcome-prefix">Welcome back,</span>{' '}
              <span className="dashboard-welcome-name">{username}</span>
            </h1>
            <p className="dashboard-welcome-meta">
              Your personal-care journey, organised in one place
              <span aria-hidden="true"> · </span>
              <time>{todayLabel}</time>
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

        {loadError && (
          <div className="alert alert-error" role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span>{loadError}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadDashboard}>
              Retry
            </button>
          </div>
        )}

        {/* 2. Two Primary Personal-Care Workspaces */}
        <section className="dashboard-primary-workspaces" aria-label="Primary personal care workspaces">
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
            <div className="dashboard-workspace-actions dashboard-workspace-actions--skin">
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
            <div className="dashboard-workspace-actions dashboard-workspace-actions--hair">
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
        <section className="card dashboard-day-panel" aria-labelledby="your-day-heading">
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
              {!loading && skinToday.length > 0 && <div className="care-progress" aria-label={`${Math.round((skinToday.filter((i) => i.completed).length / skinToday.length) * 100)}% of skin routine complete`}><span style={{ width: `${(skinToday.filter((i) => i.completed).length / skinToday.length) * 100}%` }} /></div>}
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
              {!loading && hairToday.length > 0 && <div className="care-progress" aria-label={`${Math.round((hairToday.filter((i) => i.completed).length / hairToday.length) * 100)}% of hair routine complete`}><span style={{ width: `${(hairToday.filter((i) => i.completed).length / hairToday.length) * 100}%` }} /></div>}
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
            <div className="dashboard-status-pill">
              <strong style={{ display: 'block', marginBottom: '0.2rem', color: 'var(--color-heading)' }}>7-Day Adherence</strong>
              <span style={{ fontSize: '0.88rem', color: 'var(--color-muted)' }}>
                {loading
                  ? 'Loading…'
                  : typeof todayOverview?.adherence?.last7Days?.adherencePct === 'number'
                    ? `${todayOverview.adherence.last7Days.adherencePct}% · ${todayOverview.adherence.streakDays || 0}d streak`
                    : 'No tracked steps yet'}
              </span>
            </div>
          </div>

          {(todayOverview?.unreadReminders?.length > 0 || todayOverview?.routineGaps?.warningsCount > 0 || todayOverview?.routineGaps?.skincareGaps?.length > 0) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              {todayOverview?.unreadReminders?.length > 0 && (
                <Link to="/notifications" className="rh-badge rh-badge--info" style={{ textDecoration: 'none' }}>
                  {todayOverview.unreadReminders.length} unread reminder(s) →
                </Link>
              )}
              {todayOverview?.routineGaps?.warningsCount > 0 && (
                <Link to="/routines" className="rh-badge rh-badge--warning" style={{ textDecoration: 'none' }}>
                  {todayOverview.routineGaps.warningsCount} compatibility note(s) →
                </Link>
              )}
              {todayOverview?.routineGaps?.skincareGaps?.length > 0 && (
                <Link to="/routines" className="rh-badge rh-badge--muted" style={{ textDecoration: 'none' }}>
                  Missing: {todayOverview.routineGaps.skincareGaps.map((g) => g.label).join(', ')}
                </Link>
              )}
            </div>
          )}

          {(dailyTips?.skincareTip || dailyTips?.haircareTip || dailyTips?.tip) && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem' }}>
              {(dailyTips.skincareTip || dailyTips.tip) && (
                <Link
                  to={`/discover?article=${encodeURIComponent((dailyTips.skincareTip || dailyTips.tip).contentId)}`}
                  className="ui-subtile"
                  style={{ textDecoration: 'none', padding: '0.75rem 0.9rem', display: 'grid', gap: '0.2rem', color: 'inherit' }}
                >
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                    Featured Skincare Tip
                  </span>
                  <strong style={{ color: 'var(--color-heading)', fontSize: '0.92rem' }}>
                    {(dailyTips.skincareTip || dailyTips.tip).title}
                  </strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>
                    {(dailyTips.skincareTip || dailyTips.tip).summary}
                  </span>
                </Link>
              )}
              {dailyTips.haircareTip && (
                <Link
                  to={`/discover?article=${encodeURIComponent(dailyTips.haircareTip.contentId)}`}
                  className="ui-subtile"
                  style={{ textDecoration: 'none', padding: '0.75rem 0.9rem', display: 'grid', gap: '0.2rem', color: 'inherit' }}
                >
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#047857', textTransform: 'uppercase' }}>
                    Featured Haircare Tip
                  </span>
                  <strong style={{ color: 'var(--color-heading)', fontSize: '0.92rem' }}>
                    {dailyTips.haircareTip.title}
                  </strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>
                    {dailyTips.haircareTip.summary}
                  </span>
                </Link>
              )}
            </div>
          )}
          {!loading && todayItems.length === 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--color-muted)' }}>No routines scheduled yet.</span>
              <Link to="/routines?tab=templates" className="btn btn-primary btn-sm">
                Create First Routine →
              </Link>
            </div>
          )}
        </section>

        {/* 4. Category-based feature directory */}
        <section className="card dashboard-module-hub" aria-labelledby="module-hub-heading">
          <div className="dashboard-module-hub-heading">
            <div>
              <span className="dashboard-module-kicker">
                <Icon name="sparkle" size={13} /> YOUR RADIANT WORKSPACE
              </span>
              <h2 id="module-hub-heading" className="card-title">Everything in RadiantSkincare</h2>
              <p className="card-subtitle">Choose a category to open its workspaces, tools and learning areas.</p>
            </div>
            <Link to="/progress" className="btn btn-secondary btn-sm">Open Progress</Link>
          </div>

          <div className="dashboard-module-tabs" role="group" aria-label="Choose a feature category">
            {DASHBOARD_MODULE_GROUPS.map((group) => {
              const visibleCount = group.items.filter((item) => !item.adminOnly || viewerRole === 'admin').length;
              const isActive = activeModuleCategory === group.title;
              return (
                <button
                  key={group.title}
                  type="button"
                  className={`dashboard-module-tab${isActive ? ' is-active' : ''}`}
                  data-module-tab={group.title}
                  aria-pressed={isActive}
                  onClick={() => setActiveModuleCategory(group.title)}
                >
                  <span className="dashboard-module-tab-icon" aria-hidden="true">
                    <Icon name={group.icon} size={15} />
                  </span>
                  <span className="dashboard-module-tab-label">{group.title}</span>
                  <span className="dashboard-module-tab-count">{visibleCount}</span>
                </button>
              );
            })}
          </div>

          <div className="dashboard-module-groups">
            <section
              className="dashboard-module-group dashboard-module-group--active"
              aria-label={`${activeModuleGroup.title} features`}
            >
              <div className="dashboard-module-panel-heading">
                <div>
                  <span className="dashboard-module-panel-eyebrow">SELECTED CATEGORY</span>
                  <h3>{activeModuleGroup.title}</h3>
                  <p>{activeModuleGroup.description}</p>
                </div>
                <span className="dashboard-module-panel-count">
                  {visibleModuleItems.length} {visibleModuleItems.length === 1 ? 'destination' : 'destinations'}
                </span>
              </div>
              <div className="dashboard-module-list">
                {visibleModuleItems.map((item) => {
                  const content = (
                    <>
                      <span className="dashboard-link-row-icon" aria-hidden="true">
                        <Icon name={item.icon} size={17} />
                      </span>
                      <span className="dashboard-link-row-body">
                        <strong className="dashboard-link-row-title">{item.title}</strong>
                        <span className="dashboard-link-row-desc">{item.desc}</span>
                      </span>
                      {item.disabled ? (
                        <span className="dashboard-module-link-status">Coming soon</span>
                      ) : (
                        <span className="dashboard-link-row-arrow" aria-hidden="true">
                          <Icon name="arrowRight" size={13} />
                        </span>
                      )}
                    </>
                  );

                  return item.disabled ? (
                    <div
                      key={item.title}
                      className="dashboard-module-link dashboard-module-link--disabled"
                      aria-disabled="true"
                    >
                      {content}
                    </div>
                  ) : (
                    <Link key={item.to} to={item.to} className="dashboard-module-link">
                      {content}
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>
        </section>

        {/* 5. Unified Recent Activity Timeline */}
        <section className="card dashboard-activity-panel" aria-labelledby="recent-activity-heading">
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
