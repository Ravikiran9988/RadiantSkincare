import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  archiveCmsCollection,
  bulkUpdateCmsContentStatus,
  getCmsOperationsOverview,
  listCmsCollections,
  saveCmsCollection,
} from '../../services/api.js';

export function AdminCollectionsPanel() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [bulkIds, setBulkIds] = useState('');
  const [bulkStatus, setBulkStatus] = useState('review_needed');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await listCmsCollections();
      setCollections(Array.isArray(data?.items) ? data.items : []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to load editorial collections.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing?.collectionId || !editing?.title) return;
    setBusy(true);
    try {
      const contentIds = String(editing.contentIdsRaw || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await saveCmsCollection(
        {
          collectionId: editing.collectionId,
          title: editing.title,
          description: editing.description || '',
          domain: editing.domain || 'self_care',
          badge: editing.badge || 'Curated',
          status: editing.status || 'published',
          contentIds,
        },
        editing.isExisting ? editing.collectionId : null
      );
      toast.success('Editorial collection saved.');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save editorial collection.');
    } finally {
      setBusy(false);
    }
  };

  const handleBulkModeration = async (e) => {
    e.preventDefault();
    const contentIds = bulkIds.split(',').map((s) => s.trim()).filter(Boolean);
    if (contentIds.length === 0) {
      toast.info('Enter at least one contentId separated by commas.');
      return;
    }
    setBusy(true);
    try {
      const { data } = await bulkUpdateCmsContentStatus({ contentIds, publicationStatus: bulkStatus });
      toast.success(`Updated ${data?.updatedCount || 0} item(s). Skipped ${data?.skipped?.length || 0}.`);
      setBulkIds('');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Bulk moderation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rh-stack">
      <section className="rh-panel">
        <div className="rh-header">
          <div>
            <h2 style={{ margin: 0 }}>Editorial Collections ({collections.length})</h2>
            <p className="rh-muted" style={{ margin: '0.2rem 0 0' }}>
              Manage DB-backed Discover collections (overrides curated seeds and refreshes cache automatically).
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              setEditing({
                collectionId: '',
                title: '',
                description: '',
                domain: 'self_care',
                badge: 'Curated',
                status: 'draft',
                contentIdsRaw: '',
                isExisting: false,
              })
            }
          >
            + New Collection
          </button>
        </div>

        {editing && (
          <form onSubmit={handleSave} className="rh-card" style={{ marginBottom: '1rem', display: 'grid', gap: '0.65rem' }}>
            <h3 style={{ margin: 0 }}>{editing.isExisting ? `Edit ${editing.collectionId}` : 'Create Editorial Collection'}</h3>
            <div className="rh-form-grid">
              <input
                type="text"
                className="form-input"
                aria-label="Collection ID slug"
                placeholder="Collection ID (slug)"
                required
                disabled={editing.isExisting}
                value={editing.collectionId}
                onChange={(e) => setEditing((p) => ({ ...p, collectionId: e.target.value }))}
              />
              <input
                type="text"
                className="form-input"
                aria-label="Collection title"
                placeholder="Title"
                required
                value={editing.title}
                onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))}
              />
              <input
                type="text"
                className="form-input"
                aria-label="Collection badge label"
                placeholder="Badge label"
                value={editing.badge}
                onChange={(e) => setEditing((p) => ({ ...p, badge: e.target.value }))}
              />
              <select
                className="form-select"
                aria-label="Collection domain"
                value={editing.domain}
                onChange={(e) => setEditing((p) => ({ ...p, domain: e.target.value }))}
              >
                <option value="skincare">skincare</option>
                <option value="haircare">haircare</option>
                <option value="ingredients">ingredients</option>
                <option value="self_care">self_care</option>
              </select>
              <select
                className="form-select"
                aria-label="Collection publication status"
                value={editing.status}
                onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="published">published</option>
                <option value="draft">draft</option>
                <option value="archived">archived</option>
              </select>
            </div>
            <textarea
              className="form-input"
              aria-label="Collection description"
              rows={2}
              placeholder="Collection description"
              value={editing.description}
              onChange={(e) => setEditing((p) => ({ ...p, description: e.target.value }))}
            />
            <textarea
              className="form-input"
              aria-label="Collection content IDs"
              rows={2}
              placeholder="Comma-separated contentIds (e.g., tip-sk-gentle-cleanse, tip-sk-sunscreen-habit)"
              value={editing.contentIdsRaw}
              onChange={(e) => setEditing((p) => ({ ...p, contentIdsRaw: e.target.value }))}
            />
            <div className="rh-actions">
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>Save Collection</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="rh-muted">Loading collections…</p>
        ) : (
          <div className="rh-stack">
            {collections.length === 0 ? <p className="rh-muted">No editorial collections found.</p> : collections.map((col) => (
              <div key={col.collectionId} className="rh-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
                <div>
                  <strong>{col.title}</strong>{' '}
                  <span className="rh-badge rh-badge--muted">{col.status}</span>{' '}
                  <span className="rh-badge rh-badge--info">{col.badge}</span>
                  <div className="rh-muted" style={{ fontSize: '0.84rem' }}>
                    {col.collectionId} · {col.domain} · {col.contentIds?.length || 0} item(s) · {col.sourceSystem}
                  </div>
                </div>
                <div className="rh-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      setEditing({
                        ...col,
                        contentIdsRaw: (col.contentIds || []).join(', '),
                        isExisting: true,
                      })
                    }
                  >
                    Edit
                  </button>
                  {col.status !== 'archived' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={busy}
                      onClick={async () => {
                        try {
                          await archiveCmsCollection(col.collectionId);
                          toast.success('Collection archived.');
                          load();
                        } catch (err) {
                          toast.error(err?.response?.data?.message || 'Archive failed.');
                        }
                      }}
                    >
                      Archive
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rh-panel">
        <h3 style={{ marginTop: 0 }}>Bulk Content Moderation</h3>
        <p className="rh-muted" style={{ fontSize: '0.86rem' }}>
          Apply an allowlisted editorial status transition to up to 50 DB-managed CMS items (every change is versioned and audited).
        </p>
        <form onSubmit={handleBulkModeration} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          <input
            type="text"
            className="form-input"
            style={{ flex: 1, minWidth: '240px' }}
            placeholder="Comma-separated contentIds"
            value={bulkIds}
            onChange={(e) => setBulkIds(e.target.value)}
          />
          <select className="form-select" style={{ width: '170px' }} value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value)}>
            <option value="draft">draft</option>
            <option value="review_needed">review_needed</option>
            <option value="published">published</option>
            <option value="archived">archived</option>
          </select>
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>Apply Bulk Status</button>
        </form>
      </section>
    </div>
  );
}

