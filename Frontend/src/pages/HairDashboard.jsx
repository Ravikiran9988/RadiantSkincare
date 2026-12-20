import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { getHaircarePlan, getHairProfile } from '../services/api.js';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';

function HairDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([getHairProfile(), getHaircarePlan()])
      .then(([profRes, planRes]) => {
        if (!active) return;
        if (profRes.status === 'fulfilled' && profRes.value?.data?.hasHairProfile) {
          setProfile(profRes.value.data.profile || null);
        }
        if (planRes.status === 'fulfilled' && planRes.value?.data?.plan) {
          setPlan(planRes.value.data.plan);
        }
        if (profRes.status === 'rejected' && planRes.status === 'rejected') {
          setError('Could not load your Hair Care dashboard right now.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Hair Care', to: '/haircare/overview' },
            { label: 'Hair Dashboard' },
          ]}
        />

        <header className="dashboard-header">
          <div>
            <span className="eyebrow">
              <BrandSparkle size={13} /> Hair Care Workspace
            </span>
            <h1>Hair Care Dashboard</h1>
            <p>Your hair profile, porosity &amp; scalp notes, wash-day plan, and learning links.</p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/haircare" className="btn btn-primary">
              Hair Profile &amp; Quiz
            </Link>
            <Link to="/haircare-plan" className="btn btn-secondary">
              Weekly Care Plan
            </Link>
          </div>
        </header>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
            <span>{error}</span>
          </div>
        )}

        <div className="quick-start-grid" style={{ marginBottom: '1.5rem' }}>
          <section className="card">
            <h2 className="card-title">Hair Profile</h2>
            {loading ? (
              <p className="card-subtitle">Loading hair profile…</p>
            ) : profile ? (
              <>
                <p style={{ margin: '0.5rem 0 0.25rem' }}>
                  <strong>Type:</strong> {profile.hairType?.value || 'Not specified'}
                  {profile.hairType?.subcategory ? ` (${profile.hairType.subcategory})` : ''}
                </p>
                <p className="card-subtitle">
                  Porosity: {profile.porosity?.value || 'Not specified'} · Scalp:{' '}
                  {profile.scalpType?.value || 'Not specified'}
                </p>
                <Link to="/haircare" className="btn btn-secondary btn-sm">
                  Update Profile
                </Link>
              </>
            ) : (
              <EmptyState
                icon="leaf"
                title="No hair profile yet"
                description="Complete the short guided questionnaire to save your hair preferences."
                actionLabel="Start Hair Questionnaire"
                actionTo="/haircare"
              />
            )}
          </section>

          <section className="card">
            <h2 className="card-title">Weekly Haircare Plan</h2>
            {loading ? (
              <p className="card-subtitle">Loading haircare plan…</p>
            ) : plan ? (
              <>
                <p style={{ fontWeight: 600, margin: '0.5rem 0 0.25rem' }}>
                  Plan v{plan.version || 1} saved
                </p>
                <p className="card-subtitle">Adjust your wash-day cadence and optional care steps anytime.</p>
                <Link to="/haircare-plan" className="btn btn-secondary btn-sm">
                  Open Weekly Plan
                </Link>
              </>
            ) : (
              <EmptyState
                icon="clipboard"
                title="No haircare plan yet"
                description="Create a flexible wash-day and conditioning outline based on your profile."
                actionLabel="Build Haircare Plan"
                actionTo="/haircare-plan"
              />
            )}
          </section>
        </div>

        <section className="card">
          <h2 className="card-title">Hair Care Shortcuts</h2>
          <div className="quick-start-grid">
            <Link to="/routines" className="quick-start-card">
              <strong><Icon name="history" size={16} /> Routine Studio</strong>
              <span>Track wash days, masks, and shelf expiry.</span>
            </Link>
            <Link to="/intelligence" className="quick-start-card">
              <strong><Icon name="shield" size={16} /> Ingredients Guide</strong>
              <span>Read plain-language ingredient functions &amp; cautions.</span>
            </Link>
            <Link to="/journal" className="quick-start-card">
              <strong><Icon name="chart" size={16} /> Hair Journal</strong>
              <span>Record wash-day reflections and scalp comfort notes.</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default HairDashboard;
