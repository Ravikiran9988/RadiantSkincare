import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { saveHairProfile } from '../services/api.js';
import './RoutineHub.css';

const CONDITION_OPTIONS = [
  'Dryness',
  'Frizz',
  'Lack of shine',
  'Tangling',
  'Breakage appearance',
  'Hair manageability',
  'Curl definition',
];

function HairTypeAssessment() {
  const isAuthenticated =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  const [form, setForm] = useState({
    curlPattern: '',
    strandThickness: '',
    density: '',
    porosity: '',
    scalpType: '',
    conditions: [],
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const toggleCondition = (cond) => {
    setForm((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(cond)
        ? prev.conditions.filter((c) => c !== cond)
        : [...prev.conditions, cond],
    }));
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setSaved(true);
      toast.info('Hair attributes previewed. Sign up or sign in to save your profile permanently.');
      return;
    }
    setSaving(true);
    try {
      await saveHairProfile({
        hairType: form.curlPattern || 'Unknown',
        strandThickness: form.strandThickness || 'Not sure',
        hairDensity: form.density || 'Not sure',
        porosity: form.porosity || 'Unknown',
        scalpType: form.scalpType || 'Unknown',
        concerns: form.conditions,
      });
      setSaved(true);
      toast.success('Hair profile saved to your account.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to save hair profile right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rh-page">
      <div className="rh-shell" style={{ paddingTop: '1.5rem', paddingBottom: '3.5rem', display: 'grid', gap: '1.25rem' }}>
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Hair Care', to: '/haircare/dashboard' },
            { label: 'Hair Type Detection' },
          ]}
        />



        <header className="rh-card">
          <div className="rh-eyebrow" style={{ marginBottom: '0.5rem' }}>
            <BrandSparkle size={14} /> Hair Type Assessment Centre
          </div>
          <h1 style={{ margin: '0 0 0.4rem', fontSize: 'clamp(1.6rem, 3vw, 2.1rem)' }}>
            Discover Your Hair Characteristics
          </h1>
          <p className="rh-muted" style={{ margin: 0 }}>
            Hair care is assessed independently from your skin type across 6 separate attributes so you can update any
            characteristic without restarting. Non-clinical educational observations only.
          </p>
        </header>

        <div
          className="rh-card"
          style={{
            borderColor: 'rgba(107, 70, 193, 0.2)',
            background: 'var(--color-primary-soft, #f3e8ff)',
          }}
        >
          <strong>AI Visual Hair Assessment status:</strong> No validated hair-vision model is currently connected in
          this build. A single photo cannot reliably measure porosity, strand thickness, hair density, or scalp
          condition—so we provide this honest, guided multi-attribute manual assessment instead of pretending AI
          detection ran.
        </div>

        <form className="rh-card" onSubmit={handleConfirm} style={{ display: 'grid', gap: '1.15rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>1. Curl Pattern</strong>
              <span className="rh-muted" style={{ fontSize: '0.82rem' }}>
                Observe naturally air-dried hair with no styling products. Patterns can differ across sections.
              </span>
              <select className="form-select" value={form.curlPattern} onChange={(e) => setForm({ ...form, curlPattern: e.target.value })}>
                <option value="">Select curl pattern…</option>
                <option value="Straight">Type 1 — Straight</option>
                <option value="Wavy">Type 2 — Wavy</option>
                <option value="Curly">Type 3 — Curly</option>
                <option value="Coily">Type 4 — Coily</option>
                <option value="Unknown">Uncertain / Mixed</option>
              </select>
            </label>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>2. Strand Thickness</strong>
              <span className="rh-muted" style={{ fontSize: '0.82rem' }}>
                Compare the feel of a single shed strand gently between fingertips (fine, medium, or coarse).
              </span>
              <select className="form-select" value={form.strandThickness} onChange={(e) => setForm({ ...form, strandThickness: e.target.value })}>
                <option value="">Select thickness…</option>
                <option value="Fine">Fine</option>
                <option value="Medium">Medium</option>
                <option value="Coarse">Coarse</option>
                <option value="Not sure">Uncertain</option>
              </select>
            </label>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>3. Hair Density (Non-clinical)</strong>
              <span className="rh-muted" style={{ fontSize: '0.82rem' }}>
                Observe how easily your scalp is visible across parted sections.
              </span>
              <select className="form-select" value={form.density} onChange={(e) => setForm({ ...form, density: e.target.value })}>
                <option value="">Select density…</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Not sure">Uncertain</option>
              </select>
            </label>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>4. Hair Porosity</strong>
              <span className="rh-muted" style={{ fontSize: '0.82rem' }}>
                Based on wetting, drying, and product-absorption feel. The water-float test is not definitive.
              </span>
              <select className="form-select" value={form.porosity} onChange={(e) => setForm({ ...form, porosity: e.target.value })}>
                <option value="">Select porosity…</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Unknown">Uncertain</option>
              </select>
            </label>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>5. Scalp Type</strong>
              <span className="rh-muted" style={{ fontSize: '0.82rem' }}>
                User-reported oiliness, dryness, or sensitivity tendency—not a medical diagnosis.
              </span>
              <select className="form-select" value={form.scalpType} onChange={(e) => setForm({ ...form, scalpType: e.target.value })}>
                <option value="">Select scalp type…</option>
                <option value="Balanced">Balanced / Normal</option>
                <option value="Oily">Oily</option>
                <option value="Dry">Dry</option>
                <option value="Combination">Combination</option>
                <option value="Sensitive">Sensitive tendency</option>
                <option value="Unknown">Uncertain</option>
              </select>
            </label>
          </div>

          <div>
            <strong>6. Hair Condition Observations (select any)</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
              {CONDITION_OPTIONS.map((cond) => {
                const active = form.conditions.includes(cond);
                return (
                  <button
                    key={cond}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => toggleCondition(cond)}
                  >
                    {cond}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Icon name="checkCircle" size={16} />{' '}
              {saving ? 'Saving…' : isAuthenticated ? 'Confirm & Save Hair Profile' : 'Preview Hair Summary'}
            </button>
            <Link to={isAuthenticated ? '/haircare-plan' : '/register'} className="btn btn-secondary">
              {isAuthenticated ? 'Explore Wash-Day Routines' : 'Sign Up to Save'}
            </Link>
            <Link to="/haircare" className="btn btn-secondary">
              Open Hair Education Quiz
            </Link>
          </div>

          {saved && (
            <p className="rh-muted" style={{ margin: 0, fontSize: '0.9rem' }}>
              <strong>Saved summary:</strong> {form.curlPattern || 'Not set'} · Thickness: {form.strandThickness || 'Not set'} ·
              Density: {form.density || 'Not set'} · Porosity: {form.porosity || 'Not set'} · Scalp: {form.scalpType || 'Not set'}.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default HairTypeAssessment;
