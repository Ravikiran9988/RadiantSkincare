import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  exportCmsLearningAnalyticsCsv,
  getCmsLearningAnalytics,
  listCmsLearningAcademies,
  listCmsLearningBadges,
  listCmsLearningFlashcards,
  listCmsLearningPaths,
  saveCmsLearningAcademy,
  saveCmsLearningBadge,
  saveCmsLearningFlashcard,
  saveCmsLearningFlashcardDeck,
  saveCmsLearningPath,
} from '../../services/api.js';

export function CmsAcademiesPathsTab() {
  const [academies, setAcademies] = useState([]);
  const [paths, setPaths] = useState([]);
  const [newPath, setNewPath] = useState({
    pathCode: '',
    title: '',
    summary: '',
    difficulty: 'beginner',
    estimatedMinutes: 120,
    courseCodesText: '',
    objectivesText: '',
  });
  const [newAcademy, setNewAcademy] = useState({
    slug: '',
    title: '',
    tagline: '',
    description: '',
    difficultyRange: 'Beginner to Intermediate',
  });

  const load = useCallback(async () => {
    try {
      const [aRes, pRes] = await Promise.all([
        listCmsLearningAcademies(),
        listCmsLearningPaths(),
      ]);
      setAcademies(aRes?.data?.items || []);
      setPaths(pRes?.data?.items || []);
    } catch {
      toast.error('Unable to load academies and paths.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveAcademy = async (e) => {
    e.preventDefault();
    try {
      await saveCmsLearningAcademy(newAcademy);
      toast.success('Academy saved.');
      setNewAcademy({ slug: '', title: '', tagline: '', description: '', difficultyRange: 'Beginner to Intermediate' });
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save academy.');
    }
  };

  const handleSavePath = async (e) => {
    e.preventDefault();
    try {
      await saveCmsLearningPath({
        pathCode: newPath.pathCode,
        title: newPath.title,
        summary: newPath.summary,
        difficulty: newPath.difficulty,
        estimatedMinutes: Number(newPath.estimatedMinutes) || 120,
        courseCodes: newPath.courseCodesText.split(',').map((x) => x.trim()).filter(Boolean),
        learningObjectives: newPath.objectivesText.split('\n').map((x) => x.trim()).filter(Boolean),
      });
      toast.success('Learning path saved.');
      setNewPath({
        pathCode: '',
        title: '',
        summary: '',
        difficulty: 'beginner',
        estimatedMinutes: 120,
        courseCodesText: '',
        objectivesText: '',
      });
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save learning path.');
    }
  };

  return (
    <div className="rh-stack">
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Academies ({academies.length})</h2>
        <div className="rh-stack" style={{ marginBottom: '1rem' }}>
          {academies.map((a) => (
            <div key={a.slug} className="rh-step-row">
              <div>
                <strong>{a.title}</strong> (<code>{a.slug}</code>)
                <div className="rh-muted" style={{ fontSize: '0.82rem' }}>{a.tagline || a.description}</div>
              </div>
              <span className={`rh-badge ${a.status === 'published' ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                {a.status}
              </span>
            </div>
          ))}
        </div>
        <form onSubmit={handleSaveAcademy}>
          <h3 style={{ margin: '0.5rem 0' }}>Create or Update Academy</h3>
          <div className="rh-form-grid">
            <input type="text" className="form-input" placeholder="slug" required value={newAcademy.slug} onChange={(e) => setNewAcademy((p) => ({ ...p, slug: e.target.value }))} />
            <input type="text" className="form-input" placeholder="Academy title" required value={newAcademy.title} onChange={(e) => setNewAcademy((p) => ({ ...p, title: e.target.value }))} />
            <input type="text" className="form-input" placeholder="Tagline" value={newAcademy.tagline} onChange={(e) => setNewAcademy((p) => ({ ...p, tagline: e.target.value }))} />
          </div>
          <textarea className="form-input" rows={2} style={{ marginBottom: '0.5rem' }} placeholder="Academy description" value={newAcademy.description} onChange={(e) => setNewAcademy((p) => ({ ...p, description: e.target.value }))} />
          <button type="submit" className="btn btn-primary btn-sm">Save Academy</button>
        </form>
      </section>

      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Guided Learning Paths ({paths.length})</h2>
        <div className="rh-stack" style={{ marginBottom: '1rem' }}>
          {paths.map((p) => (
            <div key={p.pathCode} className="rh-step-row">
              <div>
                <strong>{p.title}</strong> (<code>{p.pathCode}</code>) · {p.difficulty}
                <div className="rh-muted" style={{ fontSize: '0.82rem' }}>
                  {(p.courseCodes || []).length} courses · {p.estimatedMinutes} min
                  {(p.prerequisites || []).length > 0 ? ` · Prereq: ${p.prerequisites.join(', ')}` : ''}
                </div>
              </div>
              <span className={`rh-badge ${p.status === 'published' ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                {p.status}
              </span>
            </div>
          ))}
        </div>
        <form onSubmit={handleSavePath}>
          <h3 style={{ margin: '0.5rem 0' }}>Create or Update Learning Path</h3>
          <div className="rh-form-grid">
            <input type="text" className="form-input" placeholder="path-code" required value={newPath.pathCode} onChange={(e) => setNewPath((p) => ({ ...p, pathCode: e.target.value }))} />
            <input type="text" className="form-input" placeholder="Path title" required value={newPath.title} onChange={(e) => setNewPath((p) => ({ ...p, title: e.target.value }))} />
            <select className="form-select" value={newPath.difficulty} onChange={(e) => setNewPath((p) => ({ ...p, difficulty: e.target.value }))}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <input type="number" min="15" className="form-input" value={newPath.estimatedMinutes} onChange={(e) => setNewPath((p) => ({ ...p, estimatedMinutes: e.target.value }))} />
          </div>
          <input type="text" className="form-input" style={{ marginBottom: '0.5rem' }} placeholder="Course codes (comma separated)" value={newPath.courseCodesText} onChange={(e) => setNewPath((p) => ({ ...p, courseCodesText: e.target.value }))} />
          <textarea className="form-input" rows={2} style={{ marginBottom: '0.5rem' }} placeholder="Path summary" value={newPath.summary} onChange={(e) => setNewPath((p) => ({ ...p, summary: e.target.value }))} />
          <textarea className="form-input" rows={2} style={{ marginBottom: '0.5rem' }} placeholder="Learning objectives (one per line)" value={newPath.objectivesText} onChange={(e) => setNewPath((p) => ({ ...p, objectivesText: e.target.value }))} />
          <button type="submit" className="btn btn-primary btn-sm">Save Learning Path</button>
        </form>
      </section>
    </div>
  );
}

export function CmsFlashcardsTab() {
  const [decks, setDecks] = useState([]);
  const [newDeck, setNewDeck] = useState({
    deckCode: '',
    title: '',
    academy: 'skincare',
    topic: 'general',
    difficulty: 'beginner',
    description: '',
  });
  const [newCard, setNewCard] = useState({
    deckCode: '',
    frontQuestion: '',
    backAnswer: '',
    hint: '',
    topic: '',
  });

  const load = useCallback(async () => {
    try {
      const { data } = await listCmsLearningFlashcards();
      const items = data?.items || [];
      setDecks(items);
      if (!newCard.deckCode && items[0]?.deckCode) {
        setNewCard((p) => ({ ...p, deckCode: items[0].deckCode }));
      }
    } catch {
      toast.error('Unable to load flashcard decks.');
    }
  }, [newCard.deckCode]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="rh-stack">
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Flashcard Decks ({decks.length})</h2>
        <div className="rh-stack" style={{ marginBottom: '1rem' }}>
          {decks.map((d) => (
            <div key={d.deckCode} className="rh-step-row">
              <div>
                <strong>{d.title}</strong> (<code>{d.deckCode}</code>)
                <div className="rh-muted" style={{ fontSize: '0.82rem' }}>
                  {d.academy} · {d.topic} · {d.cards?.length || 0} cards
                </div>
              </div>
              <span className={`rh-badge ${d.status === 'published' ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                {d.status}
              </span>
            </div>
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await saveCmsLearningFlashcardDeck(newDeck);
              toast.success('Flashcard deck saved.');
              setNewDeck({ deckCode: '', title: '', academy: 'skincare', topic: 'general', difficulty: 'beginner', description: '' });
              await load();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Could not save deck.');
            }
          }}
        >
          <h3 style={{ margin: '0.5rem 0' }}>Create or Update Flashcard Deck</h3>
          <div className="rh-form-grid">
            <input type="text" className="form-input" placeholder="deck-code" required value={newDeck.deckCode} onChange={(e) => setNewDeck((p) => ({ ...p, deckCode: e.target.value }))} />
            <input type="text" className="form-input" placeholder="Deck Title" required value={newDeck.title} onChange={(e) => setNewDeck((p) => ({ ...p, title: e.target.value }))} />
            <select className="form-select" value={newDeck.academy} onChange={(e) => setNewDeck((p) => ({ ...p, academy: e.target.value }))}>
              <option value="skincare">Skincare</option>
              <option value="haircare">Haircare</option>
              <option value="ingredients">Ingredients</option>
              <option value="products">Products</option>
              <option value="routines">Routines</option>
              <option value="safety">Safety</option>
            </select>
            <input type="text" className="form-input" placeholder="Topic" required value={newDeck.topic} onChange={(e) => setNewDeck((p) => ({ ...p, topic: e.target.value }))} />
          </div>
          <textarea className="form-input" rows={2} style={{ marginBottom: '0.5rem' }} placeholder="Deck description" value={newDeck.description} onChange={(e) => setNewDeck((p) => ({ ...p, description: e.target.value }))} />
          <button type="submit" className="btn btn-primary btn-sm">Save Deck</button>
        </form>
      </section>

      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Add Flashcard to Deck</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newCard.deckCode) return;
            try {
              await saveCmsLearningFlashcard(newCard.deckCode, newCard);
              toast.success('Flashcard added.');
              setNewCard((p) => ({ ...p, frontQuestion: '', backAnswer: '', hint: '' }));
              await load();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Could not add card.');
            }
          }}
        >
          <div className="rh-form-grid">
            <select className="form-select" value={newCard.deckCode} onChange={(e) => setNewCard((p) => ({ ...p, deckCode: e.target.value }))}>
              {decks.map((d) => (
                <option key={d.deckCode} value={d.deckCode}>{d.title}</option>
              ))}
            </select>
            <input type="text" className="form-input" placeholder="Topic tag (optional)" value={newCard.topic} onChange={(e) => setNewCard((p) => ({ ...p, topic: e.target.value }))} />
            <input type="text" className="form-input" placeholder="Hint (optional)" value={newCard.hint} onChange={(e) => setNewCard((p) => ({ ...p, hint: e.target.value }))} />
          </div>
          <textarea className="form-input" rows={2} style={{ marginBottom: '0.5rem' }} placeholder="Front question" required value={newCard.frontQuestion} onChange={(e) => setNewCard((p) => ({ ...p, frontQuestion: e.target.value }))} />
          <textarea className="form-input" rows={2} style={{ marginBottom: '0.5rem' }} placeholder="Back answer" required value={newCard.backAnswer} onChange={(e) => setNewCard((p) => ({ ...p, backAnswer: e.target.value }))} />
          <button type="submit" className="btn btn-primary btn-sm">Add Flashcard</button>
        </form>
      </section>
    </div>
  );
}

export function CmsBadgesTab() {
  const [badges, setBadges] = useState([]);
  const [form, setForm] = useState({
    badgeCode: '',
    title: '',
    description: '',
    criteriaText: '',
    category: 'milestone',
    ruleType: 'lessons_completed',
    threshold: 10,
  });

  const load = useCallback(async () => {
    try {
      const { data } = await listCmsLearningBadges();
      setBadges(data?.items || []);
    } catch {
      toast.error('Unable to load badge definitions.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="rh-stack">
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Achievement Badge Definitions ({badges.length})</h2>
        <p className="rh-muted" style={{ fontSize: '0.84rem' }}>
          Badges are awarded automatically by the server from verified learner activity. Manual awards and certificates are strictly disabled.
        </p>
        <div className="rh-stack" style={{ marginBottom: '1rem' }}>
          {badges.map((b) => (
            <div key={b.badgeCode} className="rh-step-row">
              <div>
                <strong>{b.title}</strong> (<code>{b.badgeCode}</code>)
                <div className="rh-muted" style={{ fontSize: '0.82rem' }}>
                  {b.criteriaText} · Rule: <code>{b.ruleType} ≥ {b.threshold}</code> · Earned by {b.earnedCount || 0} learner(s)
                </div>
              </div>
              <span className={`rh-badge ${b.status === 'active' ? 'rh-badge--success' : 'rh-badge--muted'}`}>
                {b.status}
              </span>
            </div>
          ))}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await saveCmsLearningBadge({
                ...form,
                threshold: Math.max(1, Number(form.threshold) || 1),
              });
              toast.success('Badge definition saved.');
              setForm({
                badgeCode: '',
                title: '',
                description: '',
                criteriaText: '',
                category: 'milestone',
                ruleType: 'lessons_completed',
                threshold: 10,
              });
              await load();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Could not save badge definition.');
            }
          }}
        >
          <h3 style={{ margin: '0.5rem 0' }}>Create or Update Badge Rule</h3>
          <div className="rh-form-grid">
            <input type="text" className="form-input" placeholder="badge-code" required value={form.badgeCode} onChange={(e) => setForm((p) => ({ ...p, badgeCode: e.target.value }))} />
            <input type="text" className="form-input" placeholder="Badge Title (milestone, never certificate)" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
            <select className="form-select" value={form.ruleType} onChange={(e) => setForm((p) => ({ ...p, ruleType: e.target.value }))}>
              <option value="lessons_completed">Lessons Completed</option>
              <option value="courses_completed">Courses Completed</option>
              <option value="academies_explored">Academies Explored</option>
              <option value="high_score_quizzes">High-Score Quizzes (≥80%)</option>
              <option value="flashcard_reviews">Flashcard Reviews</option>
              <option value="streak_days">Streak Days</option>
              <option value="daily_goal_hits">Daily Goal Hits</option>
              <option value="single_academy_courses">Single Academy Courses</option>
              <option value="advanced_courses">Advanced Courses</option>
              <option value="notes_saved">Notes Saved</option>
            </select>
            <input type="number" min="1" className="form-input" value={form.threshold} onChange={(e) => setForm((p) => ({ ...p, threshold: e.target.value }))} />
          </div>
          <input type="text" className="form-input" style={{ marginBottom: '0.5rem' }} placeholder="Earning criteria shown to learners" required value={form.criteriaText} onChange={(e) => setForm((p) => ({ ...p, criteriaText: e.target.value }))} />
          <textarea className="form-input" rows={2} style={{ marginBottom: '0.5rem' }} placeholder="Badge description" required value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          <button type="submit" className="btn btn-primary btn-sm">Save Badge Definition</button>
        </form>
      </section>
    </div>
  );
}

export function CmsLearningAnalyticsTab() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCmsLearningAnalytics()
      .then((res) => setAnalytics(res?.data?.analytics || null))
      .catch(() => toast.error('Unable to load Learning Hub analytics.'))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    try {
      const res = await exportCmsLearningAnalyticsCsv();
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'radiantskincare-learning-analytics.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('CSV export requires admin.analytics.export permission.');
    }
  };

  if (loading) return <section className="rh-panel"><p className="rh-muted">Loading Learning Hub analytics…</p></section>;
  if (!analytics) return <section className="rh-panel"><p className="rh-muted">Analytics unavailable or missing permission.</p></section>;

  const t = analytics.totals || {};

  return (
    <div className="rh-stack">
      <section className="rh-panel">
        <div className="rh-header">
          <div>
            <h2 style={{ margin: 0 }}>Learning Engagement Analytics</h2>
            <p className="rh-muted" style={{ margin: '0.2rem 0 0', fontSize: '0.82rem' }}>{analytics.privacyNote}</p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport}>
            Export CSV
          </button>
        </div>
        <div className="lh-stat-strip" style={{ marginTop: '0.85rem', marginBottom: 0 }}>
          <div className="lh-stat-tile"><span className="lh-stat-value">{t.activeLearners ?? 0}</span><span className="lh-stat-label">Active Learners</span></div>
          <div className="lh-stat-tile"><span className="lh-stat-value">{t.totalLessonCompletions ?? 0}</span><span className="lh-stat-label">Lesson Completions</span></div>
          <div className="lh-stat-tile"><span className="lh-stat-value">{t.totalCourseCompletions ?? 0}</span><span className="lh-stat-label">Course Completions</span></div>
          <div className="lh-stat-tile"><span className="lh-stat-value">{t.avgQuizScorePct !== null ? `${t.avgQuizScorePct}%` : '—'}</span><span className="lh-stat-label">Avg Quiz Score ({t.totalQuizAttempts ?? 0})</span></div>
          <div className="lh-stat-tile"><span className="lh-stat-value">{t.badgesAwarded ?? 0}</span><span className="lh-stat-label">Badges Awarded</span></div>
          <div className="lh-stat-tile"><span className="lh-stat-value">{t.flashcardReviews ?? 0}</span><span className="lh-stat-label">Flashcard Reviews</span></div>
        </div>
      </section>

      <section className="rh-panel">
        <h3 style={{ marginTop: 0 }}>Popular Courses</h3>
        {(analytics.popularCourses || []).length === 0 ? (
          <p className="rh-muted">No course starts recorded yet.</p>
        ) : (
          <div className="rh-stack">
            {analytics.popularCourses.map((c) => (
              <div key={c.courseCode} className="rh-step-row">
                <div><strong>{c.title}</strong> ({c.academy})</div>
                <span className="rh-badge rh-badge--info">{c.startedCount} started · {c.completedCount} completed</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rh-panel">
        <h3 style={{ marginTop: 0 }}>Difficult Topics (Lowest Quiz Accuracy)</h3>
        {(analytics.difficultTopics || []).length === 0 ? (
          <p className="rh-muted">No graded topic-breakdown attempts recorded yet.</p>
        ) : (
          <div className="rh-stack">
            {analytics.difficultTopics.map((dt) => (
              <div key={dt.topic} className="rh-step-row">
                <strong style={{ textTransform: 'capitalize' }}>{dt.topic}</strong>
                <span className={`rh-badge ${dt.accuracyPct < 70 ? 'rh-badge--warning' : 'rh-badge--success'}`}>
                  {dt.accuracyPct}% ({dt.correct}/{dt.total})
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rh-panel">
        <h3 style={{ marginTop: 0 }}>Content Requiring Review or Publication ({analytics.coursesNeedingReview?.length || 0})</h3>
        {(analytics.coursesNeedingReview || []).length === 0 ? (
          <p className="rh-muted">All courses are currently reviewed and published.</p>
        ) : (
          <div className="rh-stack">
            {analytics.coursesNeedingReview.map((c) => (
              <div key={c.courseCode} className="rh-step-row">
                <div>
                  <strong>{c.title}</strong> (<code>{c.courseCode}</code>)
                  {c.reviewNote && <div className="rh-muted" style={{ fontSize: '0.8rem' }}>{c.reviewNote}</div>}
                </div>
                <span className="rh-badge rh-badge--warning">{c.needsReview ? 'Needs Review' : c.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
