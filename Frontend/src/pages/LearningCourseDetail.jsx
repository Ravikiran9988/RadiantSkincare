import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { Icon } from '../components/GlowIcon.jsx';
import {
  completeLearningLesson,
  getLearningCourseDetail,
  getLearningProgress,
  submitLearningQuiz,
} from '../services/api.js';
import './RoutineHub.css';

function LearningCourseDetail() {
  const { courseCode } = useParams();
  const isAuthenticated =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [course, setCourse] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [completedIds, setCompletedIds] = useState(() => new Set());
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getLearningCourseDetail(courseCode)
      .then(({ data }) => {
        if (!active) return;
        setCourse(data?.course || null);
        setChapters(Array.isArray(data?.chapters) ? data.chapters : []);
        setQuizzes(Array.isArray(data?.quizzes) ? data.quizzes : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.response?.data?.message || 'Unable to load course details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseCode]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    getLearningProgress()
      .then(({ data }) => {
        if (!active) return;
        setCompletedIds(new Set(data?.completedLessonIds || []));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleMarkComplete = async (lessonId) => {
    if (!isAuthenticated) {
      toast.info('Please sign in with a verified account to save lesson progress.');
      return;
    }
    try {
      await completeLearningLesson(lessonId);
      setCompletedIds((prev) => {
        const next = new Set(prev);
        next.add(lessonId);
        return next;
      });
      toast.success('Lesson marked complete.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save lesson progress.');
    }
  };

  const handleSubmitQuiz = async (quiz) => {
    if (!isAuthenticated) {
      toast.info('Please sign in with a verified account to take knowledge checks.');
      return;
    }
    const answersForQuiz = {};
    for (const q of quiz.questions || []) {
      const selected = quizAnswers[`${quiz.id}:${q.id}`];
      if (typeof selected === 'number') {
        answersForQuiz[q.id] = selected;
      }
    }
    setSubmittingQuiz(true);
    try {
      const { data } = await submitLearningQuiz(quiz.id, answersForQuiz);
      setQuizResult({ quizId: quiz.id, ...data });
      if (data?.attempt?.passed) {
        toast.success(`Passed with ${data.attempt.scorePct}%!`);
      } else {
        toast.info(`Score: ${data?.attempt?.scorePct ?? 0}%. Review feedback and try again.`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not submit quiz.');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  return (
    <div className="rh-page">
      <div className="rh-shell" style={{ paddingTop: '1.5rem', paddingBottom: '3rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Learning Hub', to: '/learn' },
            { label: course?.title || courseCode },
          ]}
        />

        {loading && <div className="rh-card" style={{ marginTop: '1rem' }}>Loading course…</div>}
        {error && (
          <div className="rh-card" role="alert" style={{ marginTop: '1rem' }}>
            <h2>Course unavailable</h2>
            <p>{error}</p>
            <Link to="/learn" className="btn btn-primary btn-sm">Back to Learning Hub</Link>
          </div>
        )}

        {!loading && !error && course && (
          <div style={{ display: 'grid', gap: '1.25rem', marginTop: '1rem' }}>
            <section className="rh-card">
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                <span className="rh-badge">{course.academy}</span>
                <span className="rh-badge">{course.difficulty}</span>
              </div>
              <h1 style={{ margin: '0 0 0.5rem' }}>{course.title}</h1>
              <p className="rh-muted" style={{ margin: 0 }}>{course.summary}</p>
              <p className="rh-muted" style={{ marginTop: '0.6rem', fontSize: '0.85rem' }}>
                Educational personal-care content only — not medical advice or clinical certification.
              </p>
            </section>

            {chapters.map((chapter) => (
              <section key={chapter.id} className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
                <div>
                  <h2 style={{ margin: 0 }}>{chapter.title}</h2>
                  {chapter.summary && <p className="rh-muted" style={{ margin: '0.25rem 0 0' }}>{chapter.summary}</p>}
                </div>

                {(chapter.lessons || []).map((lesson) => {
                  const done = completedIds.has(lesson.id);
                  return (
                    <article
                      key={lesson.id}
                      style={{
                        borderTop: '1px solid var(--border-subtle, #e8dff2)',
                        paddingTop: '1rem',
                        display: 'grid',
                        gap: '0.5rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <h3 style={{ margin: 0 }}>{lesson.title}</h3>
                        <span className="rh-badge">
                          {lesson.estimatedMinutes ? `${lesson.estimatedMinutes} min read` : 'Lesson'}
                        </span>
                      </div>
                      <div style={{ whiteSpace: 'pre-line', lineHeight: 1.65 }}>{lesson.body}</div>
                      <div>
                        <button
                          type="button"
                          className={`btn btn-sm ${done ? 'btn-secondary' : 'btn-primary'}`}
                          onClick={() => handleMarkComplete(lesson.id)}
                        >
                          <Icon name="checkCircle" size={14} />{' '}
                          {done ? 'Completed' : 'Mark as Complete'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>
            ))}

            {quizzes.map((quiz) => {
              const result = quizResult?.quizId === quiz.id ? quizResult : null;
              return (
                <section key={quiz.id} className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <h2 style={{ margin: 0 }}>{quiz.title}</h2>
                    <p className="rh-muted" style={{ margin: '0.25rem 0 0' }}>
                      Passing score: {quiz.passingScorePct}%. Answers are graded securely on the backend.
                    </p>
                  </div>

                  {(quiz.questions || []).map((q, qIdx) => {
                    const qFeedback = result?.feedback?.find((f) => f.questionId === q.id);
                    return (
                      <fieldset key={q.id} style={{ border: 'none', padding: 0, margin: 0 }}>
                        <legend style={{ fontWeight: 600, marginBottom: '0.4rem' }}>
                          {qIdx + 1}. {q.prompt}
                        </legend>
                        <div style={{ display: 'grid', gap: '0.35rem' }}>
                          {(q.options || []).map((opt, optIdx) => (
                            <label
                              key={optIdx}
                              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                            >
                              <input
                                type="radio"
                                name={`quiz-${quiz.id}-${q.id}`}
                                checked={quizAnswers[`${quiz.id}:${q.id}`] === optIdx}
                                onChange={() =>
                                  setQuizAnswers((prev) => ({
                                    ...prev,
                                    [`${quiz.id}:${q.id}`]: optIdx,
                                  }))
                                }
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                        {qFeedback && (
                          <p className="rh-muted" style={{ marginTop: '0.35rem', fontSize: '0.88rem' }}>
                            <strong>{qFeedback.correct ? 'Correct' : 'Review'}:</strong> {qFeedback.explanation}
                          </p>
                        )}
                      </fieldset>
                    );
                  })}

                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={submittingQuiz}
                      onClick={() => handleSubmitQuiz(quiz)}
                    >
                      {submittingQuiz ? 'Grading…' : 'Submit Quiz'}
                    </button>
                    {result && (
                      <span className="rh-badge">
                        Score: {result.attempt?.scorePct}% ({result.attempt?.passed ? 'Passed' : 'Try again'})
                      </span>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default LearningCourseDetail;
