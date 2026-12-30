import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import {
  getLearningRevision,
  logLearningRevisionSession,
  reviewLearningFlashcard,
} from '../../services/api.js';
import { getAcademyMeta } from '../../utils/learningUtils.js';

function RevisionModeSection({ isLoggedIn, onProgressChange }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [revealedIds, setRevealedIds] = useState({});
  const [loggingSession, setLoggingSession] = useState(false);

  const loadRevision = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoading(true);
    try {
      const res = await getLearningRevision();
      setData(res?.data || null);
    } catch {
      toast.error('Could not load Revision Mode.');
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    loadRevision();
  }, [loadRevision]);

  const handleMarkCard = async (cardId, status) => {
    try {
      const res = await reviewLearningFlashcard(cardId, status);
      if (res?.data?.newlyAwardedBadges?.length > 0) {
        res.data.newlyAwardedBadges.forEach((b) =>
          toast.success(`Badge earned: ${b.title}!`)
        );
      } else {
        toast.success(status === 'understood' ? 'Marked Understood!' : 'Kept in Revision Queue.');
      }
      await loadRevision();
      if (onProgressChange) onProgressChange();
    } catch {
      toast.error('Could not update flashcard status.');
    }
  };

  const handleCompleteRevisionSession = async () => {
    setLoggingSession(true);
    try {
      const topic = data?.weakTopics?.[0]?.topic || 'general';
      const res = await logLearningRevisionSession({ topic, durationMinutes: 5 });
      if (res?.data?.newlyAwardedBadges?.length > 0) {
        res.data.newlyAwardedBadges.forEach((b) =>
          toast.success(`Badge earned: ${b.title}!`)
        );
      } else {
        toast.success('Revision session logged toward your daily goal and streak!');
      }
      if (onProgressChange) onProgressChange();
    } catch {
      toast.error('Failed to log revision session.');
    } finally {
      setLoggingSession(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <section className="rh-panel" aria-label="Revision Mode sign-in prompt">
        <h2 style={{ marginTop: 0 }}>Sign in to unlock Personalized Revision Mode</h2>
        <p className="rh-muted">
          Revision Mode tracks weak quiz topics, missed answers with explanations, flagged flashcards, and completed lessons privately for your account.
        </p>
        <div className="rh-actions">
          <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
          <Link to="/register" className="btn btn-secondary btn-sm">Create Free Account</Link>
        </div>
      </section>
    );
  }

  if (loading && !data) {
    return <section className="rh-panel"><p className="rh-muted">Loading your revision center…</p></section>;
  }

  return (
    <div className="rh-stack" aria-label="Revision Mode">
      <section className="rh-panel">
        <div className="rh-header">
          <div>
            <h2 style={{ margin: 0 }}>Revision Mode &amp; Weak-Topic Review</h2>
            <p className="rh-muted" style={{ margin: '0.2rem 0 0' }}>
              Focus your study time on missed quiz concepts and flashcards flagged for revision.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={loggingSession}
            onClick={handleCompleteRevisionSession}
          >
            <Icon name="refresh" size={14} /> {loggingSession ? 'Logging…' : 'Log 5-Min Revision Session'}
          </button>
        </div>

        {/* Weak Topics Bars */}
        {(data?.topicScores || []).length === 0 ? (
          <p className="rh-muted" style={{ marginTop: '0.75rem' }}>
            Complete any course knowledge check to see topic-by-topic accuracy and automatic revision pointers.
          </p>
        ) : (
          <div className="lh-topic-score-grid">
            {data.topicScores.map((ts) => (
              <div key={ts.topic} className="lh-topic-score-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.3rem' }}>
                  <strong style={{ textTransform: 'capitalize' }}>{ts.topic}</strong>
                  <span className={`rh-badge ${ts.pct < 75 ? 'rh-badge--warning' : 'rh-badge--success'}`}>
                    {ts.pct}% ({ts.correct}/{ts.total})
                  </span>
                </div>
                <div className="lh-progress-track">
                  <div className="lh-progress-fill" style={{ width: `${ts.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recommended Lessons for Revision */}
      {(data?.recommendedLessons || []).length > 0 && (
        <section className="rh-panel">
          <h2 style={{ marginTop: 0 }}>Recommended Lessons to Revisit</h2>
          <div className="rh-stack">
            {data.recommendedLessons.map((l) => (
              <div key={l.lessonId} className="rh-step-row">
                <div>
                  <span className={`rh-badge ${getAcademyMeta(l.academy).badgeClass}`} style={{ marginRight: '0.45rem' }}>
                    {getAcademyMeta(l.academy).shortLabel}
                  </span>
                  <strong>{l.title}</strong>
                  <div className="rh-muted" style={{ fontSize: '0.82rem', marginTop: '0.2rem' }}>
                    {l.courseTitle} · {l.reason}
                  </div>
                </div>
                <Link
                  to={`/learning/courses/${encodeURIComponent(l.courseCode)}?lesson=${encodeURIComponent(l.lessonId)}`}
                  className="btn btn-primary btn-sm"
                >
                  Revise Lesson →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Flashcards Flagged for Revision */}
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>
          Flashcards Needing Revision ({data?.flashcardsNeedingRevision?.length || 0})
        </h2>
        {(data?.flashcardsNeedingRevision || []).length === 0 ? (
          <p className="rh-muted">
            No flashcards flagged right now! Practice decks in the Flashcards tab and mark tricky cards as Needs Revision.
          </p>
        ) : (
          <div className="lh-course-grid">
            {data.flashcardsNeedingRevision.map((fc) => {
              const revealed = Boolean(revealedIds[fc.id]);
              return (
                <article key={fc.id} className="lh-course-card">
                  <div>
                    <div className="lh-course-meta" style={{ marginBottom: '0.4rem' }}>
                      <span className={`rh-badge ${getAcademyMeta(fc.academy).badgeClass}`}>
                        {fc.deckTitle}
                      </span>
                      <span className="rh-badge rh-badge--warning">Needs Revision</span>
                    </div>
                    <p style={{ fontWeight: 600, margin: '0.35rem 0' }}>{fc.frontQuestion}</p>
                    {revealed && (
                      <div className="lh-callout lh-callout--takeaway" style={{ marginTop: '0.5rem' }}>
                        <strong>Answer:</strong> {fc.backAnswer}
                      </div>
                    )}
                  </div>
                  <div className="rh-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        setRevealedIds((p) => ({ ...p, [fc.id]: !p[fc.id] }))
                      }
                    >
                      {revealed ? 'Hide Answer' : 'Reveal Answer'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleMarkCard(fc.id, 'understood')}
                    >
                      Got It ✓
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Incorrect Quiz Answers Review */}
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>
          Revisit Missed Quiz Questions ({data?.missedQuestions?.length || 0})
        </h2>
        {(data?.missedQuestions || []).length === 0 ? (
          <p className="rh-muted">No incorrect quiz answers saved yet.</p>
        ) : (
          <div className="rh-stack">
            {data.missedQuestions.map((mq) => (
              <div key={`${mq.quizId}-${mq.questionId}`} className="lh-callout lh-callout--mistake" style={{ marginTop: 0 }}>
                <div className="lh-course-meta" style={{ marginBottom: '0.35rem' }}>
                  <span className="rh-badge rh-badge--muted">{mq.courseTitle}</span>
                  <span className="rh-badge rh-badge--warning">Topic: {mq.topic}</span>
                </div>
                <p style={{ fontWeight: 600, margin: '0.2rem 0 0.35rem' }}>{mq.prompt}</p>
                {Array.isArray(mq.correctOptionIndices) && mq.correctOptionIndices.length > 0 ? (
                  <p style={{ fontSize: '0.86rem', margin: '0.2rem 0' }}>
                    <strong>Correct answers:</strong>{' '}
                    {mq.correctOptionIndices.map((idx) => mq.options[idx]).filter(Boolean).join(' | ')}
                  </p>
                ) : mq.correctOptionIndex !== null && mq.options[mq.correctOptionIndex] ? (
                  <p style={{ fontSize: '0.86rem', margin: '0.2rem 0' }}>
                    <strong>Correct answer:</strong> {mq.options[mq.correctOptionIndex]}
                  </p>
                ) : null}
                <p style={{ fontSize: '0.86rem', margin: '0.25rem 0 0.5rem' }}>
                  <strong>Explanation:</strong> {mq.explanation}
                </p>
                {mq.courseCode && (
                  <Link
                    to={`/learning/courses/${encodeURIComponent(mq.courseCode)}${mq.recommendedLessonId ? `?lesson=${encodeURIComponent(mq.recommendedLessonId)}` : ''}`}
                    className="btn btn-secondary btn-sm"
                  >
                    Review Lesson →
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Completed Lessons Quick Review */}
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>
          Previously Completed Lessons ({data?.completedLessons?.length || 0})
        </h2>
        {(data?.completedLessons || []).length === 0 ? (
          <p className="rh-muted">Complete lessons to keep them available here for quick revision.</p>
        ) : (
          <div className="rh-stack">
            {data.completedLessons.slice(0, 10).map((cl) => (
              <div key={cl.lessonId} className="rh-step-row">
                <div>
                  <strong>{cl.title}</strong>
                  <div className="rh-muted" style={{ fontSize: '0.8rem' }}>
                    {cl.courseTitle} · {cl.estimatedMinutes || 5} min
                  </div>
                </div>
                <Link
                  to={`/learning/courses/${encodeURIComponent(cl.courseCode)}?lesson=${encodeURIComponent(cl.lessonId)}`}
                  className="btn btn-secondary btn-sm"
                >
                  Re-read
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default RevisionModeSection;
