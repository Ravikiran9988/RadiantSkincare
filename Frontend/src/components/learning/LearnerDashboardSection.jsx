import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import {
  markLearningBadgesSeen,
  removeLearningBookmark,
  saveLearningPreferences,
} from '../../services/api.js';
import { formatMinutesLabel, getAcademyMeta } from '../../utils/learningUtils.js';

const INTEREST_OPTIONS = [
  { id: 'skincare', label: 'Skincare' },
  { id: 'haircare', label: 'Haircare' },
  { id: 'ingredients', label: 'Ingredients' },
  { id: 'routines', label: 'Routines' },
  { id: 'products', label: 'Product Knowledge' },
  { id: 'beauty_education', label: 'General Beauty Education' },
];

function LearnerDashboardSection({ isLoggedIn, progressData, onRefresh, onOpenRevision, onOpenFlashcards }) {
  const [editingPrefs, setEditingPrefs] = useState(false);
  const [prefsDraft, setPrefsDraft] = useState(null);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);

  if (!isLoggedIn) {
    return (
      <section className="rh-panel" aria-label="My Learning sign-in prompt">
        <h2 style={{ marginTop: 0 }}>Sign in to unlock your Personalized Learning Dashboard</h2>
        <p className="rh-muted">
          Track lesson progress, daily goals, streaks, topic-wise quiz performance, flashcards needing revision, personal study notes, bookmarks, and learning milestone badges.
        </p>
        <div className="rh-actions">
          <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
          <Link to="/register" className="btn btn-secondary btn-sm">Create Free Account</Link>
        </div>
      </section>
    );
  }

  if (!progressData) {
    return <section className="rh-panel"><p className="rh-muted">Loading your personal learning metrics…</p></section>;
  }

  const profile = progressData.profile || {};
  const summary = progressData.summary || {};
  const streak = progressData.streak || {};
  const dailyGoal = progressData.dailyGoal || {};
  const weeklySummary = progressData.weeklySummary || [];
  const weeklyTotals = progressData.weeklyTotals || {};
  const earnedBadges = progressData.earnedBadges || [];
  const upcomingBadges = progressData.upcomingBadges || [];
  const unseenCount = progressData.unseenBadgesCount || 0;
  const recommendations = progressData.recommendations || {};
  const nextBest = recommendations.nextBestLesson || null;
  const maxWeeklyActions = Math.max(1, ...weeklySummary.map((d) => d.totalActions || 0));

  const overallLessonsPct =
    summary.totalPublishedLessons > 0
      ? Math.round(((summary.lessonsCompleted || 0) / summary.totalPublishedLessons) * 100)
      : 0;

  const openPrefsEditor = () => {
    const detectedTz =
      Intl.DateTimeFormat().resolvedOptions().timeZone || profile.studyTimezone || 'UTC';
    setPrefsDraft({
      interests: Array.isArray(profile.interests) ? [...profile.interests] : [],
      knowledgeLevel: profile.knowledgeLevel || 'beginner',
      dailyGoalLessons: profile.dailyGoalLessons || 2,
      dailyGoalMinutes: profile.dailyGoalMinutes || 15,
      studyTimezone: profile.studyTimezone || detectedTz,
    });
    setEditingPrefs(true);
  };

  const toggleInterest = (id) => {
    setPrefsDraft((prev) => {
      if (!prev) return prev;
      const has = prev.interests.includes(id);
      return {
        ...prev,
        interests: has ? prev.interests.filter((x) => x !== id) : [...prev.interests, id],
      };
    });
  };

  const handleSavePrefs = async (e) => {
    e.preventDefault();
    if (!prefsDraft) return;
    setSavingPrefs(true);
    try {
      await saveLearningPreferences({ ...prefsDraft, onboardingCompleted: true });
      toast.success('Personalized learning preferences updated!');
      setEditingPrefs(false);
      await onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save preferences.');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleDismissBadgeNotifications = async () => {
    try {
      await markLearningBadgesSeen();
      toast.info('Achievement notifications marked as viewed.');
      await onRefresh();
    } catch {
      toast.error('Could not clear notification state.');
    }
  };

  return (
    <div className="rh-stack" aria-label="My Learning Personal Workspace">
      {/* Unread Achievement Notification Banner */}
      {unseenCount > 0 && (
        <section className="lh-badge-alert" role="status" aria-live="polite">
          <div>
            <strong>
              <Icon name="award" size={16} /> You earned {unseenCount} new learning{' '}
              {unseenCount === 1 ? 'badge' : 'badges'}!
            </strong>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem' }}>
              {earnedBadges
                .filter((b) => b.isNew)
                .map((b) => b.title)
                .join(' · ')}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleDismissBadgeNotifications}
          >
            Mark Seen
          </button>
        </section>
      )}

      {/* Overall Progress & Key Metrics Strip (NO certificates!) */}
      <section className="rh-panel">
        <div className="rh-header">
          <div>
            <h2 style={{ margin: 0 }}>My Learning Progress</h2>
            <p className="rh-muted" style={{ margin: '0.2rem 0 0' }}>
              {summary.lessonsCompleted || 0} of {summary.totalPublishedLessons || 0} published lessons completed ({overallLessonsPct}%) · Level:{' '}
              <strong style={{ textTransform: 'capitalize' }}>{profile.knowledgeLevel || 'beginner'}</strong>
            </p>
          </div>
          <div className="rh-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={openPrefsEditor}>
              <Icon name="settings" size={14} /> Personalize Interests &amp; Goals
            </button>
          </div>
        </div>
        <div className="lh-progress-track" style={{ marginTop: '0.6rem', height: '10px' }}>
          <div className="lh-progress-fill" style={{ width: `${overallLessonsPct}%` }} />
        </div>

        <div className="lh-stat-strip" style={{ marginTop: '1rem', marginBottom: 0 }}>
          <div className="lh-stat-tile">
            <span className="lh-stat-value tabular-nums">{summary.lessonsCompleted ?? 0}</span>
            <span className="lh-stat-label">Lessons Completed</span>
          </div>
          <div className="lh-stat-tile">
            <span className="lh-stat-value tabular-nums">{summary.coursesCompleted ?? 0}</span>
            <span className="lh-stat-label">Completed Courses</span>
          </div>
          <div className="lh-stat-tile">
            <span className="lh-stat-value tabular-nums">
              {summary.badgesEarned ?? 0}/{summary.totalBadges ?? 14}
            </span>
            <span className="lh-stat-label">Badges Earned</span>
          </div>
          <div className="lh-stat-tile">
            <span className="lh-stat-value tabular-nums">
              {streak.currentStreakDays ?? 0}d
            </span>
            <span className="lh-stat-label">Current Streak (Best {streak.longestStreakDays ?? 0}d)</span>
          </div>
          <div className="lh-stat-tile">
            <span className="lh-stat-value tabular-nums">
              {summary.averageQuizScorePct !== null && summary.averageQuizScorePct !== undefined
                ? `${summary.averageQuizScorePct}%`
                : '—'}
            </span>
            <span className="lh-stat-label">Avg Quiz Score ({summary.quizzesPassed ?? 0} passed)</span>
          </div>
          <div className="lh-stat-tile">
            <span className="lh-stat-value tabular-nums">{summary.flashcardsReviewed ?? 0}</span>
            <span className="lh-stat-label">Flashcard Reviews</span>
          </div>
        </div>
      </section>

      {/* Personalization Preferences Form */}
      {(editingPrefs || (!profile.onboardingCompleted && (profile.interests || []).length === 0)) && (
        <section className="rh-panel" aria-label="Learning preferences setup">
          <div className="rh-header">
            <div>
              <h2 style={{ margin: 0 }}>
                {editingPrefs ? 'Update Interests, Level & Daily Goals' : 'Personalize Your Learning Roadmap'}
              </h2>
              <p className="rh-muted" style={{ margin: '0.2rem 0 0' }}>
                Recommendations use only your selected interests, level, quiz accuracy, and real course progress.
              </p>
            </div>
            {editingPrefs && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setEditingPrefs(false)}
              >
                Cancel
              </button>
            )}
          </div>

          {!editingPrefs ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginTop: '0.75rem' }}
              onClick={openPrefsEditor}
            >
              Set My Learning Preferences
            </button>
          ) : (
            <form onSubmit={handleSavePrefs} style={{ marginTop: '0.85rem' }}>
              <fieldset style={{ border: 'none', padding: 0, margin: '0 0 0.85rem' }}>
                <legend className="form-label" style={{ marginBottom: '0.45rem' }}>
                  Topics you want to learn about
                </legend>
                <div className="lh-topic-pills">
                  {INTEREST_OPTIONS.map((opt) => {
                    const selected = prefsDraft.interests.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`lh-topic-chip${selected ? ' active' : ''}`}
                        aria-pressed={selected}
                        onClick={() => toggleInterest(opt.id)}
                      >
                        {selected ? '✓ ' : ''}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="lh-filter-row" style={{ marginBottom: '0.85rem' }}>
                <div>
                  <label className="form-label" htmlFor="lh-pref-level">Knowledge Level</label>
                  <select
                    id="lh-pref-level"
                    className="form-select"
                    value={prefsDraft.knowledgeLevel}
                    onChange={(e) => setPrefsDraft((p) => ({ ...p, knowledgeLevel: e.target.value }))}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="lh-pref-lessons">Daily Lesson Goal</label>
                  <input
                    id="lh-pref-lessons"
                    type="number"
                    min="1"
                    max="20"
                    className="form-input"
                    value={prefsDraft.dailyGoalLessons}
                    onChange={(e) =>
                      setPrefsDraft((p) => ({ ...p, dailyGoalLessons: Number(e.target.value) || 2 }))
                    }
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="lh-pref-minutes">Daily Study Minutes</label>
                  <input
                    id="lh-pref-minutes"
                    type="number"
                    min="5"
                    max="180"
                    className="form-input"
                    value={prefsDraft.dailyGoalMinutes}
                    onChange={(e) =>
                      setPrefsDraft((p) => ({ ...p, dailyGoalMinutes: Number(e.target.value) || 15 }))
                    }
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-sm" disabled={savingPrefs}>
                {savingPrefs ? 'Saving…' : 'Save Preferences & Update Roadmap'}
              </button>
            </form>
          )}
        </section>
      )}

      {/* Daily Goal + 7-Day Weekly Activity Summary */}
      <div className="lh-dual-grid">
        <section className="rh-panel">
          <div className="rh-header">
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
              <Icon name="flame" size={16} /> Today&apos;s Learning Goal
            </h2>
            <span className={`rh-badge ${dailyGoal.achievedToday ? 'rh-badge--success' : 'rh-badge--info'}`}>
              {dailyGoal.achievedToday ? 'Goal Met ✓' : 'In Progress'}
            </span>
          </div>
          <div style={{ marginTop: '0.65rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.25rem' }}>
              <span>Lessons today</span>
              <strong>{dailyGoal.lessonsCompletedToday || 0} / {dailyGoal.goalLessons || 2}</strong>
            </div>
            <div className="lh-progress-track">
              <div className="lh-progress-fill" style={{ width: `${dailyGoal.lessonsPct || 0}%` }} />
            </div>
          </div>
          <div style={{ marginTop: '0.7rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.25rem' }}>
              <span>Study minutes today</span>
              <strong>{dailyGoal.minutesToday || 0} / {dailyGoal.goalMinutes || 15} min</strong>
            </div>
            <div className="lh-progress-track">
              <div className="lh-progress-fill" style={{ width: `${dailyGoal.minutesPct || 0}%` }} />
            </div>
          </div>
          <p className="rh-muted" style={{ fontSize: '0.8rem', margin: '0.75rem 0 0' }}>
            Streak: <strong>{streak.currentStreakDays || 0} consecutive day(s)</strong> · Goal met on{' '}
            <strong>{dailyGoal.daysGoalAchievedCount || 0}</strong> day(s) total.
          </p>
        </section>

        <section className="rh-panel">
          <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.1rem' }}>Weekly Learning Activity (Last 7 Days)</h2>
          <p className="rh-muted" style={{ margin: '0 0 0.75rem', fontSize: '0.82rem' }}>
            {weeklyTotals.lessons || 0} lessons · {weeklyTotals.quizzes || 0} quizzes ·{' '}
            {weeklyTotals.flashcards || 0} flashcards · {weeklyTotals.minutes || 0} min
          </p>
          <div className="lh-week-chart" role="img" aria-label="Seven-day bar chart showing daily completed learning actions">
            {weeklySummary.map((day) => {
              const pct = day.totalActions > 0 ? Math.max(12, Math.round((day.totalActions / maxWeeklyActions) * 100)) : 4;
              return (
                <div key={day.dateKey} className="lh-week-col">
                  <span className="lh-week-count tabular-nums">{day.totalActions}</span>
                  <div className="lh-week-bar-track">
                    <div
                      className={`lh-week-bar${day.goalMet ? ' lh-week-bar--met' : ''}`}
                      style={{ height: `${pct}%` }}
                      title={`${day.dateKey}: ${day.lessons} lessons, ${day.quizzes} quizzes, ${day.flashcards} flashcards (${day.minutes} min)`}
                    />
                  </div>
                  <span className="lh-week-label">{day.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Next-Best-Lesson Recommendation */}
      {nextBest && (
        <section className="lh-continue-banner" aria-label="Next best lesson recommendation">
          <div>
            <span className="rh-badge rh-badge--purple" style={{ marginBottom: '0.35rem' }}>
              Next Best Lesson · {getAcademyMeta(nextBest.academy).shortLabel}
            </span>
            <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.15rem' }}>{nextBest.lessonTitle}</h2>
            <p className="rh-muted" style={{ margin: 0, fontSize: '0.88rem' }}>
              {nextBest.courseTitle} — <strong>Why:</strong> {nextBest.reason}
            </p>
          </div>
          <Link
            to={`/learning/courses/${encodeURIComponent(nextBest.courseCode)}${nextBest.lessonId ? `?lesson=${encodeURIComponent(nextBest.lessonId)}` : ''}`}
            className="btn btn-primary btn-sm"
          >
            Continue Learning →
          </Link>
        </section>
      )}

      {/* Achievement Badges (Earned + Upcoming Locked + History Disclaimer) */}
      <section className="rh-panel" aria-label="Achievement badges and milestones">
        <div className="rh-header">
          <div>
            <h2 style={{ margin: 0 }}>
              <Icon name="award" size={18} /> Achievement Badges &amp; Milestones ({earnedBadges.length}/{summary.totalBadges || earnedBadges.length + upcomingBadges.length})
            </h2>
            <p className="rh-muted" style={{ margin: '0.2rem 0 0', fontSize: '0.84rem' }}>
              Badges recognize personal learning activity and consistency only — never professional qualifications, medical credentials, or certificates.
            </p>
          </div>
        </div>

        <h3 style={{ margin: '0.85rem 0 0.5rem', fontSize: '0.96rem' }}>
          Earned Badges ({earnedBadges.length})
        </h3>
        {earnedBadges.length === 0 ? (
          <p className="rh-muted" style={{ fontSize: '0.86rem' }}>
            Complete your first lesson or flashcard deck to unlock your first milestone badge!
          </p>
        ) : (
          <div className="lh-milestone-grid">
            {earnedBadges.map((b) => (
              <article key={b.badgeCode} className="lh-milestone-card lh-milestone-card--unlocked">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Icon name={b.iconName || 'award'} size={15} /> {b.title}
                  </strong>
                  <span className="rh-badge rh-badge--success">{b.isNew ? 'New ✓' : 'Earned'}</span>
                </div>
                <p className="rh-muted" style={{ margin: '0 0 0.35rem', fontSize: '0.82rem' }}>{b.description}</p>
                <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--color-success)' }}>
                  Awarded {b.awardedAt ? new Date(b.awardedAt).toLocaleDateString() : ''} · {b.evidence?.summary || b.criteriaText}
                </p>
              </article>
            ))}
          </div>
        )}

        <div className="rh-header" style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.96rem' }}>
            Upcoming Milestones ({upcomingBadges.length})
          </h3>
          {upcomingBadges.length > 4 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              aria-expanded={showAllUpcoming}
              onClick={() => setShowAllUpcoming((prev) => !prev)}
            >
              {showAllUpcoming ? 'Show fewer' : `Show all ${upcomingBadges.length}`}
            </button>
          )}
        </div>
        <div className="lh-milestone-grid">
          {(showAllUpcoming ? upcomingBadges : upcomingBadges.slice(0, 4)).map((b) => (
            <article key={b.badgeCode} className="lh-milestone-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.9rem' }}>
                  <Icon name={b.iconName || 'award'} size={14} /> {b.title}
                </strong>
                <span className="rh-badge rh-badge--muted">{b.progressPct}%</span>
              </div>
              <p className="rh-muted" style={{ margin: '0 0 0.4rem', fontSize: '0.8rem' }}>{b.criteriaText}</p>
              <div className="lh-progress-track">
                <div className="lh-progress-fill" style={{ width: `${b.progressPct}%` }} />
              </div>
              <span className="rh-muted" style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.76rem' }}>
                {b.progressText}
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* Personalized Recommended Courses with Clear Explanations */}
      {(recommendations.personalizedRoadmap || []).length > 0 && (
        <section className="rh-panel">
          <div className="rh-header">
            <div>
              <h2 style={{ margin: 0 }}>Your Active &amp; Recommended Learning Paths</h2>
              <p className="rh-muted" style={{ margin: '0.2rem 0 0', fontSize: '0.82rem' }}>
                {recommendations.engineNote ||
                  'Paths ranked deterministically from your selected interests, level, prerequisites, and completed courses.'}
              </p>
            </div>
          </div>
          <div className="lh-path-grid" style={{ marginTop: '0.85rem', marginBottom: 0 }}>
            {recommendations.personalizedRoadmap.slice(0, 4).map((p) => (
              <article key={p.pathCode} className="lh-path-card">
                <div>
                  <div className="lh-course-meta" style={{ marginBottom: '0.45rem' }}>
                    <span className="rh-badge rh-badge--purple">{p.difficulty}</span>
                    <span className="rh-badge rh-badge--info">{p.completedCourses}/{p.totalCourses} courses</span>
                    {!p.prerequisitesMet && (p.prerequisites || []).length > 0 && (
                      <span className="rh-badge rh-badge--warning">Prerequisite recommended</span>
                    )}
                  </div>
                  <h3 className="lh-course-title">{p.title}</h3>
                  <ul className="lh-reason-list">
                    {(p.matchReasons || []).slice(0, 2).map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                  <div className="lh-progress-track" style={{ marginTop: '0.6rem' }}>
                    <div className="lh-progress-fill" style={{ width: `${p.pct || 0}%` }} />
                  </div>
                </div>
                {p.nextCourseCode && (
                  <Link
                    to={`/learning/courses/${encodeURIComponent(p.nextCourseCode)}`}
                    className="btn btn-secondary btn-sm"
                  >
                    {p.completedCourses > 0 ? 'Continue Path →' : 'Start Path →'}
                  </Link>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {(recommendations.recommendedCourses || []).length > 0 && (
        <section className="rh-panel">
          <div className="rh-header">
            <div>
              <h2 style={{ margin: 0 }}>Recommended For You</h2>
              <p className="rh-muted" style={{ margin: '0.2rem 0 0', fontSize: '0.8rem' }}>
                Rule-based personalization using your real activity, interests, quiz gaps, and bookmarks (no external AI model claimed).
              </p>
            </div>
          </div>
          <div className="lh-course-grid" style={{ marginTop: '0.85rem' }}>
            {recommendations.recommendedCourses.map((rc) => (
              <article key={rc.courseCode} className="lh-course-card">
                <div>
                  <div className="lh-course-meta" style={{ marginBottom: '0.45rem' }}>
                    <span className={`rh-badge ${getAcademyMeta(rc.academy).badgeClass}`}>
                      {getAcademyMeta(rc.academy).shortLabel}
                    </span>
                    <span className="rh-badge rh-badge--muted">{rc.difficulty}</span>
                    <span className="rh-badge rh-badge--info">{formatMinutesLabel(rc.estimatedMinutes)}</span>
                  </div>
                  <h3 className="lh-course-title">{rc.title}</h3>
                  <ul className="lh-reason-list">
                    {(rc.reasons || []).map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
                <Link to={`/learning/courses/${encodeURIComponent(rc.courseCode)}`} className="btn btn-primary btn-sm">
                  {rc.inProgress ? `Continue (${rc.completionPct}%)` : 'Start Course →'}
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Topics Needing Revision Quick Card */}
      <section className="rh-panel">
        <div className="rh-header">
          <div>
            <h2 style={{ margin: 0 }}>Topics Needing Revision &amp; Saved Flashcards</h2>
            <p className="rh-muted" style={{ margin: '0.2rem 0 0' }}>
              {(progressData.weakTopics || []).length} weak quiz topic(s) ·{' '}
              {progressData.flashcardStats?.needsRevisionCount || 0} flashcard(s) marked Needs Revision
            </p>
          </div>
          <div className="rh-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenRevision}>
              Open Revision Mode
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenFlashcards}>
              Practice Flashcards
            </button>
          </div>
        </div>
        {(progressData.weakTopics || []).length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.65rem' }}>
            {progressData.weakTopics.map((wt) => (
              <span key={wt.topic} className="rh-badge rh-badge--warning">
                {wt.topic}: {wt.pct}% ({wt.correct}/{wt.total})
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Active & Completed Courses */}
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>In-Progress Courses ({progressData.coursesInProgress?.length || 0})</h2>
        {(progressData.coursesInProgress || []).length === 0 ? (
          <p className="rh-muted">No courses currently in progress — explore any academy or recommended course above!</p>
        ) : (
          <div className="lh-course-grid">
            {progressData.coursesInProgress.map((cp) => (
              <article key={cp.courseCode} className="lh-course-card">
                <div>
                  <span className={`rh-badge ${getAcademyMeta(cp.academy).badgeClass}`}>
                    {getAcademyMeta(cp.academy).shortLabel}
                  </span>
                  <h3 className="lh-course-title" style={{ marginTop: '0.45rem' }}>{cp.title}</h3>
                  <p className="rh-muted" style={{ fontSize: '0.84rem' }}>
                    {cp.completedLessonsCount}/{cp.totalLessonsCount} lessons · {cp.completionPct}%
                  </p>
                  <div className="lh-progress-track">
                    <div className="lh-progress-fill" style={{ width: `${cp.completionPct}%` }} />
                  </div>
                </div>
                <Link to={`/learning/courses/${encodeURIComponent(cp.courseCode)}`} className="btn btn-primary btn-sm">
                  Continue →
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Completed Courses ({progressData.completedCourses?.length || 0})</h2>
        {(progressData.completedCourses || []).length === 0 ? (
          <p className="rh-muted">Complete every lesson in a course and pass its knowledge check to mark it complete and progress toward milestone badges.</p>
        ) : (
          <div className="lh-course-grid">
            {progressData.completedCourses.map((cc) => (
              <article key={cc.courseCode} className="lh-course-card">
                <div>
                  <span className="rh-badge rh-badge--success">Completed ✓</span>
                  <h3 className="lh-course-title" style={{ marginTop: '0.45rem' }}>{cc.title}</h3>
                  <p className="rh-muted" style={{ fontSize: '0.84rem' }}>
                    Best Quiz Score: {cc.bestScorePct ?? 100}%
                    {cc.completedAt ? ` · ${new Date(cc.completedAt).toLocaleDateString()}` : ''}
                  </p>
                </div>
                <Link to={`/learning/courses/${encodeURIComponent(cc.courseCode)}`} className="btn btn-secondary btn-sm">
                  Revisit Course
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed Lessons */}
      {(progressData.recentlyViewed || []).length > 0 && (
        <section className="rh-panel">
          <h2 style={{ marginTop: 0 }}>Recently Viewed Lessons</h2>
          <div className="rh-stack">
            {progressData.recentlyViewed.map((rv) => (
              <div key={rv.lessonId} className="rh-step-row">
                <div>
                  <strong>{rv.title}</strong>
                  <div className="rh-muted" style={{ fontSize: '0.8rem' }}>
                    {rv.courseTitle} · {getAcademyMeta(rv.academy).shortLabel}
                  </div>
                </div>
                <Link
                  to={`/learning/courses/${encodeURIComponent(rv.courseCode)}?lesson=${encodeURIComponent(rv.lessonId)}`}
                  className="btn btn-secondary btn-sm"
                >
                  Open
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bookmarks, Notes & Quiz History */}
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Saved Bookmarks ({progressData.bookmarks?.length || 0})</h2>
        {(progressData.bookmarks || []).length === 0 ? (
          <p className="rh-muted">Bookmark courses or specific lessons to revisit quick checklists anytime.</p>
        ) : (
          <div className="rh-stack">
            {progressData.bookmarks.map((bm) => (
              <div key={bm.id} className="rh-step-row">
                <div>
                  <span className="rh-badge rh-badge--info" style={{ marginRight: '0.45rem' }}>{bm.itemType}</span>
                  <strong>{bm.lessonTitle || bm.courseTitle}</strong>
                  <div className="rh-muted" style={{ fontSize: '0.82rem' }}>
                    Course: {bm.courseTitle} ({getAcademyMeta(bm.academy).shortLabel})
                  </div>
                </div>
                <div className="rh-actions">
                  <Link
                    to={`/learning/courses/${encodeURIComponent(bm.courseCode)}${bm.lessonId ? `?lesson=${encodeURIComponent(bm.lessonId)}` : ''}`}
                    className="btn btn-secondary btn-sm"
                  >
                    Open
                  </Link>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={async () => {
                      await removeLearningBookmark(bm.id);
                      await onRefresh();
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>My Private Study Notes ({progressData.notes?.length || 0})</h2>
        {(progressData.notes || []).length === 0 ? (
          <p className="rh-muted">Jot personal observations or shelf reminders inside any lesson reader.</p>
        ) : (
          <div className="rh-stack">
            {progressData.notes.map((n) => (
              <div key={n.id} className="rh-step-row">
                <div>
                  <strong>{n.lessonTitle}</strong> · <span className="rh-muted">{n.courseTitle}</span>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem' }}>{n.content}</p>
                </div>
                <Link
                  to={`/learning/courses/${encodeURIComponent(n.courseCode)}?lesson=${encodeURIComponent(n.lessonId)}`}
                  className="btn btn-secondary btn-sm"
                >
                  Edit Note
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Quiz Attempt History ({progressData.attempts?.length || 0})</h2>
        {(progressData.attempts || []).length === 0 ? (
          <p className="rh-muted">Complete a knowledge check quiz to inspect your score history.</p>
        ) : (
          <div className="rh-stack">
            {progressData.attempts.slice(0, 12).map((a) => (
              <div key={a.id} className="rh-step-row">
                <div>
                  <strong>{a.quizTitle}</strong>
                  <div className="rh-muted" style={{ fontSize: '0.82rem' }}>
                    {a.courseTitle} · {a.attemptedAt ? new Date(a.attemptedAt).toLocaleString() : ''}
                  </div>
                </div>
                <span className={`rh-badge ${a.passed ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                  {a.scorePct}% ({a.passed ? 'Passed' : 'Needs Review'})
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default LearnerDashboardSection;
