import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import Modal from '../components/Modal.jsx';
import { Icon } from '../components/GlowIcon.jsx';
import {
  DailyTipsPanel,
  EditorialCollectionsPanel,
  FeaturedTipsPair,
} from '../components/discover/DiscoverTipsCollections.jsx';
import {
  getAchievements,
  getDailyTip,
  getDiscoverCollections,
  getEngagementContentDetail,
  getEngagementPreferences,
  getIngredientSpotlights,
  getPersonalizedFeed,
  getSavedContent,
  joinChallenge,
  listChallenges,
  logChallengeActivity,
  recordEngagementInteraction,
  removeSavedEngagementItem,
  saveEngagementItem,
  saveEngagementPreferences,
  updateChallengeStatus,
} from '../services/api.js';
import './RoutineHub.css';

const TABS = [
  { id: 'for-you', label: 'For You', icon: 'sparkle' },
  { id: 'tips', label: 'Daily Tips', icon: 'bulb' },
  { id: 'collections', label: 'Collections', icon: 'clipboard' },
  { id: 'ingredients', label: 'Ingredient Spotlights', icon: 'leaf' },
  { id: 'challenges', label: 'Challenges', icon: 'target' },
  { id: 'achievements', label: 'Achievements', icon: 'checkCircle' },
  { id: 'saved', label: 'Saved & Interests', icon: 'heart' },
];

const SORT_OPTIONS = [
  { id: 'for-you', label: 'For You' },
  { id: 'latest', label: 'Latest' },
  { id: 'popular', label: 'Popular' },
  { id: 'beginner', label: 'Beginner' },
  { id: 'seasonal', label: 'Seasonal' },
];

const INTEREST_OPTIONS = [
  'skincare',
  'haircare',
  'ingredients',
  'self_care',
  'sunscreen',
  'hydration',
  'porosity',
  'frizz',
  'beginner',
  'seasonal',
];

function readAuth() {
  return localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));
}

