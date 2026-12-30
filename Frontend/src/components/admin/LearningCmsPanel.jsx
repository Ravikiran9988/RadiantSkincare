import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  createCmsLearningCourse,
  createCmsLearningLesson,
  flagCmsLearningCourseReview,
  getCmsLearningCourseFull,
  getCmsVersions,
  listCmsLearningCourses,
  restoreCmsVersion,
  saveCmsLearningChapter,
  saveCmsLearningQuiz,
  updateCmsLearningCourse,
  updateCmsLearningCourseStatus,
  updateCmsLearningLesson,
} from '../../services/api.js';
import {
  CmsAcademiesPathsTab,
  CmsBadgesTab,
  CmsFlashcardsTab,
  CmsLearningAnalyticsTab,
} from './LearningCmsExtraTabs.jsx';

const CMS_SUBTABS = [
  { id: 'courses', label: 'Courses, Lessons & Quizzes' },
  { id: 'paths', label: 'Academies & Paths' },
  { id: 'flashcards', label: 'Flashcards' },
  { id: 'badges', label: 'Badge Rules' },
  { id: 'analytics', label: 'Analytics & Review Queue' },
];

function LearningCmsPanel() {
  const [subTab, setSubTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [academies, setAcademies] = useState([]);
  const [filterAcademy, setFilterAcademy] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [newCourse, setNewCourse] = useState({
    courseCode: '',
    title: '',
    academy: 'skincare',
    category: 'Foundations',
    difficulty: 'beginner',
    summary: '',
    estimatedMinutes: 25,
  });

  const [selectedDetail, setSelectedDetail] = useState(null);
  const [editCourse, setEditCourse] = useState(null);
  const [newLesson, setNewLesson] = useState({
    lessonCode: '',
    title: '',
    summary: '',
    body: '',
    estimatedMinutes: 5,
    chapterId: '',
  });
  const [editingLesson, setEditingLesson] = useState(null);
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [versionsTarget, setVersionsTarget] = useState(null);
  const [versions, setVersions] = useState([]);
  const [reviewNote, setReviewNote] = useState('');
  const [previewLesson, setPreviewLesson] = useState(null);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await listCmsLearningCourses({
        academy: filterAcademy,
        status: filterStatus,
        search,
      });
      setCourses(data?.items || []);
      setAcademies(data?.academies || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load Learning Hub CMS courses.');
    } finally {
      setLoading(false);
    }
  }, [filterAcademy, filterStatus, search]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const openCourseDetail = async (courseCode) => {
    try {
      const { data } = await getCmsLearningCourseFull(courseCode);
      setSelectedDetail(data);
      setEditCourse({ ...data.course });
      setEditingLesson(null);
      setNewLesson((prev) => ({
        ...prev,
        chapterId: data.chapters?.[0]?.id || '',
      }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to inspect course details.');
    }
  };

  const openVersionHistory = async (resourceType, resourceId) => {
    setVersionsTarget({ resourceType, resourceId });
    try {
      const { data } = await getCmsVersions(resourceType, resourceId);
      setVersions(data?.items || []);
    } catch {
      setVersions([]);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const { data } = await createCmsLearningCourse(newCourse);
      toast.success(`Draft course "${data?.course?.title}" created.`);
      setNewCourse({
        courseCode: '',
        title: '',
        academy: 'skincare',
        category: 'Foundations',
        difficulty: 'beginner',
        summary: '',
        estimatedMinutes: 25,
      });
      await loadCourses();
      if (data?.course?.courseCode) await openCourseDetail(data.course.courseCode);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create course.');
    }
  };

  const handleCourseStatus = async (courseCode, status) => {
    try {
      await updateCmsLearningCourseStatus(courseCode, status);
      toast.success(`Course "${courseCode}" updated to ${status}.`);
      await loadCourses();
      if (selectedDetail?.course?.courseCode === courseCode) {
        await openCourseDetail(courseCode);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update publication status.');
    }
  };

  const handleCreateLesson = async (e) => {
    e.preventDefault();
    if (!selectedDetail?.course) return;
    try {
      await createCmsLearningLesson({
        ...newLesson,
        courseCode: selectedDetail.course.courseCode,
      });
      toast.success('Lesson draft added.');
      setNewLesson({
        lessonCode: '',
        title: '',
        summary: '',
        body: '',
        estimatedMinutes: 5,
        chapterId: selectedDetail.chapters?.[0]?.id || '',
      });
      await openCourseDetail(selectedDetail.course.courseCode);
      await loadCourses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create lesson.');
    }
  };

  const handleSaveQuizSettings = async (e) => {
    e.preventDefault();
    if (!selectedDetail?.course || !selectedDetail?.quiz) return;
    try {
      await saveCmsLearningQuiz(selectedDetail.course.courseCode, selectedDetail.quiz);
      toast.success('Quiz settings saved.');
      await openCourseDetail(selectedDetail.course.courseCode);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save quiz.');
    }
  };

  return (
    <div className="rh-stack">
      <div className="lh-subnav" role="tablist" aria-label="Learning CMS Sections" style={{ marginBottom: '0.5rem' }}>
        {CMS_SUBTABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={subTab === t.id}
            className={`lh-subnav-btn${subTab === t.id ? ' active' : ''}`}
            onClick={() => setSubTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'paths' && <CmsAcademiesPathsTab />}
      {subTab === 'flashcards' && <CmsFlashcardsTab />}
      {subTab === 'badges' && <CmsBadgesTab />}
      {subTab === 'analytics' && <CmsLearningAnalyticsTab />}

      {subTab === 'courses' && (
      <>
      {/* Create Course Draft */}
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Create Learning Hub Course Draft</h2>
        <form onSubmit={handleCreateCourse}>
          <div className="rh-form-grid">
            <input
              type="text"
              className="form-input"
              placeholder="course-slug (e.g. calming-evening-care)"
              required
              value={newCourse.courseCode}
              onChange={(e) => setNewCourse((p) => ({ ...p, courseCode: e.target.value }))}
            />
            <input
              type="text"
              className="form-input"
              placeholder="Course Title"
              required
              value={newCourse.title}
              onChange={(e) => setNewCourse((p) => ({ ...p, title: e.target.value }))}
            />
            <select
              className="form-select"
              value={newCourse.academy}
              onChange={(e) => setNewCourse((p) => ({ ...p, academy: e.target.value }))}
            >
              {(academies.length > 0
                ? academies
                : [
                    { slug: 'skincare', title: 'Skincare Foundations' },
                    { slug: 'haircare', title: 'Haircare Foundations' },
                    { slug: 'ingredients', title: 'Ingredient School' },
                    { slug: 'products', title: 'Product Education' },
                    { slug: 'routines', title: 'Routine Building' },
                    { slug: 'safety', title: 'Cosmetic Safety' },
                  ]
              ).map((a) => (
                <option key={a.slug} value={a.slug}>{a.title}</option>
              ))}
            </select>
            <select
              className="form-select"
              value={newCourse.difficulty}
              onChange={(e) => setNewCourse((p) => ({ ...p, difficulty: e.target.value }))}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <textarea
            className="form-input"
            rows={2}
            style={{ marginBottom: '0.6rem' }}
            placeholder="Educational cosmetic summary (non-diagnostic)"
            value={newCourse.summary}
            onChange={(e) => setNewCourse((p) => ({ ...p, summary: e.target.value }))}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            Create Draft Course
          </button>
        </form>
      </section>

      {/* Version Snapshots Viewer */}
      {versionsTarget && (
        <section className="rh-panel">
          <div className="rh-header">
            <h3 style={{ margin: 0 }}>
              Version History: {versionsTarget.resourceType} / {versionsTarget.resourceId}
            </h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setVersionsTarget(null)}>
              Close History
            </button>
          </div>
          {versions.length === 0 ? (
            <p className="rh-muted">No CMS snapshots saved for this item yet.</p>
          ) : (
            <div className="rh-stack">
              {versions.map((v) => (
                <div key={`${v.resourceId}-${v.versionNumber}`} className="rh-step-row">
                  <div>
                    <strong>v{v.versionNumber}</strong> · {v.changeSummary} ·{' '}
                    <span className="rh-badge rh-badge--info">{v.publicationState || 'saved'}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={async () => {
                      await restoreCmsVersion(versionsTarget.resourceType, versionsTarget.resourceId, v.versionNumber);
                      toast.success(`Restored v${v.versionNumber}`);
                      await loadCourses();
                      await openVersionHistory(versionsTarget.resourceType, versionsTarget.resourceId);
                    }}
                  >
                    Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Selected Course Editor & Preview (includes unpublished lessons!) */}
      {selectedDetail && editCourse && (
        <section className="rh-panel">
          <div className="rh-header">
            <div>
              <h2 style={{ margin: 0 }}>
                Course Editor &amp; Preview: {selectedDetail.course.title}
              </h2>
              <p className="rh-muted" style={{ margin: '0.2rem 0 0' }}>
                Code: <code>{selectedDetail.course.courseCode}</code> · Status:{' '}
                <strong>{selectedDetail.course.status}</strong>
              </p>
            </div>
            <div className="rh-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => openVersionHistory('learning_course', selectedDetail.course.courseCode)}
              >
                Course Versions
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedDetail(null)}
              >
                Close Editor
              </button>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await updateCmsLearningCourse(selectedDetail.course.courseCode, {
                  title: editCourse.title,
                  summary: editCourse.summary,
                  difficulty: editCourse.difficulty,
                  category: editCourse.category,
                  featured: editCourse.featured,
                });
                toast.success('Course metadata saved.');
                await loadCourses();
                await openCourseDetail(selectedDetail.course.courseCode);
              } catch (err) {
                toast.error(err.response?.data?.message || 'Update failed.');
              }
            }}
            style={{ marginBottom: '1rem' }}
          >
            <div className="rh-form-grid">
              <input
                type="text"
                className="form-input"
                value={editCourse.title || ''}
                onChange={(e) => setEditCourse((p) => ({ ...p, title: e.target.value }))}
              />
              <input
                type="text"
                className="form-input"
                value={editCourse.category || ''}
                onChange={(e) => setEditCourse((p) => ({ ...p, category: e.target.value }))}
              />
            </div>
            <textarea
              className="form-input"
              rows={2}
              style={{ marginBottom: '0.55rem' }}
              value={editCourse.summary || ''}
              onChange={(e) => setEditCourse((p) => ({ ...p, summary: e.target.value }))}
            />
            <div className="rh-actions">
              <button type="submit" className="btn btn-primary btn-sm">Save Metadata</button>
              {selectedDetail.course.status !== 'published' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleCourseStatus(selectedDetail.course.courseCode, 'published')}
                >
                  Publish Course
                </button>
              )}
              {selectedDetail.course.status === 'published' && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleCourseStatus(selectedDetail.course.courseCode, 'draft')}
                >
                  Unpublish to Draft
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleCourseStatus(selectedDetail.course.courseCode, 'archived')}
              >
                Archive
              </button>
            </div>
            <div className="rh-actions" style={{ marginTop: '0.6rem', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-input rh-filter-input"
                placeholder="Review note (optional)"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={async () => {
                  await flagCmsLearningCourseReview(selectedDetail.course.courseCode, {
                    needsReview: !selectedDetail.course.needsReview,
                    reviewNote,
                  });
                  toast.success(selectedDetail.course.needsReview ? 'Marked reviewed.' : 'Flagged for editorial review.');
                  setReviewNote('');
                  await openCourseDetail(selectedDetail.course.courseCode);
                }}
              >
                {selectedDetail.course.needsReview ? 'Mark Reviewed' : 'Flag Needs Review'}
              </button>
            </div>
          </form>

          {/* Add Chapter */}
          <div style={{ marginBottom: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-border)' }}>
            <h3>Chapters &amp; Lessons ({selectedDetail.chapters?.length || 0} chapters)</h3>
            <div className="rh-actions" style={{ marginBottom: '0.75rem' }}>
              <input
                type="text"
                className="form-input rh-filter-input"
                placeholder="New chapter title..."
                value={newChapterTitle}
                onChange={(e) => setNewChapterTitle(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={async () => {
                  if (!newChapterTitle.trim()) return;
                  await saveCmsLearningChapter(selectedDetail.course.courseCode, { title: newChapterTitle.trim() });
                  setNewChapterTitle('');
                  await openCourseDetail(selectedDetail.course.courseCode);
                }}
              >
                Add Chapter
              </button>
            </div>

            {selectedDetail.chapters.map((ch) => (
              <div key={ch.id} style={{ marginBottom: '0.75rem' }}>
                <strong>{ch.title}</strong>
                <div className="rh-stack" style={{ marginTop: '0.35rem' }}>
                  {ch.lessons.map((l) => (
                    <div key={l.id} className="rh-step-row">
                      <div>
                        <strong>{l.title}</strong> (<code>{l.lessonCode}</code>) ·{' '}
                        <span className="rh-badge rh-badge--info">{l.status}</span>
                      </div>
                      <div className="rh-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setPreviewLesson(previewLesson?.id === l.id ? null : l)}
                        >
                          {previewLesson?.id === l.id ? 'Hide Preview' : 'Preview'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setEditingLesson({ ...l })}
                        >
                          Edit Lesson
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openVersionHistory('learning_lesson', l.lessonCode)}
                        >
                          Versions
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {previewLesson && (
              <div className="lh-callout lh-callout--takeaway" style={{ marginBottom: '0.85rem' }}>
                <div className="rh-header">
                  <strong>Preview: {previewLesson.title} ({previewLesson.status})</strong>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewLesson(null)}>Close Preview</button>
                </div>
                <p style={{ margin: '0.4rem 0 0', fontSize: '0.86rem' }}>{previewLesson.summary}</p>
                {previewLesson.sections?.detailedExplanation && (
                  <p style={{ margin: '0.4rem 0 0', fontSize: '0.84rem' }}>{previewLesson.sections.detailedExplanation}</p>
                )}
              </div>
            )}

            {editingLesson && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await updateCmsLearningLesson(editingLesson.lessonCode, {
                    title: editingLesson.title,
                    summary: editingLesson.summary,
                    body: editingLesson.body,
                    status: editingLesson.status,
                  });
                  toast.success(`Updated lesson ${editingLesson.lessonCode}.`);
                  setEditingLesson(null);
                  await openCourseDetail(selectedDetail.course.courseCode);
                }}
                style={{ padding: '0.75rem', border: '1px solid var(--color-border)', borderRadius: '0.5rem', marginBottom: '0.85rem' }}
              >
                <h4 style={{ marginTop: 0 }}>Edit Lesson: {editingLesson.lessonCode}</h4>
                <div className="rh-form-grid">
                  <input type="text" className="form-input" value={editingLesson.title || ''} onChange={(e) => setEditingLesson((p) => ({ ...p, title: e.target.value }))} />
                  <select className="form-select" value={editingLesson.status || 'draft'} onChange={(e) => setEditingLesson((p) => ({ ...p, status: e.target.value }))}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <textarea className="form-input" rows={4} style={{ marginBottom: '0.5rem' }} value={editingLesson.body || ''} onChange={(e) => setEditingLesson((p) => ({ ...p, body: e.target.value }))} />
                <div className="rh-actions">
                  <button type="submit" className="btn btn-primary btn-sm">Save Lesson</button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingLesson(null)}>Cancel</button>
                </div>
              </form>
            )}

            <form onSubmit={handleCreateLesson}>
              <h4 style={{ margin: '0.65rem 0 0.35rem' }}>Add New Lesson Draft</h4>
              <div className="rh-form-grid">
                <input type="text" className="form-input" placeholder="lesson-code" required value={newLesson.lessonCode} onChange={(e) => setNewLesson((p) => ({ ...p, lessonCode: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Lesson Title" required value={newLesson.title} onChange={(e) => setNewLesson((p) => ({ ...p, title: e.target.value }))} />
                <select className="form-select" value={newLesson.chapterId} onChange={(e) => setNewLesson((p) => ({ ...p, chapterId: e.target.value }))}>
                  {selectedDetail.chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>{ch.title}</option>
                  ))}
                </select>
              </div>
              <textarea className="form-input" rows={3} style={{ marginBottom: '0.5rem' }} placeholder="Educational lesson body (verified, non-clinical)" required value={newLesson.body} onChange={(e) => setNewLesson((p) => ({ ...p, body: e.target.value }))} />
              <button type="submit" className="btn btn-secondary btn-sm">Add Lesson Draft</button>
            </form>

            {selectedDetail.quiz && (
              <form onSubmit={handleSaveQuizSettings} style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-border)' }}>
                <h4 style={{ marginTop: 0 }}>Quiz Configuration ({selectedDetail.quiz.questions?.length || 0} questions)</h4>
                <div className="rh-form-grid">
                  <input
                    type="text"
                    className="form-input"
                    value={selectedDetail.quiz.title || ''}
                    onChange={(e) =>
                      setSelectedDetail((p) => ({
                        ...p,
                        quiz: { ...p.quiz, title: e.target.value },
                      }))
                    }
                  />
                  <input
                    type="number"
                    min="40"
                    max="100"
                    className="form-input"
                    value={selectedDetail.quiz.passingScorePct || 70}
                    onChange={(e) =>
                      setSelectedDetail((p) => ({
                        ...p,
                        quiz: { ...p.quiz, passingScorePct: Number(e.target.value) },
                      }))
                    }
                  />
                </div>
                <button type="submit" className="btn btn-secondary btn-sm">Save Quiz Settings</button>
                <div className="rh-stack" style={{ marginTop: '0.7rem' }}>
                  {(selectedDetail.quiz.questions || []).map((q, qi) => (
                    <div key={q.id || qi} className="rh-step-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.4rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>Q{qi + 1} ({q.format || 'multiple_choice'} · #{q.topic || 'general'})</strong>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            setSelectedDetail((p) => ({
                              ...p,
                              quiz: {
                                ...p.quiz,
                                questions: p.quiz.questions.filter((_, idx) => idx !== qi),
                              },
                            }))
                          }
                        >
                          Remove
                        </button>
                      </div>
                      <input
                        type="text"
                        className="form-input"
                        value={q.prompt || ''}
                        onChange={(e) =>
                          setSelectedDetail((p) => ({
                            ...p,
                            quiz: {
                              ...p.quiz,
                              questions: p.quiz.questions.map((item, idx) =>
                                idx === qi ? { ...item, prompt: e.target.value } : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      setSelectedDetail((p) => ({
                        ...p,
                        quiz: {
                          ...p.quiz,
                          questions: [
                            ...(p.quiz.questions || []),
                            {
                              id: `q${(p.quiz.questions?.length || 0) + 1}`,
                              format: 'multiple_choice',
                              topic: p.course?.academy || 'general',
                              difficulty: p.course?.difficulty || 'beginner',
                              prompt: 'New scenario or recall question',
                              options: ['Option A', 'Option B', 'Option C'],
                              correctOptionIndex: 0,
                              explanation: 'Explanation shown after submission.',
                            },
                          ],
                        },
                      }))
                    }
                  >
                    + Add Quiz Question
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      )}

      {/* Course List */}
      <section className="rh-panel">
        <div className="rh-header">
          <div>
            <h2 style={{ margin: 0 }}>Managed Learning Courses ({courses.length})</h2>
            <p className="rh-muted">Drafts remain hidden from public discovery until explicitly published.</p>
          </div>
          <div className="rh-actions">
            <select className="form-select" value={filterAcademy} onChange={(e) => setFilterAcademy(e.target.value)}>
              <option value="all">All Academies</option>
              <option value="skincare">Skincare</option>
              <option value="haircare">Haircare</option>
              <option value="ingredients">Ingredients</option>
              <option value="products">Products</option>
              <option value="routines">Routines</option>
              <option value="safety">Safety</option>
            </select>
            <select className="form-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="review_needed">Review Needed</option>
              <option value="archived">Archived</option>
            </select>
            <input
              type="search"
              className="form-input rh-filter-input"
              placeholder="Search code or title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="rh-muted">Loading Learning Hub catalog…</p>
        ) : (
          <div className="rh-stack">
            {courses.map((c) => (
              <div key={c.courseCode} className="rh-step-row">
                <div>
                  <strong>{c.title}</strong> (<code>{c.courseCode}</code>)
                  <div className="rh-muted">
                    {c.academy} · {c.difficulty} · {c.lessonCount} lessons ·{' '}
                    {c.hasQuiz ? `${c.quizQuestionCount}-Q quiz` : 'No quiz yet'}
                  </div>
                </div>
                <div className="rh-actions">
                  <span className={`rh-badge ${c.status === 'published' ? 'rh-badge--success' : c.status === 'archived' ? 'rh-badge--error' : 'rh-badge--warning'}`}>
                    {c.status}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openCourseDetail(c.courseCode)}
                  >
                    Manage / Preview
                  </button>
                  {c.status !== 'published' && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleCourseStatus(c.courseCode, 'published')}
                    >
                      Publish
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      </>
      )}
    </div>
  );
}

export default LearningCmsPanel;
