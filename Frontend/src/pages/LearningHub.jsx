import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Icon } from '../components/GlowIcon.jsx';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import FlashcardsSection from '../components/learning/FlashcardsSection.jsx';
import RevisionModeSection from '../components/learning/RevisionModeSection.jsx';
import LearnerDashboardSection from '../components/learning/LearnerDashboardSection.jsx';
import {
  addLearningBookmark,
  getLearningCourses,
  getLearningOverview,
  getLearningProgress,
  getLearningQuizById,
  getLearningQuizzes,
  removeLearningBookmark,
  searchLearningHub,
  submitLearningQuiz,
} from '../services/api.js';
import {
  buildCourseBookmarkLookup,
  computePathProgress,
  formatMinutesLabel,
  getAcademyMeta,
} from '../utils/learningUtils.js';
import './RoutineHub.css';
import './LearningHub.css';

const SUBVIEWS = [
  { id: 'overview', label: 'Overview & Academies', icon: 'sparkle' },
  { id: 'paths', label: 'Learning Paths', icon: 'target' },
  { id: 'browse', label: 'Browse Courses', icon: 'bulb' },
  { id: 'flashcards', label: 'Flashcards', icon: 'layers' },
  { id: 'revision', label: 'Revision Mode', icon: 'refresh' },
  { id: 'quizzes', label: 'Knowledge Checks', icon: 'checkCircle' },
  { id: 'my-learning', label: 'My Learning', icon: 'award' },
];