function formatLabel(value) {
  const s = String(value || '').replace(/_/g, ' ').trim();
  if (!s) return '';
  if (s.toLowerCase() === 'faq') return 'FAQ';
  return s.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function DiscoverHub() {
  const [searchParams, setSearchParams] = useSearchParams();
  const validTabs = TABS.map((tab) => tab.id);
  const [activeTab, setActiveTab] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('tab');
    return validTabs.includes(requested) ? requested : 'for-you';
  });
  const [isAuthenticated, setIsAuthenticated] = useState(readAuth);

  // For You / Feed
  const [dailyTip, setDailyTip] = useState(null);
  const [skincareTip, setSkincareTip] = useState(null);
  const [haircareTip, setHaircareTip] = useState(null);
  const [tipDateKey, setTipDateKey] = useState('');
  const [feedDomain, setFeedDomain] = useState('all');
  const [feedSort, setFeedSort] = useState('for-you');
  const [feedPage, setFeedPage] = useState(1);
  const [feedPagination, setFeedPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [feedQuery, setFeedQuery] = useState('');
  const [debouncedFeedQuery, setDebouncedFeedQuery] = useState('');
  const [feedItems, setFeedItems] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(false);

  // Tips & Collections
  const [tipsDomain, setTipsDomain] = useState('all');
  const [tipsItems, setTipsItems] = useState([]);
  const [collections, setCollections] = useState([]);

  // Article Detail Modal
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [relatedArticles, setRelatedArticles] = useState([]);

  // Ingredient Spotlights
  const [spotlights, setSpotlights] = useState([]);
  const [spotQuery, setSpotQuery] = useState('');
  const [debouncedSpotQuery, setDebouncedSpotQuery] = useState('');

  // Challenges & Achievements
  const [challenges, setChallenges] = useState([]);
  const [challengeBusyId, setChallengeBusyId] = useState(null);
  const [removingSavedId, setRemovingSavedId] = useState(null);
  const [achievementsData, setAchievementsData] = useState(null);

  // Saved & Interests
  const [savedItems, setSavedItems] = useState([]);
  const [prefs, setPrefs] = useState({ interests: [], climatePreference: '', hideAchievements: false });
  const [savingPrefs, setSavingPrefs] = useState(false);

  const feedRequestRef = useRef(0);
  const spotlightRequestRef = useRef(0);
  const prefsDirtyRef = useRef(false);
  const prefsRequestRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedFeedQuery(feedQuery);
      setFeedPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [feedQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSpotQuery(spotQuery), 250);
    return () => window.clearTimeout(timer);
  }, [spotQuery]);

  useEffect(() => {
    const sync = () => setIsAuthenticated(readAuth());
    window.addEventListener('storage', sync);
    window.addEventListener('auth:expired', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('auth:expired', sync);
    };
  }, []);

  const openArticleById = useCallback(async (contentId) => {
    if (!contentId) return;
    try {
      const { data } = await getEngagementContentDetail(contentId);
      if (data?.item) {
        setSelectedArticle(data.item);
        setRelatedArticles(Array.isArray(data.relatedContent) ? data.relatedContent : []);
        if (readAuth()) recordEngagementInteraction(contentId, 'view').catch(() => {});
      }
    } catch {
      toast.error('Unable to open that article.');
    }
  }, []);

  // Keep the selected Discover workspace shareable and restorable from the URL.
  useEffect(() => {
    const requested = searchParams.get('tab');
    const nextTab = validTabs.includes(requested) ? requested : 'for-you';
    setActiveTab((current) => current === nextTab ? current : nextTab);
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    if (!validTabs.includes(tabId)) return;
    setActiveTab(tabId);
    const next = new URLSearchParams(searchParams);
    if (tabId === 'for-you') next.delete('tab');
    else next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };

  // Support deep link ?article=<contentId> from Ingredient Detail pages
  useEffect(() => {
    const articleParam = searchParams.get('article');
    if (!articleParam) return;
    openArticleById(articleParam);
    const next = new URLSearchParams(searchParams);
    next.delete('article');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, openArticleById]);

  const loadForYou = useCallback(async () => {
    const requestId = ++feedRequestRef.current;
    setLoadingFeed(true);
    try {
      const [tipRes, feedRes] = await Promise.all([
        getDailyTip(),
        getPersonalizedFeed({
          domain: feedDomain,
          sort: feedSort,
          q: debouncedFeedQuery.trim() || undefined,
          page: feedPage,
          limit: 12,
        }),
      ]);
      if (requestId !== feedRequestRef.current) return;
      setDailyTip(tipRes.data?.tip || null);
      setSkincareTip(tipRes.data?.skincareTip || null);
      setHaircareTip(tipRes.data?.haircareTip || null);
      setTipDateKey(tipRes.data?.dateKey || '');
      setFeedItems(feedRes.data?.items || []);
      if (feedRes.data?.pagination) setFeedPagination(feedRes.data.pagination);
    } catch {
      if (requestId === feedRequestRef.current) {
        toast.error('Unable to load the Discover feed.');
      }
    } finally {
      if (requestId === feedRequestRef.current) setLoadingFeed(false);
    }
  }, [feedDomain, feedSort, debouncedFeedQuery, feedPage]);

  const loadTips = useCallback(async () => {
    try {
      const [tipRes, listRes] = await Promise.all([
        getDailyTip(),
        getPersonalizedFeed({
          domain: tipsDomain,
          contentType: 'quick_tip',
          limit: 48,
        }),
      ]);
      setSkincareTip(tipRes.data?.skincareTip || null);
      setHaircareTip(tipRes.data?.haircareTip || null);
      setTipDateKey(tipRes.data?.dateKey || '');
      setTipsItems(listRes.data?.items || []);
    } catch {
      toast.error('Unable to load daily tips.');
    }
  }, [tipsDomain]);

  const loadCollections = useCallback(async () => {
    try {
      const { data } = await getDiscoverCollections();
      setCollections(Array.isArray(data?.items) ? data.items : []);
    } catch {
      setCollections([]);
    }
  }, []);

  const loadSpotlights = useCallback(async () => {
    const requestId = ++spotlightRequestRef.current;
    try {
      const { data } = await getIngredientSpotlights({ q: debouncedSpotQuery.trim() || undefined, limit: 12 });
      if (requestId !== spotlightRequestRef.current) return;
      setSpotlights(data?.items || []);
    } catch {
      if (requestId === spotlightRequestRef.current) setSpotlights([]);
    }
  }, [debouncedSpotQuery]);

  const loadChallenges = useCallback(async () => {
    try {
      const { data } = await listChallenges();
      setChallenges(data?.items || []);
    } catch {
      setChallenges([]);
    }
  }, []);

  const loadAchievements = useCallback(async () => {
    if (!readAuth()) {
      setAchievementsData(null);
      return;
    }
    try {
      const { data } = await getAchievements();
      setAchievementsData(data || null);
    } catch {
      setAchievementsData(null);
    }
  }, []);

  const loadSavedAndPrefs = useCallback(async () => {
    const reqId = ++prefsRequestRef.current;
    if (!readAuth()) {
      setSavedItems([]);
      setPrefs({ interests: [], climatePreference: '', hideAchievements: false });
      return;
    }
    try {
      const [sRes, pRes] = await Promise.all([getSavedContent(), getEngagementPreferences()]);
      if (reqId !== prefsRequestRef.current) return;
      setSavedItems(sRes.data?.items || []);
      if (pRes.data?.preferences && !prefsDirtyRef.current) {
        setPrefs(pRes.data.preferences);
      }
    } catch {
      if (reqId === prefsRequestRef.current) {
        toast.error('Unable to load your saved content and preferences.');
      }
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'for-you') loadForYou();
    else if (activeTab === 'tips') loadTips();
    else if (activeTab === 'collections') loadCollections();
    else if (activeTab === 'ingredients') loadSpotlights();
    else if (activeTab === 'challenges') loadChallenges();
    else if (activeTab === 'achievements') loadAchievements();
    else if (activeTab === 'saved') loadSavedAndPrefs();
  }, [activeTab, isAuthenticated, loadForYou, loadTips, loadCollections, loadSpotlights, loadChallenges, loadAchievements, loadSavedAndPrefs]);

  const handleSave = async (itemType, itemId, title, category, domain) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to save content.');
      return;
    }
    try {
      const { data } = await saveEngagementItem({ itemType, itemId, title, category, domain });
      toast.success(data?.alreadySaved ? 'Already in your saved list.' : 'Saved to your reading list.');
      if (activeTab === 'for-you') loadForYou();
      else if (activeTab === 'tips') loadTips();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save item.');
    }
  };

  const handleInteraction = async (contentId, action, msg = '') => {
    if (!isAuthenticated) {
      toast.info('Sign in to save reading progress or feedback.');
      return;
    }
    try {
      await recordEngagementInteraction(contentId, action);
      if (msg) toast.success(msg);
      else if (action === 'dismiss') toast.info('Item dismissed from your feed.');
      if (selectedArticle?.contentId === contentId) {
        setSelectedArticle((prev) => ({
          ...prev,
          ...(action === 'read' ? { isRead: true } : {}),
          ...(action === 'complete_tip' ? { isCompletedTip: true, isRead: true } : {}),
          ...(action === 'helpful' || action === 'not_helpful' ? { helpfulVote: action } : {}),
        }));
      }
      if (activeTab === 'for-you') loadForYou();
      else if (activeTab === 'tips') loadTips();
    } catch {
      toast.error('Could not update content preference.');
    }
  };

  const handleShareArticle = async (article) => {
    if (!article) return;
    const shareUrl = `${window.location.origin}/discover?article=${encodeURIComponent(article.contentId)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, text: article.summary, url: shareUrl });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Article link copied to clipboard.');
        return;
      }
      toast.info(shareUrl);
    } catch {
      // User cancelled share sheet
    }
  };

  const handleChallengeAction = async (challengeId, action, successMessage = '') => {
    if (challengeBusyId) return;
    setChallengeBusyId(challengeId);
    try {
      await action();
      if (successMessage) toast.success(successMessage);
      await loadChallenges();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update this challenge. Please try again.');
    } finally {
      setChallengeBusyId(null);
    }
  };

  const handleRemoveSaved = async (itemType, itemId) => {
    const key = String(itemType) + ':' + String(itemId);
    if (removingSavedId) return;
    setRemovingSavedId(key);
    try {
      await removeSavedEngagementItem(itemType, itemId);
      setSavedItems((prev) => prev.filter((item) => !(item.itemType === itemType && String(item.itemId) === String(itemId))));
      toast.success('Removed from your saved items.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove this saved item.');
    } finally {
      setRemovingSavedId(null);
    }
  };

  const toggleInterest = (tag) => {
    prefsDirtyRef.current = true;
    setPrefs((p) => {
      const list = p.interests || [];
      return {
        ...p,
        interests: list.includes(tag) ? list.filter((t) => t !== tag) : [...list, tag],
      };
    });
  };

  const handleSavePrefs = async () => {
    if (savingPrefs) return;
    setSavingPrefs(true);
    try {
      const { data } = await saveEngagementPreferences(prefs);
      prefsDirtyRef.current = false;
      if (data?.preferences) setPrefs(data.preferences);
      toast.success('Interests saved! Your For You feed will reflect them.');
    } catch {
      toast.error('Could not save preferences.');
    } finally {
      setSavingPrefs(false);
    }
  };

  const openArticle = (item) => {
    setSelectedArticle(item);
    setRelatedArticles([]);
    getEngagementContentDetail(item.contentId)
      .then(({ data }) => {
        if (Array.isArray(data?.relatedContent)) setRelatedArticles(data.relatedContent);
      })
      .catch(() => {});
    if (isAuthenticated) recordEngagementInteraction(item.contentId, 'view').catch(() => {});
  };

  return (
    <div className="dashboard-page rh-page rh-page--compact-cards rh-page--discover">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="lavender"
          breadcrumbs={[
            { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
            { label: 'Discover & Guides' },
          ]}
          eyebrow="Discover & Education"
          title="Daily Tips, Personalized Feed, Collections & Milestones"
          subtitle="Published directly through the canonical RadiantSkincare CMS pipeline — trustworthy skincare, haircare, and ingredient guidance with zero fake metrics."
          actions={
            <Link to="/learn" className="btn btn-secondary btn-sm">
              Structured Courses →
            </Link>
          }
        />

        <div className="rh-tabs" role="tablist" aria-label="Discover sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`rh-tab-btn${activeTab === t.id ? ' is-active' : ''}`}
              onClick={() => handleTabChange(t.id)}
            >
              <Icon name={t.icon} size={16} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {activeTab === 'for-you' && (
          <div>
            <FeaturedTipsPair
              skincareTip={skincareTip}
              haircareTip={haircareTip}
              dateKey={tipDateKey}
              isAuthenticated={isAuthenticated}
              onSave={handleSave}
              onComplete={(id) => handleInteraction(id, 'complete_tip', 'Marked daily tip complete!')}
            />

            {dailyTip && !skincareTip && !haircareTip && (
              <section className="rh-panel" aria-labelledby="daily-tip-heading">
                <div className="rh-card-head">
                  <div>
                    <span className="rh-badge rh-badge--purple" style={{ marginBottom: '0.4rem' }}>
                      {dailyTip.personalized ? 'Personalized Daily Tip' : 'Daily Tip'}
                    </span>
                    <h2 id="daily-tip-heading" style={{ margin: '0.2rem 0' }}>{dailyTip.title}</h2>
                  </div>
                  <div className="rh-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleSave('tip', dailyTip.contentId, dailyTip.title, dailyTip.category, dailyTip.domain)}
                    >
                      Save Tip
                    </button>
                    {isAuthenticated && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleInteraction(dailyTip.contentId, 'dismiss')}
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                </div>
                <p style={{ margin: '0.4rem 0' }}>{dailyTip.body}</p>
                <div className="rh-muted">
                  Why shown: {dailyTip.recommendationReason} · Source: {dailyTip.sourceReference}
                </div>
              </section>
            )}

            <section className="rh-panel">
              <div className="rh-header">
                <div>
                  <h2 style={{ margin: 0 }}>For You Feed ({feedPagination.total || feedItems.length})</h2>
                  <p className="rh-muted">Rule-based, explainable ranking synced with Admin CMS publications.</p>
                </div>
                <div className="rh-header-filters">
                  <input
                    type="search"
                    className="form-input rh-filter-input"
                    placeholder="Search guides & tips..."
                    aria-label="Search educational guides and tips"
                    value={feedQuery}
                    onChange={(e) => setFeedQuery(e.target.value)}
                  />
                  <select
                    className="form-select rh-filter-select"
                    aria-label="Filter feed by topic"
                    value={feedDomain}
                    onChange={(e) => {
                      setFeedDomain(e.target.value);
                      setFeedPage(1);
                    }}
                  >
                    <option value="all">All topics</option>
                    <option value="skincare">Skincare</option>
                    <option value="haircare">Haircare</option>
                    <option value="ingredients">Ingredients</option>
                    <option value="self_care">Self-care</option>
                  </select>
                </div>
              </div>

              <div className="filter-chips" style={{ marginBottom: '1rem' }} role="group" aria-label="Sort feed">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className="chip"
                    aria-pressed={feedSort === opt.id}
                    onClick={() => {
                      setFeedSort(opt.id);
                      setFeedPage(1);
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {loadingFeed ? (
                <div className="rh-empty" role="status">
                  <span className="spinner" aria-hidden="true" /> Loading feed…
                </div>
              ) : feedItems.length === 0 ? (
                <div className="rh-empty">
                  <p className="rh-muted">No matching educational content found. Try clearing filters.</p>
                </div>
              ) : (
                <>
                  <div className="rh-grid">
                    {feedItems.map((item) => (
                      <article key={item.contentId} className="rh-card">
                        <div
                          className="rh-card-head"
                          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center', marginBottom: '0.35rem' }}
                        >
                          <span className="rh-badge rh-badge--info">{formatLabel(item.contentType)}</span>
                          <span className="rh-badge rh-badge--muted">{formatLabel(item.domain)}</span>
                          <span className="rh-badge rh-badge--muted">{item.readingMinutes || 1} min</span>
                          {item.isRead && <span className="rh-badge rh-badge--success">Read</span>}
                        </div>
                        <h3 style={{ margin: '0.2rem 0' }}>{item.title}</h3>
                        <p className="rh-muted" style={{ margin: 0 }}>{item.summary}</p>
                        <div className="rh-muted" style={{ fontSize: '0.72rem' }}>
                          {item.recommendationReason}
                        </div>
                        <div className="rh-actions" style={{ marginTop: 'auto' }}>
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => openArticle(item)}>
                            Read
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleSave('article', item.contentId, item.title, item.category, item.domain)}
                          >
                            {item.isSaved ? 'Saved' : 'Save'}
                          </button>
                          {isAuthenticated && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleInteraction(item.contentId, 'dismiss')}
                            >
                              Dismiss
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>

                  {feedPagination.totalPages > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.15rem', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <span className="rh-muted">
                        Page {feedPagination.page} of {feedPagination.totalPages} ({feedPagination.total} items)
                      </span>
                      <div className="rh-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={feedPagination.page <= 1}
                          onClick={() => setFeedPage((p) => Math.max(1, p - 1))}
                        >
                          ← Previous
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={feedPagination.page >= feedPagination.totalPages}
                          onClick={() => setFeedPage((p) => Math.min(feedPagination.totalPages, p + 1))}
                        >
                          Next →
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}

        {activeTab === 'tips' && (
          <div>
            <FeaturedTipsPair
              skincareTip={skincareTip}
              haircareTip={haircareTip}
              dateKey={tipDateKey}
              isAuthenticated={isAuthenticated}
              onSave={handleSave}
              onComplete={(id) => handleInteraction(id, 'complete_tip', 'Marked daily tip complete!')}
            />
            <DailyTipsPanel
              tips={tipsItems}
              domainFilter={tipsDomain}
              onDomainChange={setTipsDomain}
              isAuthenticated={isAuthenticated}
              onOpenArticle={openArticle}
              onSave={handleSave}
              onComplete={(id) => handleInteraction(id, 'complete_tip', 'Marked tip complete!')}
            />
          </div>
        )}

        {activeTab === 'collections' && (
          <EditorialCollectionsPanel
            collections={collections}
            onOpenContentId={openArticleById}
          />
        )}

        {activeTab === 'ingredients' && (
          <section className="rh-panel">
            <div className="rh-header">
              <div>
                <h2 style={{ margin: 0 }}>Ingredient Spotlights</h2>
                <p className="rh-muted">Reuses verified records from the Ingredient Knowledge Base—no duplicate ingredient database.</p>
              </div>
              <input
                type="search"
                className="form-input rh-filter-input"
                placeholder="Search spotlight ingredient..."
                aria-label="Search spotlight ingredient"
                value={spotQuery}
                onChange={(e) => setSpotQuery(e.target.value)}
              />
            </div>
            {spotlights.length === 0 ? (
              <div className="rh-empty" role="status">
                <h3>No ingredient spotlights available</h3>
                <p className="rh-muted">Try another search, or browse the full Ingredient Library for the complete knowledge base.</p>
                <Link to="/ingredients" className="btn btn-secondary btn-sm">Open Ingredient Library</Link>
              </div>
            ) : (
              <div className="rh-grid">
                {spotlights.map((ing) => (
                <article key={ing.ingredientId} className="rh-card">
                  <div className="rh-card-head">
                    <h3 style={{ margin: 0 }}>{ing.name}</h3>
                    <span className="rh-badge rh-badge--purple">{ing.category}</span>
                  </div>
                  <p className="rh-muted" style={{ margin: 0 }}>{ing.generalFunction}</p>
                  {ing.precautions && (
                    <div className="rh-muted"><strong>Precautions:</strong> {ing.precautions}</div>
                  )}
                  <div className="rh-actions" style={{ marginTop: 'auto' }}>
                    <Link
                      to={`/ingredients/${encodeURIComponent(ing.ingredientId)}`}
                      className="btn btn-primary btn-sm"
                    >
                      Details
                    </Link>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleSave('ingredient_spotlight', ing.ingredientId, ing.name, ing.category, ing.domain)}
                    >
                      Save Spotlight
                    </button>
                  </div>
                </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'challenges' && (
          <section className="rh-panel">
            <h2 style={{ marginTop: 0 }}>Optional Habit Challenges</h2>
            <p className="rh-muted">Joining a challenge never modifies your tracked routine, and completing it never guarantees cosmetic outcomes. No public leaderboards.</p>
            {challenges.length === 0 ? (
              <div className="rh-empty" role="status">
                <h3>No active challenges right now</h3>
                <p className="rh-muted">New optional habit challenges will appear here when they are published. You can still explore tips, collections and ingredient guidance.</p>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleTabChange('tips')}>Explore Daily Tips</button>
              </div>
            ) : (
              <div className="rh-grid">
                {challenges.map((ch) => {
                const part = ch.participation;
                const doneCount = (part?.activityLogs || []).filter((l) => l.status === 'completed').length;
                return (
                  <article key={ch.challengeId} className="rh-card">
                    <div className="rh-card-head">
                      <div>
                        <h3 style={{ margin: 0 }}>{ch.title}</h3>
                        <div className="rh-muted">{ch.category} · {ch.durationDays} days</div>
                      </div>
                      {part && (
                        <span className={`rh-badge ${part.status === 'completed' ? 'rh-badge--success' : 'rh-badge--purple'}`}>
                          {part.status}
                        </span>
                      )}
                    </div>
                    <p className="rh-muted" style={{ margin: 0 }}>{ch.description}</p>
                    <div className="rh-muted"><strong>Goal:</strong> {ch.completionCriteria}</div>
                    {part && <div className="rh-muted">Logged check-ins: {doneCount}</div>}
                    <div className="rh-actions" style={{ marginTop: 'auto' }}>
                      {!isAuthenticated ? (
                        <Link to="/login" className="btn btn-secondary btn-sm">Sign in to Join</Link>
                      ) : !part || part.status === 'left' ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={challengeBusyId === ch.challengeId}
                          onClick={() => handleChallengeAction(ch.challengeId, () => joinChallenge(ch.challengeId), 'Joined challenge!')}
                        >
                          {challengeBusyId === ch.challengeId ? 'Joining…' : 'Join Challenge'}
                        </button>
                      ) : (
                        <>
                          {part.status === 'active' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={challengeBusyId === ch.challengeId}
                              onClick={() => handleChallengeAction(ch.challengeId, () => logChallengeActivity(ch.challengeId, { status: 'completed' }), 'Activity logged!')}
                            >
                              {challengeBusyId === ch.challengeId ? 'Logging…' : 'Log Today'}
                            </button>
                          )}
                          {part.status === 'active' && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={challengeBusyId === ch.challengeId}
                              onClick={() => handleChallengeAction(ch.challengeId, () => updateChallengeStatus(ch.challengeId, 'completed'), 'Challenge completed.')}
                            >
                              Complete
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={challengeBusyId === ch.challengeId}
                            onClick={() => handleChallengeAction(ch.challengeId, () => updateChallengeStatus(ch.challengeId, part.status === 'paused' ? 'active' : 'paused'), part.status === 'paused' ? 'Challenge resumed.' : 'Challenge paused.')}
                          >
                            {challengeBusyId === ch.challengeId ? 'Updating…' : part.status === 'paused' ? 'Resume' : 'Pause'}
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === 'achievements' && (
          <section className="rh-panel">
            {!isAuthenticated ? (
              <div className="rh-empty">
                <h3>Sign in to view your milestones</h3>
                <p className="rh-muted">Achievements are calculated strictly from your real saved routines, journal entries, check-ins, and challenges.</p>
                <Link to="/login" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>Sign In</Link>
              </div>
            ) : (
              <>
                <div className="rh-header">
                  <div>
                    <h2 style={{ margin: 0 }}>Personal Achievements ({achievementsData?.earnedCount ?? 0}/{achievementsData?.definitions?.length ?? 8})</h2>
                    <p className="rh-muted">Reproducible milestones earned solely from genuine activity—zero fake awards or rankings.</p>
                  </div>
                </div>
                <div className="rh-grid">
                  {(achievementsData?.definitions || []).map((ach) => (
                    <article key={ach.achievementId} className="rh-card">
                      <div className="rh-card-head">
                        <h3 style={{ margin: 0 }}>{ach.title}</h3>
                        <span className={`rh-badge ${ach.unlocked ? 'rh-badge--success' : 'rh-badge--muted'}`}>
                          {ach.unlocked ? 'Earned' : 'Locked'}
                        </span>
                      </div>
                      <p className="rh-muted" style={{ margin: 0 }}>{ach.description}</p>
                      <div className="rh-muted">
                        {ach.unlocked ? ach.evidenceSummary : `Criteria: ${ach.criteriaText}`}
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {activeTab === 'saved' && (
          <div>
            {!isAuthenticated ? (
              <section className="rh-panel">
                <div className="rh-empty">
                  <h3>Sign in to manage saved guides &amp; interests</h3>
                  <Link to="/login" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>Sign In</Link>
                </div>
              </section>
            ) : (
              <>
                <section className="rh-panel">
                  <h2 style={{ marginTop: 0 }}>My Interests &amp; Seasonal Preference</h2>
                  <div className="rh-days-row" style={{ marginBottom: '1rem' }}>
                    {INTEREST_OPTIONS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        className="chip"
                        aria-pressed={(prefs.interests || []).includes(tag)}
                        onClick={() => toggleInterest(tag)}
                      >
                        {tag.replace(/_/g, ' ')}
                      </button>
                    ))}
                  </div>
                  <div className="rh-actions">
                    <select
                      className="form-select"
                      style={{ width: '170px' }}
                      aria-label="Preferred climate"
                      value={prefs.climatePreference || ''}
                      onChange={(e) => setPrefs((p) => ({ ...p, climatePreference: e.target.value }))}
                    >
                      <option value="">No climate pref</option>
                      <option value="hot">Hot</option>
                      <option value="humid">Humid</option>
                      <option value="dry">Dry</option>
                      <option value="cold">Cold</option>
                      <option value="mild">Mild</option>
                    </select>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={savingPrefs}
                      onClick={handleSavePrefs}
                    >
                      {savingPrefs ? 'Saving…' : 'Save Interests'}
                    </button>
                  </div>
                </section>

                <section className="rh-panel">
                  <h2 style={{ marginTop: 0 }}>Saved Educational Content ({savedItems.length})</h2>
                  {savedItems.length === 0 ? (
                    <p className="rh-muted">Nothing saved yet. Bookmark tips, guides, or ingredient spotlights from For You.</p>
                  ) : (
                    <div className="rh-stack">
                      {savedItems.map((s) => (
                        <div key={`${s.itemType}-${s.itemId}`} className="rh-step-row">
                          <div>
                            <strong>{s.title}</strong>
                            <div className="rh-muted">
                              {formatLabel(s.itemType)} · {formatLabel(s.category)} · {formatLabel(s.domain)}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={removingSavedId === (String(s.itemType) + ':' + String(s.itemId))}
                            onClick={() => handleRemoveSaved(s.itemType, s.itemId)}
                          >
                            {removingSavedId === (String(s.itemType) + ':' + String(s.itemId)) ? 'Removing…' : 'Remove'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedArticle)}
        onClose={() => setSelectedArticle(null)}
        title={selectedArticle?.title || 'Guide'}
      >
        {selectedArticle && (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="rh-days-row" style={{ flexWrap: 'wrap', gap: '0.4rem' }}>
              <span className="rh-badge rh-badge--purple">{formatLabel(selectedArticle.category)}</span>
              <span className="rh-badge rh-badge--info">{formatLabel(selectedArticle.evidenceLevel)}</span>
              <span className="rh-badge rh-badge--muted">{selectedArticle.readingMinutes || 1} min read</span>
            </div>
            <p style={{ whiteSpace: 'pre-line', lineHeight: 1.65, margin: 0 }}>{selectedArticle.body}</p>
            {selectedArticle.actionPrompt && (
              <div style={{ padding: '0.7rem 0.9rem', borderRadius: '10px', background: '#f5f2fc', color: 'var(--color-primary)', fontSize: '0.88rem' }}>
                <strong>Try this habit:</strong> {selectedArticle.actionPrompt}
              </div>
            )}
            {Array.isArray(selectedArticle.relatedIngredients) && selectedArticle.relatedIngredients.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.84rem' }}>Related ingredients:</strong>
                {selectedArticle.relatedIngredients.map((id) => (
                  <Link
                    key={id}
                    to={`/ingredients/${encodeURIComponent(id)}`}
                    className="rh-badge rh-badge--info"
                    style={{ textDecoration: 'none' }}
                    onClick={() => setSelectedArticle(null)}
                  >
                    {formatLabel(id.replace(/-/g, ' '))}
                  </Link>
                ))}
              </div>
            )}
            <p className="rh-muted" style={{ margin: 0, fontSize: '0.8rem' }}>
              Source: {selectedArticle.sourceReference} · Reviewed: {selectedArticle.lastReviewedAt || 'Current'} · By: {selectedArticle.authorAttribution || 'RadiantSkincare Editorial'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleSave(selectedArticle.contentType === 'quick_tip' ? 'tip' : 'article', selectedArticle.contentId, selectedArticle.title, selectedArticle.category, selectedArticle.domain)}
              >
                {selectedArticle.isSaved ? 'Saved' : 'Save'}
              </button>
              {isAuthenticated && (
                <>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleInteraction(selectedArticle.contentId, selectedArticle.contentType === 'quick_tip' ? 'complete_tip' : 'read', 'Marked as completed!')}
                  >
                    {selectedArticle.isRead || selectedArticle.isCompletedTip ? 'Completed' : 'Mark as Read'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    aria-pressed={selectedArticle.helpfulVote === 'helpful'}
                    onClick={() => handleInteraction(selectedArticle.contentId, 'helpful', 'Thanks for your feedback!')}
                  >
                    Helpful
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    aria-pressed={selectedArticle.helpfulVote === 'not_helpful'}
                    onClick={() => handleInteraction(selectedArticle.contentId, 'not_helpful', 'Feedback noted.')}
                  >
                    Not Helpful
                  </button>
                </>
              )}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleShareArticle(selectedArticle)}>
                Share
              </button>
            </div>
            {relatedArticles.length > 0 && (
              <div style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
                <strong style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.86rem' }}>Related reading</strong>
                <div style={{ display: 'grid', gap: '0.35rem' }}>
                  {relatedArticles.map((rel) => (
                    <button
                      key={rel.contentId}
                      type="button"
                      style={{ border: 'none', background: 'transparent', padding: 0, textAlign: 'left', color: 'var(--color-primary)', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.84rem' }}
                      onClick={() => openArticleById(rel.contentId)}
                    >
                      {rel.title} ({rel.readingMinutes || 1} min)
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default DiscoverHub;