export function AdminOperationsHealthPanel() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getCmsOperationsOverview();
      setData(res.data || null);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load operational health overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <section className="rh-panel"><p className="rh-muted">Loading operational &amp; RAG health…</p></section>;
  if (error) return <section className="rh-panel"><div className="rh-notice rh-notice--error">{error} <button type="button" className="btn btn-secondary btn-sm" onClick={load}>Retry</button></div></section>;
  if (!data) return null;

  return (
    <section className="rh-panel" style={{ marginTop: '1rem', display: 'grid', gap: '1rem' }}>
      <div className="rh-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 style={{ margin: 0 }}>Operations, RAG Quality &amp; AI Health</h2>
          <p className="rh-muted" style={{ margin: '0.2rem 0 0' }}>
            Live non-secret readiness indicators, reference freshness checks, and aggregate feedback counts.
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={load}>Refresh</button>
      </div>

      <div className="rh-stats">
        <div className="rh-stat"><div className="rh-stat-val">{data.database?.healthy ? `OK (${data.database.latencyMs ?? 0}ms)` : 'Down'}</div><div className="rh-stat-label">PostgreSQL Ping</div></div>
        <div className="rh-stat"><div className="rh-stat-val">{data.rag?.codeCorpusRecords ?? 0} / {data.database?.ragRecords ?? '—'} · {data.rag?.codeCorpusChunks ?? 0} / {data.database?.ragChunks ?? '—'}</div><div className="rh-stat-label">RAG records/chunks: code vs Neon</div></div>
        <div className="rh-stat"><div className="rh-stat-val">{data.database?.contentItems ?? '—'}</div><div className="rh-stat-label">CMS ContentItems</div></div>
        <div className="rh-stat"><div className="rh-stat-val">{data.database?.pgvectorInstalled ? 'Enabled' : 'Absent'}</div><div className="rh-stat-label">pgvector</div></div>
        <div className="rh-stat"><div className="rh-stat-val">{data.referenceAudit?.staleContentCount ?? 0}</div><div className="rh-stat-label">Stale Content (&gt;180d)</div></div>
        <div className="rh-stat"><div className="rh-stat-val">{data.assistantFeedback?.total ?? 0}</div><div className="rh-stat-label">Assistant Feedback</div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.85rem' }}>
        <div className="rh-card">
          <h3 style={{ marginTop: 0 }}>AI Providers &amp; Models (Non-Secret)</h3>
          <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.75 }}>
            <li>Groq LLM: <strong>{data.aiProviders?.groqConfigured ? 'Configured' : 'Not configured'}</strong></li>
            <li>Hugging Face Token: <strong>{data.aiProviders?.hfConfigured ? 'Configured' : 'Not configured'}</strong></li>
            <li>Email (Resend/SMTP): <strong>{data.aiProviders?.emailConfigured ? 'Configured' : 'Not configured'}</strong></li>
            <li>OpenWeather API: <strong>{data.aiProviders?.weatherConfigured ? 'Configured' : 'Not configured'}</strong></li>
            <li>Hair Vision Model: <strong>{data.aiProviders?.hairVisionModelConnected ? 'Connected' : 'None (manual fallback)'}</strong></li>
            <li>Streaming: <strong>{data.aiProviders?.streamingSupported ? 'Enabled' : 'Disabled'}</strong></li>
            <li>Recent AI Failure Audits: <strong>{data.aiProviders?.recentFailedEvents ?? 0}</strong></li>
          </ul>
        </div>

        <div className="rh-card">
          <h3 style={{ marginTop: 0 }}>RAG Evaluation &amp; Feedback</h3>
          <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.75 }}>
            <li>Latest ingestion job: <strong>{data.database?.latestIngestionJob?.status || 'Not found'}</strong>{data.database?.latestIngestionJob?.completedAt ? ` · ${new Date(data.database.latestIngestionJob.completedAt).toLocaleString()}` : ''}</li>
            <li>Corpus synchronized: <strong>{data.rag?.liveSynced ? 'Yes' : 'No'}</strong></li>
            <li>Domain Accuracy: <strong>{data.rag?.evalSummary?.domainAccuracy || '—'}</strong></li>
            <li>Source Recall@6: <strong>{data.rag?.evalSummary?.sourceRecallAt6 || '—'}</strong></li>
            <li>Missing-Knowledge Honesty: <strong>{data.rag?.evalSummary?.missingKnowledgeHonesty || '—'}</strong></li>
            <li>Safety Compliance: <strong>{data.rag?.evalSummary?.safetyCompliance || '—'}</strong></li>
            <li>Citations Correctness: <strong>{data.rag?.evalSummary?.citationCorrectness || '—'}</strong></li>
            <li>Feedback: <strong>{data.assistantFeedback?.helpful ?? 0}</strong> helpful · <strong>{data.assistantFeedback?.inaccurate ?? 0}</strong> inaccurate · <strong>{data.assistantFeedback?.unsafe ?? 0}</strong> unsafe</li>
            <li>Non-HTTPS Ingredient Sources: <strong>{data.referenceAudit?.nonHttpsIngredientSources ?? 0}</strong></li>
            <li>Image Retention Days: <strong>{data.database?.imageRetentionDays ?? 0}</strong></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
