import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import { saveHairProfile } from '../services/api.js';
import './RoutineHub.css';

const STEPS = [
  'Curl Pattern',
  'Strand Thickness',
  'Hair Density',
  'Hair Porosity',
  'Scalp Profile',
  'Condition & Save',
];

const HAIR_CONCERNS = [
  'Dryness',
  'Frizz',
  'Breakage appearance',
  'Hair manageability',
  'Curl definition',
  'Oily scalp appearance',
  'Dry-feeling scalp',
];

function ManualHairAssessment() {
  const navigate = useNavigate();
  const isAuthenticated =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  const [step, setStep] = useState(0);
  const [hairType, setHairType] = useState('Unknown');
  const [strandThickness, setStrandThickness] = useState('Not sure');
  const [hairDensity, setHairDensity] = useState('Not sure');
  const [porosity, setPorosity] = useState('Unknown');
  const [scalpType, setScalpType] = useState('Unknown');
  const [concerns, setConcerns] = useState([]);
  const [saving, setSaving] = useState(false);

  const toggleConcern = (c) => {
    setConcerns((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in or sign up to save your hair profile.');
      return;
    }
    setSaving(true);
    try {
      await saveHairProfile({
        hairType,
        strandThickness,
        hairDensity,
        porosity,
        scalpType,
        concerns,
      });
      toast.success('Hair profile saved to your account.');
      navigate('/haircare/dashboard');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to save hair profile right now.');
    } finally {
      setSaving(false);
    }
  };

  const pct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="rh-page">
      <div className="rh-shell" style={{ paddingTop: '1.5rem', paddingBottom: '3.5rem', display: 'grid', gap: '1.25rem', maxWidth: '860px' }}>
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Hair Care Dashboard', to: '/haircare/dashboard' },
            { label: 'Manual Hair Assessment' },
          ]}
        />

        <header className="rh-card">
          <div className="rh-eyebrow" style={{ marginBottom: '0.45rem' }}>
            <BrandSparkle size={14} /> Guided Manual Hair Assessment
          </div>
          <h1 style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.55rem, 3vw, 2.05rem)' }}>
            Discover Your Hair Characteristics
          </h1>
          <p className="rh-muted" style={{ margin: '0 0 0.85rem' }}>
            Step {step + 1} of {STEPS.length}: <strong>{STEPS[step]}</strong> — Guided observation across six independent
            attributes. Never a medical or trichology diagnosis.
          </p>
          <div
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Hair assessment progress"
            style={{
              height: '8px',
              borderRadius: '999px',
              background: 'var(--color-primary-soft, #f3e8ff)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: '100%',
                borderRadius: '999px',
                background: 'linear-gradient(90deg, #6B46C1, #EC4899)',
                transition: 'width 200ms ease',
              }}
            />
          </div>
        </header>

        {/* Step 1: Curl Pattern */}
        {step === 0 && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <h2 style={{ margin: 0 }}>1. Curl Pattern</h2>
            <p className="rh-muted" style={{ margin: 0 }}>
              Observe naturally air-dried hair without brushing, stretching, or heavy styling products. Patterns can
              vary between crown, sides, and nape.
            </p>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {[
                { val: 'Straight', label: 'Type 1 — Straight (dries flat with little to no wave)' },
                { val: 'Wavy', label: 'Type 2 — Wavy (forms loose S-shaped bends)' },
                { val: 'Curly', label: 'Type 3 — Curly (forms defined spirals or loops)' },
                { val: 'Coily', label: 'Type 4 — Coily (tightly coiled, zig-zag, or dense spring patterns)' },
                { val: 'Unknown', label: 'Uncertain / Mixed pattern' },
              ].map((opt) => (
                <label key={opt.val} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid rgba(107, 70, 193, 0.16)', cursor: 'pointer' }}>
                  <input type="radio" name="curlPattern" checked={hairType === opt.val} onChange={() => setHairType(opt.val)} />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
            <div>
              <button type="button" className="btn btn-primary" onClick={() => setStep(1)}>
                Continue <Icon name="arrowRight" size={16} />
              </button>
            </div>
          </section>
        )}

        {/* Step 2: Strand Thickness */}
        {step === 1 && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <h2 style={{ margin: 0 }}>2. Hair Strand Thickness</h2>
            <p className="rh-muted" style={{ margin: 0 }}>
              Gently roll a single shed strand between your thumb and index finger. This is a subjective tactile guide,
              not a laboratory measurement.
            </p>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {[
                { val: 'Fine', label: 'Fine — barely feels present between fingertips' },
                { val: 'Medium', label: 'Medium — easily felt, neither wispy nor wiry' },
                { val: 'Coarse', label: 'Coarse — feels distinct, thick, or textured' },
                { val: 'Not sure', label: 'Uncertain' },
              ].map((opt) => (
                <label key={opt.val} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid rgba(107, 70, 193, 0.16)', cursor: 'pointer' }}>
                  <input type="radio" name="strandThickness" checked={strandThickness === opt.val} onChange={() => setStrandThickness(opt.val)} />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(0)}>Back</button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>Continue <Icon name="arrowRight" size={16} /></button>
            </div>
          </section>
        )}

        {/* Step 3: Hair Density */}
        {step === 2 && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <h2 style={{ margin: 0 }}>3. Hair Density (Self-Observed)</h2>
            <p className="rh-muted" style={{ margin: 0 }}>
              Part dry hair in two areas under neutral lighting to see how visible your scalp is. Hairstyle, length, and
              lighting affect appearance — this is not a clinical follicle count.
            </p>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {[
                { val: 'Low', label: 'Low — scalp is easily visible along parts' },
                { val: 'Medium', label: 'Medium — scalp is somewhat visible when parted' },
                { val: 'High', label: 'High — scalp is difficult to see without widening parts' },
                { val: 'Not sure', label: 'Uncertain' },
              ].map((opt) => (
                <label key={opt.val} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid rgba(107, 70, 193, 0.16)', cursor: 'pointer' }}>
                  <input type="radio" name="hairDensity" checked={hairDensity === opt.val} onChange={() => setHairDensity(opt.val)} />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>Continue <Icon name="arrowRight" size={16} /></button>
            </div>
          </section>
        )}

        {/* Step 4: Hair Porosity */}
        {step === 3 && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <h2 style={{ margin: 0 }}>4. Hair Porosity</h2>
            <p className="rh-muted" style={{ margin: 0 }}>
              Observe how quickly clean hair wets in the shower, absorbs conditioner, and air-dries. Note: the popular
              glass-of-water float test is <strong>not</strong> a reliable scientific method.
            </p>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {[
                { val: 'Low', label: 'Low — water beads up at first; products tend to sit on the surface; slow to dry' },
                { val: 'Medium', label: 'Medium — wets steadily, absorbs conditioner evenly, dries at a moderate pace' },
                { val: 'High', label: 'High — absorbs water almost instantly and loses moisture or dries quickly' },
                { val: 'Unknown', label: 'Uncertain' },
              ].map((opt) => (
                <label key={opt.val} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid rgba(107, 70, 193, 0.16)', cursor: 'pointer' }}>
                  <input type="radio" name="porosity" checked={porosity === opt.val} onChange={() => setPorosity(opt.val)} />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(4)}>Continue <Icon name="arrowRight" size={16} /></button>
            </div>
          </section>
        )}

        {/* Step 5: Scalp Profile */}
        {step === 4 && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <h2 style={{ margin: 0 }}>5. Scalp Profile</h2>
            <p className="rh-muted" style={{ margin: 0 }}>
              Scalp comfort is tracked independently from hair strand characteristics. These are personal observations —
              not a scalp condition diagnosis.
            </p>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {[
                { val: 'Balanced', label: 'Balanced / Normal — comfortable between washes' },
                { val: 'Oily', label: 'Oily — roots feel greasy or weighed down quickly' },
                { val: 'Dry', label: 'Dry — feels tight or dry between washes' },
                { val: 'Sensitive', label: 'Sensitive tendency — easily feels itchy or reactive to products' },
                { val: 'Combination', label: 'Combination — varies across areas or seasons' },
                { val: 'Unknown', label: 'Uncertain' },
              ].map((opt) => (
                <label key={opt.val} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', padding: '0.7rem 0.9rem', borderRadius: '10px', border: '1px solid rgba(107, 70, 193, 0.16)', cursor: 'pointer' }}>
                  <input type="radio" name="scalpType" checked={scalpType === opt.val} onChange={() => setScalpType(opt.val)} />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(3)}>Back</button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(5)}>Review &amp; Confirm <Icon name="arrowRight" size={16} /></button>
            </div>
          </section>
        )}

        {/* Step 6: Hair Condition Observations + Review & Save */}
        {step === 5 && (
          <section className="rh-card" style={{ display: 'grid', gap: '1.1rem' }}>
            <h2 style={{ margin: 0 }}>6. Hair Condition Observations &amp; Confirm</h2>
            <p className="rh-muted" style={{ margin: 0 }}>
              Select any cosmetic observations you notice (optional), review your summary, and save to your Hair Profile.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {HAIR_CONCERNS.map((c) => {
                const active = concerns.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => toggleConcern(c)}
                  >
                    {c}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                padding: '1rem',
                borderRadius: '12px',
                border: '1px solid rgba(107, 70, 193, 0.18)',
                background: 'var(--color-primary-soft, #f3e8ff)',
                display: 'grid',
                gap: '0.35rem',
              }}
            >
              <strong>Review Your Selections (Self-Reported)</strong>
              <span>Curl Pattern: {hairType} · Thickness: {strandThickness} · Density: {hairDensity}</span>
              <span>Porosity: {porosity} · Scalp: {scalpType}</span>
              <span>Observations: {concerns.length > 0 ? concerns.join(', ') : 'None selected'}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(4)}>Back</button>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                <button type="button" className="btn btn-primary" disabled={saving} onClick={handleSave}>
                  <Icon name="checkCircle" size={16} /> {saving ? 'Saving…' : 'Confirm & Save Hair Profile'}
                </button>
                <Link to="/haircare/dashboard" className="btn btn-secondary">Back to Hair Dashboard</Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default ManualHairAssessment;
