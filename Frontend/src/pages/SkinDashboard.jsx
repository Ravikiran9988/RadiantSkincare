import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { fetchDashboardData, getSkincarePlan } from '../services/api.js';
import '../components/ui/BeginnerUI.css';
import './Dashboard.css';

function SkinDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [checklist, setChecklist] = useState([]);
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([fetchDashboardData(), getSkincarePlan()])
      .then(([dashRes, planRes]) => {
        if (!active) return;
        if (dashRes.status === 'fulfilled') {
          setHistory(Array.isArray(dashRes.value?.data?.analysisHistory) ? dashRes.value.data.analysisHistory : []);
          setChecklist(Array.isArray(dashRes.value?.data?.routineChecklist) ? dashRes.value.data.routineChecklist : []);
        }
        if (planRes.status === 'fulfilled' && planRes.value?.data?.plan) {
          setPlan(planRes.value.data.plan);
        }
        if (dashRes.status === 'rejected' && planRes.status === 'rejected') {
          setError('Could not load your Skin Care dashboard right now.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const doneCount = checklist.filter((i) => i.done).length;
  const latest = history[0] || null;

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Skin Care', to: '/skin' },
            { label: 'Skin Dashboard' },
          ]}
        />

        <header className="dashboard-header">
          <div>
            <span className="eyebrow">
              <BrandSparkle size={13} /> Skin Care Workspace
            </span>
            <h1>Skin Care Dashboard</h1>
            <p>Your skin profile, latest screening observations, AM/PM plan, and quick actions.</p>
          </div>
          <div className="dashboard-header-actions">
            <Link to="/ai-consultation" className="btn btn-primary">
              Start Skin Analysis
            </Link>
            <Link to="/skincare-plan" className="btn btn-secondary">
              My Skincare Plan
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
            <h2 className="card-title">Latest Screening</h2>
            {loading ? (
              <p className="card-subtitle">Loading screening records…</p>
            ) : latest ? (
              <>
                <p style={{ fontWeight: 600, margin: '0.5rem 0 0.25rem' }}>{latest.result || 'Skin Screening'}</p>
                <p className="card-subtitle">
                  {latest.date ? new Date(latest.date).toLocaleDateString() : 'Recent'}
                  {latest.skinType ? ` · ${latest.skinType}` : ''}
                  {typeof latest.confidence === 'number' ? ` · Confidence: ${latest.confidence}%` : ''}
                </p>
                <Link to="/dashboard" className="btn btn-secondary btn-sm">
                  View History
                </Link>
              </>
            ) : (
              <EmptyState
                icon="scan"
                title="No screening yet"
                description="Run an optional AI-assisted skin analysis when you are ready."
                actionLabel="Start Skin Analysis"
                actionTo="/ai-consultation"
              />
            )}
          </section>

          <section className="card">
            <h2 className="card-title">Routine Progress</h2>
            {loading ? (
              <p className="card-subtitle">Loading routine steps…</p>
            ) : checklist.length > 0 ? (
              <>
                <p style={{ fontWeight: 600, margin: '0.5rem 0 0.25rem' }} className="tabular-nums">
                  {doneCount} of {checklist.length} steps checked today
                </p>
                <p className="card-subtitle">Track detailed schedules and history in Routine Studio.</p>
                <Link to="/routines" className="btn btn-secondary btn-sm">
                  Open Routine Studio
                </Link>
              </>
            ) : (
              <EmptyState
                icon="clipboard"
                title="No routine yet"
                description="Build a calm morning and evening routine that fits your day."
                actionLabel="Create Routine"
                actionTo="/routines"
              />
            )}
          </section>

          <section className="card">
            <h2 className="card-title">Saved Skincare Plan</h2>
            {loading ? (
              <p className="card-subtitle">Loading skincare plan…</p>
            ) : plan ? (
              <>
                <p style={{ fontWeight: 600, margin: '0.5rem 0 0.25rem' }}>
                  Plan v{plan.version || 1} active
                </p>
                <p className="card-subtitle">Review AM/PM suggestions, precautions, and product categories.</p>
                <Link to="/skincare-plan" className="btn btn-secondary btn-sm">
                  Open Plan
                </Link>
              </>
            ) : (
              <EmptyState
                icon="sparkle"
                title="No saved plan yet"
                description="Generate a personalized AM/PM skincare plan from your preferences."
                actionLabel="Build Skincare Plan"
                actionTo="/skincare-plan"
              />
            )}
          </section>
        </div>

        <section className="card">
          <h2 className="card-title">Skin Care Shortcuts</h2>
          <div className="quick-start-grid">
            <Link to="/products" className="quick-start-card">
              <strong><Icon name="bottle" size={16} /> Explore Products</strong>
              <span>Browse 132 validated formulation references.</span>
            </Link>
            <Link to="/intelligence" className="quick-start-card">
              <strong><Icon name="shield" size={16} /> Ingredients Guide</strong>
              <span>Check ingredient functions &amp; active compatibility.</span>
            </Link>
            <Link to="/journal" className="quick-start-card">
              <strong><Icon name="chart" size={16} /> Skin Journal</strong>
              <span>Record observations and review progress summaries.</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default SkinDashboard;
