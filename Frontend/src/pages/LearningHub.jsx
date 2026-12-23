import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { getLearningCourses, getLearningProgress } from '../services/api.js';
import './RoutineHub.css';

const ACADEMIES = [
  { id: '', label: 'All Academies' },
  { id: 'skincare', label: 'Skincare Academy' },
  { id: 'haircare', label: 'Haircare Academy' },
  { id: 'ingredients', label: 'Ingredient School' },
  { id: 'products', label: 'Product Education' },
];

function LearningHub() {
  const isAuthenticated =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  const [academy, setAcademy] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [courses, setCourses] = useState([]);
  const [completedCount, setCompletedCount] = useState(null);
  const [attemptCount, setAttemptCount] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getLearningCourses(academy || undefined)
      .then(({ data }) => {
        if (!active) return;
        setCourses(Array.isArray(data?.items) ? data.items : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.response?.data?.message || 'Unable to load learning courses.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [academy]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    getLearningProgress()
      .then(({ data }) => {
        if (!active) return;
        setCompletedCount(Array.isArray(data?.completedLessonIds) ? data.completedLessonIds.length : 0);
        setAttemptCount(Array.isArray(data?.attempts) ? data.attempts.length : 0);
      })
      .catch(() => {
        if (!active) return;
        setCompletedCount(null);
        setAttemptCount(null);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  return (
    <div className="rh-page">
      <header className="rh-hero">
        <div className="rh-hero-inner">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Learning Hub' },
            ]}
          />
          <div className="rh-eyebrow" style={{ marginTop: '0.75rem' }}>
            <BrandSparkle size={14} />
            Learning Hub
          </div>
          <h1>Skincare, Haircare, Ingredient &amp; Product Academies</h1>
          <p>
            Learn. Explore. Understand. Build your personal-care knowledge with structured courses, practical lessons,
            and server-graded knowledge checks across skincare, haircare, ingredients, and product labels.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.85rem' }}>
            <Link to="/discover" className="btn btn-secondary btn-sm">
              Daily Tips &amp; Discover Feed →
            </Link>
            <Link to="/skin/assessment" className="btn btn-secondary btn-sm">
              Skin Type Detection
            </Link>
            <Link to="/haircare/assessment" className="btn btn-secondary btn-sm">
              Hair Type Detection
            </Link>
          </div>
          {isAuthenticated && completedCount !== null && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.75rem' }}>
              <span className="rh-badge">Lessons completed: {completedCount}</span>
              <span className="rh-badge">Quiz attempts: {attemptCount ?? 0}</span>
            </div>
          )}
          {!isAuthenticated && (
            <p className="rh-muted" style={{ marginTop: '0.6rem', fontSize: '0.9rem' }}>
              All public lessons are open to read. <Link to="/login">Sign in</Link> or <Link to="/register">Sign up</Link> to save lesson progress and quiz results.
            </p>
          )}
        </div>
      </header>

      <div className="rh-shell">
        <div className="rh-tabs" role="tablist" aria-label="Filter courses by academy">
          {ACADEMIES.map((a) => (
            <button
              key={a.id || 'all'}
              type="button"
              role="tab"
              aria-selected={academy === a.id}
              className={`rh-tab-btn${academy === a.id ? ' is-active' : ''}`}
              onClick={() => setAcademy(a.id)}
            >
              <span>{a.label}</span>
            </button>
          ))}
        </div>

        {loading && <div className="rh-card">Loading published courses…</div>}
        {error && <div className="rh-card" role="alert">{error}</div>}

        {!loading && !error && courses.length === 0 && (
          <div className="rh-card">No published courses are available in this academy yet.</div>
        )}

        {!loading && !error && courses.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '1rem',
            }}
          >
            {courses.map((course) => (
              <article key={course.id} className="rh-card" style={{ display: 'grid', gap: '0.6rem' }}>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span className="rh-badge">{course.academy}</span>
                  <span className="rh-badge">{course.difficulty}</span>
                </div>
                <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{course.title}</h2>
                <p className="rh-muted" style={{ margin: 0, fontSize: '0.92rem' }}>{course.summary}</p>
                <div style={{ marginTop: '0.35rem' }}>
                  <Link
                    to={`/learning/courses/${encodeURIComponent(course.courseCode)}`}
                    className="btn btn-primary btn-sm"
                  >
                    <Icon name="clipboard" size={14} /> Open Course
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default LearningHub;
