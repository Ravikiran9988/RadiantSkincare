import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import VisualAidBlock from '../learning/VisualAidBlock.jsx';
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
import {
  CompleteQuizEditor,
  StructuredLessonEditor,
} from './LearningLessonAndQuizEditors.jsx';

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
  const [showCreateLesson, setShowCreateLesson] = useState(false);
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
      setShowCreateLesson(false);
      setPreviewLesson(null);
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

  const courseLessonsFlat = useMemo(
    () => (selectedDetail?.chapters || []).flatMap((ch) => ch.lessons || []),
    [selectedDetail]
  );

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

  const handleSaveQuizSettings = async () => {
    if (!selectedDetail?.course || !selectedDetail?.quiz) return;
    await saveCmsLearningQuiz(selectedDetail.course.courseCode, selectedDetail.quiz);
    toast.success('Complete quiz saved.');
    await openCourseDetail(selectedDetail.course.courseCode);
    await loadCourses();
  };

  const handleInitBlankQuiz = () => {
    if (!selectedDetail?.course) return;
    setSelectedDetail((p) => ({
      ...p,
      quiz: {
        title: `${p.course.title} Knowledge Check`,
        description: 'Scenario and concept check for this course.',
        passingScorePct: 70,
        randomizeOrder: false,
        questions: [
          {
            id: `q1-${Date.now().toString().slice(-3)}`,
            format: 'multiple_choice',
            topic: p.course.academy || 'general',
            difficulty: p.course.difficulty || 'beginner',
            prompt: '',
            options: ['', ''],
            correctOptionIndex: 0,
            explanation: '',
            incorrectExplanation: '',
          },
        ],
      },
    }));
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
                          if (selectedDetail?.course?.courseCode) {
                            await openCourseDetail(selectedDetail.course.courseCode);
                          }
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
                      estimatedMinutes: Number(editCourse.estimatedMinutes) || 25,
                      featured: Boolean(editCourse.featured),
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
                    aria-label="Course title"
                    value={editCourse.title || ''}
                    onChange={(e) => setEditCourse((p) => ({ ...p, title: e.target.value }))}
                  />
                  <input
                    type="text"
                    className="form-input"
                    aria-label="Course category"
                    value={editCourse.category || ''}
                    onChange={(e) => setEditCourse((p) => ({ ...p, category: e.target.value }))}
                  />
                  <select
                    className="form-select"
                    aria-label="Course difficulty"
                    value={editCourse.difficulty || 'beginner'}
                    onChange={(e) => setEditCourse((p) => ({ ...p, difficulty: e.target.value }))}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                  <input
                    type="number"
                    min="5"
                    className="form-input"
                    aria-label="Course estimated minutes"
                    value={editCourse.estimatedMinutes || 25}
                    onChange={(e) => setEditCourse((p) => ({ ...p, estimatedMinutes: e.target.value }))}
                  />
                </div>
                <textarea
                  className="form-input"
                  rows={2}
                  style={{ marginBottom: '0.55rem' }}
                  aria-label="Course summary"
                  value={editCourse.summary || ''}
                  onChange={(e) => setEditCourse((p) => ({ ...p, summary: e.target.value }))}
                />
                <div className="rh-actions" style={{ flexWrap: 'wrap' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginRight: '0.5rem' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(editCourse.featured)}
                      onChange={(e) => setEditCourse((p) => ({ ...p, featured: e.target.checked }))}
                    />
                    Featured
                  </label>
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
                  {selectedDetail.course.status !== 'archived' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleCourseStatus(selectedDetail.course.courseCode, 'archived')}
                    >
                      Archive
                    </button>
                  )}
                  {selectedDetail.course.status === 'archived' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleCourseStatus(selectedDetail.course.courseCode, 'draft')}
                    >
                      Restore to Draft
                    </button>
                  )}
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

              {/* Chapters & Structured 10-Section Lessons */}
              <div style={{ marginBottom: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-border)' }}>
                <div className="rh-header" style={{ marginBottom: '0.6rem' }}>
                  <h3 style={{ margin: 0 }}>
                    Chapters &amp; Structured Lessons ({selectedDetail.chapters?.length || 0} chapters, {courseLessonsFlat.length} lessons)
                  </h3>
                  {selectedDetail.chapters?.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setEditingLesson(null);
                        setShowCreateLesson((v) => !v);
                      }}
                    >
                      {showCreateLesson ? 'Close New Lesson Form' : '+ Add Structured Lesson'}
                    </button>
                  )}
                </div>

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
                            {l.visualAid?.type && (
                              <span className="rh-badge rh-badge--muted" style={{ marginLeft: '0.35rem' }}>
                                visual: {l.visualAid.type}
                              </span>
                            )}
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
                              onClick={() => {
                                setShowCreateLesson(false);
                                setEditingLesson({ ...l });
                              }}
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
                  <article className="lh-lesson-article" style={{ marginBottom: '0.9rem' }} aria-label="Lesson preview">
                    <div className="rh-header">
                      <strong>Preview: {previewLesson.title} ({previewLesson.status}) · {previewLesson.estimatedMinutes || 5} min</strong>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewLesson(null)}>
                        Close Preview
                      </button>
                    </div>
                    <p className="rh-muted" style={{ marginTop: '0.35rem' }}>{previewLesson.summary}</p>
                    {previewLesson.sections?.introduction && (
                      <div className="lh-section-block"><h4>1. Introduction</h4><p>{previewLesson.sections.introduction}</p></div>
                    )}
                    {Array.isArray(previewLesson.sections?.learningObjectives) && previewLesson.sections.learningObjectives.length > 0 && (
                      <div className="lh-section-block"><h4>2. Learning Objectives</h4><ul>{previewLesson.sections.learningObjectives.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                    )}
                    {previewLesson.sections?.detailedExplanation && (
                      <div className="lh-section-block"><h4>3. Detailed Explanation</h4><p>{previewLesson.sections.detailedExplanation}</p></div>
                    )}
                    {Array.isArray(previewLesson.sections?.practicalExamples) && previewLesson.sections.practicalExamples.length > 0 && (
                      <div className="lh-section-block"><h4>4. Practical Examples</h4><ul>{previewLesson.sections.practicalExamples.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                    )}
                    {Array.isArray(previewLesson.sections?.stepByStep) && previewLesson.sections.stepByStep.length > 0 && (
                      <div className="lh-section-block"><h4>5. Step-by-Step</h4><ol>{previewLesson.sections.stepByStep.map((x, i) => <li key={i}>{x}</li>)}</ol></div>
                    )}
                    {Array.isArray(previewLesson.sections?.commonMistakes) && previewLesson.sections.commonMistakes.length > 0 && (
                      <div className="lh-callout lh-callout--mistake"><h4>6. Common Mistakes</h4><ul>{previewLesson.sections.commonMistakes.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                    )}
                    {previewLesson.sections?.precautions && (
                      <div className="lh-callout lh-callout--safety"><h4>7. Precautions</h4><p>{previewLesson.sections.precautions}</p></div>
                    )}
                    {Array.isArray(previewLesson.sections?.keyTakeaways) && previewLesson.sections.keyTakeaways.length > 0 && (
                      <div className="lh-callout lh-callout--takeaway"><h4>8. Key Takeaways</h4><ul>{previewLesson.sections.keyTakeaways.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                    )}
                    {previewLesson.visualAid && <VisualAidBlock visualAid={previewLesson.visualAid} />}
                    {Array.isArray(previewLesson.sections?.relatedTopics) && previewLesson.sections.relatedTopics.length > 0 && (
                      <div className="lh-section-block"><h4>9. Related Topics</h4><p>{previewLesson.sections.relatedTopics.join(' · ')}</p></div>
                    )}
                    {Array.isArray(previewLesson.sources) && previewLesson.sources.length > 0 && (
                      <div className="lh-section-block">
                        <h4>10. References</h4>
                        <ul>{previewLesson.sources.map((s, i) => <li key={i}>{s.publisher}: {s.title} ({s.url})</li>)}</ul>
                      </div>
                    )}
                  </article>
                )}

                {editingLesson && (
                  <StructuredLessonEditor
                    key={editingLesson.lessonCode}
                    mode="edit"
                    initialLesson={editingLesson}
                    chapters={selectedDetail.chapters || []}
                    onCancel={() => setEditingLesson(null)}
                    onSave={async (payload) => {
                      await updateCmsLearningLesson(editingLesson.lessonCode, payload);
                      toast.success(`Updated structured lesson ${editingLesson.lessonCode}.`);
                      setEditingLesson(null);
                      await openCourseDetail(selectedDetail.course.courseCode);
                    }}
                  />
                )}

                {showCreateLesson && (
                  <StructuredLessonEditor
                    key={`create-${selectedDetail.course.courseCode}`}
                    mode="create"
                    initialLesson={{ chapterId: selectedDetail.chapters?.[0]?.id || '', status: 'draft' }}
                    chapters={selectedDetail.chapters || []}
                    onCancel={() => setShowCreateLesson(false)}
                    onSave={async (payload) => {
                      await createCmsLearningLesson({
                        ...payload,
                        courseCode: selectedDetail.course.courseCode,
                      });
                      toast.success('Structured lesson draft created.');
                      setShowCreateLesson(false);
                      await openCourseDetail(selectedDetail.course.courseCode);
                      await loadCourses();
                    }}
                  />
                )}

                {selectedDetail.quiz ? (
                  <CompleteQuizEditor
                    key={selectedDetail.course.courseCode}
                    quiz={selectedDetail.quiz}
                    courseLessons={courseLessonsFlat}
                    onChangeQuiz={(nextQuiz) => setSelectedDetail((p) => ({ ...p, quiz: nextQuiz }))}
                    onSave={handleSaveQuizSettings}
                  />
                ) : (
                  <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-border)' }}>
                    <p className="rh-muted" style={{ marginBottom: '0.5rem' }}>
                      No quiz attached to this course yet.
                    </p>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleInitBlankQuiz}>
                      + Create Quiz for Course
                    </button>
                  </div>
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
