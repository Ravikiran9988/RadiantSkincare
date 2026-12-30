import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  createCmsContent,
  exportAuditCsv,
  exportPlatformAnalyticsCsv,
  getPlatformAnalytics,
  getPlatformSettings,
  listCmsAchievements,
  listCmsContent,
  listCmsIngredients,
  listCmsProducts,
  queryAuditExplorer,
  savePlatformSettings,
  updateCmsContentStatus,
} from '../../services/api.js';

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function CmsManagementPanel({ mode = 'content', canManageSettings = false }) {
  const [content, setContent] = useState([]);
  const [products, setProducts] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [auditItems, setAuditItems] = useState([]);
  const [auditFilter, setAuditFilter] = useState({ result: '', actorRole: '' });
  const [settings, setSettings] = useState(null);

  const [draft, setDraft] = useState({ contentId: '', title: '', summary: '', body: '', domain: 'skincare', category: 'Beginner guides' });

  const loadMode = useCallback(async () => {
    try {
      if (mode === 'content') {
        const { data } = await listCmsContent();
        setContent(data?.items || []);
      } else if (mode === 'products') {
        const { data } = await listCmsProducts();
        setProducts(data?.items || []);
      } else if (mode === 'ingredients') {
        const { data } = await listCmsIngredients();
        setIngredients(data?.items || []);
      } else if (mode === 'achievements') {
        const { data } = await listCmsAchievements();
        setAchievements(data?.items || []);
      } else if (mode === 'analytics') {
        const { data } = await getPlatformAnalytics();
        setAnalytics(data?.analytics || null);
      } else if (mode === 'audit') {
        const params = {};
        if (auditFilter.result) params.result = auditFilter.result;
        if (auditFilter.actorRole) params.actorRole = auditFilter.actorRole;
        const { data } = await queryAuditExplorer(params);
        setAuditItems(data?.items || []);
      } else if (mode === 'settings' && canManageSettings) {
        const { data } = await getPlatformSettings();
        setSettings(data?.settings || null);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || `Unable to load ${mode}.`);
    }
  }, [mode, auditFilter, canManageSettings]);

  useEffect(() => {
    loadMode();
  }, [loadMode]);

  if (mode === 'content') {
    return (
      <div className="rh-stack">
        <section className="rh-panel">
          <h2 style={{ marginTop: 0 }}>Create Content Draft</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createCmsContent(draft);
                toast.success('Draft created.');
                setDraft({ contentId: '', title: '', summary: '', body: '', domain: 'skincare', category: 'Beginner guides' });
                loadMode();
              } catch (err) {
                toast.error(err.response?.data?.message || 'Could not create draft.');
              }
            }}
          >
            <div className="rh-form-grid">
              <input type="text" className="form-input" placeholder="content-id (slug)" required value={draft.contentId} onChange={(e) => setDraft((p) => ({ ...p, contentId: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Title" required value={draft.title} onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))} />
              <select className="form-select" value={draft.domain} onChange={(e) => setDraft((p) => ({ ...p, domain: e.target.value }))}>
                <option value="skincare">Skincare</option>
                <option value="haircare">Haircare</option>
                <option value="ingredients">Ingredients</option>
                <option value="self_care">Self-care</option>
              </select>
            </div>
            <input type="text" className="form-input" style={{ marginBottom: '0.6rem' }} placeholder="Short summary" required value={draft.summary} onChange={(e) => setDraft((p) => ({ ...p, summary: e.target.value }))} />
            <textarea className="form-input" style={{ marginBottom: '0.6rem' }} rows={3} placeholder="Plain editorial content (scripts/HTML tags are stripped server-side)" required value={draft.body} onChange={(e) => setDraft((p) => ({ ...p, body: e.target.value }))} />
            <button type="submit" className="btn btn-primary btn-sm">Save Draft</button>
          </form>
        </section>

        <section className="rh-panel">
          <h2 style={{ marginTop: 0 }}>Managed CMS Content ({content.length})</h2>
          {content.length === 0 ? (
            <p className="rh-muted">No DB-managed CMS drafts yet. Curated published guides remain active on /discover.</p>
          ) : (
            <div className="rh-stack">
              {content.map((item) => (
                <div key={item.contentId} className="rh-step-row">
                  <div>
                    <strong>{item.title}</strong> ({item.contentId})
                    <div className="rh-muted">{item.domain} · {item.category} · {item.reviewStatus}</div>
                  </div>
                  <div className="rh-actions">
                    <span className={`rh-badge ${item.publicationStatus === 'published' ? 'rh-badge--success' : 'rh-badge--warning'}`}>{item.publicationStatus}</span>
                    {item.publicationStatus !== 'published' && (
                      <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await updateCmsContentStatus(item.contentId, 'published', 'Approved via CMS'); loadMode(); }}>Publish</button>
                    )}
                    {item.publicationStatus === 'published' && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={async () => { await updateCmsContentStatus(item.contentId, 'draft', 'Unpublished'); loadMode(); }}>Unpublish</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  if (mode === 'products') {
    return (
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>DB-Managed Product Records ({products.length})</h2>
        <p className="rh-muted">Zero fabricated retail products are seeded. Formulation references remain active in the unified catalog.</p>
        <div className="rh-stack">
          {products.map((p) => (
            <div key={p.productId} className="rh-step-row">
              <div><strong>{p.productName}</strong> ({p.productId}) · <span className="rh-muted">{p.domain} · {p.category}</span></div>
              <span className="rh-badge rh-badge--info">{p.verificationStatus}</span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (mode === 'ingredients') {
    return (
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>DB-Managed Ingredient Records ({ingredients.length})</h2>
        <p className="rh-muted">Extends Task 05 curated 52-ingredient KB with evidence-aware review metadata.</p>
        <div className="rh-stack">
          {ingredients.map((i) => (
            <div key={i.id} className="rh-step-row">
              <div><strong>{i.name}</strong> ({i.category})</div>
              <span className="rh-badge rh-badge--purple">{i.evidenceLevel}</span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (mode === 'achievements') {
    return (
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Achievement Definitions (Read-Only)</h2>
        <p className="rh-muted">Triggers remain strictly server-controlled so achievements can never be forged or manually awarded.</p>
        <div className="rh-grid">
          {achievements.map((a) => (
            <article key={a.achievementId} className="rh-card">
              <strong>{a.title}</strong>
              <span className="rh-muted">{a.criteriaText}</span>
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (mode === 'analytics' && analytics) {
    return (
      <section className="rh-panel">
        <div className="rh-header">
          <div>
            <h2 style={{ margin: 0 }}>Aggregate Platform Analytics</h2>
            <p className="rh-muted">{analytics.privacyNote}</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={async () => {
              try {
                const { data } = await exportPlatformAnalyticsCsv();
                triggerDownload(data, 'radiantskincare-analytics.csv');
              } catch (err) {
                toast.error(err.response?.data?.message || 'Export not permitted.');
              }
            }}
          >
            Export CSV
          </button>
        </div>
        <div className="rh-stats">
          <div className="rh-stat"><div className="rh-stat-val">{analytics.users.totalRegistered}</div><div className="rh-stat-label">Registered Users</div></div>
          <div className="rh-stat"><div className="rh-stat-val">{analytics.features.trackedRoutines}</div><div className="rh-stat-label">Tracked Routines</div></div>
          <div className="rh-stat"><div className="rh-stat-val">{analytics.features.journalEntries}</div><div className="rh-stat-label">Journal Entries</div></div>
          <div className="rh-stat"><div className="rh-stat-val">{analytics.features.challengeParticipations}</div><div className="rh-stat-label">Challenge Joins</div></div>
          <div className="rh-stat"><div className="rh-stat-val">{analytics.products.activeUnifiedCatalog}</div><div className="rh-stat-label">Active Catalog Items</div></div>
          <div className="rh-stat"><div className="rh-stat-val">{analytics.content.curatedPublished}</div><div className="rh-stat-label">Published Guides</div></div>
        </div>
      </section>
    );
  }

  if (mode === 'audit') {
    return (
      <section className="rh-panel">
        <div className="rh-header">
          <h2 style={{ margin: 0 }}>Audit Log Explorer ({auditItems.length})</h2>
          <div className="rh-actions">
            <select className="form-select" style={{ width: '130px' }} value={auditFilter.result} onChange={(e) => setAuditFilter((p) => ({ ...p, result: e.target.value }))}>
              <option value="">All results</option>
              <option value="success">Success</option>
              <option value="denied">Denied</option>
              <option value="failed">Failed</option>
            </select>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                try {
                  const { data } = await exportAuditCsv();
                  triggerDownload(data, 'radiantskincare-audit.csv');
                } catch (err) {
                  toast.error(err.response?.data?.message || 'Audit export not permitted.');
                }
              }}
            >
              Export CSV
            </button>
          </div>
        </div>
        <div className="rh-stack">
          {auditItems.map((ev) => (
            <div key={ev._id || ev.id} className="rh-step-row">
              <div>
                <strong>{ev.eventType}</strong> · <span className="rh-muted">{ev.actorRole}</span>
                <div className="rh-muted">{ev.targetResourceType} {ev.targetResourceId || ''} {ev.reason ? `· ${ev.reason}` : ''}</div>
              </div>
              <span className={`rh-badge ${ev.result === 'success' ? 'rh-badge--success' : 'rh-badge--error'}`}>{ev.result}</span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (mode === 'settings' && canManageSettings && settings) {
    return (
      <section className="rh-panel">
        <h2 style={{ marginTop: 0 }}>Non-Secret Platform Settings</h2>
        <p className="rh-muted">API keys, passwords, and environment secrets cannot be viewed or edited here.</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await savePlatformSettings({
                publicPlatformName: settings.publicPlatformName,
                supportEmail: settings.supportEmail,
                requireContentReview: settings.requireContentReview,
                maintenanceBanner: settings.maintenanceBanner,
                featureFlags: settings.featureFlags,
              });
              toast.success('Platform settings saved and audited.');
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to save settings.');
            }
          }}
        >
          <div className="rh-form-grid">
            <div className="rh-field">
              <label>Platform Name</label>
              <input type="text" className="form-input" value={settings.publicPlatformName || ''} onChange={(e) => setSettings((p) => ({ ...p, publicPlatformName: e.target.value }))} />
            </div>
            <div className="rh-field">
              <label>Support Email</label>
              <input type="email" className="form-input" value={settings.supportEmail || ''} onChange={(e) => setSettings((p) => ({ ...p, supportEmail: e.target.value }))} />
            </div>
          </div>
          <div className="rh-field" style={{ marginBottom: '0.75rem' }}>
            <label>Maintenance Announcement Banner (optional)</label>
            <input type="text" className="form-input" value={settings.maintenanceBanner || ''} onChange={(e) => setSettings((p) => ({ ...p, maintenanceBanner: e.target.value }))} />
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <input type="checkbox" checked={Boolean(settings.requireContentReview)} onChange={(e) => setSettings((p) => ({ ...p, requireContentReview: e.target.checked }))} />
            Require editorial review before publishing content
          </label>
          <div><button type="submit" className="btn btn-primary btn-sm">Save Settings</button></div>
        </form>
      </section>
    );
  }

  return null;
}

export default CmsManagementPanel;
