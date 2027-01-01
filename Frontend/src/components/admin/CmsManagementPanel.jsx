import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  archiveCmsIngredient,
  archiveCmsProduct,
  createCmsChallenge,
  createCmsContent,
  createCmsIngredient,
  createCmsProduct,
  exportAuditCsv,
  exportPlatformAnalyticsCsv,
  getCmsVersions,
  getPlatformAnalytics,
  getPlatformSettings,
  listCmsAchievements,
  listCmsChallenges,
  listCmsContent,
  listCmsIngredients,
  listCmsProducts,
  queryAuditExplorer,
  restoreCmsVersion,
  savePlatformSettings,
  updateCmsChallenge,
  updateCmsChallengeStatus,
  updateCmsContent,
  updateCmsContentStatus,
  updateCmsIngredient,
  updateCmsProduct,
  verifyCmsProduct,
} from '../../services/api.js';
import LearningCmsPanel from './LearningCmsPanel.jsx';
import { AdminCollectionsPanel, AdminOperationsHealthPanel } from './AdminCollectionsAndOpsPanel.jsx';
import Modal from '../Modal.jsx';

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function parseList(raw) {
  return String(raw || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseSourcesJson(raw) {
  const value = String(raw || '').trim();
  if (!value) return [];
  const parsed = JSON.parse(value);
  if (!Array.isArray(parsed)) {
    throw new Error('Source references must be a JSON array.');
  }
  return parsed;
}

function CmsManagementPanel({ mode = 'content', canManageSettings = false }) {
  const [content, setContent] = useState([]);
  const [products, setProducts] = useState([]);
  const [unifiedCount, setUnifiedCount] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [kbCount, setKbCount] = useState(null);
  const [challenges, setChallenges] = useState([]);
  const [curatedChallengeCount, setCuratedChallengeCount] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [auditItems, setAuditItems] = useState([]);
  const [auditFilter, setAuditFilter] = useState({ result: '', actorRole: '' });
  const [settings, setSettings] = useState(null);
  const [providerReadiness, setProviderReadiness] = useState(null);

  // Version history state
  const [versionsTarget, setVersionsTarget] = useState(null);
  const [versions, setVersions] = useState([]);
  const [versionsLoading, setVersionsLoading] = useState(false);

  // Content forms
  const [draft, setDraft] = useState({
    contentId: '',
    title: '',
    summary: '',
    body: '',
    domain: 'skincare',
    category: 'Beginner guides',
    sourceReference: 'General cosmetic education',
  });
  const [editingContent, setEditingContent] = useState(null);

  // Product forms
  const [productDraft, setProductDraft] = useState({
    productId: '',
    productName: '',
    domain: 'skincare',
    category: 'Cleanser',
    subcategory: '',
    formulationType: '',
    texture: 'Cream',
    description: '',
    keyIngredientsText: '',
    skinTypesText: '',
    hairTypesText: '',
    concernsText: '',
    routineTiming: 'AM | PM',
    usageFrequency: '',
    usageInstructions: '',
    precautions: '',
    patchTestGuidance: '',
    dataSource: 'Curated editorial formulation reference',
    brand: '',
    beginnerFriendly: false,
    isEverydayEssential: false,
  });
  const [editingProduct, setEditingProduct] = useState(null);
  const [previewProduct, setPreviewProduct] = useState(null);
  const [lookupProductId, setLookupProductId] = useState('');
  const [refSearchResults, setRefSearchResults] = useState([]);
  const [refSearching, setRefSearching] = useState(false);

  // Ingredient forms
  const [ingDraft, setIngDraft] = useState({
    id: '',
    name: '',
    inciName: '',
    category: 'Hydrating ingredients',
    subcategory: '',
    domain: 'both',
    ingredientType: 'humectant',
    aliasesText: '',
    cosmeticFunctionsText: '',
    simpleExplanation: '',
    technicalDescription: '',
    formulationContext: '',
    usageGuidance: '',
    precautions: '',
    evidenceLevel: 'supported_by_research',
    verificationStatus: 'limited_review',
    sourceReference: 'EU CosIng / CIR reference',
    sourcesJson: '[]',
    relatedIngredientsText: '',
    linkedProductIdsText: '',
  });
  const [editingIng, setEditingIng] = useState(null);
  const [previewIng, setPreviewIng] = useState(null);
  const [lookupIngId, setLookupIngId] = useState('');
  const [ingRefResults, setIngRefResults] = useState([]);
  const [ingRefSearching, setIngRefSearching] = useState(false);

  // Challenge forms
  const [challengeDraft, setChallengeDraft] = useState({
    challengeId: '',
    title: '',
    description: '',
    category: 'skincare',
    durationDays: 7,
    completionCriteria: 'Complete comfort check-ins at your own pace.',
  });
  const [editingChallenge, setEditingChallenge] = useState(null);

  const loadMode = useCallback(async () => {
    try {
      if (mode === 'content') {
        const { data } = await listCmsContent();
        setContent(data?.items || []);
      } else if (mode === 'products') {
        const { data } = await listCmsProducts();
        setProducts(data?.items || []);
        setUnifiedCount(data?.unifiedCatalogCount ?? null);
      } else if (mode === 'ingredients') {
        const { data } = await listCmsIngredients();
        setIngredients(data?.items || []);
        setKbCount(data?.curatedKbCount ?? null);
      } else if (mode === 'challenges') {
        const { data } = await listCmsChallenges();
        setChallenges(data?.items || []);
        setCuratedChallengeCount(data?.curatedCount ?? null);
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
        setProviderReadiness(data?.providerReadiness || null);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || `Unable to load ${mode}.`);
    }
  }, [mode, auditFilter, canManageSettings]);

  useEffect(() => {
    loadMode();
    setVersionsTarget(null);
    setVersions([]);
  }, [loadMode]);

  const openVersionHistory = async (resourceType, resourceId) => {
    setVersionsTarget({ resourceType, resourceId });
    setVersionsLoading(true);
    try {
      const { data } = await getCmsVersions(resourceType, resourceId);
      setVersions(data?.items || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load version history.');
      setVersions([]);
    } finally {
      setVersionsLoading(false);
    }
  };

  const handleRestoreVersion = async (resourceType, resourceId, versionNumber) => {
    try {
      await restoreCmsVersion(resourceType, resourceId, versionNumber);
      toast.success(`Restored ${resourceId} from version v${versionNumber}.`);
      await loadMode();
      await openVersionHistory(resourceType, resourceId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Version restore failed.');
    }
  };

  const renderVersionsPanel = () => {
    if (!versionsTarget) return null;
    return (
      <section className="rh-panel" aria-label="Version history panel">
        <div className="rh-header">
          <div>
            <h3 style={{ margin: 0 }}>
              Version History: {versionsTarget.resourceType} / {versionsTarget.resourceId}
            </h3>
            <p className="rh-muted" style={{ margin: '0.2rem 0 0' }}>
              Restore an earlier saved snapshot; restoration records a new version and audit log entry.
            </p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setVersionsTarget(null)}>
            Close History
          </button>
        </div>
        {versionsLoading ? (
          <p className="rh-muted">Loading snapshots…</p>
        ) : versions.length === 0 ? (
          <p className="rh-muted">No recorded version snapshots for this item yet.</p>
        ) : (
          <div className="rh-stack">
            {versions.map((v) => (
              <div key={`${v.resourceId}-v${v.versionNumber}`} className="rh-step-row">
                <div>
                  <strong>v{v.versionNumber}</strong> · {v.changeSummary || 'Snapshot'}{' '}
                  <span className="rh-badge rh-badge--info">{v.publicationState || 'recorded'}</span>
                  <div className="rh-muted">
                    By {v.editorRole || 'admin'} · {v.createdAt ? new Date(v.createdAt).toLocaleString() : ''}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    handleRestoreVersion(versionsTarget.resourceType, versionsTarget.resourceId, v.versionNumber)
                  }
                >
                  Restore v{v.versionNumber}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  };

  if (mode === 'content') {
    return (
      <div className="rh-stack">
        <section className="rh-panel">
          <h2 style={{ marginTop: 0 }}>{editingContent ? `Edit Content: ${editingContent.contentId}` : 'Create Content Draft'}</h2>
          {editingContent ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await updateCmsContent(editingContent.contentId, {
                    title: editingContent.title,
                    summary: editingContent.summary,
                    body: editingContent.body,
                    category: editingContent.category,
                    sourceReference: editingContent.sourceReference,
                    changeSummary: editingContent.changeSummary || 'Updated via Admin CMS',
                  });
                  toast.success('Content updated and version snapshot recorded.');
                  setEditingContent(null);
                  loadMode();
                } catch (err) {
                  toast.error(err.response?.data?.message || 'Could not update content.');
                }
              }}
            >
              <div className="rh-form-grid">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Title"
                  required
                  value={editingContent.title}
                  onChange={(e) => setEditingContent((p) => ({ ...p, title: e.target.value }))}
                />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Category"
                  value={editingContent.category || ''}
                  onChange={(e) => setEditingContent((p) => ({ ...p, category: e.target.value }))}
                />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Source Reference"
                  value={editingContent.sourceReference || ''}
                  onChange={(e) => setEditingContent((p) => ({ ...p, sourceReference: e.target.value }))}
                />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Change Summary"
                  value={editingContent.changeSummary || ''}
                  onChange={(e) => setEditingContent((p) => ({ ...p, changeSummary: e.target.value }))}
                />
              </div>
              <input
                type="text"
                className="form-input"
                style={{ marginBottom: '0.6rem' }}
                placeholder="Summary"
                required
                value={editingContent.summary}
                onChange={(e) => setEditingContent((p) => ({ ...p, summary: e.target.value }))}
              />
              <textarea
                className="form-input"
                style={{ marginBottom: '0.6rem' }}
                rows={4}
                required
                value={editingContent.body}
                onChange={(e) => setEditingContent((p) => ({ ...p, body: e.target.value }))}
              />
              <div className="rh-actions">
                <button type="submit" className="btn btn-primary btn-sm">Save Changes</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingContent(null)}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await createCmsContent(draft);
                  toast.success('Draft created.');
                  setDraft({
                    contentId: '',
                    title: '',
                    summary: '',
                    body: '',
                    domain: 'skincare',
                    category: 'Beginner guides',
                    sourceReference: 'General cosmetic education',
                  });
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
                <input type="text" className="form-input" placeholder="Category" value={draft.category} onChange={(e) => setDraft((p) => ({ ...p, category: e.target.value }))} />
              </div>
              <input type="text" className="form-input" style={{ marginBottom: '0.6rem' }} placeholder="Short summary" required value={draft.summary} onChange={(e) => setDraft((p) => ({ ...p, summary: e.target.value }))} />
              <textarea className="form-input" style={{ marginBottom: '0.6rem' }} rows={3} placeholder="Plain editorial content (scripts/HTML tags are stripped server-side)" required value={draft.body} onChange={(e) => setDraft((p) => ({ ...p, body: e.target.value }))} />
              <button type="submit" className="btn btn-primary btn-sm">Save Draft</button>
            </form>
          )}
        </section>

        {renderVersionsPanel()}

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
                    <span className={`rh-badge ${item.publicationStatus === 'published' ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                      {item.publicationStatus}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setEditingContent({ ...item, changeSummary: '' })}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openVersionHistory('content', item.contentId)}
                    >
                      Versions
                    </button>
                    {item.publicationStatus !== 'published' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={async () => {
                          await updateCmsContentStatus(item.contentId, 'published', 'Approved via CMS');
                          loadMode();
                        }}
                      >
                        Publish
                      </button>
                    )}
                    {item.publicationStatus === 'published' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={async () => {
                          await updateCmsContentStatus(item.contentId, 'draft', 'Unpublished');
                          loadMode();
                        }}
                      >
                        Unpublish
                      </button>
                    )}
                    {item.publicationStatus !== 'archived' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={async () => {
                          await updateCmsContentStatus(item.contentId, 'archived', 'Archived via CMS');
                          loadMode();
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
      </div>
    );
  }

  if (mode === 'products') {
    const startEditFromRecord = (p) =>
      setEditingProduct({
        ...p,
        keyIngredientsText: (p.keyIngredients || []).join(', '),
        skinTypesText: (p.skinTypes || []).join(', '),
        hairTypesText: (p.hairTypes || []).join(', '),
        concernsText: (p.concerns || []).join(', '),
        subcategory: p.subcategory || '',
        formulationType: p.formulationType || '',
        texture: p.texture || '',
        usageFrequency: p.usageFrequency || '',
        usageInstructions: p.usageInstructions || '',
        precautions: p.precautions || '',
        patchTestGuidance: p.patchTestGuidance || '',
        dataSource: p.dataSource || 'Curated editorial formulation reference',
        brand: p.brand || '',
        beginnerFriendly: Boolean(p.beginnerFriendly),
        isEverydayEssential: Boolean(p.isEverydayEssential),
        changeSummary: '',
      });

    const handleSearchReferences = async () => {
      const q = lookupProductId.trim();
      setRefSearching(true);
      try {
        const { data } = await listCmsProducts({ includeReference: 'true', q });
        setRefSearchResults(data?.referenceItems || []);
        setUnifiedCount(data?.unifiedCatalogCount ?? unifiedCount);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not search reference catalogue.');
      } finally {
        setRefSearching(false);
      }
    };

    return (
      <div className="rh-stack">
        <section className="rh-panel">
          <h2 style={{ marginTop: 0 }}>
            {editingProduct ? `Edit Product Reference: ${editingProduct.productId}` : 'Add Formulation Reference'}
          </h2>
          {editingProduct ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await updateCmsProduct(editingProduct.productId, {
                    productName: editingProduct.productName,
                    domain: editingProduct.domain,
                    category: editingProduct.category,
                    subcategory: editingProduct.subcategory,
                    formulationType: editingProduct.formulationType,
                    texture: editingProduct.texture,
                    description: editingProduct.description,
                    routineTiming: editingProduct.routineTiming,
                    usageFrequency: editingProduct.usageFrequency,
                    usageInstructions: editingProduct.usageInstructions,
                    precautions: editingProduct.precautions,
                    patchTestGuidance: editingProduct.patchTestGuidance,
                    dataSource: editingProduct.dataSource,
                    brand: editingProduct.brand || null,
                    beginnerFriendly: Boolean(editingProduct.beginnerFriendly),
                    isEverydayEssential: Boolean(editingProduct.isEverydayEssential),
                    keyIngredients: parseList(editingProduct.keyIngredientsText),
                    skinTypes: parseList(editingProduct.skinTypesText),
                    hairTypes: parseList(editingProduct.hairTypesText),
                    concerns: parseList(editingProduct.concernsText),
                    changeSummary: editingProduct.changeSummary || 'Updated via Admin CMS',
                  });
                  toast.success(`Updated ${editingProduct.productId}.`);
                  setEditingProduct(null);
                  loadMode();
                } catch (err) {
                  toast.error(err.response?.data?.message || 'Failed to update product.');
                }
              }}
            >
              <div className="rh-form-grid">
                <input type="text" className="form-input" placeholder="Product Name" required value={editingProduct.productName} onChange={(e) => setEditingProduct((p) => ({ ...p, productName: e.target.value }))} />
                <select className="form-select" value={editingProduct.domain} onChange={(e) => setEditingProduct((p) => ({ ...p, domain: e.target.value }))}>
                  <option value="skincare">Skincare</option>
                  <option value="haircare">Haircare</option>
                </select>
                <input type="text" className="form-input" placeholder="Category" required value={editingProduct.category} onChange={(e) => setEditingProduct((p) => ({ ...p, category: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Subcategory" value={editingProduct.subcategory} onChange={(e) => setEditingProduct((p) => ({ ...p, subcategory: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Formulation type" value={editingProduct.formulationType} onChange={(e) => setEditingProduct((p) => ({ ...p, formulationType: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Texture (e.g. Gel, Cream, Balm)" value={editingProduct.texture} onChange={(e) => setEditingProduct((p) => ({ ...p, texture: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Routine Timing (e.g. AM | PM)" value={editingProduct.routineTiming || ''} onChange={(e) => setEditingProduct((p) => ({ ...p, routineTiming: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Usage Frequency" value={editingProduct.usageFrequency} onChange={(e) => setEditingProduct((p) => ({ ...p, usageFrequency: e.target.value }))} />
              </div>
              <input type="text" className="form-input" style={{ marginBottom: '0.6rem' }} placeholder="Key ingredients (comma-separated)" value={editingProduct.keyIngredientsText || ''} onChange={(e) => setEditingProduct((p) => ({ ...p, keyIngredientsText: e.target.value }))} />
              <div className="rh-form-grid">
                <input type="text" className="form-input" placeholder="Skin types (comma-separated)" value={editingProduct.skinTypesText} onChange={(e) => setEditingProduct((p) => ({ ...p, skinTypesText: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Hair types (comma-separated)" value={editingProduct.hairTypesText} onChange={(e) => setEditingProduct((p) => ({ ...p, hairTypesText: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Concerns (comma-separated)" value={editingProduct.concernsText} onChange={(e) => setEditingProduct((p) => ({ ...p, concernsText: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Data source / citation" value={editingProduct.dataSource} onChange={(e) => setEditingProduct((p) => ({ ...p, dataSource: e.target.value }))} />
              </div>
              <textarea className="form-input" style={{ marginBottom: '0.6rem' }} rows={2} placeholder="Description" value={editingProduct.description || ''} onChange={(e) => setEditingProduct((p) => ({ ...p, description: e.target.value }))} />
              <div className="rh-form-grid">
                <input type="text" className="form-input" placeholder="Usage instructions" value={editingProduct.usageInstructions} onChange={(e) => setEditingProduct((p) => ({ ...p, usageInstructions: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Precautions" value={editingProduct.precautions} onChange={(e) => setEditingProduct((p) => ({ ...p, precautions: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Patch test guidance" value={editingProduct.patchTestGuidance} onChange={(e) => setEditingProduct((p) => ({ ...p, patchTestGuidance: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Change summary (version history)" value={editingProduct.changeSummary || ''} onChange={(e) => setEditingProduct((p) => ({ ...p, changeSummary: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.7rem' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <input type="checkbox" checked={Boolean(editingProduct.beginnerFriendly)} onChange={(e) => setEditingProduct((p) => ({ ...p, beginnerFriendly: e.target.checked }))} />
                  Beginner friendly
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <input type="checkbox" checked={Boolean(editingProduct.isEverydayEssential)} onChange={(e) => setEditingProduct((p) => ({ ...p, isEverydayEssential: e.target.checked }))} />
                  Everyday essential
                </label>
              </div>
              <div className="rh-actions">
                <button type="submit" className="btn btn-primary btn-sm">Save Product Update</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewProduct(editingProduct)}>Preview</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingProduct(null)}>Cancel</button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await createCmsProduct({
                    productId: productDraft.productId.trim().toUpperCase(),
                    productName: productDraft.productName,
                    domain: productDraft.domain,
                    category: productDraft.category,
                    subcategory: productDraft.subcategory || productDraft.category,
                    formulationType: productDraft.formulationType || 'Formulation reference',
                    texture: productDraft.texture || 'Formulation',
                    description: productDraft.description,
                    routineTiming: productDraft.routineTiming,
                    usageFrequency: productDraft.usageFrequency,
                    usageInstructions: productDraft.usageInstructions,
                    precautions: productDraft.precautions,
                    patchTestGuidance: productDraft.patchTestGuidance,
                    dataSource: productDraft.dataSource,
                    beginnerFriendly: productDraft.beginnerFriendly,
                    isEverydayEssential: productDraft.isEverydayEssential,
                    keyIngredients: parseList(productDraft.keyIngredientsText),
                    skinTypes: parseList(productDraft.skinTypesText),
                    hairTypes: parseList(productDraft.hairTypesText),
                    concerns: parseList(productDraft.concernsText),
                    verificationStatus: 'formulation_reference',
                  });
                  toast.success('Formulation reference created.');
                  setProductDraft({
                    productId: '',
                    productName: '',
                    domain: 'skincare',
                    category: 'Cleanser',
                    subcategory: '',
                    formulationType: '',
                    texture: 'Cream',
                    description: '',
                    keyIngredientsText: '',
                    skinTypesText: '',
                    hairTypesText: '',
                    concernsText: '',
                    routineTiming: 'AM | PM',
                    usageFrequency: '',
                    usageInstructions: '',
                    precautions: '',
                    patchTestGuidance: '',
                    dataSource: 'Curated editorial formulation reference',
                    brand: '',
                    beginnerFriendly: false,
                    isEverydayEssential: false,
                  });
                  loadMode();
                } catch (err) {
                  toast.error(err.response?.data?.message || 'Could not create product.');
                }
              }}
            >
              <div className="rh-form-grid">
                <input type="text" className="form-input" placeholder="Product ID (e.g. REF-SKIN-01)" required value={productDraft.productId} onChange={(e) => setProductDraft((p) => ({ ...p, productId: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Formulation Name" required value={productDraft.productName} onChange={(e) => setProductDraft((p) => ({ ...p, productName: e.target.value }))} />
                <select className="form-select" value={productDraft.domain} onChange={(e) => setProductDraft((p) => ({ ...p, domain: e.target.value }))}>
                  <option value="skincare">Skincare</option>
                  <option value="haircare">Haircare</option>
                </select>
                <input type="text" className="form-input" placeholder="Category (e.g. Cleanser, Shampoo)" required value={productDraft.category} onChange={(e) => setProductDraft((p) => ({ ...p, category: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Subcategory" value={productDraft.subcategory} onChange={(e) => setProductDraft((p) => ({ ...p, subcategory: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Texture (Gel, Cream, Balm, Oil…)" value={productDraft.texture} onChange={(e) => setProductDraft((p) => ({ ...p, texture: e.target.value }))} />
              </div>
              <input type="text" className="form-input" style={{ marginBottom: '0.6rem' }} placeholder="Key ingredients (comma-separated, e.g. Glycerin, Panthenol)" value={productDraft.keyIngredientsText} onChange={(e) => setProductDraft((p) => ({ ...p, keyIngredientsText: e.target.value }))} />
              <textarea className="form-input" style={{ marginBottom: '0.6rem' }} rows={2} placeholder="Non-branded cosmetic description" value={productDraft.description} onChange={(e) => setProductDraft((p) => ({ ...p, description: e.target.value }))} />
              <div className="rh-actions">
                <button type="submit" className="btn btn-primary btn-sm">Add Formulation Reference</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewProduct(productDraft)}>Preview</button>
              </div>
            </form>
          )}
        </section>

        {renderVersionsPanel()}

        <section className="rh-panel">
          <div className="rh-header">
            <div>
              <h2 style={{ margin: 0 }}>Canonical Catalogue Browser &amp; Overrides ({products.length} DB overrides)</h2>
              <p className="rh-muted">
                Unified active catalog spans {unifiedCount ?? '318+'} skincare, haircare &amp; essential formulations. Search or load any reference ID (e.g. PROD134, HAIR028) to review, verify, edit, or archive it.
              </p>
            </div>
            <div className="rh-actions">
              <input
                type="text"
                className="form-input rh-filter-input"
                placeholder="Search ID, name, or category…"
                value={lookupProductId}
                onChange={(e) => setLookupProductId(e.target.value)}
              />
              <button type="button" className="btn btn-secondary btn-sm" disabled={refSearching} onClick={handleSearchReferences}>
                {refSearching ? 'Searching…' : 'Search Reference'}
              </button>
            </div>
          </div>
          {refSearchResults.length > 0 && (
            <div className="rh-stack" style={{ marginBottom: '1rem' }}>
              <strong style={{ fontSize: '0.88rem' }}>Catalogue matches ({refSearchResults.length})</strong>
              {refSearchResults.slice(0, 12).map((refItem) => (
                <div key={refItem.productId} className="rh-step-row">
                  <div>
                    <strong>{refItem.productName}</strong> ({refItem.productId}) ·{' '}
                    <span className="rh-muted">{refItem.domain} · {refItem.subcategory || refItem.category}</span>
                  </div>
                  <div className="rh-actions">
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewProduct(refItem)}>Preview</button>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => startEditFromRecord(refItem)}>Edit / Materialize</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="rh-stack">
            {products.map((p) => (
              <div key={p.productId} className="rh-step-row">
                <div>
                  <strong>{p.productName}</strong> ({p.productId}) · <span className="rh-muted">{p.domain} · {p.category}{p.texture ? ` · ${p.texture}` : ''}</span>
                  {p.verificationNote && <div className="rh-muted" style={{ fontSize: '0.78rem' }}>{p.verificationNote}</div>}
                </div>
                <div className="rh-actions">
                  <span className={`rh-badge ${p.archived ? 'rh-badge--error' : 'rh-badge--info'}`}>
                    {p.archived ? 'Archived' : p.verificationStatus}
                  </span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewProduct(p)}>Preview</button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEditFromRecord(p)}>Edit</button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={async () => {
                      try {
                        await verifyCmsProduct(p.productId, {
                          verificationStatus: p.verificationStatus === 'verified' ? 'verified' : 'formulation_reference',
                          dataSource: p.dataSource || 'Admin CMS verification review',
                          verificationNote: `Reviewed via Admin CMS on ${new Date().toISOString().slice(0, 10)}.`,
                        });
                        toast.success(`Verified ${p.productId}.`);
                        loadMode();
                      } catch (err) {
                        toast.error(err.response?.data?.message || 'Could not mark verified.');
                      }
                    }}
                  >
                    Mark Verified
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openVersionHistory('product', p.productId)}>Versions</button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={async () => {
                      try {
                        await archiveCmsProduct(p.productId, !p.archived, p.archived ? 'Restored via CMS' : 'Archived via CMS');
                        toast.info(p.archived ? `Restored ${p.productId}.` : `Archived ${p.productId}.`);
                        loadMode();
                      } catch (err) {
                        toast.error(err.response?.data?.message || 'Could not update archive status.');
                      }
                    }}
                  >
                    {p.archived ? 'Restore' : 'Archive'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <Modal isOpen={Boolean(previewProduct)} onClose={() => setPreviewProduct(null)} title={`Preview: ${previewProduct?.productName || previewProduct?.productId || 'Product'}`}>
          {previewProduct && (
            <div style={{ display: 'grid', gap: '0.55rem' }}>
              <div><strong>ID:</strong> {previewProduct.productId || '(new)'} · <strong>Domain:</strong> {previewProduct.domain} · <strong>Category:</strong> {previewProduct.category}</div>
              <div><strong>Subcategory / Texture:</strong> {previewProduct.subcategory || '—'} / {previewProduct.texture || '—'}</div>
              <div><strong>Description:</strong> {previewProduct.description || '—'}</div>
              <div><strong>Key Ingredients:</strong> {previewProduct.keyIngredientsText || (previewProduct.keyIngredients || []).join(', ') || '—'}</div>
              <div><strong>Data Source:</strong> {previewProduct.dataSource || 'Pending attribution'}</div>
              <div><strong>Usage:</strong> {previewProduct.usageInstructions || 'See label'}</div>
              <div><strong>Precautions:</strong> {previewProduct.precautions || 'Standard cosmetic patch test'}</div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewProduct(null)}>Close Preview</button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    );
  }

  if (mode === 'ingredients') {
    const startEditIngredient = (item) => {
      setEditingIng({
        ...item,
        inciName: item.inciName || item.name || '',
        subcategory: item.subcategory || '',
        simpleExplanation: item.simpleExplanation || item.generalFunction || '',
        aliasesText: Array.isArray(item.aliases) ? item.aliases.join(', ') : '',
        cosmeticFunctionsText: Array.isArray(item.cosmeticFunctions) ? item.cosmeticFunctions.join(', ') : '',
        precautions: Array.isArray(item.precautions) ? item.precautions.join(' ') : item.precautions || '',
        relatedIngredientsText: Array.isArray(item.relatedIngredients) ? item.relatedIngredients.join(', ') : '',
        linkedProductIdsText: Array.isArray(item.linkedProductIds) ? item.linkedProductIds.join(', ') : '',
        sourcesJson: JSON.stringify(Array.isArray(item.sources) ? item.sources : [], null, 2),
        verificationStatus: item.verificationStatus || 'reference_curated',
        evidenceLevel: item.evidenceLevel || 'insufficient_information',
      });
    };

    return (
      <div className="rh-stack">
        <section className="rh-panel">
          <div className="rh-header">
            <div>
              <h2 style={{ marginTop: 0, marginBottom: '0.2rem' }}>
                {editingIng ? `Edit Ingredient: ${editingIng.id}` : 'Add Ingredient Knowledge Record'}
              </h2>
              <p className="rh-muted" style={{ margin: 0 }}>
                Duplicate IDs, duplicate INCI names, conflicting aliases, invalid source URLs, and broken product links are blocked server-side.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setPreviewIng(editingIng || ingDraft)}
            >
              Preview Public Card
            </button>
          </div>
          {editingIng ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await updateCmsIngredient(editingIng.id, {
                    name: editingIng.name,
                    inciName: editingIng.inciName,
                    category: editingIng.category,
                    subcategory: editingIng.subcategory,
                    domain: editingIng.domain,
                    ingredientType: editingIng.ingredientType,
                    aliases: parseList(editingIng.aliasesText),
                    cosmeticFunctions: parseList(editingIng.cosmeticFunctionsText),
                    simpleExplanation: editingIng.simpleExplanation,
                    generalFunction: editingIng.simpleExplanation,
                    technicalDescription: editingIng.technicalDescription,
                    formulationContext: editingIng.formulationContext,
                    usageGuidance: editingIng.usageGuidance,
                    precautions: editingIng.precautions,
                    evidenceLevel: editingIng.evidenceLevel,
                    verificationStatus: editingIng.verificationStatus,
                    sourceReference: editingIng.sourceReference,
                    sources: parseSourcesJson(editingIng.sourcesJson),
                    relatedIngredients: parseList(editingIng.relatedIngredientsText),
                    linkedProductIds: parseList(editingIng.linkedProductIdsText),
                  });
                  toast.success(`Updated ingredient ${editingIng.id}.`);
                  setEditingIng(null);
                  loadMode();
                } catch (err) {
                  toast.error(err.response?.data?.message || err.message || 'Could not update ingredient.');
                }
              }}
            >
              <div className="rh-form-grid">
                <input type="text" className="form-input" placeholder="Standard Name" required value={editingIng.name} onChange={(e) => setEditingIng((p) => ({ ...p, name: e.target.value }))} />
                <input type="text" className="form-input" placeholder="INCI Name" required value={editingIng.inciName} onChange={(e) => setEditingIng((p) => ({ ...p, inciName: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Category" required value={editingIng.category} onChange={(e) => setEditingIng((p) => ({ ...p, category: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Subcategory" value={editingIng.subcategory} onChange={(e) => setEditingIng((p) => ({ ...p, subcategory: e.target.value }))} />
                <select className="form-select" value={editingIng.domain} onChange={(e) => setEditingIng((p) => ({ ...p, domain: e.target.value }))}>
                  <option value="both">Skincare &amp; Haircare</option>
                  <option value="skincare">Skincare</option>
                  <option value="haircare">Haircare</option>
                </select>
                <select className="form-select" value={editingIng.evidenceLevel} onChange={(e) => setEditingIng((p) => ({ ...p, evidenceLevel: e.target.value }))}>
                  <option value="established_cosmetic">Well-established cosmetic function</option>
                  <option value="supported_by_research">Supported by relevant research</option>
                  <option value="common_practice">Common formulation practice</option>
                  <option value="limited_or_uncertain">Emerging / limited evidence</option>
                  <option value="insufficient_information">Insufficient information</option>
                </select>
                <select className="form-select" value={editingIng.verificationStatus} onChange={(e) => setEditingIng((p) => ({ ...p, verificationStatus: e.target.value }))}>
                  <option value="reference_curated">Reference Curated</option>
                  <option value="verified_reference">Verified Reference</option>
                  <option value="limited_review">Limited Review</option>
                </select>
                <input type="text" className="form-input" placeholder="Source Reference" value={editingIng.sourceReference || ''} onChange={(e) => setEditingIng((p) => ({ ...p, sourceReference: e.target.value }))} />
              </div>
              <input type="text" className="form-input" style={{ marginBottom: '0.5rem' }} placeholder="Simple explanation (required)" required value={editingIng.simpleExplanation || ''} onChange={(e) => setEditingIng((p) => ({ ...p, simpleExplanation: e.target.value }))} />
              <textarea className="form-input" style={{ marginBottom: '0.5rem' }} rows={2} placeholder="Technical description (optional)" value={editingIng.technicalDescription || ''} onChange={(e) => setEditingIng((p) => ({ ...p, technicalDescription: e.target.value }))} />
              <label className="form-label" htmlFor="cms-ingredient-sources-edit">Structured source references (JSON array)</label>
              <textarea
                id="cms-ingredient-sources-edit"
                className="form-input"
                style={{ marginBottom: '0.6rem', fontFamily: 'monospace' }}
                rows={5}
                placeholder={'[{"title":"EU CosIng","publisher":"European Commission","url":"https://...","date":"YYYY-MM-DD","note":"Ingredient function reference"}]'}
                value={editingIng.sourcesJson || '[]'}
                onChange={(e) => setEditingIng((p) => ({ ...p, sourcesJson: e.target.value }))}
              />
              <div className="rh-form-grid">
                <input type="text" className="form-input" placeholder="Aliases (comma-separated)" value={editingIng.aliasesText} onChange={(e) => setEditingIng((p) => ({ ...p, aliasesText: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Cosmetic functions (comma-separated)" value={editingIng.cosmeticFunctionsText} onChange={(e) => setEditingIng((p) => ({ ...p, cosmeticFunctionsText: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Related ingredient slugs (comma-separated)" value={editingIng.relatedIngredientsText} onChange={(e) => setEditingIng((p) => ({ ...p, relatedIngredientsText: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Linked product IDs (e.g. PROD001, HAIR002)" value={editingIng.linkedProductIdsText} onChange={(e) => setEditingIng((p) => ({ ...p, linkedProductIdsText: e.target.value }))} />
              </div>
              <input type="text" className="form-input" style={{ marginBottom: '0.5rem' }} placeholder="Usage & formulation context" value={editingIng.usageGuidance || ''} onChange={(e) => setEditingIng((p) => ({ ...p, usageGuidance: e.target.value }))} />
              <input type="text" className="form-input" style={{ marginBottom: '0.6rem' }} placeholder="Precautions & limitations" value={editingIng.precautions || ''} onChange={(e) => setEditingIng((p) => ({ ...p, precautions: e.target.value }))} />
              <div className="rh-actions">
                <button type="submit" className="btn btn-primary btn-sm">Save Ingredient</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewIng(editingIng)}>Preview</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingIng(null)}>Cancel</button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await createCmsIngredient({
                    id: ingDraft.id,
                    name: ingDraft.name,
                    inciName: ingDraft.inciName || ingDraft.name,
                    category: ingDraft.category,
                    subcategory: ingDraft.subcategory,
                    domain: ingDraft.domain,
                    ingredientType: ingDraft.ingredientType,
                    aliases: parseList(ingDraft.aliasesText),
                    cosmeticFunctions: parseList(ingDraft.cosmeticFunctionsText),
                    simpleExplanation: ingDraft.simpleExplanation,
                    generalFunction: ingDraft.simpleExplanation,
                    technicalDescription: ingDraft.technicalDescription,
                    formulationContext: ingDraft.formulationContext,
                    usageGuidance: ingDraft.usageGuidance,
                    precautions: ingDraft.precautions,
                    evidenceLevel: ingDraft.evidenceLevel,
                    verificationStatus: ingDraft.verificationStatus,
                    sourceReference: ingDraft.sourceReference,
                    sources: parseSourcesJson(ingDraft.sourcesJson),
                    relatedIngredients: parseList(ingDraft.relatedIngredientsText),
                    linkedProductIds: parseList(ingDraft.linkedProductIdsText),
                  });
                  toast.success('Ingredient record added.');
                  setIngDraft({
                    id: '',
                    name: '',
                    inciName: '',
                    category: 'Hydrating ingredients',
                    subcategory: '',
                    domain: 'both',
                    ingredientType: 'humectant',
                    aliasesText: '',
                    cosmeticFunctionsText: '',
                    simpleExplanation: '',
                    technicalDescription: '',
                    formulationContext: '',
                    usageGuidance: '',
                    precautions: '',
                    evidenceLevel: 'supported_by_research',
                    verificationStatus: 'limited_review',
                    sourceReference: 'EU CosIng / CIR reference',
                    sourcesJson: '[]',
                    relatedIngredientsText: '',
                    linkedProductIdsText: '',
                  });
                  loadMode();
                } catch (err) {
                  toast.error(err.response?.data?.message || err.message || 'Could not create ingredient.');
                }
              }}
            >
              <div className="rh-form-grid">
                <input type="text" className="form-input" placeholder="slug-id (e.g. ectoin-complex)" required value={ingDraft.id} onChange={(e) => setIngDraft((p) => ({ ...p, id: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Ingredient Name" required value={ingDraft.name} onChange={(e) => setIngDraft((p) => ({ ...p, name: e.target.value }))} />
                <input type="text" className="form-input" placeholder="INCI Name" value={ingDraft.inciName} onChange={(e) => setIngDraft((p) => ({ ...p, inciName: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Category (e.g. Hydrating ingredients)" required value={ingDraft.category} onChange={(e) => setIngDraft((p) => ({ ...p, category: e.target.value }))} />
                <select className="form-select" value={ingDraft.domain} onChange={(e) => setIngDraft((p) => ({ ...p, domain: e.target.value }))}>
                  <option value="both">Skincare &amp; Haircare</option>
                  <option value="skincare">Skincare</option>
                  <option value="haircare">Haircare</option>
                </select>
                <select className="form-select" value={ingDraft.evidenceLevel} onChange={(e) => setIngDraft((p) => ({ ...p, evidenceLevel: e.target.value }))}>
                  <option value="established_cosmetic">Well-established cosmetic function</option>
                  <option value="supported_by_research">Supported by relevant research</option>
                  <option value="common_practice">Common formulation practice</option>
                  <option value="limited_or_uncertain">Emerging / limited evidence</option>
                  <option value="insufficient_information">Insufficient information</option>
                </select>
              </div>
              <input type="text" className="form-input" style={{ marginBottom: '0.5rem' }} placeholder="Simple explanation (required)" required value={ingDraft.simpleExplanation} onChange={(e) => setIngDraft((p) => ({ ...p, simpleExplanation: e.target.value }))} />
              <div className="rh-form-grid">
                <input type="text" className="form-input" placeholder="Aliases (comma-separated)" value={ingDraft.aliasesText} onChange={(e) => setIngDraft((p) => ({ ...p, aliasesText: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Cosmetic functions (comma-separated)" value={ingDraft.cosmeticFunctionsText} onChange={(e) => setIngDraft((p) => ({ ...p, cosmeticFunctionsText: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Linked product IDs (optional)" value={ingDraft.linkedProductIdsText} onChange={(e) => setIngDraft((p) => ({ ...p, linkedProductIdsText: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Source Reference" value={ingDraft.sourceReference} onChange={(e) => setIngDraft((p) => ({ ...p, sourceReference: e.target.value }))} />
              </div>
              <input type="text" className="form-input" style={{ marginBottom: '0.6rem' }} placeholder="Precautions / sensitivity notes" value={ingDraft.precautions} onChange={(e) => setIngDraft((p) => ({ ...p, precautions: e.target.value }))} />
              <label className="form-label" htmlFor="cms-ingredient-sources-create">Structured source references (JSON array)</label>
              <textarea
                id="cms-ingredient-sources-create"
                className="form-input"
                style={{ marginBottom: '0.6rem', fontFamily: 'monospace' }}
                rows={5}
                placeholder={'[{"title":"EU CosIng","publisher":"European Commission","url":"https://...","date":"YYYY-MM-DD","note":"Ingredient function reference"}]'}
                value={ingDraft.sourcesJson}
                onChange={(e) => setIngDraft((p) => ({ ...p, sourcesJson: e.target.value }))}
              />
              <button type="submit" className="btn btn-primary btn-sm">Add Ingredient Record</button>
            </form>
          )}
        </section>

        {renderVersionsPanel()}

        <section className="rh-panel">
          <div className="rh-header">
            <div>
              <h2 style={{ margin: 0 }}>Canonical KB Search &amp; DB-Managed Records ({ingredients.length})</h2>
              <p className="rh-muted">Extends curated {kbCount ?? 231}-ingredient KB with evidence review, source tracking, and archival controls.</p>
            </div>
            <div className="rh-actions">
              <input
                type="text"
                className="form-input rh-filter-input"
                placeholder="Search slug, name, or INCI…"
                value={lookupIngId}
                onChange={(e) => setLookupIngId(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={ingRefSearching}
                onClick={async () => {
                  const q = lookupIngId.trim();
                  if (!q) return;
                  setIngRefSearching(true);
                  try {
                    const { data } = await listCmsIngredients({ includeReference: 'true', q });
                    setIngRefResults(data?.items || []);
                  } catch (err) {
                    toast.error(err.response?.data?.message || 'Could not search canonical KB.');
                  } finally {
                    setIngRefSearching(false);
                  }
                }}
              >
                {ingRefSearching ? 'Searching…' : 'Search Canonical KB'}
              </button>
            </div>
          </div>

          {ingRefResults.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <div className="rh-muted" style={{ marginBottom: '0.4rem' }}>
                Canonical KB search matches ({ingRefResults.length}):
              </div>
              <div className="rh-stack">
                {ingRefResults.slice(0, 10).map((r) => (
                  <div key={r.id} className="rh-step-row">
                    <div>
                      <strong>{r.name}</strong> ({r.id} · {r.category})
                      <div className="rh-muted">{r.inciName} · {r.domain}</div>
                    </div>
                    <div className="rh-actions">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewIng(r)}>Preview</button>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => startEditIngredient(r)}>Edit Override</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rh-stack">
            {ingredients.map((i) => (
              <div key={i.id} className="rh-step-row">
                <div>
                  <strong>{i.name}</strong> ({i.id} · {i.category})
                  <div className="rh-muted">{i.inciName || i.name} · {i.domain}</div>
                </div>
                <div className="rh-actions">
                  <span className={`rh-badge ${i.archived ? 'rh-badge--error' : 'rh-badge--purple'}`}>
                    {i.archived ? 'Archived' : i.evidenceLevel}
                  </span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewIng(i)}>
                    Preview
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEditIngredient(i)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openVersionHistory('ingredient', i.id)}>
                    Versions
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={async () => {
                      try {
                        await archiveCmsIngredient(i.id, !i.archived, i.archived ? 'Restored' : 'Archived');
                        loadMode();
                      } catch (err) {
                        toast.error(err.response?.data?.message || 'Unable to archive ingredient.');
                      }
                    }}
                  >
                    {i.archived ? 'Restore' : 'Archive'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <Modal isOpen={Boolean(previewIng)} onClose={() => setPreviewIng(null)} title={`Preview: ${previewIng?.name || previewIng?.id || 'Ingredient'}`}>
          {previewIng && (
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              <div><strong>ID / Slug:</strong> {previewIng.id || '(new)'} · <strong>INCI:</strong> {previewIng.inciName || previewIng.name || '—'}</div>
              <div><strong>Domain / Category:</strong> {previewIng.domain} · {previewIng.category}</div>
              <div><strong>Evidence:</strong> {previewIng.evidenceLevel} · <strong>Verification:</strong> {previewIng.verificationStatus || 'reference_curated'}</div>
              <div><strong>Simple Explanation:</strong> {previewIng.simpleExplanation || previewIng.generalFunction || '—'}</div>
              <div><strong>Aliases:</strong> {previewIng.aliasesText || (previewIng.aliases || []).join(', ') || '—'}</div>
              <div><strong>Source:</strong> {previewIng.sourceReference || 'Pending attribution'}</div>
              <div><strong>Precautions:</strong> {Array.isArray(previewIng.precautions) ? previewIng.precautions.join(' ') : previewIng.precautions || '—'}</div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPreviewIng(null)}>Close Preview</button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    );
  }

  if (mode === 'challenges') {
    return (
      <div className="rh-stack">
        <section className="rh-panel">
          <h2 style={{ marginTop: 0 }}>
            {editingChallenge ? `Edit Challenge: ${editingChallenge.challengeId}` : 'Create Habit Challenge'}
          </h2>
          {editingChallenge ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await updateCmsChallenge(editingChallenge.challengeId, {
                    title: editingChallenge.title,
                    description: editingChallenge.description,
                    category: editingChallenge.category,
                    durationDays: Number(editingChallenge.durationDays),
                    completionCriteria: editingChallenge.completionCriteria,
                  });
                  toast.success('Challenge updated.');
                  setEditingChallenge(null);
                  loadMode();
                } catch (err) {
                  toast.error(err.response?.data?.message || 'Failed to update challenge.');
                }
              }}
            >
              <div className="rh-form-grid">
                <input type="text" className="form-input" placeholder="Title" required value={editingChallenge.title} onChange={(e) => setEditingChallenge((p) => ({ ...p, title: e.target.value }))} />
                <select className="form-select" value={editingChallenge.category} onChange={(e) => setEditingChallenge((p) => ({ ...p, category: e.target.value }))}>
                  <option value="skincare">Skincare</option>
                  <option value="haircare">Haircare</option>
                  <option value="self_care">Self-care</option>
                </select>
                <input type="number" min={1} max={90} className="form-input" value={editingChallenge.durationDays} onChange={(e) => setEditingChallenge((p) => ({ ...p, durationDays: e.target.value }))} />
              </div>
              <textarea className="form-input" style={{ marginBottom: '0.6rem' }} rows={2} required value={editingChallenge.description} onChange={(e) => setEditingChallenge((p) => ({ ...p, description: e.target.value }))} />
              <div className="rh-actions">
                <button type="submit" className="btn btn-primary btn-sm">Save Challenge</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingChallenge(null)}>Cancel</button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await createCmsChallenge({
                    ...challengeDraft,
                    durationDays: Number(challengeDraft.durationDays) || 7,
                  });
                  toast.success('Challenge draft created.');
                  setChallengeDraft({
                    challengeId: '',
                    title: '',
                    description: '',
                    category: 'skincare',
                    durationDays: 7,
                    completionCriteria: 'Complete comfort check-ins at your own pace.',
                  });
                  loadMode();
                } catch (err) {
                  toast.error(err.response?.data?.message || 'Failed to create challenge.');
                }
              }}
            >
              <div className="rh-form-grid">
                <input type="text" className="form-input" placeholder="challenge-id (slug)" required value={challengeDraft.challengeId} onChange={(e) => setChallengeDraft((p) => ({ ...p, challengeId: e.target.value }))} />
                <input type="text" className="form-input" placeholder="Title" required value={challengeDraft.title} onChange={(e) => setChallengeDraft((p) => ({ ...p, title: e.target.value }))} />
                <select className="form-select" value={challengeDraft.category} onChange={(e) => setChallengeDraft((p) => ({ ...p, category: e.target.value }))}>
                  <option value="skincare">Skincare</option>
                  <option value="haircare">Haircare</option>
                  <option value="self_care">Self-care</option>
                </select>
                <input type="number" min={1} max={90} className="form-input" placeholder="Days" value={challengeDraft.durationDays} onChange={(e) => setChallengeDraft((p) => ({ ...p, durationDays: e.target.value }))} />
              </div>
              <textarea className="form-input" style={{ marginBottom: '0.6rem' }} rows={2} placeholder="Non-medical gentle habit description" required value={challengeDraft.description} onChange={(e) => setChallengeDraft((p) => ({ ...p, description: e.target.value }))} />
              <button type="submit" className="btn btn-primary btn-sm">Create Challenge Draft</button>
            </form>
          )}
        </section>

        {renderVersionsPanel()}

        <section className="rh-panel">
          <h2 style={{ marginTop: 0 }}>DB-Managed Challenges ({challenges.length})</h2>
          <p className="rh-muted">{curatedChallengeCount ?? 8} curated challenges remain active on /discover.</p>
          <div className="rh-stack">
            {challenges.map((c) => (
              <div key={c.challengeId} className="rh-step-row">
                <div>
                  <strong>{c.title}</strong> ({c.challengeId}) · <span className="rh-muted">{c.category} · {c.durationDays}d</span>
                </div>
                <div className="rh-actions">
                  <span className={`rh-badge ${c.publicationStatus === 'published' ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                    {c.publicationStatus}
                  </span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingChallenge({ ...c })}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openVersionHistory('challenge', c.challengeId)}>
                    Versions
                  </button>
                  {c.publicationStatus !== 'published' && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={async () => {
                        await updateCmsChallengeStatus(c.challengeId, 'published', 'Published via CMS');
                        loadMode();
                      }}
                    >
                      Publish
                    </button>
                  )}
                  {c.publicationStatus !== 'archived' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={async () => {
                        await updateCmsChallengeStatus(c.challengeId, 'archived', 'Archived via CMS');
                        loadMode();
                      }}
                    >
                      Archive
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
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

  if (mode === 'collections') {
    return <AdminCollectionsPanel />;
  }

  if (mode === 'analytics' && analytics) {
    return (
      <>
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
      <AdminOperationsHealthPanel />
      </>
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
              const { data } = await savePlatformSettings({
                publicPlatformName: settings.publicPlatformName,
                supportEmail: settings.supportEmail,
                requireContentReview: settings.requireContentReview,
                maintenanceBanner: settings.maintenanceBanner,
                featureFlags: settings.featureFlags,
              });
              if (data?.providerReadiness) setProviderReadiness(data.providerReadiness);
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
          <fieldset style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '0.85rem 1rem', margin: '0 0 1rem', display: 'grid', gap: '0.55rem' }}>
            <legend style={{ fontWeight: 600, paddingInline: '0.35rem' }}>Feature Flags &amp; AI Emergency Controls</legend>
            {[
              ['enableAiSkinAnalysis', 'Enable AI Skin Analysis (uncheck to pause immediately and route users to manual assessment)'],
              ['enableAiAssistant', 'Enable AI Beauty Assistant (uncheck to pause immediately)'],
              ['enableChallenges', 'Enable Discover Challenges'],
              ['enableIngredientSpotlights', 'Enable Ingredient Spotlights'],
              ['enableProductComparison', 'Enable Product Comparison'],
            ].map(([flagKey, label]) => (
              <label key={flagKey} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={settings.featureFlags?.[flagKey] !== false}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      featureFlags: { ...(p.featureFlags || {}), [flagKey]: e.target.checked },
                    }))
                  }
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          {providerReadiness && (
            <div className="ui-subtile" style={{ padding: '0.85rem 1rem', marginBottom: '1rem', display: 'grid', gap: '0.45rem' }}>
              <strong style={{ fontSize: '0.9rem' }}>External Integration Readiness (non-secret status only)</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {[
                  ['Groq LLM', providerReadiness.groqConfigured],
                  ['Hugging Face Token', providerReadiness.hfConfigured],
                  ['HF Skin Type Model', providerReadiness.hfSkinTypeModelConfigured],
                  ['OpenWeatherMap', providerReadiness.weatherConfigured],
                  ['Email (Resend / SMTP)', providerReadiness.emailConfigured],
                ].map(([label, ok]) => (
                  <span key={label} className={`rh-badge ${ok ? 'rh-badge--success' : 'rh-badge--warning'}`}>
                    {label}: {ok ? 'Configured' : 'Not configured'}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div><button type="submit" className="btn btn-primary btn-sm">Save Settings</button></div>
        </form>
      </section>
    );
  }

  if (mode === 'learning') {
    return <LearningCmsPanel />;
  }

  return null;
}

export default CmsManagementPanel;
