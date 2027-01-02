import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import ActionDialogModal from '../components/ui/ActionDialogModal.jsx';
import Modal from '../components/Modal.jsx';
import { flattenTodayRoutines } from '../utils/routineSchedule.js';
import {
  clearAnalysisHistory,
  deleteHistoryItem,
  exportAnalysisHistory,
  fetchDashboardData,
  getRoutineToday,
  getSkincarePlan,
  listPersonalGoals,
} from '../services/api.js';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';

function buildAssessmentSummaryText(item) {
  return [
    'RadiantSkincare — Personal Skin Screening Summary (Non-Diagnostic)',
    `Date: ${item?.date ? new Date(item.date).toLocaleString() : 'Not recorded'}`,
    `Observed Result: ${item?.result || 'Skin Screening'}`,
    item?.skinType ? `Skin Type Pattern: ${item.skinType}` : null,
    item?.skinIssues ? `Notes / Focus: ${item.skinIssues}` : null,
    typeof item?.confidence === 'number' ? `Model Confidence: ${item.confidence}% (not a medical measure)` : null,
    item?.source ? `Source: ${item.source}` : null,
    '',
    'Disclaimer: Educational cosmetic screening only — not medical advice or diagnosis.',
  ].filter(Boolean).join('\n');
}

function downloadTextFile(text, filename, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const SKIN_TOOLS = [
  { to: '/skincare-plan', icon: 'sparkle', title: 'AM/PM Skincare Plan', desc: 'Review morning and evening care suggestions.' },
  { to: '/routines', icon: 'checkCircle', title: 'Routine Studio', desc: 'Build tracked routines and daily checklists.' },
  { to: '/products', icon: 'bottle', title: 'Products Dashboard', desc: 'Browse 234+ skincare & essential formulation references.' },
  { to: '/ingredients', icon: 'shield', title: 'Ingredients Guide', desc: 'Check cosmetic functions and cautions.' },
  { to: '/journal', icon: 'chart', title: 'Skin Journal', desc: 'Log private observations and check-ins.' },
  { to: '/progress', icon: 'calendar', title: 'Skin Progress', desc: 'Review recorded history and goals.' },
];

function SkinDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [todayItems, setTodayItems] = useState([]);
  const [plan, setPlan] = useState(null);
  const [skinGoals, setSkinGoals] = useState([]);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [historyBusy, setHistoryBusy] = useState(false);

  const loadWorkspace = useCallback(() => {
    setLoading(true);
    setError('');
    return Promise.allSettled([
      fetchDashboardData(),
      getSkincarePlan(),
      getRoutineToday(),
      listPersonalGoals(),
    ])
      .then(([dashRes, planRes, todayRes, goalsRes]) => {
        if (dashRes.status === 'fulfilled') {
          setHistory(
            Array.isArray(dashRes.value?.data?.analysisHistory)
              ? dashRes.value.data.analysisHistory
              : []
          );
        }
        if (planRes.status === 'fulfilled' && planRes.value?.data?.plan) {
          setPlan(planRes.value.data.plan);
        }
        if (todayRes.status === 'fulfilled') {
          setTodayItems(
            flattenTodayRoutines(todayRes.value?.data).filter(
              (i) => i.routineType === 'skincare' || i.routineType === 'custom'
            )
          );
        }
        if (goalsRes.status === 'fulfilled') {
          const allGoals = Array.isArray(goalsRes.value?.data?.items) ? goalsRes.value.data.items : [];
          setSkinGoals(allGoals.filter((g) => !g.category || g.category === 'skincare'));
        }
        if (dashRes.status === 'rejected' && planRes.status === 'rejected') {
          setError('Could not load your Skin Care workspace right now.');
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleDeleteEntry = async () => {
    const entryId = deleteTarget?._id || deleteTarget?.id;
    if (!entryId) return;
    setHistoryBusy(true);
    try {
      const { data } = await deleteHistoryItem(entryId);
      setHistory(Array.isArray(data?.analysisHistory) ? data.analysisHistory : history.filter((h) => (h._id || h.id) !== entryId));
      if (selectedEntry && (selectedEntry._id || selectedEntry.id) === entryId) setSelectedEntry(null);
      setDeleteTarget(null);
      toast.success('Screening record deleted.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to delete screening record.');
    } finally {
      setHistoryBusy(false);
    }
  };

  const handleClearHistory = async () => {
    setHistoryBusy(true);
    try {
      await clearAnalysisHistory();
      setHistory([]);
      setSelectedEntry(null);
      setClearConfirmOpen(false);
      toast.success('Assessment history cleared.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to clear assessment history.');
    } finally {
      setHistoryBusy(false);
    }
  };

  const handleExportBulk = async (format) => {
    try {
      const res = await exportAnalysisHistory(format);
      downloadTextFile(
        res.data,
        `radiant-skincare-history.${format}`,
        format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json;charset=utf-8'
      );
      toast.success(`Exported screening history (${format.toUpperCase()}).`);
    } catch {
      toast.error('Unable to export screening history right now.');
    }
  };

  const handleCopySummary = async (item) => {
    try {
      await navigator.clipboard.writeText(buildAssessmentSummaryText(item));
      toast.success('Assessment summary copied.');
    } catch {
      toast.error('Could not copy automatically — use Download TXT instead.');
    }
  };

  const latest = history[0] || null;
  const doneToday = todayItems.filter((item) => item?.completed).length;

  return (
    <div className="dashboard-page dashboard-page--compact-workspaces">
      <div className="dashboard-container" style={{ display: 'grid', gap: '1.5rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Skin Care Dashboard' },
          ]}
        />

        {/* 1. Welcome Hero */}
        <header className="workspace-hero-card workspace-hero-card--skin">
          <div style={{ maxWidth: '620px' }}>
            <span className="eyebrow" style={{ marginBottom: '0.5rem', display: 'inline-flex' }}>
              <BrandSparkle size={13} /> Skin Care Workspace · Glow with AI
            </span>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.65rem, 3vw, 2.2rem)' }}>
              Your Skin, Your Care
            </h1>
            <p style={{ margin: 0, color: 'var(--color-body)' }}>
              Understand your skin, explore your skin type, and build a calm care routine that fits your preferences.
            </p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/skincare-plan" className="btn btn-secondary btn-sm">
              My Skincare Plan
            </Link>
            <Link to="/routines" className="btn btn-secondary btn-sm">
              Routine Studio
            </Link>
          </div>
        </header>

        {error && (
          <div className="alert alert-error" role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span>{error}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadWorkspace}>
              Retry
            </button>
          </div>
        )}

        {/* 2. Discover Your Skin Type — Immediately Below Welcome Hero */}
        <section className="card" aria-labelledby="skin-detection-title">
          <div style={{ marginBottom: '1rem' }}>
            <h2 id="skin-detection-title" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Discover Your Skin Type
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Choose how you&apos;d like to understand your skin. Sensitivity is tracked separately from skin type.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '1rem',
            }}
          >
            <article className="quick-start-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Icon name="scan" size={16} /> AI Skin Assessment
                </strong>
                <span className="rh-badge">Image-based</span>
              </div>
              <span style={{ flexGrow: 1 }}>
                Upload a clear facial photograph with explicit consent to assess supported visible characteristics
                (shine, texture, redness, pores, tone). Non-diagnostic educational screening.
              </span>
              <Link to="/skin/assessment/ai" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
                Start AI Assessment →
              </Link>
            </article>

            <article className="quick-start-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Icon name="clipboard" size={16} /> Manual Skin Assessment
                </strong>
                <span className="rh-badge">No photo required</span>
              </div>
              <span style={{ flexGrow: 1 }}>
                Follow the guided Wash-and-Wait test, facial-area observations, optional Blotting Paper check,
                questionnaire, and separate sensitivity assessment.
              </span>
              <Link to="/skin/assessment/manual" className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
                Start Manual Assessment →
              </Link>
            </article>
          </div>
        </section>

        {/* 3. My Skin Profile & Status */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '1rem',
          }}
          aria-label="My Skin Profile and care status"
        >
          <div className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>My Skin Profile</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.9rem' }}>
              {loading
                ? 'Loading…'
                : latest
                  ? `${latest.result || 'Confirmed'}${latest.skinType ? ` · ${latest.skinType}` : ''}`
                  : 'Not assessed yet.'}
            </span>
            <Link to="/skin/assessment/manual" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Update Assessment →
            </Link>
          </div>

          <div className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>Skin Goals</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.9rem' }}>
              {loading
                ? 'Loading…'
                : skinGoals.length > 0
                  ? `${skinGoals.length} active skin goal(s).`
                  : 'No skin goals added yet.'}
            </span>
            <Link to="/journal?tab=goals" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Manage goals →
            </Link>
          </div>

          <div className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>Today&apos;s Skincare</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.9rem' }}>
              {loading
                ? 'Loading…'
                : todayItems.length > 0
                  ? `${doneToday} of ${todayItems.length} scheduled step(s) done.`
                  : 'No routines scheduled yet.'}
            </span>
            <Link to="/routines" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              Open Routine Studio →
            </Link>
          </div>

          <div className="card" style={{ display: 'grid', gap: '0.4rem' }}>
            <strong style={{ color: 'var(--color-heading)' }}>AM/PM Skincare Plan</strong>
            <span style={{ color: 'var(--color-body)', fontSize: '0.9rem' }}>
              {loading ? 'Loading…' : plan ? 'Saved plan ready to review.' : 'No saved plan yet.'}
            </span>
            <Link to="/skincare-plan" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
              {plan ? 'Open Skincare Plan →' : 'Create plan →'}
            </Link>
          </div>
        </section>

        {/* 4. Your Skin Care Tools (3x2) */}
        <section className="card" aria-labelledby="skin-tools-grid-title">
          <div style={{ marginBottom: '1rem' }}>
            <h2 id="skin-tools-grid-title" className="card-title" style={{ marginBottom: '0.25rem' }}>
              Your Skin Care Tools
            </h2>
            <p className="card-subtitle" style={{ margin: 0 }}>
              Explore plans, routines, products, ingredients, journal, and progress.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '0.9rem',
            }}
          >
            {SKIN_TOOLS.map((tool) => (
              <Link
                key={tool.to}
                to={tool.to}
                className="quick-start-card"
                style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', textDecoration: 'none' }}
              >
                <strong style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Icon name={tool.icon} size={16} /> {tool.title}
                </strong>
                <span style={{ fontSize: '0.86rem', flexGrow: 1 }}>{tool.desc}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Screening History (RS-023 individual summary + RS-024 delete/clear + bulk export) */}
        <section className="card" aria-labelledby="skin-history-title" style={{ display: 'grid', gap: '0.85rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
            <h2 id="skin-history-title" className="card-title" style={{ margin: 0 }}>
              Your Screening History ({history.length})
            </h2>
            {history.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleExportBulk('json')}>
                  Export JSON
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleExportBulk('csv')}>
                  Export CSV
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setClearConfirmOpen(true)} disabled={historyBusy}>
                  Clear All
                </button>
              </div>
            )}
          </div>
          {history.length === 0 ? (
            <p className="card-subtitle" style={{ margin: 0 }}>
              No past assessments yet. Choose either <strong>AI Skin Assessment</strong> or{' '}
              <strong>Manual Skin Assessment</strong> above to get started.
            </p>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.65rem' }}>
              {history.map((item, idx) => {
                const entryId = item._id || item.id;
                return (
                  <li key={entryId || idx} className="ui-subtile" style={{ padding: '0.8rem 0.95rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                    <div style={{ minWidth: '200px', flex: 1 }}>
                      <strong>{item.result || 'Skin Screening'}</strong>
                      {item.skinType ? ` · ${item.skinType}` : ''}
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>
                        {item.date ? new Date(item.date).toLocaleString() : 'Date unavailable'}
                        {typeof item.confidence === 'number' ? ` · Confidence: ${item.confidence}%` : ''}
                        {item.source ? ` · Source: ${item.source}` : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedEntry(item)}>
                        Details
                      </button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleCopySummary(item)}>
                        Copy
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => downloadTextFile(buildAssessmentSummaryText(item), `skin-assessment-${entryId || idx}.txt`)}
                      >
                        Download
                      </button>
                      {entryId && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setDeleteTarget(item)}
                          disabled={historyBusy}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <Modal
        isOpen={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        title="Assessment Result Summary"
      >
        {selectedEntry && (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0, background: 'var(--color-surface-subtle)', padding: '0.9rem', borderRadius: '10px', fontSize: '0.88rem' }}>
              {buildAssessmentSummaryText(selectedEntry)}
            </pre>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleCopySummary(selectedEntry)}>
                Copy Summary
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => downloadTextFile(buildAssessmentSummaryText(selectedEntry), `skin-assessment-${selectedEntry._id || selectedEntry.id || 'summary'}.txt`)}
              >
                Download TXT
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ActionDialogModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        mode="confirm"
        title="Delete assessment record?"
        message="This permanently removes this screening record from your account history."
        confirmLabel="Delete"
        danger
        busy={historyBusy}
        onConfirm={handleDeleteEntry}
      />

      <ActionDialogModal
        isOpen={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        mode="confirm"
        title="Clear all screening history?"
        message="This permanently removes all saved skin screening history entries from your account. Export a copy first if you want to keep one."
        confirmLabel="Clear All"
        danger
        busy={historyBusy}
        onConfirm={handleClearHistory}
      />
    </div>
  );
}

export default SkinDashboard;
