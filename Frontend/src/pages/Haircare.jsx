import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import { Icon } from '../components/GlowIcon.jsx';
import HairProfileForm from '../components/haircare/HairProfileForm.jsx';
import HairManualAssessment from '../components/haircare/HairManualAssessment.jsx';
import HairRecommendationCard from '../components/haircare/HairRecommendationCard.jsx';
import HairEducationPanel from '../components/haircare/HairEducationPanel.jsx';
import {
  getHaircareCatalogStatus,
  getHaircareEducation,
  getHaircareQuestionnaire,
  getHairProfile,
  getHairRecommendations,
  previewHairAssessment,
  saveHairProfile,
  submitHairAssessment,
} from '../services/api.js';
import './Haircare.css';

const HAIRCARE_TABS = [
  { id: 'education', label: 'Education Hub' },
  { id: 'assessment', label: 'Guided Assessment' },
  { id: 'profile', label: 'Hair Profile' },
  { id: 'recommendations', label: 'Recommendations' },
];
const VALID_HAIRCARE_TABS = new Set(HAIRCARE_TABS.map((tab) => tab.id));

function Haircare() {
  const isAuthenticated =
    localStorage.getItem('isLoggedIn') === 'true' &&
    Boolean(localStorage.getItem('token'));
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const initialTab = VALID_HAIRCARE_TABS.has(requestedTab) ? requestedTab : 'education';
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const requested = searchParams.get('tab');
    setActiveTab(VALID_HAIRCARE_TABS.has(requested) ? requested : 'education');
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    if (!VALID_HAIRCARE_TABS.has(tabId)) return;
    setActiveTab(tabId);
    const next = new URLSearchParams(searchParams);
    if (tabId === 'education') next.delete('tab');
    else next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [education, setEducation] = useState(null);
  const [questionnaire, setQuestionnaire] = useState(null);
  const [catalogStatus, setCatalogStatus] = useState(null);
  const [profile, setProfile] = useState(null);
  const [hasHairProfile, setHasHairProfile] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [eduRes, qRes, catRes] = await Promise.all([
        getHaircareEducation(),
        getHaircareQuestionnaire(),
        getHaircareCatalogStatus(),
      ]);
      setEducation(eduRes.data || null);
      setQuestionnaire(qRes.data || null);
      setCatalogStatus(catRes.data || null);

      if (isAuthenticated) {
        const [profRes, recRes] = await Promise.all([
          getHairProfile(),
          getHairRecommendations(),
        ]);
        setHasHairProfile(Boolean(profRes.data?.hasHairProfile));
        setProfile(profRes.data?.profile || null);
        setRecommendations(recRes.data || null);
      } else {
        setHasHairProfile(false);
        setProfile(null);
        setRecommendations(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load Hair Intelligence content right now.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveProfile = async (payload) => {
    setSavingProfile(true);
    try {
      const { data } = await saveHairProfile(payload);
      setProfile(data.profile || null);
      setHasHairProfile(true);
      const recRes = await getHairRecommendations();
      setRecommendations(recRes.data || null);
      toast.success('Hair profile saved and recommendations refreshed.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleEvaluateAssessment = async (answers, shouldSave) => {
    if (!isAuthenticated) {
      const { data } = await previewHairAssessment(answers);
      return data;
    }
    const { data } = await submitHairAssessment(answers, shouldSave);
    if (data.profile) {
      setProfile(data.profile);
      setHasHairProfile(true);
    }
    if (data.recommendations) {
      setRecommendations(data.recommendations);
    }
    toast.success('Hair assessment saved.');
    return data;
  };

  return (
    <div className="dashboard-page hair-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="hair"
          breadcrumbs={[
            { label: 'Home', to: isAuthenticated ? '/dashboard' : '/' },
            { label: 'Hair Care', to: '/haircare/dashboard' },
            { label: 'Hair Intelligence' },
          ]}
          eyebrow="Hair Intelligence · Separate from skin profile"
          title="Understand Your Hair & Scalp"
          subtitle="Learn about hair types, porosity, and scalp comfort, try a guided self-check, and receive explainable category-level haircare guidance."
          actions={
            isAuthenticated ? (
              <Link to="/haircare-plan" className="btn btn-primary">Open My Haircare Plan</Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary">Log In</Link>
                <Link to="/register" className="btn btn-primary">Create Account</Link>
              </>
            )
          }
        />

        {catalogStatus && !catalogStatus.productCatalogAvailable && (
          <div className="hair-banner hair-banner--warn" role="status">
            <span>
              <strong>Catalog notice:</strong> {catalogStatus.note}
            </span>
          </div>
        )}

        <nav className="hair-tabs" aria-label="Haircare sections">
          {HAIRCARE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className="chip"
              aria-pressed={activeTab === tab.id}
              onClick={() => handleTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {loading ? (
          <div className="card loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            <span>Loading Hair Intelligence…</span>
          </div>
        ) : error ? (
          <div className="hair-banner hair-banner--error" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadAll}>
              Try again
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'education' && <HairEducationPanel education={education} />}

            {activeTab === 'assessment' && (
              isAuthenticated ? (
                <HairManualAssessment
                  questionnaire={questionnaire}
                  isAuthenticated={isAuthenticated}
                  onEvaluate={handleEvaluateAssessment}
                />
              ) : (
                <div className="hair-card">
                  <h2 className="hair-card-title">Sign in for Guided Hair Assessment</h2>
                  <p className="hair-body">
                    Visitors can explore all Haircare Education guides publicly. Sign in or create a free account to
                    take the guided multi-attribute hair assessment and save your results.
                  </p>
                  <div className="hair-chip-row">
                    <Link to="/login" className="btn btn-primary">Sign In</Link>
                    <Link to="/register" className="btn btn-secondary">Create Account</Link>
                  </div>
                </div>
              )
            )}

            {activeTab === 'profile' && (
              isAuthenticated ? (
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {hasHairProfile && profile && (
                    <div className="hair-grid-2">
                      <div className="hair-edu-card">
                        <span className="hair-muted">Hair type ({profile.hairType?.origin})</span>
                        <strong>
                          {profile.hairType?.value || 'Unknown'}
                          {profile.hairType?.subcategory ? ` (${profile.hairType.subcategory})` : ''}
                        </strong>
                      </div>
                      <div className="hair-edu-card">
                        <span className="hair-muted">Porosity ({profile.porosity?.origin})</span>
                        <strong>{profile.porosity?.value || 'Unknown'}</strong>
                      </div>
                      <div className="hair-edu-card">
                        <span className="hair-muted">Scalp ({profile.scalpType?.origin})</span>
                        <strong>{profile.scalpType?.value || 'Unknown'}</strong>
                      </div>
                      <div className="hair-edu-card">
                        <span className="hair-muted">Saved assessments</span>
                        <strong>{Array.isArray(profile.assessmentHistory) ? profile.assessmentHistory.length : 0}</strong>
                      </div>
                    </div>
                  )}
                  <HairProfileForm
                    education={education}
                    profile={profile}
                    onSave={handleSaveProfile}
                    saving={savingProfile}
                  />
                </div>
              ) : (
                <div className="hair-card">
                  <h2 className="hair-card-title">Sign in to save your Hair Profile</h2>
                  <p className="hair-body">
                    Visitors can explore haircare education guides and preview the guided self-check. Create a free account to save your personal hair profile, preferences, and assessment history.
                  </p>
                  <div className="hair-chip-row">
                    <Link to="/login" className="btn btn-primary">Sign In</Link>
                    <button type="button" className="btn btn-secondary" onClick={() => handleTabChange('assessment')}>
                      Preview Self-Check
                    </button>
                  </div>
                </div>
              )
            )}

            {activeTab === 'recommendations' && (
              isAuthenticated ? (
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {Array.isArray(recommendations?.notices) && recommendations.notices.length > 0 && (
                    <div className="hair-banner" role="status">
                      <ul className="hair-list">
                        {recommendations.notices.map((n, idx) => <li key={idx}>{n}</li>)}
                      </ul>
                    </div>
                  )}

                  {Array.isArray(recommendations?.categoryRecommendations) &&
                  recommendations.categoryRecommendations.length > 0 ? (
                    <div className="hair-grid-2">
                      {recommendations.categoryRecommendations.map((item) => (
                        <HairRecommendationCard key={item.category} recommendation={item} />
                      ))}
                    </div>
                  ) : (
                    <div className="hair-card">
                      <p className="hair-body">
                        No haircare category recommendations are available yet. Complete your hair profile or guided self-check to view tailored category guidance.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hair-card">
                  <h2 className="hair-card-title">Personalized Recommendations Require an Account</h2>
                  <p className="hair-body">
                    Run the self-check preview for instant educational category guidance, or sign in to save your hair profile and revisit recommendations anytime.
                  </p>
                  <div className="hair-chip-row">
                    <button type="button" className="btn btn-secondary" onClick={() => handleTabChange('assessment')}>
                      Try Self-Check Preview
                    </button>
                    <Link to="/login" className="btn btn-primary">Sign In</Link>
                  </div>
                </div>
              )
            )}

            {education?.disclaimer && (
              <p className="hair-disclaimer">
                <Icon name="shield" size={16} />
                <span>{education.disclaimer}</span>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Haircare;