function LearningHub({ initialTab = null }) {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  const resolvedInitialView = useMemo(() => {
    if (initialTab) return initialTab;
    if (location.pathname.includes('/learn/dashboard')) return 'my-learning';
    if (location.pathname.includes('/learning/courses')) return 'browse';
    const paramTab = searchParams.get('tab');
    if (SUBVIEWS.some((s) => s.id === paramTab)) return paramTab;
    return 'overview';
  }, [initialTab, location.pathname, searchParams]);

  const [activeView, setActiveView] = useState(resolvedInitialView);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingCourses, setLoadingCourses] = useState(false);

  // Overview payload (academies, paths, featured, live totals)
  const [overview, setOverview] = useState({
    totals: {
      academiesCount: 6,
      pathsCount: 6,
      coursesCount: 0,
      lessonsCount: 0,
      quizzesCount: 0,
      questionsCount: 0,
    },
    academies: [],
    paths: [],
    featuredCourses: [],
  });

  // Catalog filter state
  const [academy, setAcademy] = useState(() => searchParams.get('academy') || 'all');
  const [searchInput, setSearchInput] = useState(() => searchParams.get('q') || '');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [difficulty, setDifficulty] = useState('all');
  const [topic, setTopic] = useState('all');
  const [maxMinutes, setMaxMinutes] = useState('all');
  const [sortBy, setSortBy] = useState('curriculum');
  const [page, setPage] = useState(1);

  const [catalogData, setCatalogData] = useState({
    items: [],
    pagination: { page: 1, limit: 12, total: 0, totalPages: 1 },
    facets: { topics: [], difficulties: [] },
  });

  // Standalone Knowledge Checks view (paginated across all published quizzes)
  const [quizzesList, setQuizzesList] = useState([]);
  const [quizPagination, setQuizPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [quizAcademy, setQuizAcademy] = useState('all');
  const [quizDifficulty, setQuizDifficulty] = useState('all');
  const [quizSearchInput, setQuizSearchInput] = useState('');
  const [quizSearch, setQuizSearch] = useState('');
  const [quizPage, setQuizPage] = useState(1);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [quizError, setQuizError] = useState('');
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const quizRequestRef = useRef(0);
  const catalogRequestRef = useRef(0);

  // Global search results (academies, courses, lessons, flashcards, ingredients)
  const [globalSearchData, setGlobalSearchData] = useState(null);
  const [loadingGlobalSearch, setLoadingGlobalSearch] = useState(false);

  // Authenticated progress / bookmarks / notes / badges / recommendations
  const [progressData, setProgressData] = useState(null);
  const catalogSectionRef = useRef(null);

  useEffect(() => {
    setActiveView(resolvedInitialView);
  }, [resolvedInitialView]);

  const loadOverviewAndProgress = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const ovRes = await getLearningOverview();
      if (ovRes?.data) {
        setOverview({
          totals: ovRes.data.totals || {},
          academies: ovRes.data.academies || [],
          paths: ovRes.data.paths || [],
          featuredCourses: ovRes.data.featuredCourses || [],
        });
      }
      if (isLoggedIn) {
        const prRes = await getLearningProgress().catch(() => null);
        setProgressData(prRes?.data || null);
      } else {
        setProgressData(null);
      }
    } catch {
      toast.error('Unable to load Learning Hub curriculum.');
    } finally {
      setLoadingOverview(false);
    }
  }, [isLoggedIn]);

  const loadCatalogCourses = useCallback(async () => {
    const reqId = ++catalogRequestRef.current;
    setLoadingCourses(true);
    try {
      const res = await getLearningCourses({
        academy: academy !== 'all' ? academy : undefined,
        search: searchQuery || undefined,
        difficulty: difficulty !== 'all' ? difficulty : undefined,
        topic: topic !== 'all' ? topic : undefined,
        maxMinutes: maxMinutes !== 'all' ? maxMinutes : undefined,
        sort: sortBy,
        page,
        limit: 12,
      });
      if (reqId !== catalogRequestRef.current) return;
      setCatalogData({
        items: res?.data?.items || res?.data?.courses || [],
        pagination: res?.data?.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 },
        facets: res?.data?.facets || { topics: [], difficulties: [] },
      });
    } catch {
      if (reqId === catalogRequestRef.current) {
        toast.error('Unable to filter courses right now.');
      }
    } finally {
      if (reqId === catalogRequestRef.current) setLoadingCourses(false);
    }
  }, [academy, searchQuery, difficulty, topic, maxMinutes, sortBy, page]);

  const loadQuizzes = useCallback(async () => {
    const reqId = ++quizRequestRef.current;
    setLoadingQuizzes(true);
    setQuizError('');
    try {
      const res = await getLearningQuizzes({
        academy: quizAcademy !== 'all' ? quizAcademy : undefined,
        difficulty: quizDifficulty !== 'all' ? quizDifficulty : undefined,
        search: quizSearch.trim() || undefined,
        page: quizPage,
        limit: 12,
      });
      if (reqId !== quizRequestRef.current) return;
      setQuizzesList(res?.data?.items || []);
      setQuizPagination(
        res?.data?.pagination || {
          page: quizPage,
          limit: 12,
          total: (res?.data?.items || []).length,
          totalPages: 1,
        }
      );
    } catch (err) {
      if (reqId !== quizRequestRef.current) return;
      setQuizzesList([]);
      setQuizError(err?.response?.data?.message || 'Unable to load knowledge checks right now.');
    } finally {
      if (reqId === quizRequestRef.current) setLoadingQuizzes(false);
    }
  }, [quizAcademy, quizDifficulty, quizSearch, quizPage]);

  useEffect(() => {
    loadOverviewAndProgress();
  }, [loadOverviewAndProgress]);

  useEffect(() => {
    loadCatalogCourses();
  }, [loadCatalogCourses]);

  useEffect(() => {
    if (activeView === 'quizzes') {
      loadQuizzes();
    }
  }, [activeView, loadQuizzes]);

  const bookmarkMaps = useMemo(
    () => buildCourseBookmarkLookup(progressData?.bookmarks || []),
    [progressData]
  );

  const courseStatusLookup = useMemo(() => {
    const map = new Map();
    for (const c of progressData?.coursesInProgress || []) map.set(c.courseCode, c);
    for (const c of progressData?.completedCourses || []) map.set(c.courseCode, c);
    return map;
  }, [progressData]);

  const handleToggleCourseBookmark = async (course) => {
    if (!isLoggedIn) {
      toast.info('Sign in to bookmark courses to My Learning.');
      return;
    }
    const existingBookmarkId = bookmarkMaps.courseBookmarks.get(course.id);
    try {
      if (existingBookmarkId) {
        await removeLearningBookmark(existingBookmarkId);
        toast.info(`Removed bookmark for "${course.title}".`);
      } else {
        await addLearningBookmark({ itemType: 'course', courseId: course.id });
        toast.success(`Saved "${course.title}" to bookmarks.`);
      }
      const prRes = await getLearningProgress();
      setProgressData(prRes?.data || null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update bookmark.');
    }
  };

  const handleSelectAcademy = (slug) => {
    setAcademy(slug);
    setPage(1);
    setActiveView('browse');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('tab', 'browse');
      if (slug && slug !== 'all') next.set('academy', slug);
      else next.delete('academy');
      return next;
    });
    if (catalogSectionRef.current) {
      catalogSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleHeroSearch = async (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    setSearchQuery(q);
    setPage(1);
    setActiveView('browse');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('tab', 'browse');
      if (q) next.set('q', q);
      else next.delete('q');
      return next;
    });
    if (!q) {
      setGlobalSearchData(null);
      return;
    }
    setLoadingGlobalSearch(true);
    try {
      const res = await searchLearningHub({ q, academy: academy !== 'all' ? academy : undefined });
      setGlobalSearchData(res?.data || null);
    } catch {
      setGlobalSearchData(null);
    } finally {
      setLoadingGlobalSearch(false);
    }
  };

  const handleOpenQuiz = async (quizItem) => {
    try {
      const { data } = await getLearningQuizById(quizItem.id, { randomize: 'true' });
      setActiveQuiz(data?.quiz || null);
      setQuizAnswers({});
      setQuizResult(null);
    } catch {
      toast.error('Could not load knowledge check.');
    }
  };

  const handleToggleMultiQuizOption = (questionId, optionIndex) => {
    setQuizAnswers((prev) => {
      const curr = Array.isArray(prev[questionId]) ? prev[questionId] : [];
      const next = curr.includes(optionIndex)
        ? curr.filter((x) => x !== optionIndex)
        : [...curr, optionIndex].sort((a, b) => a - b);
      return { ...prev, [questionId]: next };
    });
  };

  const handleSubmitStandaloneQuiz = async (e) => {
    e.preventDefault();
    if (!activeQuiz || !isLoggedIn) return;
    setSubmittingQuiz(true);
    try {
      const answers = activeQuiz.questions.map((q) =>
        q.format === 'multi_select'
          ? {
              questionId: q.id,
              selectedOptionIndices: Array.isArray(quizAnswers[q.id]) ? quizAnswers[q.id] : [],
            }
          : {
              questionId: q.id,
              selectedOptionIndex: Number(quizAnswers[q.id] ?? -1),
            }
      );
      const { data } = await submitLearningQuiz(activeQuiz.id, answers);
      setQuizResult(data);
      const prRes = await getLearningProgress();
      setProgressData(prRes?.data || null);
      if (data?.newlyAwardedBadges?.length > 0) {
        data.newlyAwardedBadges.forEach((b) => toast.success(`Badge earned: ${b.title}!`));
      } else if (data?.passed) {
        toast.success(`Passed with ${data.scorePct}%!`);
      } else {
        toast.info(`Scored ${data?.scorePct || 0}%. Review the explanations and retry.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to grade quiz.');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const renderCourseCard = (c, { isFeatured = false } = {}) => {
    const meta = getAcademyMeta(c.academy);
    const prog = courseStatusLookup.get(c.courseCode);
    const isBookmarked = bookmarkMaps.courseBookmarks.has(c.id);
    const pct = prog?.completionPct || 0;

    return (
      <article
        key={c.courseCode}
        className={`lh-course-card${isFeatured ? ' lh-course-card--featured' : ''}`}
      >
        <div>
          <div className="lh-course-meta" style={{ justifyContent: 'space-between', marginBottom: '0.55rem' }}>
            <div className="lh-course-meta">
              <span className={`rh-badge ${meta.badgeClass}`}>{meta.shortLabel}</span>
              <span className="rh-badge rh-badge--muted">{c.difficulty}</span>
              {c.featured && <span className="rh-badge rh-badge--pink">Featured</span>}
            </div>
            {isLoggedIn && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                aria-label={isBookmarked ? `Remove bookmark for ${c.title}` : `Bookmark ${c.title}`}
                onClick={() => handleToggleCourseBookmark(c)}
              >
                <Icon name="heart" size={14} /> {isBookmarked ? 'Saved' : 'Save'}
              </button>
            )}
          </div>

          <h3 className="lh-course-title">{c.title}</h3>
          <p className="rh-muted" style={{ fontSize: '0.88rem', margin: '0.45rem 0 0.7rem' }}>
            {c.summary}
          </p>
        </div>

        <div>
          <div className="rh-course-meta" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', fontSize: '0.8rem', color: 'var(--color-muted)', marginBottom: '0.65rem' }}>
            <span>{c.lessonCount || 5} lessons</span>
            <span>· {formatMinutesLabel(c.estimatedMinutes)}</span>
            {c.quizQuestionCount > 0 && <span>· {c.quizQuestionCount}-Q quiz</span>}
          </div>

          {prog && (
            <div style={{ marginBottom: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.25rem' }}>
                <span>
                  {prog.isCompleted || (pct >= 100 && prog.quizPassed)
                    ? 'Course Completed ✓'
                    : `${prog.completedLessonsCount || 0}/${prog.totalLessonsCount || c.lessonCount || 5} lessons`}
                </span>
                <strong>{pct}%</strong>
              </div>
              <div className="lh-progress-track">
                <div className="lh-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}

          <Link to={`/learning/courses/${encodeURIComponent(c.courseCode)}`} className="btn btn-primary btn-sm">
            {prog ? (pct >= 100 && prog.quizPassed ? 'Review Course' : 'Continue Course') : 'Open Course'}
          </Link>
        </div>
      </article>
    );
  };

  return (
    <div className="rh-page learning-page--compact">
      <section className="rh-hero">
        <div className="rh-hero-inner">
          <WorkspaceHeader
            breadcrumbs={[{ label: 'Home', to: isLoggedIn ? '/dashboard' : '/' }, { label: 'Learning Hub' }]}
            eyebrow="RADIANTSKINCARE · LEARNING HUB"
            title="Personal Care Education & Academies"
            subtitle="Structured, evidence-grounded lessons covering skin biology, curl porosity, INCI decoding, label literacy, calm routine design, and cosmetic safety."
            meta={
              <span className="rh-badge rh-badge--info">
                Educational cosmetic literacy — never medical diagnosis
              </span>
            }
            actions={
              isLoggedIn ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveView('my-learning')}
                >
                  <Icon name="user" size={15} /> My Learning Dashboard
                </button>
              ) : (
                <Link to="/register" className="btn btn-primary btn-sm">
                  Create Free Account to Save Progress
                </Link>
              )
            }
          />

          <form className="lh-search-bar" onSubmit={handleHeroSearch} role="search" aria-label="Search courses">
            <div className="lh-search-input-wrap">
              <Icon name="search" size={16} className="lh-search-icon" />
              <input
                type="search"
                className="lh-search-input"
                placeholder={`Search ${overview.totals?.coursesCount || 56} courses, lessons, flashcards & ingredients...`}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                aria-label="Search Learning Hub courses"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Search Curriculum
            </button>
            {searchQuery && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchInput('');
                  setSearchQuery('');
                  setGlobalSearchData(null);
                  setPage(1);
                }}
              >
                Clear Search
              </button>
            )}
          </form>
        </div>
      </section>

      <div className="rh-shell" ref={catalogSectionRef}>
        <nav className="lh-subnav" aria-label="Learning Hub sections" role="tablist">
          {SUBVIEWS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeView === tab.id}
              className={`lh-subnav-btn${activeView === tab.id ? ' active' : ''}`}
              onClick={() => setActiveView(tab.id)}
            >
              <Icon name={tab.icon} size={15} />
              {tab.label}
              {tab.id === 'my-learning' && isLoggedIn && (progressData?.summary?.badgesEarned || 0) > 0 && (
                <span className="rh-badge rh-badge--success" style={{ marginLeft: '0.2rem' }}>
                  {progressData.summary.badgesEarned}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Global Search Results Panel (Courses, Lessons, Academies, Flashcards & Ingredients) */}
        {loadingGlobalSearch && (
          <section className="lh-search-results" aria-live="polite">
            <p className="rh-muted" style={{ margin: 0 }}>Searching courses, lessons, flashcards, and ingredients…</p>
          </section>
        )}
        {!loadingGlobalSearch && globalSearchData && searchQuery && (
          <section className="lh-search-results" aria-label="Global Learning Hub search results">
            <div className="rh-header">
              <div>
                <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
                  Global Search Results for “{globalSearchData.query}” ({globalSearchData.totalResults})
                </h2>
                <p className="rh-muted" style={{ margin: '0.15rem 0 0', fontSize: '0.82rem' }}>
                  Across academies, courses, individual lessons, flashcard decks, and the Ingredient Encyclopedia.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setGlobalSearchData(null)}
              >
                Hide Panel
              </button>
            </div>
            {globalSearchData.totalResults === 0 ? (
              <p className="rh-muted" style={{ margin: '0.75rem 0 0' }}>
                No matches found. Try broader terms like “hydration”, “porosity”, “SPF”, or “niacinamide”.
              </p>
            ) : (
              <>
                {(globalSearchData.lessons || []).length > 0 && (
                  <div className="lh-search-group">
                    <h3>Matching Lessons ({globalSearchData.lessons.length})</h3>
                    <div className="rh-stack">
                      {globalSearchData.lessons.slice(0, 5).map((l) => (
                        <div key={l.id} className="rh-step-row">
                          <div>
                            <strong>{l.title}</strong>
                            <div className="rh-muted" style={{ fontSize: '0.8rem' }}>{l.courseTitle}</div>
                          </div>
                          <Link
                            to={`/learning/courses/${encodeURIComponent(l.courseCode)}?lesson=${encodeURIComponent(l.id)}`}
                            className="btn btn-secondary btn-sm"
                          >
                            Open Lesson
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {(globalSearchData.ingredients || []).length > 0 && (
                  <div className="lh-search-group">
                    <h3>Relevant Ingredients ({globalSearchData.ingredients.length})</h3>
                    <div className="lh-topic-pills">
                      {globalSearchData.ingredients.map((ing) => (
                        <Link
                          key={ing.slug}
                          to={`/ingredients/${encodeURIComponent(ing.slug)}`}
                          className="rh-badge rh-badge--success"
                        >
                          {ing.name} ({ing.category || 'Ingredient'}) ↗
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {(globalSearchData.flashcardDecks || []).length > 0 && (
                  <div className="lh-search-group">
                    <h3>Flashcard Decks ({globalSearchData.flashcardDecks.length})</h3>
                    <div className="lh-topic-pills">
                      {globalSearchData.flashcardDecks.map((d) => (
                        <button
                          key={d.deckCode}
                          type="button"
                          className="lh-topic-chip"
                          onClick={() => setActiveView('flashcards')}
                        >
                          {d.title}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* SECTION A: Live Curriculum Stats */}
        <section className="lh-stat-strip" aria-label="Live curriculum totals">
          <div className="lh-stat-tile">
            <span className="lh-stat-value">{overview.totals?.academiesCount ?? 6}</span>
            <span className="lh-stat-label">Structured Academies</span>
          </div>
          <div className="lh-stat-tile">
            <span className="lh-stat-value">{overview.totals?.coursesCount ?? 0}</span>
            <span className="lh-stat-label">Published Courses</span>
          </div>
          <div className="lh-stat-tile">
            <span className="lh-stat-value">{overview.totals?.lessonsCount ?? 0}</span>
            <span className="lh-stat-label">Structured Lessons</span>
          </div>
          <div className="lh-stat-tile">
            <span className="lh-stat-value">{overview.totals?.quizzesCount ?? 0}</span>
            <span className="lh-stat-label">Knowledge Check Quizzes</span>
          </div>
          <div className="lh-stat-tile">
            <span className="lh-stat-value">
              {isLoggedIn ? progressData?.summary?.coursesCompleted ?? 0 : overview.totals?.pathsCount ?? 6}
            </span>
            <span className="lh-stat-label">
              {isLoggedIn ? 'Your Completed Courses' : 'Guided Learning Paths'}
            </span>
          </div>
        </section>

        {/* SECTION B: Continue Learning Banner for Signed-In Learners */}
        {isLoggedIn && progressData?.recentCourse && (
          <section className="lh-continue-banner" aria-label="Continue learning">
            <div>
              <span className="rh-badge rh-badge--purple" style={{ marginBottom: '0.35rem' }}>
                Continue Learning · {getAcademyMeta(progressData.recentCourse.academy).shortLabel}
              </span>
              <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.15rem' }}>
                {progressData.recentCourse.title}
              </h2>
              <p className="rh-muted" style={{ margin: 0 }}>
                {progressData.recentCourse.completedLessonsCount} of{' '}
                {progressData.recentCourse.totalLessonsCount} lessons completed ({progressData.recentCourse.completionPct}%)
                {progressData.recentCourse.nextLessonTitle
                  ? ` · Next: ${progressData.recentCourse.nextLessonTitle}`
                  : ''}
              </p>
            </div>
            <Link
              to={`/learning/courses/${encodeURIComponent(progressData.recentCourse.courseCode)}${
                progressData.recentCourse.nextLessonId
                  ? `?lesson=${encodeURIComponent(progressData.recentCourse.nextLessonId)}`
                  : ''
              }`}
              className="btn btn-primary btn-sm"
            >
              Resume Course →
            </Link>
          </section>
        )}

        {/* OVERVIEW TAB: Academies + Featured Courses + Learning Paths Preview */}
        {activeView === 'overview' && (
          <>
            <div className="lh-section-header">
              <div>
                <h2 className="lh-section-title">Explore Six Academies</h2>
                <p className="lh-section-subtitle">
                  Each academy offers a structured beginner-to-advanced curriculum written from verified public health and cosmetic literature.
                </p>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActiveView('browse')}>
                View All {overview.totals?.coursesCount || 50} Courses →
              </button>
            </div>

            {loadingOverview ? (
              <section className="rh-panel"><p className="rh-muted">Loading Learning Hub academies…</p></section>
            ) : (
              <section className="lh-academy-grid" aria-label="Learning academies">
                {overview.academies.map((a) => {
                  const meta = getAcademyMeta(a.slug);
                  return (
                    <article key={a.slug} className="lh-academy-card">
                      <div className="lh-academy-head">
                        <span className="lh-academy-icon">
                          <Icon name={meta.icon} size={18} />
                        </span>
                        <span className={`rh-badge ${meta.badgeClass}`}>{a.difficultyRange}</span>
                      </div>
                      <div>
                        <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.1rem' }}>{a.title}</h3>
                        <p className="rh-muted" style={{ margin: 0, fontSize: '0.88rem' }}>{a.description}</p>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '0.4rem' }}>
                        <span className="rh-muted" style={{ fontSize: '0.8rem' }}>
                          {a.courseCount} courses · {a.lessonCount} lessons
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleSelectAcademy(a.slug)}
                        >
                          Open Academy →
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}

            <div className="lh-section-header">
              <div>
                <h2 className="lh-section-title">Featured Starter Courses</h2>
                <p className="lh-section-subtitle">Recommended foundational modules for anyone starting calm personal care.</p>
              </div>
            </div>
            <section className="lh-course-grid" style={{ marginBottom: '2rem' }} aria-label="Featured courses">
              {overview.featuredCourses.map((c) => renderCourseCard(c, { isFeatured: true }))}
            </section>

            <div className="lh-section-header">
              <div>
                <h2 className="lh-section-title">Guided Learning Paths</h2>
                <p className="lh-section-subtitle">Follow ordered multi-course tracks matched to your goals.</p>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActiveView('paths')}>
                Explore All {overview.paths.length} Paths →
              </button>
            </div>
            <section className="lh-path-grid" aria-label="Learning paths preview">
              {overview.paths.slice(0, 3).map((p) => {
                const pathProg = computePathProgress(p, progressData);
                return (
                  <article key={p.pathCode} className="lh-path-card">
                    <div>
                      <span className="rh-badge rh-badge--purple" style={{ marginBottom: '0.45rem' }}>
                        {p.difficulty} · {p.courseCount} courses
                      </span>
                      <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.08rem' }}>{p.title}</h3>
                      <p className="rh-muted" style={{ margin: 0, fontSize: '0.88rem' }}>{p.summary}</p>
                    </div>
                    <div>
                      {isLoggedIn && (
                        <div style={{ marginBottom: '0.6rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.25rem' }}>
                            <span>Path progress</span>
                            <span>{pathProg.completedCourses}/{pathProg.totalCourses}</span>
                          </div>
                          <div className="lh-progress-track">
                            <div className="lh-progress-fill" style={{ width: `${pathProg.pct}%` }} />
                          </div>
                        </div>
                      )}
                      {pathProg.nextCourseCode && (
                        <Link
                          to={`/learning/courses/${encodeURIComponent(pathProg.nextCourseCode)}`}
                          className="btn btn-primary btn-sm"
                        >
                          {pathProg.completedCourses > 0 ? 'Continue Path →' : 'Start Learning Path →'}
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}

        {/* LEARNING PATHS TAB */}
        {activeView === 'paths' && (
          <section aria-label="Guided Learning Paths">
            <div className="lh-section-header">
              <div>
                <h2 className="lh-section-title">Guided Learning Paths ({overview.paths.length})</h2>
                <p className="lh-section-subtitle">
                  Step-by-step ordered tracks taking you smoothly from foundational science to real personal-care routines.
                </p>
              </div>
            </div>
            <div className="lh-path-grid">
              {overview.paths.map((p) => {
                const pathProg = computePathProgress(p, progressData);
                return (
                  <article key={p.pathCode} className="lh-path-card">
                    <div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
                        <span className="rh-badge rh-badge--purple">{p.difficulty}</span>
                        <span className="rh-badge rh-badge--info">{p.courseCount} courses</span>
                        <span className="rh-badge rh-badge--muted">{formatMinutesLabel(p.estimatedMinutes)}</span>
                      </div>
                      <h3 style={{ margin: '0 0 0.35rem' }}>{p.title}</h3>
                      <p className="rh-muted" style={{ margin: '0 0 0.6rem', fontSize: '0.88rem' }}>{p.summary}</p>
                      <p style={{ margin: '0 0 0.6rem', fontSize: '0.8rem', color: 'var(--color-primary)' }}>
                        Best for: {p.targetAudience}
                      </p>
                      {Array.isArray(p.learningObjectives) && p.learningObjectives.length > 0 && (
                        <ul style={{ margin: '0 0 0.65rem', paddingLeft: '1.15rem', fontSize: '0.8rem', color: 'var(--color-body)' }}>
                          {p.learningObjectives.slice(0, 3).map((obj, idx) => (
                            <li key={idx}>{obj}</li>
                          ))}
                        </ul>
                      )}
                      {Array.isArray(p.prerequisites) && p.prerequisites.length > 0 && (
                        <p className="rh-muted" style={{ margin: '0 0 0.5rem', fontSize: '0.78rem' }}>
                          <strong>Recommended prerequisite:</strong> {p.prerequisites.join(', ')}
                        </p>
                      )}
                      <ol style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.83rem', color: 'var(--color-body)' }}>
                        {p.courses.map((pc) => (
                          <li key={pc.courseCode} style={{ marginBottom: '0.2rem' }}>
                            <Link to={`/learning/courses/${encodeURIComponent(pc.courseCode)}`}>
                              {pc.title}
                            </Link>
                          </li>
                        ))}
                      </ol>
                      {p.completionCriteria && (
                        <p className="rh-muted" style={{ margin: '0.55rem 0 0', fontSize: '0.78rem' }}>
                          <strong>Completion:</strong> {p.completionCriteria}
                        </p>
                      )}
                    </div>
                    <div style={{ paddingTop: '0.5rem' }}>
                      {isLoggedIn && (
                        <div style={{ marginBottom: '0.6rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.25rem' }}>
                            <span>Completed {pathProg.completedCourses} of {pathProg.totalCourses}</span>
                            <strong>{pathProg.pct}%</strong>
                          </div>
                          <div className="lh-progress-track">
                            <div className="lh-progress-fill" style={{ width: `${pathProg.pct}%` }} />
                          </div>
                        </div>
                      )}
                      {pathProg.nextCourseCode && (
                        <Link
                          to={`/learning/courses/${encodeURIComponent(pathProg.nextCourseCode)}`}
                          className="btn btn-primary btn-sm"
                        >
                          {pathProg.completedCourses > 0 ? 'Continue Track →' : 'Begin Track →'}
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* BROWSE ALL COURSES TAB */}
        {activeView === 'browse' && (
          <section aria-label="Browse all courses">
            <div className="lh-filter-panel">
              <div className="lh-filter-row">
                <div>
                  <label className="form-label" htmlFor="lh-filter-academy">Academy</label>
                  <select
                    id="lh-filter-academy"
                    className="form-select"
                    value={academy}
                    onChange={(e) => { setAcademy(e.target.value); setPage(1); }}
                  >
                    <option value="all">All 6 Academies</option>
                    {overview.academies.map((a) => (
                      <option key={a.slug} value={a.slug}>{a.title} ({a.courseCount})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="lh-filter-diff">Difficulty</label>
                  <select
                    id="lh-filter-diff"
                    className="form-select"
                    value={difficulty}
                    onChange={(e) => { setDifficulty(e.target.value); setPage(1); }}
                  >
                    <option value="all">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="lh-filter-time">Study Duration</label>
                  <select
                    id="lh-filter-time"
                    className="form-select"
                    value={maxMinutes}
                    onChange={(e) => { setMaxMinutes(e.target.value); setPage(1); }}
                  >
                    <option value="all">Any Length</option>
                    <option value="25">25 min or less</option>
                    <option value="30">30 min or less</option>
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="lh-filter-sort">Sort By</label>
                  <select
                    id="lh-filter-sort"
                    className="form-select"
                    value={sortBy}
                    onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                  >
                    <option value="curriculum">Recommended Order</option>
                    <option value="shortest">Shortest First</option>
                    <option value="longest">In-Depth Longest</option>
                    <option value="newest">Newest Added</option>
                    <option value="popular">Most Learners Started</option>
                  </select>
                </div>
              </div>

              {catalogData.facets?.topics?.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginBottom: '0.35rem' }}>
                    Topic Tags:
                  </div>
                  <div className="lh-topic-pills">
                    <button
                      type="button"
                      className={`lh-topic-chip${topic === 'all' ? ' active' : ''}`}
                      onClick={() => { setTopic('all'); setPage(1); }}
                    >
                      All Topics
                    </button>
                    {catalogData.facets.topics.slice(0, 14).map((t) => (
                      <button
                        key={t.name}
                        type="button"
                        className={`lh-topic-chip${topic === t.name ? ' active' : ''}`}
                        onClick={() => { setTopic(t.name); setPage(1); }}
                      >
                        #{t.name} ({t.count})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lh-section-header">
              <div>
                <h2 className="lh-section-title">
                  Course Catalog ({catalogData.pagination.total} matching courses)
                </h2>
                {searchQuery && (
                  <p className="lh-section-subtitle">Filtering by search query “{searchQuery}”.</p>
                )}
              </div>
              {(academy !== 'all' || difficulty !== 'all' || topic !== 'all' || maxMinutes !== 'all' || searchQuery) && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setAcademy('all');
                    setDifficulty('all');
                    setTopic('all');
                    setMaxMinutes('all');
                    setSearchInput('');
                    setSearchQuery('');
                    setPage(1);
                  }}
                >
                  Reset Filters
                </button>
              )}
            </div>

            {loadingCourses ? (
              <section className="rh-panel"><p className="rh-muted">Loading matching courses…</p></section>
            ) : catalogData.items.length === 0 ? (
              <section className="rh-panel">
                <p className="rh-muted">No courses match your current search or filters.</p>
              </section>
            ) : (
              <>
                <div className="lh-course-grid">
                  {catalogData.items.map((c) => renderCourseCard(c))}
                </div>
                {catalogData.pagination.totalPages > 1 && (
                  <div className="lh-pagination">
                    <span className="rh-muted">
                      Page {catalogData.pagination.page} of {catalogData.pagination.totalPages} ({catalogData.pagination.total} courses)
                    </span>
                    <div className="rh-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={catalogData.pagination.page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        ← Previous
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={catalogData.pagination.page >= catalogData.pagination.totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        Next →
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* FLASHCARDS TAB */}
        {activeView === 'flashcards' && (
          <FlashcardsSection
            isLoggedIn={isLoggedIn}
            onProgressChange={loadOverviewAndProgress}
          />
        )}

        {/* REVISION MODE TAB */}
        {activeView === 'revision' && (
          <RevisionModeSection
            isLoggedIn={isLoggedIn}
            onProgressChange={loadOverviewAndProgress}
          />
        )}

        {/* KNOWLEDGE CHECKS TAB */}
        {activeView === 'quizzes' && (
          <section aria-label="Interactive Knowledge Checks">
            <div className="lh-section-header">
              <div>
                <h2 className="lh-section-title">
                  Interactive Knowledge Checks ({quizPagination.total} quizzes)
                </h2>
                <p className="lh-section-subtitle">
                  Browse all published server-graded cosmetic quizzes across every academy. Sign in to record scores toward learning milestones.
                </p>
              </div>
            </div>

            <div className="lh-filter-panel">
              <div className="lh-filter-row">
                <div>
                  <label className="form-label" htmlFor="lh-quiz-academy">Academy</label>
                  <select
                    id="lh-quiz-academy"
                    className="form-select"
                    value={quizAcademy}
                    onChange={(e) => {
                      setQuizAcademy(e.target.value);
                      setQuizPage(1);
                    }}
                  >
                    <option value="all">All 6 Academies</option>
                    {overview.academies.map((a) => (
                      <option key={a.slug} value={a.slug}>{a.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="lh-quiz-diff">Difficulty</label>
                  <select
                    id="lh-quiz-diff"
                    className="form-select"
                    value={quizDifficulty}
                    onChange={(e) => {
                      setQuizDifficulty(e.target.value);
                      setQuizPage(1);
                    }}
                  >
                    <option value="all">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="lh-quiz-search">Search Quizzes</label>
                  <form
                    style={{ display: 'flex', gap: '0.4rem' }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      setQuizSearch(quizSearchInput.trim());
                      setQuizPage(1);
                    }}
                  >
                    <input
                      id="lh-quiz-search"
                      type="search"
                      className="form-input"
                      placeholder="e.g. sunscreen, porosity, niacinamide"
                      value={quizSearchInput}
                      onChange={(e) => setQuizSearchInput(e.target.value)}
                    />
                    <button type="submit" className="btn btn-secondary btn-sm">Go</button>
                  </form>
                </div>
              </div>
              {(quizAcademy !== 'all' || quizDifficulty !== 'all' || quizSearch) && (
                <div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setQuizAcademy('all');
                      setQuizDifficulty('all');
                      setQuizSearchInput('');
                      setQuizSearch('');
                      setQuizPage(1);
                    }}
                  >
                    Reset Quiz Filters
                  </button>
                </div>
              )}
            </div>

            {activeQuiz && (
              <div className="lh-quiz-card" style={{ marginBottom: '1.5rem' }}>
                <div className="rh-header">
                  <div>
                    <h3 style={{ margin: 0 }}>{activeQuiz.title}</h3>
                    <p className="rh-muted" style={{ margin: '0.2rem 0 0' }}>
                      Passing threshold: {activeQuiz.passingScorePct}% · {activeQuiz.questions.length} questions
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => { setActiveQuiz(null); setQuizResult(null); }}
                  >
                    Close Quiz
                  </button>
                </div>

                {!isLoggedIn && (
                  <p className="rh-muted">
                    <Link to="/login">Sign in</Link> or <Link to="/register">create a free account</Link> to submit answers for server grading.
                  </p>
                )}

                <form onSubmit={handleSubmitStandaloneQuiz}>
                  {activeQuiz.questions.map((q, idx) => (
                    <div key={q.id} style={{ marginBottom: '1rem' }}>
                      <div className="lh-course-meta" style={{ marginBottom: '0.35rem' }}>
                        <span className="rh-badge rh-badge--muted">{q.format === 'multi_select' ? 'Select all that apply' : q.format === 'true_false' ? 'True / False' : q.format === 'scenario' ? 'Scenario' : 'Multiple Choice'}</span>
                        {q.topic && <span className="rh-badge rh-badge--info">Topic: {q.topic}</span>}
                      </div>
                      <p style={{ fontWeight: 600, marginBottom: '0.45rem' }}>
                        {idx + 1}. {q.prompt}
                      </p>
                      {q.options.map((opt, oi) => {
                        const isMulti = q.format === 'multi_select';
                        const checked = isMulti
                          ? Array.isArray(quizAnswers[q.id]) && quizAnswers[q.id].includes(oi)
                          : quizAnswers[q.id] === oi;
                        return (
                          <label
                            key={`${q.id}-${oi}`}
                            className={`lh-quiz-option${checked ? ' selected' : ''}`}
                          >
                            <input
                              type={isMulti ? 'checkbox' : 'radio'}
                              name={`standalone-${q.id}`}
                              checked={checked}
                              onChange={() =>
                                isMulti
                                  ? handleToggleMultiQuizOption(q.id, oi)
                                  : setQuizAnswers((p) => ({ ...p, [q.id]: oi }))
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
                            <strong>{fb.correct ? 'Correct:' : 'Review note:'}</strong> {fb.explanation}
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
                      <strong>Recommended Revision:</strong>{' '}
                      {quizResult.recommendedRevisionLessons.map((rl, i) => (
                        <span key={rl.lessonId}>
                          {i > 0 ? ' · ' : ''}
                          <Link to={`/learning/courses/${encodeURIComponent(rl.courseCode)}?lesson=${encodeURIComponent(rl.lessonId)}`}>
                            {rl.title}
                          </Link>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="rh-actions">
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={!isLoggedIn || submittingQuiz}
                    >
                      {submittingQuiz ? 'Grading…' : quizResult ? 'Retake Quiz' : 'Submit Answers'}
                    </button>
                    {quizResult && (
                      <span className={`rh-badge ${quizResult.passed ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                        Score: {quizResult.scorePct}% ({quizResult.correctCount}/{quizResult.totalCount})
                      </span>
                    )}
                  </div>
                </form>
              </div>
            )}

            {quizError && (
              <section className="rh-panel" role="alert">
                <p style={{ margin: '0 0 0.6rem', color: 'var(--color-error)' }}>{quizError}</p>
                <button type="button" className="btn btn-secondary btn-sm" onClick={loadQuizzes}>
                  Retry Loading Quizzes
                </button>
              </section>
            )}

            {loadingQuizzes ? (
              <section className="rh-panel"><p className="rh-muted">Loading knowledge checks…</p></section>
            ) : !quizError && quizzesList.length === 0 ? (
              <section className="rh-panel">
                <p className="rh-muted">No published quizzes match your current filters.</p>
              </section>
            ) : (
              <>
                <div className="lh-course-grid">
                  {quizzesList.map((q) => (
                    <article key={q.id} className="lh-course-card">
                      <div>
                        <div className="lh-course-meta" style={{ marginBottom: '0.45rem' }}>
                          <span className={`rh-badge ${getAcademyMeta(q.academy).badgeClass}`}>
                            {getAcademyMeta(q.academy).shortLabel}
                          </span>
                          <span className="rh-badge rh-badge--muted">{q.difficulty}</span>
                        </div>
                        <h3 className="lh-course-title">{q.title}</h3>
                        <p className="rh-muted" style={{ fontSize: '0.86rem', margin: '0.35rem 0' }}>
                          Course: {q.courseTitle} · {q.questionCount} questions (Pass ≥ {q.passingScorePct}%)
                        </p>
                      </div>
                      <div className="rh-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleOpenQuiz(q)}
                        >
                          Take Quiz
                        </button>
                        <Link
                          to={`/learning/courses/${encodeURIComponent(q.courseCode)}`}
                          className="btn btn-secondary btn-sm"
                        >
                          Study Course
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>

                {quizPagination.totalPages > 1 && (
                  <nav className="lh-pagination" aria-label="Knowledge checks pagination">
                    <span className="rh-muted">
                      Page {quizPagination.page} of {quizPagination.totalPages} ({quizPagination.total} total quizzes)
                    </span>
                    <div className="rh-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={quizPagination.page <= 1 || loadingQuizzes}
                        onClick={() => setQuizPage((p) => Math.max(1, p - 1))}
                      >
                        ← Previous Quizzes
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={quizPagination.page >= quizPagination.totalPages || loadingQuizzes}
                        onClick={() => setQuizPage((p) => Math.min(quizPagination.totalPages, p + 1))}
                      >
                        Next Quizzes →
                      </button>
                    </div>
                  </nav>
                )}
              </>
            )}
          </section>
        )}

        {/* MY LEARNING DASHBOARD TAB */}
        {activeView === 'my-learning' && (
          <LearnerDashboardSection
            isLoggedIn={isLoggedIn}
            progressData={progressData}
            onRefresh={loadOverviewAndProgress}
            onOpenRevision={() => setActiveView('revision')}
            onOpenFlashcards={() => setActiveView('flashcards')}
          />
        )}
      </div>
    </div>
  );
}

export default LearningHub;
