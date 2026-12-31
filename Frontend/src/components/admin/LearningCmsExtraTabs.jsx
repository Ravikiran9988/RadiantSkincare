import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Icon } from '../GlowIcon.jsx';
import {
  exportCmsLearningAnalyticsCsv,
  getCmsLearningAnalytics,
  listCmsLearningAcademies,
  listCmsLearningBadges,
  listCmsLearningFlashcards,
  listCmsLearningPaths,
  reorderCmsLearningFlashcards,
  saveCmsLearningAcademy,
  saveCmsLearningBadge,
  saveCmsLearningFlashcard,
  saveCmsLearningFlashcardDeck,
  saveCmsLearningPath,
} from '../../services/api.js';

const ICON_OPTIONS = ['sparkle', 'bulb', 'layers', 'droplet', 'shield', 'award', 'target', 'refresh', 'leaf', 'checkCircle'];

export function CmsAcademiesPathsTab() {
  const [academies, setAcademies] = useState([]);
  const [paths, setPaths] = useState([]);
  const [editingAcademy, setEditingAcademy] = useState(null);
  const [editingPath, setEditingPath] = useState(null);
  const [previewPath, setPreviewPath] = useState(null);
  const [pathError, setPathError] = useState('');

  const [newAcademy, setNewAcademy] = useState({
    slug: '',
    title: '',
    tagline: '',
    description: '',
    difficultyRange: 'Beginner to Intermediate',
    iconName: 'bulb',
    sortOrder: 10,
    status: 'draft',
  });

  const [newPath, setNewPath] = useState({
    pathCode: '',
    title: '',
    summary: '',
    targetAudience: '',
    difficulty: 'beginner',
    estimatedMinutes: 120,
    courseCodesText: '',
    objectivesText: '',
    prerequisitesText: '',
    nextPathCodesText: '',
    completionCriteria: 'Complete all courses and knowledge checks in this track.',
    status: 'draft',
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

  const handleSaveAcademy = async (e, payload, slug = null) => {
    e.preventDefault();
    try {
      await saveCmsLearningAcademy(
        {
          ...payload,
          sortOrder: Number(payload.sortOrder) || 0,
        },
        slug
      );
      toast.success(slug ? `Academy "${slug}" updated.` : 'Academy created.');
      if (slug) setEditingAcademy(null);
      else {
        setNewAcademy({
          slug: '',
          title: '',
          tagline: '',
          description: '',
          difficultyRange: 'Beginner to Intermediate',
          iconName: 'bulb',
          sortOrder: 10,
          status: 'draft',
        });
      }
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save academy.');
    }
  };

  const handleAcademyStatus = async (academy, status) => {
    try {
      await saveCmsLearningAcademy({ status }, academy.slug);
      toast.success(`Academy "${academy.slug}" set to ${status}.`);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update academy status.');
    }
  };

  const serializePathPayload = (p) => ({
    pathCode: p.pathCode,
    title: p.title,
    summary: p.summary,
    targetAudience: p.targetAudience || '',
    difficulty: p.difficulty,
    estimatedMinutes: Math.max(10, Number(p.estimatedMinutes) || 90),
    courseCodes: String(p.courseCodesText || '').split(',').map((x) => x.trim()).filter(Boolean),
    learningObjectives: String(p.objectivesText || '').split('\n').map((x) => x.trim()).filter(Boolean),
    prerequisites: String(p.prerequisitesText || '').split(',').map((x) => x.trim()).filter(Boolean),
    nextPathCodes: String(p.nextPathCodesText || '').split(',').map((x) => x.trim()).filter(Boolean),
    completionCriteria: p.completionCriteria || 'Complete all courses and knowledge checks in this track.',
    status: p.status || 'draft',
  });

  const handleSavePath = async (e, formObj, pathCode = null) => {
    e.preventDefault();
    setPathError('');
    try {
      await saveCmsLearningPath(serializePathPayload(formObj), pathCode);
      toast.success(pathCode ? `Learning path "${pathCode}" updated.` : 'Learning path created.');
      if (pathCode) setEditingPath(null);
      else {
        setNewPath({
          pathCode: '',
          title: '',
          summary: '',
          targetAudience: '',
          difficulty: 'beginner',
          estimatedMinutes: 120,
          courseCodesText: '',
          objectivesText: '',
          prerequisitesText: '',
          nextPathCodesText: '',
          completionCriteria: 'Complete all courses and knowledge checks in this track.',
          status: 'draft',
        });
      }
      await load();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save learning path.';
      setPathError(msg);
      toast.error(msg);
    }
  };

  const handlePathStatus = async (p, status) => {
    try {
      await saveCmsLearningPath({ status }, p.pathCode);
      toast.success(`Path "${p.pathCode}" set to ${status}.`);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update path status.');
    }
  };

  return (
    <div className="rh-stack">
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Academies ({academies.length})</h2>
        <div className="rh-stack" style={{ marginBottom: '1rem' }}>
          {academies.map((a) => (
            <div key={a.slug} className="rh-step-row" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Icon name={a.iconName || 'bulb'} size={18} />
                <div>
                  <strong>{a.title}</strong> (<code>{a.slug}</code>) · Order #{a.sortOrder ?? 0}
                  <div className="rh-muted" style={{ fontSize: '0.82rem' }}>{a.tagline || a.description}</div>
                </div>
              </div>
              <div className="rh-actions">
                <span className={`rh-badge ${a.status === 'published' ? 'rh-badge--success' : a.status === 'archived' ? 'rh-badge--error' : 'rh-badge--warning'}`}>
                  {a.status}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setEditingAcademy({ ...a })}
                >
                  Edit
                </button>
                {a.status !== 'published' && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleAcademyStatus(a, 'published')}>
                    Publish
                  </button>
                )}
                {a.status === 'published' && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleAcademyStatus(a, 'draft')}>
                    Unpublish
                  </button>
                )}
                {a.status !== 'archived' ? (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleAcademyStatus(a, 'archived')}>
                    Archive
                  </button>
                ) : (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleAcademyStatus(a, 'draft')}>
                    Restore
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {editingAcademy && (
          <form
            onSubmit={(e) => handleSaveAcademy(e, editingAcademy, editingAcademy.slug)}
            style={{ padding: '0.85rem', border: '1px solid rgba(107, 70, 193, 0.28)', borderRadius: '0.6rem', marginBottom: '1rem' }}
          >
            <h3 style={{ marginTop: 0 }}>Edit Academy: {editingAcademy.slug}</h3>
            <div className="rh-form-grid">
              <input type="text" className="form-input" placeholder="Academy title" required value={editingAcademy.title || ''} onChange={(e) => setEditingAcademy((p) => ({ ...p, title: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Tagline" value={editingAcademy.tagline || ''} onChange={(e) => setEditingAcademy((p) => ({ ...p, tagline: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Difficulty range" value={editingAcademy.difficultyRange || ''} onChange={(e) => setEditingAcademy((p) => ({ ...p, difficultyRange: e.target.value }))} />
              <select className="form-select" value={editingAcademy.iconName || 'bulb'} onChange={(e) => setEditingAcademy((p) => ({ ...p, iconName: e.target.value }))}>
                {ICON_OPTIONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
              </select>
              <input type="number" className="form-input" placeholder="Sort order" value={editingAcademy.sortOrder ?? 0} onChange={(e) => setEditingAcademy((p) => ({ ...p, sortOrder: e.target.value }))} />
            </div>
            <textarea className="form-input" rows={2} style={{ marginBottom: '0.5rem' }} placeholder="Description" value={editingAcademy.description || ''} onChange={(e) => setEditingAcademy((p) => ({ ...p, description: e.target.value }))} />
            <div className="rh-actions">
              <button type="submit" className="btn btn-primary btn-sm">Save Academy Changes</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingAcademy(null)}>Cancel</button>
            </div>
          </form>
        )}

        <form onSubmit={(e) => handleSaveAcademy(e, newAcademy, null)}>
          <h3 style={{ margin: '0.5rem 0' }}>Create New Academy</h3>
          <div className="rh-form-grid">
            <input type="text" className="form-input" placeholder="slug" required value={newAcademy.slug} onChange={(e) => setNewAcademy((p) => ({ ...p, slug: e.target.value }))} />
            <input type="text" className="form-input" placeholder="Academy title" required value={newAcademy.title} onChange={(e) => setNewAcademy((p) => ({ ...p, title: e.target.value }))} />
            <input type="text" className="form-input" placeholder="Tagline" value={newAcademy.tagline} onChange={(e) => setNewAcademy((p) => ({ ...p, tagline: e.target.value }))} />
            <select className="form-select" value={newAcademy.iconName} onChange={(e) => setNewAcademy((p) => ({ ...p, iconName: e.target.value }))}>
              {ICON_OPTIONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
            </select>
            <input type="number" className="form-input" placeholder="Order" value={newAcademy.sortOrder} onChange={(e) => setNewAcademy((p) => ({ ...p, sortOrder: e.target.value }))} />
          </div>
          <textarea className="form-input" rows={2} style={{ marginBottom: '0.5rem' }} placeholder="Academy description" value={newAcademy.description} onChange={(e) => setNewAcademy((p) => ({ ...p, description: e.target.value }))} />
          <button type="submit" className="btn btn-primary btn-sm">Create Academy</button>
        </form>
      </section>

      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Guided Learning Paths ({paths.length})</h2>
        {pathError && (
          <div className="lh-callout lh-callout--mistake" role="alert" style={{ marginBottom: '0.75rem' }}>
            {pathError}
          </div>
        )}
        <div className="rh-stack" style={{ marginBottom: '1rem' }}>
          {paths.map((p) => (
            <div key={p.pathCode} className="rh-step-row" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <strong>{p.title}</strong> (<code>{p.pathCode}</code>) · {p.difficulty}
                <div className="rh-muted" style={{ fontSize: '0.82rem' }}>
                  {(p.courseCodes || []).length} courses · {p.estimatedMinutes} min
                  {(p.prerequisites || []).length > 0 ? ` · Prereq: ${p.prerequisites.join(', ')}` : ''}
                  {(p.nextPathCodes || []).length > 0 ? ` · Next: ${p.nextPathCodes.join(', ')}` : ''}
                </div>
              </div>
              <div className="rh-actions">
                <span className={`rh-badge ${p.status === 'published' ? 'rh-badge--success' : p.status === 'archived' ? 'rh-badge--error' : 'rh-badge--warning'}`}>
                  {p.status}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPreviewPath(previewPath?.pathCode === p.pathCode ? null : p)}
                >
                  {previewPath?.pathCode === p.pathCode ? 'Hide Preview' : 'Preview'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setEditingPath({
                      ...p,
                      courseCodesText: (p.courseCodes || []).join(', '),
                      objectivesText: (p.learningObjectives || []).join('\n'),
                      prerequisitesText: (p.prerequisites || []).join(', '),
                      nextPathCodesText: (p.nextPathCodes || []).join(', '),
                    })
                  }
                >
                  Edit
                </button>
                {p.status !== 'published' && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handlePathStatus(p, 'published')}>
                    Publish
                  </button>
                )}
                {p.status !== 'archived' ? (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handlePathStatus(p, 'archived')}>
                    Archive
                  </button>
                ) : (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handlePathStatus(p, 'draft')}>
                    Restore
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {previewPath && (
          <div className="lh-callout lh-callout--takeaway" style={{ marginBottom: '1rem' }}>
            <div className="rh-header">
              <strong>Path Preview: {previewPath.title} ({previewPath.difficulty} · {previewPath.estimatedMinutes} min)</strong>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewPath(null)}>Close</button>
            </div>
            <p style={{ margin: '0.35rem 0' }}>{previewPath.summary}</p>
            <p style={{ margin: '0.2rem 0', fontSize: '0.84rem' }}><strong>Courses:</strong> {(previewPath.courseCodes || []).join(' → ')}</p>
            <p style={{ margin: '0.2rem 0', fontSize: '0.84rem' }}><strong>Prerequisites:</strong> {(previewPath.prerequisites || []).join(', ') || 'None'}</p>
            <p style={{ margin: '0.2rem 0', fontSize: '0.84rem' }}><strong>Next paths:</strong> {(previewPath.nextPathCodes || []).join(', ') || 'None'}</p>
            <p style={{ margin: '0.2rem 0', fontSize: '0.84rem' }}><strong>Completion criteria:</strong> {previewPath.completionCriteria}</p>
            {(previewPath.learningObjectives || []).length > 0 && (
              <ul style={{ margin: '0.35rem 0 0', fontSize: '0.84rem' }}>
                {previewPath.learningObjectives.map((obj, idx) => <li key={idx}>{obj}</li>)}
              </ul>
            )}
          </div>
        )}

        {editingPath && (
          <form
            onSubmit={(e) => handleSavePath(e, editingPath, editingPath.pathCode)}
            style={{ padding: '0.85rem', border: '1px solid rgba(107, 70, 193, 0.28)', borderRadius: '0.6rem', marginBottom: '1rem' }}
          >
            <h3 style={{ marginTop: 0 }}>Edit Learning Path: {editingPath.pathCode}</h3>
            <div className="rh-form-grid">
              <input type="text" className="form-input" required placeholder="Path title" value={editingPath.title || ''} onChange={(e) => setEditingPath((p) => ({ ...p, title: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Target audience" value={editingPath.targetAudience || ''} onChange={(e) => setEditingPath((p) => ({ ...p, targetAudience: e.target.value }))} />
              <select className="form-select" value={editingPath.difficulty || 'beginner'} onChange={(e) => setEditingPath((p) => ({ ...p, difficulty: e.target.value }))}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <input type="number" min="10" className="form-input" value={editingPath.estimatedMinutes || 90} onChange={(e) => setEditingPath((p) => ({ ...p, estimatedMinutes: e.target.value }))} />
            </div>
            <input type="text" className="form-input" style={{ marginBottom: '0.45rem' }} placeholder="Course codes (comma separated)" value={editingPath.courseCodesText || ''} onChange={(e) => setEditingPath((p) => ({ ...p, courseCodesText: e.target.value }))} />
            <div className="rh-form-grid">
              <input type="text" className="form-input" placeholder="Prerequisite path codes (comma separated)" value={editingPath.prerequisitesText || ''} onChange={(e) => setEditingPath((p) => ({ ...p, prerequisitesText: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Next recommended path codes (comma separated)" value={editingPath.nextPathCodesText || ''} onChange={(e) => setEditingPath((p) => ({ ...p, nextPathCodesText: e.target.value }))} />
            </div>
            <input type="text" className="form-input" style={{ marginBottom: '0.45rem' }} placeholder="Completion criteria" value={editingPath.completionCriteria || ''} onChange={(e) => setEditingPath((p) => ({ ...p, completionCriteria: e.target.value }))} />
            <textarea className="form-input" rows={2} style={{ marginBottom: '0.45rem' }} placeholder="Path summary" value={editingPath.summary || ''} onChange={(e) => setEditingPath((p) => ({ ...p, summary: e.target.value }))} />
            <textarea className="form-input" rows={3} style={{ marginBottom: '0.45rem' }} placeholder="Learning objectives (one per line)" value={editingPath.objectivesText || ''} onChange={(e) => setEditingPath((p) => ({ ...p, objectivesText: e.target.value }))} />
            <div className="rh-actions">
              <button type="submit" className="btn btn-primary btn-sm">Save Path Changes</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingPath(null)}>Cancel</button>
            </div>
          </form>
        )}

        <form onSubmit={(e) => handleSavePath(e, newPath, null)}>
          <h3 style={{ margin: '0.5rem 0' }}>Create New Learning Path</h3>
          <div className="rh-form-grid">
            <input type="text" className="form-input" placeholder="path-code" required value={newPath.pathCode} onChange={(e) => setNewPath((p) => ({ ...p, pathCode: e.target.value }))} />
            <input type="text" className="form-input" placeholder="Path title" required value={newPath.title} onChange={(e) => setNewPath((p) => ({ ...p, title: e.target.value }))} />
            <select className="form-select" value={newPath.difficulty} onChange={(e) => setNewPath((p) => ({ ...p, difficulty: e.target.value }))}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <input type="number" min="10" className="form-input" value={newPath.estimatedMinutes} onChange={(e) => setNewPath((p) => ({ ...p, estimatedMinutes: e.target.value }))} />
          </div>
          <input type="text" className="form-input" style={{ marginBottom: '0.45rem' }} placeholder="Course codes (comma separated)" value={newPath.courseCodesText} onChange={(e) => setNewPath((p) => ({ ...p, courseCodesText: e.target.value }))} />
          <div className="rh-form-grid">
            <input type="text" className="form-input" placeholder="Prerequisite path codes (optional)" value={newPath.prerequisitesText} onChange={(e) => setNewPath((p) => ({ ...p, prerequisitesText: e.target.value }))} />
            <input type="text" className="form-input" placeholder="Next recommended path codes (optional)" value={newPath.nextPathCodesText} onChange={(e) => setNewPath((p) => ({ ...p, nextPathCodesText: e.target.value }))} />
          </div>
          <input type="text" className="form-input" style={{ marginBottom: '0.45rem' }} placeholder="Completion criteria" value={newPath.completionCriteria} onChange={(e) => setNewPath((p) => ({ ...p, completionCriteria: e.target.value }))} />
          <textarea className="form-input" rows={2} style={{ marginBottom: '0.45rem' }} placeholder="Path summary" value={newPath.summary} onChange={(e) => setNewPath((p) => ({ ...p, summary: e.target.value }))} />
          <textarea className="form-input" rows={2} style={{ marginBottom: '0.45rem' }} placeholder="Learning objectives (one per line)" value={newPath.objectivesText} onChange={(e) => setNewPath((p) => ({ ...p, objectivesText: e.target.value }))} />
          <button type="submit" className="btn btn-primary btn-sm">Create Learning Path</button>
        </form>
      </section>
    </div>
  );
}

export function CmsFlashcardsTab() {
  const [decks, setDecks] = useState([]);
  const [expandedDeck, setExpandedDeck] = useState(null);
  const [editingDeck, setEditingDeck] = useState(null);
  const [editingCard, setEditingCard] = useState(null);
  const [previewDeck, setPreviewDeck] = useState(null);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [previewFlipped, setPreviewFlipped] = useState(false);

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
    difficulty: 'beginner',
  });

  const load = useCallback(async () => {
    try {
      const { data } = await listCmsLearningFlashcards();
      const items = data?.items || [];
      setDecks(items);
      setNewCard((p) => (!p.deckCode && items[0]?.deckCode ? { ...p, deckCode: items[0].deckCode } : p));
    } catch {
      toast.error('Unable to load flashcard decks.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleMoveCardOrder = async (deck, cardIndex, delta) => {
    const cards = Array.isArray(deck.cards) ? [...deck.cards] : [];
    const targetIdx = cardIndex + delta;
    if (targetIdx < 0 || targetIdx >= cards.length) return;
    [cards[cardIndex], cards[targetIdx]] = [cards[targetIdx], cards[cardIndex]];
    try {
      await reorderCmsLearningFlashcards(
        deck.deckCode,
        cards.map((c) => c.cardCode)
      );
      toast.success('Card order saved.');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not reorder flashcards.');
    }
  };

  return (
    <div className="rh-stack">
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Flashcard Decks ({decks.length})</h2>
        <p className="rh-muted" style={{ fontSize: '0.82rem' }}>
          Editing or moving cards preserves stable card IDs and learner review progress.
        </p>

        {previewDeck && (
          <div className="lh-callout lh-callout--takeaway" style={{ marginBottom: '1rem' }}>
            <div className="rh-header">
              <strong>Deck Preview: {previewDeck.title} ({(previewDeck.cards || []).length} cards)</strong>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewDeck(null)}>Close Preview</button>
            </div>
            {(previewDeck.cards || []).length > 0 && (() => {
              const card = previewDeck.cards[Math.min(previewIdx, previewDeck.cards.length - 1)];
              return (
                <div style={{ marginTop: '0.5rem' }}>
                  <p className="rh-muted" style={{ fontSize: '0.8rem', margin: '0 0 0.35rem' }}>
                    Card {previewIdx + 1} of {previewDeck.cards.length} · {card.difficulty} · #{card.topic}
                  </p>
                  <button
                    type="button"
                    className="lh-flashcard"
                    style={{ width: '100%', textAlign: 'left', padding: '1rem', borderRadius: '0.6rem', background: '#fff', border: '1px solid rgba(107, 70, 193, 0.25)', cursor: 'pointer' }}
                    onClick={() => setPreviewFlipped((f) => !f)}
                  >
                    <strong>{previewFlipped ? 'Answer:' : 'Question:'}</strong>{' '}
                    {previewFlipped ? card.backAnswer : card.frontQuestion}
                    {!previewFlipped && card.hint && (
                      <div className="rh-muted" style={{ fontSize: '0.8rem', marginTop: '0.35rem' }}>Hint: {card.hint}</div>
                    )}
                  </button>
                  <div className="rh-actions" style={{ marginTop: '0.45rem' }}>
                    <button type="button" className="btn btn-secondary btn-sm" disabled={previewIdx === 0} onClick={() => { setPreviewIdx((i) => Math.max(0, i - 1)); setPreviewFlipped(false); }}>Previous Card</button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewFlipped((f) => !f)}>Flip</button>
                    <button type="button" className="btn btn-secondary btn-sm" disabled={previewIdx >= previewDeck.cards.length - 1} onClick={() => { setPreviewIdx((i) => i + 1); setPreviewFlipped(false); }}>Next Card</button>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {editingDeck && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await saveCmsLearningFlashcardDeck(editingDeck, editingDeck.deckCode);
                toast.success('Deck updated.');
                setEditingDeck(null);
                await load();
              } catch (err) {
                toast.error(err.response?.data?.message || 'Could not update deck.');
              }
            }}
            style={{ padding: '0.85rem', border: '1px solid rgba(107, 70, 193, 0.28)', borderRadius: '0.6rem', marginBottom: '1rem' }}
          >
            <h3 style={{ marginTop: 0 }}>Edit Deck: {editingDeck.deckCode}</h3>
            <div className="rh-form-grid">
              <input type="text" className="form-input" required value={editingDeck.title || ''} onChange={(e) => setEditingDeck((p) => ({ ...p, title: e.target.value }))} />
              <select className="form-select" value={editingDeck.academy || 'skincare'} onChange={(e) => setEditingDeck((p) => ({ ...p, academy: e.target.value }))}>
                <option value="skincare">Skincare</option>
                <option value="haircare">Haircare</option>
                <option value="ingredients">Ingredients</option>
                <option value="products">Products</option>
                <option value="routines">Routines</option>
                <option value="safety">Safety</option>
              </select>
              <input type="text" className="form-input" value={editingDeck.topic || ''} onChange={(e) => setEditingDeck((p) => ({ ...p, topic: e.target.value }))} />
              <select className="form-select" value={editingDeck.difficulty || 'beginner'} onChange={(e) => setEditingDeck((p) => ({ ...p, difficulty: e.target.value }))}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <select className="form-select" value={editingDeck.status || 'published'} onChange={(e) => setEditingDeck((p) => ({ ...p, status: e.target.value }))}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <textarea className="form-input" rows={2} style={{ marginBottom: '0.45rem' }} value={editingDeck.description || ''} onChange={(e) => setEditingDeck((p) => ({ ...p, description: e.target.value }))} />
            <div className="rh-actions">
              <button type="submit" className="btn btn-primary btn-sm">Save Deck Changes</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingDeck(null)}>Cancel</button>
            </div>
          </form>
        )}

        {editingCard && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await saveCmsLearningFlashcard(
                  editingCard.sourceDeckCode,
                  {
                    frontQuestion: editingCard.frontQuestion,
                    backAnswer: editingCard.backAnswer,
                    hint: editingCard.hint,
                    topic: editingCard.topic,
                    difficulty: editingCard.difficulty,
                    status: editingCard.status,
                    targetDeckCode: editingCard.targetDeckCode,
                  },
                  editingCard.cardCode
                );
                toast.success('Flashcard updated.');
                setEditingCard(null);
                await load();
              } catch (err) {
                toast.error(err.response?.data?.message || 'Could not update card.');
              }
            }}
            style={{ padding: '0.85rem', border: '1px solid rgba(236, 72, 153, 0.35)', borderRadius: '0.6rem', marginBottom: '1rem' }}
          >
            <h3 style={{ marginTop: 0 }}>Edit Flashcard: {editingCard.cardCode}</h3>
            <div className="rh-form-grid">
              <select className="form-select" aria-label="Deck assignment" value={editingCard.targetDeckCode} onChange={(e) => setEditingCard((p) => ({ ...p, targetDeckCode: e.target.value }))}>
                {decks.map((d) => (
                  <option key={d.deckCode} value={d.deckCode}>Deck: {d.title}</option>
                ))}
              </select>
              <input type="text" className="form-input" placeholder="Topic tag" value={editingCard.topic || ''} onChange={(e) => setEditingCard((p) => ({ ...p, topic: e.target.value }))} />
              <select className="form-select" value={editingCard.difficulty || 'beginner'} onChange={(e) => setEditingCard((p) => ({ ...p, difficulty: e.target.value }))}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <select className="form-select" value={editingCard.status || 'published'} onChange={(e) => setEditingCard((p) => ({ ...p, status: e.target.value }))}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <input type="text" className="form-input" style={{ marginBottom: '0.45rem' }} placeholder="Hint (optional)" value={editingCard.hint || ''} onChange={(e) => setEditingCard((p) => ({ ...p, hint: e.target.value }))} />
            <textarea className="form-input" rows={2} style={{ marginBottom: '0.45rem' }} required placeholder="Front question" value={editingCard.frontQuestion || ''} onChange={(e) => setEditingCard((p) => ({ ...p, frontQuestion: e.target.value }))} />
            <textarea className="form-input" rows={2} style={{ marginBottom: '0.45rem' }} required placeholder="Back answer" value={editingCard.backAnswer || ''} onChange={(e) => setEditingCard((p) => ({ ...p, backAnswer: e.target.value }))} />
            <div className="rh-actions">
              <button type="submit" className="btn btn-primary btn-sm">Save Card</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingCard(null)}>Cancel</button>
            </div>
          </form>
        )}

        <div className="rh-stack" style={{ marginBottom: '1rem' }}>
          {decks.map((d) => {
            const isOpen = expandedDeck === d.deckCode;
            return (
              <div key={d.deckCode} style={{ border: '1px solid var(--color-border)', borderRadius: '0.6rem', padding: '0.65rem' }}>
                <div className="rh-step-row" style={{ border: 'none', padding: 0, flexWrap: 'wrap', gap: '0.45rem' }}>
                  <div>
                    <strong>{d.title}</strong> (<code>{d.deckCode}</code>)
                    <div className="rh-muted" style={{ fontSize: '0.82rem' }}>
                      {d.academy} · {d.topic} · {d.difficulty} · {d.cards?.length || 0} cards
                    </div>
                  </div>
                  <div className="rh-actions">
                    <span className={`rh-badge ${d.status === 'published' ? 'rh-badge--success' : d.status === 'archived' ? 'rh-badge--error' : 'rh-badge--warning'}`}>
                      {d.status}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => { setPreviewDeck(d); setPreviewIdx(0); setPreviewFlipped(false); }}
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setEditingDeck({ ...d })}
                    >
                      Edit Deck
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setExpandedDeck(isOpen ? null : d.deckCode)}
                    >
                      {isOpen ? 'Hide Cards' : `Manage Cards (${d.cards?.length || 0})`}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="rh-stack" style={{ marginTop: '0.6rem', paddingTop: '0.6rem', borderTop: '1px solid var(--color-border)' }}>
                    {(d.cards || []).map((c, ci) => (
                      <div key={c.cardCode} className="rh-step-row" style={{ flexWrap: 'wrap', gap: '0.4rem' }}>
                        <div style={{ flex: 1, minWidth: '220px' }}>
                          <strong>{c.frontQuestion}</strong>
                          <div className="rh-muted" style={{ fontSize: '0.8rem' }}>
                            <code>{c.cardCode}</code> · #{c.topic} · {c.difficulty} ·{' '}
                            <span className="rh-badge rh-badge--muted">{c.status}</span>
                          </div>
                        </div>
                        <div className="rh-actions">
                          <button type="button" className="btn btn-secondary btn-sm" disabled={ci === 0} onClick={() => handleMoveCardOrder(d, ci, -1)}>Up</button>
                          <button type="button" className="btn btn-secondary btn-sm" disabled={ci === (d.cards?.length || 1) - 1} onClick={() => handleMoveCardOrder(d, ci, 1)}>Down</button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              setEditingCard({
                                ...c,
                                sourceDeckCode: d.deckCode,
                                targetDeckCode: d.deckCode,
                              })
                            }
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={async () => {
                              const nextStatus = c.status === 'archived' ? 'published' : 'archived';
                              await saveCmsLearningFlashcard(d.deckCode, { status: nextStatus }, c.cardCode);
                              toast.success(`Card set to ${nextStatus}.`);
                              await load();
                            }}
                          >
                            {c.status === 'archived' ? 'Restore' : 'Archive'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await saveCmsLearningFlashcardDeck(newDeck);
              toast.success('Flashcard deck created.');
              setNewDeck({ deckCode: '', title: '', academy: 'skincare', topic: 'general', difficulty: 'beginner', description: '' });
              await load();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Could not save deck.');
            }
          }}
        >
          <h3 style={{ margin: '0.5rem 0' }}>Create New Flashcard Deck</h3>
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
          <button type="submit" className="btn btn-primary btn-sm">Create Deck</button>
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
            <select className="form-select" value={newCard.difficulty} onChange={(e) => setNewCard((p) => ({ ...p, difficulty: e.target.value }))}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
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
  const [editingBadge, setEditingBadge] = useState(null);
  const [previewBadge, setPreviewBadge] = useState(null);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    badgeCode: '',
    title: '',
    description: '',
    criteriaText: '',
    category: 'milestone',
    ruleType: 'lessons_completed',
    threshold: 10,
    ruleAcademy: '',
    minScorePct: 80,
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

  const buildRuleMeta = (obj) => {
    const meta = {};
    if (obj.ruleType === 'single_academy_courses' && obj.ruleAcademy) {
      meta.academy = obj.ruleAcademy;
    }
    if (obj.ruleType === 'high_score_quizzes') {
      meta.minScorePct = Math.min(100, Math.max(50, Number(obj.minScorePct) || 80));
    }
    return meta;
  };

  return (
    <div className="rh-stack">
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Achievement Badge Definitions ({badges.length})</h2>
        <p className="rh-muted" style={{ fontSize: '0.84rem' }}>
          Badges represent learning activity and personal milestones only. Certificates, credentials, and manual awards are strictly disabled.
        </p>

        {formError && (
          <div className="lh-callout lh-callout--mistake" role="alert" style={{ marginBottom: '0.75rem' }}>
            {formError}
          </div>
        )}

        {previewBadge && (
          <div className="lh-callout lh-callout--takeaway" style={{ marginBottom: '0.85rem' }}>
            <div className="rh-header">
              <strong>Badge Preview: {previewBadge.title}</strong>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewBadge(null)}>Close</button>
            </div>
            <p style={{ margin: '0.35rem 0 0' }}>{previewBadge.description}</p>
            <p className="rh-muted" style={{ margin: '0.25rem 0 0', fontSize: '0.82rem' }}>
              Criteria: {previewBadge.criteriaText} · Rule: <code>{previewBadge.ruleType} ≥ {previewBadge.threshold}</code> · Earned by {previewBadge.earnedCount || 0} learner(s)
            </p>
          </div>
        )}

        <div className="rh-stack" style={{ marginBottom: '1rem' }}>
          {badges.map((b) => (
            <div key={b.badgeCode} className="rh-step-row" style={{ flexWrap: 'wrap', gap: '0.45rem' }}>
              <div>
                <strong>{b.title}</strong> (<code>{b.badgeCode}</code>)
                <div className="rh-muted" style={{ fontSize: '0.82rem' }}>
                  {b.criteriaText} · Rule: <code>{b.ruleType} ≥ {b.threshold}</code> · Earned by {b.earnedCount || 0} learner(s)
                </div>
              </div>
              <div className="rh-actions">
                <span className={`rh-badge ${b.status === 'active' ? 'rh-badge--success' : 'rh-badge--muted'}`}>
                  {b.status}
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewBadge(b)}>
                  Preview
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setEditingBadge({
                      ...b,
                      ruleAcademy: b.ruleMeta?.academy || '',
                      minScorePct: b.ruleMeta?.minScorePct || 80,
                    })
                  }
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={async () => {
                    const nextStatus = b.status === 'archived' ? 'active' : 'archived';
                    await saveCmsLearningBadge({ status: nextStatus }, b.badgeCode);
                    toast.success(`Badge "${b.badgeCode}" set to ${nextStatus}.`);
                    await load();
                  }}
                >
                  {b.status === 'archived' ? 'Restore' : 'Archive'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {editingBadge && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setFormError('');
              try {
                await saveCmsLearningBadge(
                  {
                    title: editingBadge.title,
                    description: editingBadge.description,
                    criteriaText: editingBadge.criteriaText,
                    category: editingBadge.category,
                    ruleType: editingBadge.ruleType,
                    threshold: Math.max(1, Number(editingBadge.threshold) || 1),
                    ruleMeta: buildRuleMeta(editingBadge),
                    status: editingBadge.status,
                  },
                  editingBadge.badgeCode
                );
                toast.success(`Badge "${editingBadge.badgeCode}" updated.`);
                setEditingBadge(null);
                await load();
              } catch (err) {
                const msg = err.response?.data?.message || 'Could not update badge definition.';
                setFormError(msg);
                toast.error(msg);
              }
            }}
            style={{ padding: '0.85rem', border: '1px solid rgba(107, 70, 193, 0.28)', borderRadius: '0.6rem', marginBottom: '1rem' }}
          >
            <h3 style={{ marginTop: 0 }}>Edit Badge: {editingBadge.badgeCode}</h3>
            <div className="rh-form-grid">
              <input type="text" className="form-input" required value={editingBadge.title || ''} onChange={(e) => setEditingBadge((p) => ({ ...p, title: e.target.value }))} />
              <select className="form-select" value={editingBadge.ruleType} onChange={(e) => setEditingBadge((p) => ({ ...p, ruleType: e.target.value }))}>
                <option value="lessons_completed">Lessons Completed</option>
                <option value="courses_completed">Courses Completed</option>
                <option value="academies_explored">Academies Explored</option>
                <option value="high_score_quizzes">High-Score Quizzes</option>
                <option value="flashcard_reviews">Flashcard Reviews</option>
                <option value="streak_days">Streak Days</option>
                <option value="daily_goal_hits">Daily Goal Hits</option>
                <option value="single_academy_courses">Single Academy Courses</option>
                <option value="advanced_courses">Advanced Courses</option>
                <option value="notes_saved">Notes Saved</option>
              </select>
              <input type="number" min="1" className="form-input" value={editingBadge.threshold} onChange={(e) => setEditingBadge((p) => ({ ...p, threshold: e.target.value }))} />
              {editingBadge.ruleType === 'single_academy_courses' && (
                <select className="form-select" value={editingBadge.ruleAcademy || ''} onChange={(e) => setEditingBadge((p) => ({ ...p, ruleAcademy: e.target.value }))}>
                  <option value="">Any academy</option>
                  <option value="skincare">Skincare</option>
                  <option value="haircare">Haircare</option>
                  <option value="ingredients">Ingredients</option>
                  <option value="products">Products</option>
                  <option value="routines">Routines</option>
                  <option value="safety">Safety</option>
                </select>
              )}
              {editingBadge.ruleType === 'high_score_quizzes' && (
                <input type="number" min="50" max="100" className="form-input" placeholder="Min score %" value={editingBadge.minScorePct || 80} onChange={(e) => setEditingBadge((p) => ({ ...p, minScorePct: e.target.value }))} />
              )}
            </div>
            <input type="text" className="form-input" style={{ marginBottom: '0.45rem' }} required placeholder="Earning criteria" value={editingBadge.criteriaText || ''} onChange={(e) => setEditingBadge((p) => ({ ...p, criteriaText: e.target.value }))} />
            <textarea className="form-input" rows={2} style={{ marginBottom: '0.45rem' }} required placeholder="Description" value={editingBadge.description || ''} onChange={(e) => setEditingBadge((p) => ({ ...p, description: e.target.value }))} />
            <div className="rh-actions">
              <button type="submit" className="btn btn-primary btn-sm">Save Badge Changes</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingBadge(null)}>Cancel</button>
            </div>
          </form>
        )}

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setFormError('');
            try {
              await saveCmsLearningBadge({
                badgeCode: form.badgeCode,
                title: form.title,
                description: form.description,
                criteriaText: form.criteriaText,
                category: form.category,
                ruleType: form.ruleType,
                threshold: Math.max(1, Number(form.threshold) || 1),
                ruleMeta: buildRuleMeta(form),
              });
              toast.success('Badge definition created.');
              setForm({
                badgeCode: '',
                title: '',
                description: '',
                criteriaText: '',
                category: 'milestone',
                ruleType: 'lessons_completed',
                threshold: 10,
                ruleAcademy: '',
                minScorePct: 80,
              });
              await load();
            } catch (err) {
              const msg = err.response?.data?.message || 'Could not save badge definition.';
              setFormError(msg);
              toast.error(msg);
            }
          }}
        >
          <h3 style={{ margin: '0.5rem 0' }}>Create New Badge Rule</h3>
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
            {form.ruleType === 'single_academy_courses' && (
              <select className="form-select" value={form.ruleAcademy} onChange={(e) => setForm((p) => ({ ...p, ruleAcademy: e.target.value }))}>
                <option value="">Any academy</option>
                <option value="skincare">Skincare</option>
                <option value="haircare">Haircare</option>
                <option value="ingredients">Ingredients</option>
                <option value="products">Products</option>
                <option value="routines">Routines</option>
                <option value="safety">Safety</option>
              </select>
            )}
            {form.ruleType === 'high_score_quizzes' && (
              <input type="number" min="50" max="100" className="form-input" placeholder="Min score %" value={form.minScorePct} onChange={(e) => setForm((p) => ({ ...p, minScorePct: e.target.value }))} />
            )}
          </div>
          <input type="text" className="form-input" style={{ marginBottom: '0.5rem' }} placeholder="Earning criteria shown to learners" required value={form.criteriaText} onChange={(e) => setForm((p) => ({ ...p, criteriaText: e.target.value }))} />
          <textarea className="form-input" rows={2} style={{ marginBottom: '0.5rem' }} placeholder="Badge description" required value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          <button type="submit" className="btn btn-primary btn-sm">Create Badge Definition</button>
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
