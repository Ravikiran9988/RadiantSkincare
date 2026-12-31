import React, { useState } from 'react';
import { toast } from 'react-toastify';
import VisualAidBlock from '../learning/VisualAidBlock.jsx';

const DEFAULT_SECTIONS = {
  introduction: '',
  learningObjectives: [],
  detailedExplanation: '',
  practicalExamples: [],
  stepByStep: [],
  commonMistakes: [],
  precautions: '',
  keyTakeaways: [],
  relatedTopics: [],
  references: [],
};

function ListItemsEditor({ label, items, onChange, placeholder }) {
  const safeItems = Array.isArray(items) ? items : [];
  const updateAt = (idx, value) => {
    const next = [...safeItems];
    next[idx] = value;
    onChange(next);
  };
  const removeAt = (idx) => {
    onChange(safeItems.filter((_, i) => i !== idx));
  };
  const addItem = () => onChange([...safeItems, '']);

  return (
    <div style={{ display: 'grid', gap: '0.35rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <label className="form-label" style={{ margin: 0 }}>{label}</label>
        <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
          + Add Item
        </button>
      </div>
      {safeItems.length === 0 && (
        <span className="rh-muted" style={{ fontSize: '0.8rem' }}>No items yet. Click &ldquo;+ Add Item&rdquo; to add one.</span>
      )}
      {safeItems.map((val, idx) => (
        <div key={idx} style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <input
            type="text"
            className="form-input"
            placeholder={placeholder}
            value={val}
            onChange={(e) => updateAt(idx, e.target.value)}
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            aria-label={`Remove ${label} item ${idx + 1}`}
            onClick={() => removeAt(idx)}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

function VisualAidEditor({ visualAid, onChange }) {
  const aidType = visualAid?.type || 'none';
  const [showVisualPreview, setShowVisualPreview] = useState(true);

  const handleTypeChange = (nextType) => {
    if (nextType === 'none') {
      onChange(null);
      return;
    }
    if (nextType === 'diagram') {
      onChange({
        type: 'diagram',
        templateId: 'skin-barrier-layers',
        title: 'Barrier Layer Diagram',
        altText: 'Accessible diagram illustrating layered cosmetic barrier concepts.',
        caption: 'Edit caption and callouts to fit this lesson.',
        callouts: [{ label: 'Layer 1', detail: 'Key educational takeaway.' }],
      });
    } else if (nextType === 'routine_flow') {
      onChange({
        type: 'routine_flow',
        templateId: 'custom-flow',
        title: 'Step-by-Step Routine Flow',
        altText: 'Numbered visual sequence describing everyday steps.',
        steps: [
          { order: 1, title: 'Step 1', detail: 'Describe step 1 calmly.' },
          { order: 2, title: 'Step 2', detail: 'Describe step 2 calmly.' },
        ],
      });
    } else if (nextType === 'comparison_table') {
      onChange({
        type: 'comparison_table',
        title: 'Comparison Table',
        altText: 'Accessible comparison table contrasting two cosmetic concepts.',
        columns: ['Category', 'Role', 'Example'],
        rows: [['Option A', 'Primary role', 'Example A']],
      });
    } else if (nextType === 'myth_vs_fact') {
      onChange({
        type: 'myth_vs_fact',
        title: 'Myth vs. Evidence-Aware Fact',
        altText: 'Myth versus evidence-aware cosmetic fact cards.',
        items: [{ myth: 'Common misconception', fact: 'Evidence-aware cosmetic fact.' }],
      });
    } else if (nextType === 'scenario') {
      onChange({
        type: 'scenario',
        title: 'Real-World Educational Scenario',
        altText: 'Step-by-step scenario walkthrough.',
        prompt: 'Describe an everyday skincare or haircare decision.',
        decisionSteps: ['Step 1: Pause and observe.', 'Step 2: Simplify calmly.'],
      });
    }
  };

  return (
    <div className="lh-visual-card" style={{ marginTop: '0.75rem' }}>
      <div className="rh-header" style={{ marginBottom: '0.6rem' }}>
        <div>
          <h4 style={{ margin: 0 }}>Visual Learning Aid (Non-Video)</h4>
          <p className="rh-muted" style={{ margin: '0.15rem 0 0', fontSize: '0.8rem' }}>
            Attach accessible diagrams, routine flows, comparison tables, myth-vs-fact cards, or scenarios.
          </p>
        </div>
        {visualAid && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowVisualPreview((v) => !v)}
          >
            {showVisualPreview ? 'Hide Visual Preview' : 'Show Visual Preview'}
          </button>
        )}
      </div>

      <div className="rh-form-grid">
        <div>
          <label className="form-label" htmlFor="cms-visual-type">Visual Aid Type</label>
          <select
            id="cms-visual-type"
            className="form-select"
            value={aidType}
            onChange={(e) => handleTypeChange(e.target.value)}
          >
            <option value="none">None</option>
            <option value="diagram">Diagram (Skin Barrier / Hair Shaft)</option>
            <option value="routine_flow">Routine Flow Steps</option>
            <option value="comparison_table">Comparison Table</option>
            <option value="myth_vs_fact">Myth vs. Fact Cards</option>
            <option value="scenario">Real-World Scenario</option>
          </select>
        </div>
        {visualAid && aidType === 'diagram' && (
          <div>
            <label className="form-label" htmlFor="cms-visual-template">Diagram Template</label>
            <select
              id="cms-visual-template"
              className="form-select"
              value={visualAid.templateId || 'skin-barrier-layers'}
              onChange={(e) => onChange({ ...visualAid, templateId: e.target.value })}
            >
              <option value="skin-barrier-layers">Skin Barrier Layers</option>
              <option value="hair-shaft-layers">Hair Shaft &amp; Porosity Layers</option>
            </select>
          </div>
        )}
      </div>

      {visualAid && (
        <div style={{ display: 'grid', gap: '0.55rem', marginTop: '0.55rem' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Visual aid title"
            value={visualAid.title || ''}
            onChange={(e) => onChange({ ...visualAid, title: e.target.value })}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Accessible alternative text (required for screen readers)"
            value={visualAid.altText || ''}
            onChange={(e) => onChange({ ...visualAid, altText: e.target.value })}
          />

          {aidType === 'diagram' && (
            <input
              type="text"
              className="form-input"
              placeholder="Diagram caption"
              value={visualAid.caption || ''}
              onChange={(e) => onChange({ ...visualAid, caption: e.target.value })}
            />
          )}

          {aidType === 'routine_flow' && (
            <div style={{ display: 'grid', gap: '0.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="form-label" style={{ margin: 0 }}>Flow Steps</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    onChange({
                      ...visualAid,
                      steps: [
                        ...(visualAid.steps || []),
                        { order: (visualAid.steps?.length || 0) + 1, title: '', detail: '' },
                      ],
                    })
                  }
                >
                  + Add Step
                </button>
              </div>
              {(visualAid.steps || []).map((st, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '0.4rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Step title"
                    value={st.title || ''}
                    onChange={(e) => {
                      const next = [...visualAid.steps];
                      next[idx] = { ...st, order: idx + 1, title: e.target.value };
                      onChange({ ...visualAid, steps: next });
                    }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Step detail"
                    value={st.detail || ''}
                    onChange={(e) => {
                      const next = [...visualAid.steps];
                      next[idx] = { ...st, order: idx + 1, detail: e.target.value };
                      onChange({ ...visualAid, steps: next });
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      onChange({
                        ...visualAid,
                        steps: visualAid.steps
                          .filter((_, i) => i !== idx)
                          .map((item, i) => ({ ...item, order: i + 1 })),
                      })
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {aidType === 'comparison_table' && (
            <div style={{ display: 'grid', gap: '0.4rem' }}>
              <label className="form-label" style={{ margin: 0 }}>
                Columns (comma-separated)
              </label>
              <input
                type="text"
                className="form-input"
                value={(visualAid.columns || []).join(', ')}
                onChange={(e) =>
                  onChange({
                    ...visualAid,
                    columns: e.target.value.split(',').map((c) => c.trim()).filter(Boolean),
                  })
                }
              />
              <label className="form-label" style={{ margin: 0 }}>
                Rows (one per line, cells separated by <code>|</code>)
              </label>
              <textarea
                className="form-input"
                rows={4}
                style={{ fontFamily: 'monospace' }}
                value={(visualAid.rows || []).map((r) => (Array.isArray(r) ? r.join(' | ') : '')).join('\n')}
                onChange={(e) =>
                  onChange({
                    ...visualAid,
                    rows: e.target.value
                      .split('\n')
                      .filter((l) => l.trim())
                      .map((line) => line.split('|').map((cell) => cell.trim())),
                  })
                }
              />
            </div>
          )}

          {aidType === 'myth_vs_fact' && (
            <div style={{ display: 'grid', gap: '0.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="form-label" style={{ margin: 0 }}>Myth vs. Fact Pairs</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    onChange({
                      ...visualAid,
                      items: [...(visualAid.items || []), { myth: '', fact: '' }],
                    })
                  }
                >
                  + Add Pair
                </button>
              </div>
              {(visualAid.items || []).map((it, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '0.4rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Myth statement"
                    value={it.myth || ''}
                    onChange={(e) => {
                      const next = [...visualAid.items];
                      next[idx] = { ...it, myth: e.target.value };
                      onChange({ ...visualAid, items: next });
                    }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Evidence-aware fact"
                    value={it.fact || ''}
                    onChange={(e) => {
                      const next = [...visualAid.items];
                      next[idx] = { ...it, fact: e.target.value };
                      onChange({ ...visualAid, items: next });
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      onChange({ ...visualAid, items: visualAid.items.filter((_, i) => i !== idx) })
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {aidType === 'scenario' && (
            <>
              <textarea
                className="form-input"
                rows={2}
                placeholder="Scenario prompt"
                value={visualAid.prompt || ''}
                onChange={(e) => onChange({ ...visualAid, prompt: e.target.value })}
              />
              <ListItemsEditor
                label="Decision Walkthrough Steps"
                items={visualAid.decisionSteps || []}
                onChange={(decisionSteps) => onChange({ ...visualAid, decisionSteps })}
                placeholder="Describe decision step..."
              />
            </>
          )}

          {showVisualPreview && <VisualAidBlock visualAid={visualAid} />}
        </div>
      )}
    </div>
  );
}

export function StructuredLessonEditor({
  mode = 'edit',
  initialLesson,
  chapters = [],
  onSave,
  onCancel,
}) {
  const initSections = {
    ...DEFAULT_SECTIONS,
    ...(initialLesson?.sections && typeof initialLesson.sections === 'object'
      ? initialLesson.sections
      : {}),
  };
  const initSources = Array.isArray(initialLesson?.sources)
    ? initialLesson.sources
    : Array.isArray(initSections.references)
      ? initSections.references
      : [];

  const [lesson, setLesson] = useState({
    lessonCode: initialLesson?.lessonCode || '',
    chapterId: initialLesson?.chapterId || chapters[0]?.id || '',
    title: initialLesson?.title || '',
    summary: initialLesson?.summary || '',
    estimatedMinutes: initialLesson?.estimatedMinutes || 5,
    status: initialLesson?.status || 'draft',
    glossaryTerms: Array.isArray(initialLesson?.glossaryTerms) ? initialLesson.glossaryTerms : [],
    visualAid: initialLesson?.visualAid || null,
    sources: initSources,
    sections: initSections,
    body: initialLesson?.body || '',
  });
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const updateSection = (key, value) => {
    setLesson((prev) => ({
      ...prev,
      sections: { ...prev.sections, [key]: value },
    }));
  };

  const addSource = () => {
    setLesson((prev) => ({
      ...prev,
      sources: [
        ...prev.sources,
        { id: `ref-${Date.now()}`, title: '', publisher: '', url: '', reviewedDate: '' },
      ],
    }));
  };

  const updateSource = (idx, field, val) => {
    setLesson((prev) => {
      const next = [...prev.sources];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, sources: next };
    });
  };

  const removeSource = (idx) => {
    setLesson((prev) => ({
      ...prev,
      sources: prev.sources.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!lesson.title.trim()) {
      setFormError('Lesson title is required.');
      return;
    }
    if (mode === 'create' && !lesson.lessonCode.trim()) {
      setFormError('A unique lesson-code slug is required.');
      return;
    }
    for (let i = 0; i < lesson.sources.length; i += 1) {
      const ref = lesson.sources[i];
      if (!ref.title?.trim() || !ref.publisher?.trim() || !ref.url?.trim()) {
        setFormError(`Reference ${i + 1} must include title, publisher, and URL.`);
        return;
      }
      if (!/^https?:\/\//i.test(ref.url.trim())) {
        setFormError(`Reference ${i + 1} URL must start with http:// or https://.`);
        return;
      }
    }

    const cleanedSections = {
      ...lesson.sections,
      learningObjectives: (lesson.sections.learningObjectives || []).map((x) => x.trim()).filter(Boolean),
      practicalExamples: (lesson.sections.practicalExamples || []).map((x) => x.trim()).filter(Boolean),
      stepByStep: (lesson.sections.stepByStep || []).map((x) => x.trim()).filter(Boolean),
      commonMistakes: (lesson.sections.commonMistakes || []).map((x) => x.trim()).filter(Boolean),
      keyTakeaways: (lesson.sections.keyTakeaways || []).map((x) => x.trim()).filter(Boolean),
      relatedTopics: (lesson.sections.relatedTopics || []).map((x) => x.trim()).filter(Boolean),
      references: lesson.sources,
    };

    setSaving(true);
    try {
      await onSave({
        lessonCode: lesson.lessonCode.trim(),
        chapterId: lesson.chapterId,
        title: lesson.title.trim(),
        summary: lesson.summary.trim() || cleanedSections.introduction.slice(0, 300),
        estimatedMinutes: Math.max(2, Number(lesson.estimatedMinutes) || 5),
        status: lesson.status,
        glossaryTerms: (lesson.glossaryTerms || []).map((g) => g.trim()).filter(Boolean),
        visualAid: lesson.visualAid,
        sources: lesson.sources,
        sections: cleanedSections,
        body: lesson.body || cleanedSections.detailedExplanation || cleanedSections.introduction,
      });
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Could not save structured lesson.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        padding: '1rem',
        border: '1px solid rgba(107, 70, 193, 0.28)',
        borderRadius: '0.75rem',
        marginBottom: '1rem',
        display: 'grid',
        gap: '0.75rem',
      }}
    >
      <div className="rh-header">
        <h4 style={{ margin: 0 }}>
          {mode === 'create'
            ? 'Create Structured 10-Section Lesson Draft'
            : `Structured Lesson Editor: ${lesson.lessonCode}`}
        </h4>
        <div className="rh-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowFullPreview((p) => !p)}
          >
            {showFullPreview ? 'Hide Learner Preview' : 'Preview Full Lesson'}
          </button>
          {onCancel && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </div>

      {formError && (
        <div className="lh-callout lh-callout--mistake" role="alert" style={{ marginTop: 0 }}>
          {formError}
        </div>
      )}

      {showFullPreview && (
        <article className="lh-lesson-article" aria-label="Learner-facing lesson preview">
          <span className="rh-badge rh-badge--info">
            Preview ({lesson.status}) · {lesson.estimatedMinutes} min
          </span>
          <h3 style={{ margin: '0.35rem 0' }}>{lesson.title || 'Untitled Lesson'}</h3>
          <p className="rh-muted">{lesson.summary}</p>
          <div className="lh-section-block"><h4>1. Introduction</h4><p>{lesson.sections.introduction}</p></div>
          <div className="lh-section-block"><h4>2. Learning Objectives</h4><ul>{(lesson.sections.learningObjectives || []).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
          <div className="lh-section-block"><h4>3. Detailed Explanation</h4><p>{lesson.sections.detailedExplanation}</p></div>
          <div className="lh-section-block"><h4>4. Practical Everyday Examples</h4><ul>{(lesson.sections.practicalExamples || []).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
          <div className="lh-section-block"><h4>5. Step-by-Step Practice</h4><ol>{(lesson.sections.stepByStep || []).map((x, i) => <li key={i}>{x}</li>)}</ol></div>
          <div className="lh-callout lh-callout--mistake"><h4>6. Common Mistakes</h4><ul>{(lesson.sections.commonMistakes || []).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
          <div className="lh-callout lh-callout--safety"><h4>7. Safety &amp; Practical Precautions</h4><p>{lesson.sections.precautions}</p></div>
          <div className="lh-callout lh-callout--takeaway"><h4>8. Key Takeaways</h4><ul>{(lesson.sections.keyTakeaways || []).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
          {lesson.visualAid && <VisualAidBlock visualAid={lesson.visualAid} />}
          <div className="lh-section-block"><h4>9. Connected Concepts</h4><p>{(lesson.sections.relatedTopics || []).join(' · ')}</p></div>
          <div className="lh-section-block">
            <h4>10. References</h4>
            <ul>
              {(lesson.sources || []).map((s, i) => (
                <li key={i}>{s.publisher}: {s.title} ({s.url})</li>
              ))}
            </ul>
          </div>
        </article>
      )}

      <div className="rh-form-grid">
        {mode === 'create' && (
          <div>
            <label className="form-label" htmlFor="cms-lesson-code">Lesson Code</label>
            <input
              id="cms-lesson-code"
              type="text"
              className="form-input"
              placeholder="e.g. barrier-step-guide"
              required
              value={lesson.lessonCode}
              onChange={(e) => setLesson((p) => ({ ...p, lessonCode: e.target.value }))}
            />
          </div>
        )}
        <div>
          <label className="form-label" htmlFor="cms-lesson-title">Lesson Title</label>
          <input
            id="cms-lesson-title"
            type="text"
            className="form-input"
            required
            value={lesson.title}
            onChange={(e) => setLesson((p) => ({ ...p, title: e.target.value }))}
          />
        </div>
        {chapters.length > 0 && mode === 'create' && (
          <div>
            <label className="form-label" htmlFor="cms-lesson-chapter">Chapter</label>
            <select
              id="cms-lesson-chapter"
              className="form-select"
              value={lesson.chapterId}
              onChange={(e) => setLesson((p) => ({ ...p, chapterId: e.target.value }))}
            >
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>{ch.title}</option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className="form-label" htmlFor="cms-lesson-mins">Est. Minutes</label>
          <input
            id="cms-lesson-mins"
            type="number"
            min="2"
            max="90"
            className="form-input"
            value={lesson.estimatedMinutes}
            onChange={(e) => setLesson((p) => ({ ...p, estimatedMinutes: e.target.value }))}
          />
        </div>
        <div>
          <label className="form-label" htmlFor="cms-lesson-status">Status</label>
          <select
            id="cms-lesson-status"
            className="form-select"
            value={lesson.status}
            onChange={(e) => setLesson((p) => ({ ...p, status: e.target.value }))}
          >
            <option value="draft">Draft</option>
            <option value="review_needed">Review Needed</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <div>
        <label className="form-label" htmlFor="cms-lesson-summary">Summary</label>
        <textarea
          id="cms-lesson-summary"
          className="form-input"
          rows={2}
          value={lesson.summary}
          onChange={(e) => setLesson((p) => ({ ...p, summary: e.target.value }))}
        />
      </div>

      <div>
        <label className="form-label" htmlFor="cms-sec-intro">1. Introduction</label>
        <textarea
          id="cms-sec-intro"
          className="form-input"
          rows={2}
          value={lesson.sections.introduction || ''}
          onChange={(e) => updateSection('introduction', e.target.value)}
        />
      </div>

      <ListItemsEditor
        label="2. Learning Objectives"
        items={lesson.sections.learningObjectives}
        onChange={(v) => updateSection('learningObjectives', v)}
        placeholder="e.g. Distinguish cleansing from moisturizing..."
      />

      <div>
        <label className="form-label" htmlFor="cms-sec-explanation">3. Detailed Explanation</label>
        <textarea
          id="cms-sec-explanation"
          className="form-input"
          rows={4}
          value={lesson.sections.detailedExplanation || ''}
          onChange={(e) => updateSection('detailedExplanation', e.target.value)}
        />
      </div>

      <ListItemsEditor
        label="4. Practical Examples"
        items={lesson.sections.practicalExamples}
        onChange={(v) => updateSection('practicalExamples', v)}
        placeholder="Real-world example..."
      />

      <ListItemsEditor
        label="5. Step-by-Step Guidance"
        items={lesson.sections.stepByStep}
        onChange={(v) => updateSection('stepByStep', v)}
        placeholder="Actionable step..."
      />

      <ListItemsEditor
        label="6. Common Mistakes"
        items={lesson.sections.commonMistakes}
        onChange={(v) => updateSection('commonMistakes', v)}
        placeholder="Mistake to avoid..."
      />

      <div>
        <label className="form-label" htmlFor="cms-sec-precautions">7. Important Precautions (Non-Medical)</label>
        <textarea
          id="cms-sec-precautions"
          className="form-input"
          rows={2}
          value={lesson.sections.precautions || ''}
          onChange={(e) => updateSection('precautions', e.target.value)}
        />
      </div>

      <ListItemsEditor
        label="8. Key Takeaways"
        items={lesson.sections.keyTakeaways}
        onChange={(v) => updateSection('keyTakeaways', v)}
        placeholder="Concise takeaway..."
      />

      <ListItemsEditor
        label="9. Related Topics"
        items={lesson.sections.relatedTopics}
        onChange={(v) => updateSection('relatedTopics', v)}
        placeholder="Related topic or lesson concept..."
      />

      <ListItemsEditor
        label="Glossary Terms"
        items={lesson.glossaryTerms}
        onChange={(v) => setLesson((p) => ({ ...p, glossaryTerms: v }))}
        placeholder="Glossary term..."
      />

      {/* 10. Structured References */}
      <div style={{ display: 'grid', gap: '0.45rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label className="form-label" style={{ margin: 0 }}>10. References &amp; Further Reading</label>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addSource}>
            + Add Reference
          </button>
        </div>
        {lesson.sources.map((src, idx) => (
          <div key={src.id || idx} className="rh-step-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.35rem' }}>
            <div className="rh-form-grid">
              <input
                type="text"
                className="form-input"
                placeholder="Reference title"
                value={src.title || ''}
                onChange={(e) => updateSource(idx, 'title', e.target.value)}
              />
              <input
                type="text"
                className="form-input"
                placeholder="Publisher (e.g. AAD, FDA, NIH)"
                value={src.publisher || ''}
                onChange={(e) => updateSource(idx, 'publisher', e.target.value)}
              />
              <input
                type="url"
                className="form-input"
                placeholder="https://..."
                value={src.url || ''}
                onChange={(e) => updateSource(idx, 'url', e.target.value)}
              />
              <input
                type="text"
                className="form-input"
                placeholder="Reviewed (YYYY-MM)"
                value={src.reviewedDate || ''}
                onChange={(e) => updateSource(idx, 'reviewedDate', e.target.value)}
              />
            </div>
            <div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => removeSource(idx)}>
                Remove Reference
              </button>
            </div>
          </div>
        ))}
      </div>

      <VisualAidEditor
        visualAid={lesson.visualAid}
        onChange={(visualAid) => setLesson((p) => ({ ...p, visualAid }))}
      />

      <div className="rh-actions">
        <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
          {saving ? 'Saving Lesson…' : mode === 'create' ? 'Create Structured Lesson Draft' : 'Save Structured Lesson'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export function CompleteQuizEditor({ quiz, courseLessons = [], onChangeQuiz, onSave }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!quiz) return null;
  const questions = Array.isArray(quiz.questions) ? quiz.questions : [];

  const updateQuestion = (idx, patch) => {
    const next = questions.map((q, i) => (i === idx ? { ...q, ...patch } : q));
    onChangeQuiz({ ...quiz, questions: next });
  };

  const moveQuestion = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= questions.length) return;
    const next = [...questions];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChangeQuiz({ ...quiz, questions: next });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (questions.length === 0) {
      setError('Add at least one quiz question before saving.');
      return;
    }
    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      if (!String(q.prompt || '').trim()) {
        setError(`Question ${i + 1} needs a prompt.`);
        return;
      }
      const opts = (q.options || []).map((o) => String(o || '').trim()).filter(Boolean);
      if (opts.length < 2) {
        setError(`Question ${i + 1} must have at least 2 answer options.`);
        return;
      }
      if (q.format === 'multi_select') {
        const validCorrect = (q.correctOptionIndices || []).filter((n) => n >= 0 && n < opts.length);
        if (validCorrect.length === 0) {
          setError(`Multi-select Question ${i + 1} must have at least 1 correct answer checked.`);
          return;
        }
      }
    }
    setSaving(true);
    try {
      await onSave();
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to save quiz.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)', display: 'grid', gap: '0.75rem' }}
    >
      <div className="rh-header">
        <h3 style={{ margin: 0 }}>Complete Quiz Editor ({questions.length} questions)</h3>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setPreviewOpen((p) => !p)}
        >
          {previewOpen ? 'Hide Quiz Preview' : 'Preview Quiz'}
        </button>
      </div>

      {error && (
        <div className="lh-callout lh-callout--mistake" role="alert" style={{ marginTop: 0 }}>
          {error}
        </div>
      )}

      <div className="rh-form-grid">
        <div>
          <label className="form-label" htmlFor="cms-quiz-title">Quiz Title</label>
          <input
            id="cms-quiz-title"
            type="text"
            className="form-input"
            value={quiz.title || ''}
            onChange={(e) => onChangeQuiz({ ...quiz, title: e.target.value })}
          />
        </div>
        <div>
          <label className="form-label" htmlFor="cms-quiz-pass">Passing Score (%)</label>
          <input
            id="cms-quiz-pass"
            type="number"
            min="40"
            max="100"
            className="form-input"
            value={quiz.passingScorePct || 70}
            onChange={(e) => onChangeQuiz({ ...quiz, passingScorePct: Number(e.target.value) })}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', paddingTop: '1.4rem' }}>
          <input
            id="cms-quiz-randomize"
            type="checkbox"
            checked={Boolean(quiz.randomizeOrder)}
            onChange={(e) => onChangeQuiz({ ...quiz, randomizeOrder: e.target.checked })}
          />
          <label htmlFor="cms-quiz-randomize">Randomize question order</label>
        </div>
      </div>

      <textarea
        className="form-input"
        rows={2}
        placeholder="Quiz description shown to learners"
        value={quiz.description || ''}
        onChange={(e) => onChangeQuiz({ ...quiz, description: e.target.value })}
      />

      {previewOpen && (
        <section className="lh-callout lh-callout--takeaway" aria-label="Quiz preview">
          <strong>Quiz Preview ({quiz.title}) — Pass ≥ {quiz.passingScorePct || 70}%</strong>
          <ol style={{ margin: '0.5rem 0 0', paddingLeft: '1.25rem' }}>
            {questions.map((q, qi) => (
              <li key={q.id || qi} style={{ marginBottom: '0.45rem' }}>
                <span className="rh-badge rh-badge--muted" style={{ marginRight: '0.35rem' }}>{q.format || 'multiple_choice'}</span>
                <strong>{q.prompt}</strong>
                <ul>
                  {(q.options || []).map((opt, oi) => (
                    <li key={oi}>{opt}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="rh-stack">
        {questions.map((q, qi) => {
          const isMulti = q.format === 'multi_select';
          const options = Array.isArray(q.options) ? q.options : [];
          return (
            <div
              key={q.id || qi}
              className="rh-step-row"
              style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.55rem' }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                <strong>Question {qi + 1}</strong>
                <div className="rh-actions">
                  <button type="button" className="btn btn-secondary btn-sm" disabled={qi === 0} onClick={() => moveQuestion(qi, -1)}>
                    Move Up
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" disabled={qi === questions.length - 1} onClick={() => moveQuestion(qi, 1)}>
                    Move Down
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onChangeQuiz({ ...quiz, questions: questions.filter((_, i) => i !== qi) })}
                  >
                    Delete Question
                  </button>
                </div>
              </div>

              <div className="rh-form-grid">
                <select
                  className="form-select"
                  aria-label={`Question ${qi + 1} format`}
                  value={q.format || 'multiple_choice'}
                  onChange={(e) => {
                    const nextFmt = e.target.value;
                    if (nextFmt === 'true_false') {
                      updateQuestion(qi, { format: nextFmt, options: ['True', 'False'], correctOptionIndex: 0 });
                    } else if (nextFmt === 'multi_select') {
                      updateQuestion(qi, {
                        format: nextFmt,
                        correctOptionIndices: Array.isArray(q.correctOptionIndices) && q.correctOptionIndices.length > 0
                          ? q.correctOptionIndices
                          : [q.correctOptionIndex || 0],
                      });
                    } else {
                      updateQuestion(qi, { format: nextFmt });
                    }
                  }}
                >
                  <option value="multiple_choice">Multiple Choice</option>
                  <option value="scenario">Scenario</option>
                  <option value="true_false">True / False</option>
                  <option value="multi_select">Multi-Select</option>
                </select>
                <input
                  type="text"
                  className="form-input"
                  aria-label={`Question ${qi + 1} topic`}
                  placeholder="Topic (e.g. hydration, spf)"
                  value={q.topic || ''}
                  onChange={(e) => updateQuestion(qi, { topic: e.target.value })}
                />
                <select
                  className="form-select"
                  aria-label={`Question ${qi + 1} difficulty`}
                  value={q.difficulty || 'beginner'}
                  onChange={(e) => updateQuestion(qi, { difficulty: e.target.value })}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
                <select
                  className="form-select"
                  aria-label={`Question ${qi + 1} recommended lesson`}
                  value={q.recommendedLessonCode || ''}
                  onChange={(e) => updateQuestion(qi, { recommendedLessonCode: e.target.value || null })}
                >
                  <option value="">Revision lesson link (optional)</option>
                  {courseLessons.map((l) => (
                    <option key={l.lessonCode} value={l.lessonCode}>{l.title}</option>
                  ))}
                </select>
              </div>

              <textarea
                className="form-input"
                rows={2}
                aria-label={`Question ${qi + 1} prompt`}
                placeholder="Question prompt"
                value={q.prompt || ''}
                onChange={(e) => updateQuestion(qi, { prompt: e.target.value })}
              />

              <div style={{ display: 'grid', gap: '0.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="form-label" style={{ margin: 0 }}>
                    Options ({isMulti ? 'check all correct' : 'select single correct'})
                  </span>
                  {options.length < 6 && q.format !== 'true_false' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => updateQuestion(qi, { options: [...options, ''] })}
                    >
                      + Add Option
                    </button>
                  )}
                </div>
                {options.map((opt, oi) => {
                  const checked = isMulti
                    ? (q.correctOptionIndices || []).includes(oi)
                    : Number(q.correctOptionIndex) === oi;
                  return (
                    <div key={oi} style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                      <input
                        type={isMulti ? 'checkbox' : 'radio'}
                        name={`cms-q-${qi}-correct`}
                        aria-label={`Mark option ${oi + 1} correct for question ${qi + 1}`}
                        checked={checked}
                        onChange={() => {
                          if (isMulti) {
                            const curr = Array.isArray(q.correctOptionIndices) ? q.correctOptionIndices : [];
                            const next = curr.includes(oi)
                              ? curr.filter((x) => x !== oi)
                              : [...curr, oi].sort((a, b) => a - b);
                            updateQuestion(qi, { correctOptionIndices: next, correctOptionIndex: next[0] ?? 0 });
                          } else {
                            updateQuestion(qi, { correctOptionIndex: oi });
                          }
                        }}
                      />
                      <input
                        type="text"
                        className="form-input"
                        placeholder={`Option ${oi + 1}`}
                        value={opt}
                        onChange={(e) => {
                          const next = [...options];
                          next[oi] = e.target.value;
                          updateQuestion(qi, { options: next });
                        }}
                      />
                      {options.length > 2 && q.format !== 'true_false' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            const nextOpts = options.filter((_, idx) => idx !== oi);
                            updateQuestion(qi, {
                              options: nextOpts,
                              correctOptionIndex: Math.min(Number(q.correctOptionIndex) || 0, nextOpts.length - 1),
                              ...(isMulti
                                ? {
                                    correctOptionIndices: (q.correctOptionIndices || [])
                                      .filter((idx) => idx !== oi)
                                      .map((idx) => (idx > oi ? idx - 1 : idx)),
                                  }
                                : {}),
                            });
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="rh-form-grid">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Correct-answer explanation"
                  value={q.explanation || ''}
                  onChange={(e) => updateQuestion(qi, { explanation: e.target.value })}
                />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Incorrect-answer explanation"
                  value={q.incorrectExplanation || ''}
                  onChange={(e) => updateQuestion(qi, { incorrectExplanation: e.target.value })}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="rh-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() =>
            onChangeQuiz({
              ...quiz,
              questions: [
                ...questions,
                {
                  id: `q${questions.length + 1}-${Date.now().toString().slice(-3)}`,
                  format: 'multiple_choice',
                  topic: quiz.category || 'general',
                  difficulty: quiz.difficulty || 'beginner',
                  prompt: '',
                  options: ['', ''],
                  correctOptionIndex: 0,
                  explanation: '',
                  incorrectExplanation: '',
                },
              ],
            })
          }
        >
          + Add Question
        </button>
        <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
          {saving ? 'Saving Quiz…' : 'Save Complete Quiz'}
        </button>
      </div>
    </form>
  );
}
