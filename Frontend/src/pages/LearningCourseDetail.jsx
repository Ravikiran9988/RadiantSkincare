import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../components/GlowIcon.jsx';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import VisualAidBlock from '../components/learning/VisualAidBlock.jsx';
import {
  addLearningBookmark,
  completeLearningLesson,
  deleteLearningNote,
  getLearningCourseDetail,
  getLearningProgress,
  recordCourseVisit,
  removeLearningBookmark,
  saveLearningLessonNote,
  submitLearningQuiz,
} from '../services/api.js';
import {
  buildCourseBookmarkLookup,
  findOrderedLessons,
  formatMinutesLabel,
  getAcademyMeta,
} from '../utils/learningUtils.js';
import './RoutineHub.css';
import './LearningHub.css';

function LearningCourseDetail() {
  const { courseCode } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  const [detail, setDetail] = useState(null);
  const [progressData, setProgressData] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Interactive states
  const [completingLesson, setCompletingLesson] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Quiz state
  const [answers, setAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  const orderedLessons = useMemo(
    () => findOrderedLessons(detail?.chapters || []),
    [detail]
  );

  const loadCourseAndProgress = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    try {
      const res = await getLearningCourseDetail(courseCode);
      const data = res?.data;
      setDetail(data);

      const allLessons = findOrderedLessons(data?.chapters || []);
      const paramLesson = searchParams.get('lesson');

      let progressObj = null;
      if (isLoggedIn) {
        const prRes = await getLearningProgress().catch(() => null);
        progressObj = prRes?.data || null;
        setProgressData(progressObj);
      } else {
        setProgressData(null);
      }

      const courseRecord =
        progressObj?.coursesInProgress?.find((c) => c.courseCode === courseCode) ||
        progressObj?.completedCourses?.find((c) => c.courseCode === courseCode);

      let chosenLessonId = null;
      if (paramLesson && allLessons.some((l) => l.id === paramLesson || l.lessonCode === paramLesson)) {
        const found = allLessons.find((l) => l.id === paramLesson || l.lessonCode === paramLesson);
        chosenLessonId = found?.id;
      } else if (courseRecord?.nextLessonId && allLessons.some((l) => l.id === courseRecord.nextLessonId)) {
        chosenLessonId = courseRecord.nextLessonId;
      } else {
        chosenLessonId = allLessons[0]?.id || null;
      }

      setActiveLessonId(chosenLessonId);
      setAnswers({});
      setQuizResult(null);

      if (isLoggedIn && data?.course) {
        recordCourseVisit(courseCode, chosenLessonId).catch(() => null);
      }
    } catch (err) {
      if (err?.response?.status === 404) setNotFound(true);
      else toast.error('Could not load course details right now.');
    } finally {
      setLoading(false);
    }
  }, [courseCode, isLoggedIn]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadCourseAndProgress();
  }, [loadCourseAndProgress]);

  const activeLesson = useMemo(
    () => orderedLessons.find((l) => l.id === activeLessonId) || orderedLessons[0] || null,
    [orderedLessons, activeLessonId]
  );

  const activeLessonIndex = useMemo(
    () => orderedLessons.findIndex((l) => l.id === activeLesson?.id),
    [orderedLessons, activeLesson]
  );

  const completedSet = useMemo(
    () => new Set(progressData?.completedLessonIds || []),
    [progressData]
  );

  const bookmarkMaps = useMemo(
    () => buildCourseBookmarkLookup(progressData?.bookmarks || []),
    [progressData]
  );

  const currentNoteRecord = useMemo(() => {
    if (!activeLesson || !progressData?.notes) return null;
    return progressData.notes.find((n) => n.lessonId === activeLesson.id) || null;
  }, [activeLesson, progressData]);

  useEffect(() => {
    setNoteInput(currentNoteRecord?.content || '');
  }, [currentNoteRecord]);

  const courseProgressSummary = useMemo(() => {
    if (!detail?.course || orderedLessons.length === 0) return null;
    const completedInCourse = orderedLessons.filter((l) => completedSet.has(l.id)).length;
    const total = orderedLessons.length;
    const pct = Math.round((completedInCourse / total) * 100);
    const serverRecord =
      progressData?.completedCourses?.find((c) => c.courseCode === detail.course.courseCode) ||
      progressData?.coursesInProgress?.find((c) => c.courseCode === detail.course.courseCode);
    return {
      completed: completedInCourse,
      total,
      pct,
      isCompleted: Boolean(serverRecord?.isCompleted || (total > 0 && completedInCourse >= total && serverRecord?.quizPassed)),
      quizPassed: Boolean(serverRecord?.quizPassed),
    };
  }, [detail, orderedLessons, completedSet, progressData]);

  const courseQuizAttempts = useMemo(() => {
    if (!detail?.quiz?.id || !progressData?.attempts) return [];
    return progressData.attempts.filter((a) => a.quizId === detail.quiz.id);
  }, [detail, progressData]);

  const refreshProgress = async () => {
    if (!isLoggedIn) return;
    const prRes = await getLearningProgress().catch(() => null);
    if (prRes?.data) setProgressData(prRes.data);
  };

  const selectLesson = (lesson) => {
    setActiveLessonId(lesson.id);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('lesson', lesson.id);
      return next;
    });
    if (isLoggedIn) {
      recordCourseVisit(courseCode, lesson.id).catch(() => null);
    }
  };

  const handleMarkLessonComplete = async (lessonId) => {
    if (!isLoggedIn) {
      toast.info('Sign in to save lesson progress.');
      return;
    }
    setCompletingLesson(true);
    try {
      const { data } = await completeLearningLesson(lessonId);
      await refreshProgress();
      if (data?.newlyAwardedBadges?.length > 0) {
        data.newlyAwardedBadges.forEach((b) => toast.success(`Badge earned: ${b.title}!`));
      } else if (data?.courseProgress?.newlyCompletedCourse) {
        toast.success('Course completed! Check My Learning for your progress and badges.');
      } else {
        toast.success('Lesson marked complete!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save lesson progress.');
    } finally {
      setCompletingLesson(false);
    }
  };

  const handleToggleBookmark = async (type, targetId) => {
    if (!isLoggedIn) {
      toast.info('Sign in to save bookmarks.');
      return;
    }
    const existingId =
      type === 'course'
        ? bookmarkMaps.courseBookmarks.get(targetId)
        : bookmarkMaps.lessonBookmarks.get(targetId);
    try {
      if (existingId) {
        await removeLearningBookmark(existingId);
        toast.info('Bookmark removed.');
      } else {
        await addLearningBookmark(
          type === 'course'
            ? { itemType: 'course', courseId: targetId }
            : { itemType: 'lesson', lessonId: targetId }
        );
        toast.success('Saved to My Learning bookmarks.');
      }
      await refreshProgress();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bookmark action failed.');
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!isLoggedIn || !activeLesson) return;
    if (!noteInput.trim()) {
      toast.info('Write a short note before saving.');
      return;
    }
    setSavingNote(true);
    try {
      await saveLearningLessonNote(activeLesson.id, noteInput.trim());
      toast.success('Personal study note saved.');
      await refreshProgress();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save study note.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async () => {
    if (!currentNoteRecord) return;
    setSavingNote(true);
    try {
      await deleteLearningNote(currentNoteRecord.id);
      setNoteInput('');
      toast.info('Study note removed.');
      await refreshProgress();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete study note.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleToggleMultiAnswer = (questionId, optionIndex) => {
    setAnswers((prev) => {
      const curr = Array.isArray(prev[questionId]) ? prev[questionId] : [];
      const next = curr.includes(optionIndex)
        ? curr.filter((x) => x !== optionIndex)
        : [...curr, optionIndex].sort((a, b) => a - b);
      return { ...prev, [questionId]: next };
    });
  };

  const handleSubmitQuiz = async (e) => {
    e.preventDefault();
    if (!detail?.quiz?.id) return;
    if (!isLoggedIn) {
      toast.info('Sign in to submit and score knowledge checks.');
      return;
    }
    setSubmittingQuiz(true);
    try {
      const payload = detail.quiz.questions.map((q) =>
        q.format === 'multi_select'
          ? {
              questionId: q.id,
              selectedOptionIndices: Array.isArray(answers[q.id]) ? answers[q.id] : [],
            }
          : {
              questionId: q.id,
              selectedOptionIndex: Number(answers[q.id] ?? -1),
            }
      );
      const { data } = await submitLearningQuiz(detail.quiz.id, payload);
      setQuizResult(data);
      await refreshProgress();
      if (data?.newlyAwardedBadges?.length > 0) {
        data.newlyAwardedBadges.forEach((b) => toast.success(`Badge earned: ${b.title}!`));
      } else if (data?.passed) {
        toast.success(`Quiz passed (${data.scorePct}%)!`);
      } else {
        toast.info(`Quiz score: ${data?.scorePct || 0}%. Review feedback and try again.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Quiz grading failed.');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  if (loading) {
    return (
      <div className="rh-page">
        <div className="rh-shell">
          <div className="rh-panel"><p className="rh-muted">Loading structured course curriculum…</p></div>
        </div>
      </div>
    );
  }

  if (notFound || !detail?.course) {
    return (
      <div className="rh-page">
        <div className="rh-shell">
          <div className="rh-panel">
            <h1>Course Not Found</h1>
            <p className="rh-muted">This Learning Hub course may not exist or is currently archived.</p>
            <Link to="/learn" className="btn btn-primary btn-sm">Back to Learning Hub</Link>
          </div>
        </div>
      </div>
    );
  }

  const { course, chapters = [], quiz = null, relatedCourses = [] } = detail;
  const meta = getAcademyMeta(course.academy);
  const courseBookmarked = bookmarkMaps.courseBookmarks.has(course.id);
  const lessonBookmarked = activeLesson ? bookmarkMaps.lessonBookmarks.has(activeLesson.id) : false;
  const sections = activeLesson?.sections && typeof activeLesson.sections === 'object' ? activeLesson.sections : {};
  const hasStructuredSections = Boolean(sections.introduction || sections.detailedExplanation);

  return (
    <div className="rh-page">
      <section className="rh-hero">
        <div className="rh-hero-inner">
          <WorkspaceHeader
            breadcrumbs={[
              { label: 'Home', to: isLoggedIn ? '/dashboard' : '/' },
              { label: 'Learning Hub', to: '/learn' },
              { label: meta.shortLabel, to: `/learn?tab=browse&academy=${encodeURIComponent(course.academy)}` },
              { label: course.title },
            ]}
            eyebrow={`ACADEMY · ${meta.label.toUpperCase()}`}
            title={course.title}
            subtitle={course.overview || course.summary}
            meta={
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                <span className={`rh-badge ${meta.badgeClass}`}>{meta.shortLabel}</span>
                <span className="rh-badge rh-badge--muted">{course.difficulty}</span>
                <span className="rh-badge rh-badge--info">
                  {orderedLessons.length} lessons · {formatMinutesLabel(course.estimatedMinutes)}
                </span>
                {courseProgressSummary?.isCompleted && (
                  <span className="rh-badge rh-badge--success">
                    Course Completed ✓
                  </span>
                )}
              </div>
            }
            actions={
              <div className="rh-actions">
                {isLoggedIn && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleToggleBookmark('course', course.id)}
                  >
                    <Icon name="heart" size={14} /> {courseBookmarked ? 'Course Saved' : 'Bookmark Course'}
                  </button>
                )}
                <Link to="/learn" className="btn btn-secondary btn-sm">
                  ← All Courses
                </Link>
              </div>
            }
          />
        </div>
      </section>

      <div className="rh-shell">
        {/* Course Progress Strip + Objectives */}
        <section className="rh-panel" style={{ marginBottom: '1.5rem' }}>
          <div className="rh-header">
            <div>
              <h2 style={{ margin: 0, fontSize: '1.08rem' }}>Course Guide &amp; Learning Objectives</h2>
              {Array.isArray(course.learningObjectives) && course.learningObjectives.length > 0 && (
                <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.2rem', fontSize: '0.9rem', color: 'var(--color-body)' }}>
                  {course.learningObjectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              )}
            </div>

            {isLoggedIn && courseProgressSummary && (
              <div style={{ minWidth: '240px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.3rem' }}>
                  <span>Your Course Progress</span>
                  <strong>
                    {courseProgressSummary.completed}/{courseProgressSummary.total} lessons ({courseProgressSummary.pct}%)
                  </strong>
                </div>
                <div className="lh-progress-track">
                  <div className="lh-progress-fill" style={{ width: `${courseProgressSummary.pct}%` }} />
                </div>
                {courseProgressSummary.isCompleted ? (
                  <div style={{ marginTop: '0.45rem', fontSize: '0.82rem', color: 'var(--color-success)' }}>
                    Course completed — see <strong>My Learning</strong> for milestone badges and revision links.
                  </div>
                ) : (
                  <div className="rh-muted" style={{ marginTop: '0.35rem', fontSize: '0.78rem' }}>
                    Complete all lessons and pass the quiz below to mark this course complete and unlock learning milestone badges.
                  </div>
                )}
              </div>
            )}
          </div>

          {Array.isArray(course.glossaryTerms) && course.glossaryTerms.length > 0 && (
            <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
              <span className="rh-muted" style={{ fontSize: '0.8rem' }}>Key Terms:</span>
              {course.glossaryTerms.map((term) => (
                <span key={term} className="rh-badge rh-badge--muted">{term}</span>
              ))}
            </div>
          )}
        </section>

        {/* Main 2-Column Structured Course Reader */}
        <div className="lh-reader-layout">
          {/* Curriculum Sidebar */}
          <aside className="lh-sidebar" aria-label="Course chapters and lessons">
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem' }}>Course Curriculum</h2>
            {chapters.map((ch, ci) => (
              <div key={ch.id} style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-primary)', marginBottom: '0.25rem' }}>
                  Chapter {ci + 1}: {ch.title}
                </div>
                {ch.summary && (
                  <p className="rh-muted" style={{ fontSize: '0.78rem', margin: '0 0 0.45rem' }}>{ch.summary}</p>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {(ch.lessons || []).map((l) => {
                    const done = completedSet.has(l.id);
                    const isCurrent = activeLesson?.id === l.id;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        className={`lh-lesson-btn${isCurrent ? ' active' : ''}`}
                        onClick={() => selectLesson(l)}
                      >
                        <span>
                          {done ? '✓ ' : ''}
                          {l.title}
                        </span>
                        <span className="rh-muted" style={{ fontSize: '0.74rem', flexShrink: 0 }}>
                          {l.estimatedMinutes || 5}m
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </aside>

          {/* Structured Lesson Content + Private Notes + Quiz */}
          <div>
            {activeLesson && (
              <article className="lh-lesson-article" aria-label={activeLesson.title}>
                <div className="rh-header">
                  <div>
                    <span className="rh-badge rh-badge--info" style={{ marginBottom: '0.35rem' }}>
                      {activeLesson.chapterTitle} · {formatMinutesLabel(activeLesson.estimatedMinutes)}
                    </span>
                    <h2 style={{ margin: '0.15rem 0 0' }}>{activeLesson.title}</h2>
                  </div>

                  <div className="rh-actions">
                    {isLoggedIn && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleToggleBookmark('lesson', activeLesson.id)}
                      >
                        <Icon name="heart" size={14} /> {lessonBookmarked ? 'Lesson Saved' : 'Bookmark Lesson'}
                      </button>
                    )}
                    {isLoggedIn ? (
                      <button
                        type="button"
                        className={`btn btn-sm ${completedSet.has(activeLesson.id) ? 'btn-secondary' : 'btn-primary'}`}
                        disabled={completedSet.has(activeLesson.id) || completingLesson}
                        onClick={() => handleMarkLessonComplete(activeLesson.id)}
                      >
                        {completedSet.has(activeLesson.id) ? 'Completed ✓' : completingLesson ? 'Saving…' : 'Mark as Complete'}
                      </button>
                    ) : (
                      <Link to="/login" className="btn btn-primary btn-sm">Sign In to Track Completion</Link>
                    )}
                  </div>
                </div>

                {hasStructuredSections ? (
                  <>
                    {/* 1. Introduction */}
                    {sections.introduction && (
                      <div className="lh-section-block" style={{ marginTop: '0.9rem', borderTop: 'none', paddingTop: 0 }}>
                        <h3>1. Introduction</h3>
                        <p>{sections.introduction}</p>
                      </div>
                    )}

                    {/* 2. Learning Objectives */}
                    {Array.isArray(sections.learningObjectives) && sections.learningObjectives.length > 0 && (
                      <div className="lh-section-block">
                        <h3>2. Learning Objectives</h3>
                        <ul>
                          {sections.learningObjectives.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* 3. Detailed Explanation */}
                    {sections.detailedExplanation && (
                      <div className="lh-section-block">
                        <h3>3. Detailed Explanation</h3>
                        <p style={{ lineHeight: 1.72 }}>{sections.detailedExplanation}</p>
                      </div>
                    )}

                    {/* 4. Practical Examples */}
                    {Array.isArray(sections.practicalExamples) && sections.practicalExamples.length > 0 && (
                      <div className="lh-section-block">
                        <h3>4. Practical Everyday Examples</h3>
                        <ul>
                          {sections.practicalExamples.map((ex, idx) => (
                            <li key={idx}>{ex}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* 5. Step-by-Step Guidance */}
                    {Array.isArray(sections.stepByStep) && sections.stepByStep.length > 0 && (
                      <div className="lh-section-block">
                        <h3>5. Step-by-Step Practice</h3>
                        <ol>
                          {sections.stepByStep.map((st, idx) => (
                            <li key={idx}>{st}</li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* 6. Common Mistakes */}
                    {Array.isArray(sections.commonMistakes) && sections.commonMistakes.length > 0 && (
                      <div className="lh-callout lh-callout--mistake">
                        <h3 style={{ marginTop: 0 }}>6. Common Mistakes to Avoid</h3>
                        <ul style={{ marginBottom: 0 }}>
                          {sections.commonMistakes.map((m, idx) => (
                            <li key={idx}>{m}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* 7. Precautions */}
                    {sections.precautions && (
                      <div className="lh-callout lh-callout--safety">
                        <h3 style={{ marginTop: 0 }}>7. Safety &amp; Practical Precautions</h3>
                        <p style={{ margin: 0 }}>{sections.precautions}</p>
                      </div>
                    )}

                    {/* 8. Key Takeaways */}
                    {Array.isArray(sections.keyTakeaways) && sections.keyTakeaways.length > 0 && (
                      <div className="lh-callout lh-callout--takeaway">
                        <h3 style={{ marginTop: 0 }}>8. Key Takeaways</h3>
                        <ul style={{ marginBottom: 0 }}>
                          {sections.keyTakeaways.map((t, idx) => (
                            <li key={idx}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Visual Learning Guide (Non-Video Diagrams, Tables, Routine Flows, Myths vs Facts) */}
                    {activeLesson.visualAid && (
                      <VisualAidBlock visualAid={activeLesson.visualAid} />
                    )}

                    {/* 9. Related Topics */}
                    {Array.isArray(sections.relatedTopics) && sections.relatedTopics.length > 0 && (
                      <div className="lh-section-block">
                        <h3>9. Connected Concepts</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                          {sections.relatedTopics.map((topic) => (
                            <Link
                              key={topic}
                              to={`/learn?tab=browse&q=${encodeURIComponent(topic)}`}
                              className="rh-badge rh-badge--info"
                            >
                              {topic}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 10. Verified References */}
                    {Array.isArray(activeLesson.sources) && activeLesson.sources.length > 0 && (
                      <div className="lh-section-block">
                        <h3>10. Verified Authoritative References</h3>
                        <div className="lh-source-list">
                          {activeLesson.sources.map((src) => (
                            <a
                              key={src.id || src.url}
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="lh-source-card"
                            >
                              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                                {src.publisher}
                              </div>
                              <div style={{ fontWeight: 600, fontSize: '0.88rem', marginTop: '0.15rem' }}>
                                {src.title}
                              </div>
                              <div className="rh-muted" style={{ fontSize: '0.74rem', marginTop: '0.2rem' }}>
                                Open official reference ↗
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="lh-section-block" style={{ marginTop: '1rem', whiteSpace: 'pre-line', lineHeight: 1.72 }}>
                    {activeLesson.body}
                  </div>
                )}

                {/* Lesson Prev / Next Navigation */}
                <div className="lh-pagination">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={activeLessonIndex <= 0}
                    onClick={() => activeLessonIndex > 0 && selectLesson(orderedLessons[activeLessonIndex - 1])}
                  >
                    ← Previous Lesson
                  </button>
                  <span className="rh-muted" style={{ fontSize: '0.84rem' }}>
                    Lesson {activeLessonIndex + 1} of {orderedLessons.length}
                  </span>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={activeLessonIndex < 0 || activeLessonIndex >= orderedLessons.length - 1}
                    onClick={() =>
                      activeLessonIndex < orderedLessons.length - 1 &&
                      selectLesson(orderedLessons[activeLessonIndex + 1])
                    }
                  >
                    Next Lesson →
                  </button>
                </div>

                {/* Private Personal Study Note */}
                {isLoggedIn && (
                  <form className="lh-note-box" onSubmit={handleSaveNote}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <label htmlFor="lh-lesson-note" style={{ fontWeight: 600 }}>
                        Private Study Note (Saved strictly to your account)
                      </label>
                      {currentNoteRecord && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={savingNote}
                          onClick={handleDeleteNote}
                        >
                          Delete Note
                        </button>
                      )}
                    </div>
                    <textarea
                      id="lh-lesson-note"
                      className="form-input"
                      rows={3}
                      placeholder="Jot personal skincare/haircare observations or reminders for this lesson..."
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                    />
                    <div style={{ marginTop: '0.55rem' }}>
                      <button type="submit" className="btn btn-primary btn-sm" disabled={savingNote}>
                        {savingNote ? 'Saving Note…' : currentNoteRecord ? 'Update Personal Note' : 'Save Personal Note'}
                      </button>
                    </div>
                  </form>
                )}
              </article>
            )}

            {/* Knowledge Check Quiz */}
            {quiz && (
              <section className="lh-quiz-card" aria-label="Course knowledge check quiz">
                <div className="rh-header">
                  <div>
                    <span className="rh-badge rh-badge--purple" style={{ marginBottom: '0.35rem' }}>
                      Knowledge Check · Pass ≥ {quiz.passingScorePct}%
                    </span>
                    <h2 style={{ margin: 0 }}>{quiz.title}</h2>
                    {quiz.description && <p className="rh-muted" style={{ margin: '0.25rem 0 0' }}>{quiz.description}</p>}
                  </div>
                </div>

                {!isLoggedIn && (
                  <p className="rh-muted" style={{ marginTop: '0.5rem' }}>
                    <Link to="/login">Sign in</Link> or <Link to="/register">register cleanly</Link> to submit your quiz and earn course completion verification.
                  </p>
                )}

                <form onSubmit={handleSubmitQuiz} style={{ marginTop: '1rem' }}>
                  {(quiz.questions || []).map((q, qi) => (
                    <div key={q.id} style={{ marginBottom: '1.1rem' }}>
                      <div className="lh-course-meta" style={{ marginBottom: '0.35rem' }}>
                        <span className="rh-badge rh-badge--muted">
                          {q.format === 'multi_select'
                            ? 'Select all that apply'
                            : q.format === 'true_false'
                              ? 'True / False'
                              : q.format === 'scenario'
                                ? 'Scenario'
                                : 'Multiple Choice'}
                        </span>
                        {q.topic && <span className="rh-badge rh-badge--info">Topic: {q.topic}</span>}
                      </div>
                      <p style={{ fontWeight: 600, marginBottom: '0.45rem' }}>
                        {qi + 1}. {q.prompt}
                      </p>
                      {(q.options || []).map((opt, oi) => {
                        const isMulti = q.format === 'multi_select';
                        const checked = isMulti
                          ? Array.isArray(answers[q.id]) && answers[q.id].includes(oi)
                          : answers[q.id] === oi;
                        return (
                          <label
                            key={`${q.id}-${oi}`}
                            className={`lh-quiz-option${checked ? ' selected' : ''}`}
                          >
                            <input
                              type={isMulti ? 'checkbox' : 'radio'}
                              name={`quiz-${q.id}`}
                              checked={checked}
                              onChange={() =>
                                isMulti
                                  ? handleToggleMultiAnswer(q.id, oi)
                                  : setAnswers((p) => ({ ...p, [q.id]: oi }))
                              }
                              disabled={!isLoggedIn}
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                      {quizResult?.feedback && (() => {
                        const fb = quizResult.feedback.find((f) => f.questionId === q.id);
                        if (!fb) return null;
                        return (
                          <div className={`lh-callout ${fb.correct ? 'lh-callout--takeaway' : 'lh-callout--mistake'}`} style={{ marginTop: '0.35rem' }}>
                            <strong>{fb.correct ? 'Correct:' : 'Explanation:'}</strong> {fb.explanation}
                          </div>
                        );
                      })()}
                    </div>
                  ))}

                  {quizResult?.topicBreakdown && (
                    <div style={{ marginBottom: '0.85rem', display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      {Object.entries(quizResult.topicBreakdown).map(([tName, stats]) => (
                        <span key={tName} className={`rh-badge ${stats.pct >= 75 ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                          {tName}: {stats.pct}% ({stats.correct}/{stats.total})
                        </span>
                      ))}
                    </div>
                  )}

                  {(quizResult?.recommendedRevisionLessons || []).length > 0 && (
                    <div className="lh-callout lh-callout--takeaway" style={{ marginBottom: '0.85rem' }}>
                      <strong>Recommended Lessons to Revisit:</strong>{' '}
                      {quizResult.recommendedRevisionLessons.map((rl, i) => (
                        <span key={rl.lessonId}>
                          {i > 0 ? ' · ' : ''}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ marginLeft: '0.25rem' }}
                            onClick={() => {
                              const match = orderedLessons.find((l) => l.id === rl.lessonId);
                              if (match) selectLesson(match);
                            }}
                          >
                            {rl.title}
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="rh-actions" style={{ alignItems: 'center' }}>
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={!isLoggedIn || submittingQuiz}
                    >
                      {submittingQuiz ? 'Submitting Quiz…' : quizResult ? 'Retake Quiz' : 'Submit Quiz'}
                    </button>
                    {quizResult && (
                      <span className={`rh-badge ${quizResult.passed ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                        {quizResult.scorePct}% ({quizResult.correctCount}/{quizResult.totalCount}) ·{' '}
                        {quizResult.passed ? 'Passed ✓' : `Needs ≥ ${quizResult.passingScorePct}%`}
                      </span>
                    )}
                  </div>
                </form>

                {courseQuizAttempts.length > 0 && (
                  <div style={{ marginTop: '1.1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--color-border)' }}>
                    <strong style={{ fontSize: '0.86rem' }}>Your Previous Attempts on This Course:</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.4rem' }}>
                      {courseQuizAttempts.slice(0, 6).map((a) => (
                        <span key={a.id} className={`rh-badge ${a.passed ? 'rh-badge--success' : 'rh-badge--muted'}`}>
                          {a.scorePct}% ({a.passed ? 'Pass' : 'Review'}) ·{' '}
                          {a.attemptedAt ? new Date(a.attemptedAt).toLocaleDateString() : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Related Courses */}
            {relatedCourses.length > 0 && (
              <section className="rh-panel" style={{ marginTop: '1.5rem' }}>
                <h2 style={{ marginTop: 0, fontSize: '1.08rem' }}>Recommended Next Courses</h2>
                <div className="lh-course-grid">
                  {relatedCourses.map((rc) => (
                    <article key={rc.courseCode} className="lh-course-card">
                      <div>
                        <span className={`rh-badge ${getAcademyMeta(rc.academy).badgeClass}`}>
                          {getAcademyMeta(rc.academy).shortLabel}
                        </span>
                        <h3 className="lh-course-title" style={{ marginTop: '0.45rem' }}>{rc.title}</h3>
                        <p className="rh-muted" style={{ fontSize: '0.84rem' }}>{rc.summary}</p>
                      </div>
                      <Link to={`/learning/courses/${encodeURIComponent(rc.courseCode)}`} className="btn btn-secondary btn-sm">
                        Explore Course →
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LearningCourseDetail;
