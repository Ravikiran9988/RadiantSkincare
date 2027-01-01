import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import { Icon } from '../components/GlowIcon.jsx';
import { addAnalysisHistory } from '../services/api.js';
import './RoutineHub.css';

const STEPS = [
  'Preparation',
  'Wash & Wait',
  'Blotting Paper',
  'Questionnaire',
  'Sensitivity',
  'Result & Save',
];

const FACIAL_ZONES = [
  { id: 'forehead', label: 'Forehead' },
  { id: 'nose', label: 'Nose' },
  { id: 'chin', label: 'Chin' },
  { id: 'leftCheek', label: 'Left Cheek' },
  { id: 'rightCheek', label: 'Right Cheek' },
];

const SENSITIVITY_SIGNS = [
  'Stinging',
  'Burning',
  'Itching',
  'Redness',
  'Reactions to skincare products',
];

function classifySkin({ zones, blotting, overallFeel, tZoneShine, cheekFeel, tightnessFlaking }) {
  let oily = 0;
  let dry = 0;
  let balanced = 0;
  const reasons = [];

  const tZones = [zones.forehead, zones.nose, zones.chin].filter(Boolean);
  const cZones = [zones.leftCheek, zones.rightCheek].filter(Boolean);
  const tOily = tZones.some((v) => v === 'oily') || tZoneShine === 'high';
  const cDryOrNormal = cZones.some((v) => v === 'dry' || v === 'flaky' || v === 'balanced') || cheekFeel === 'dry' || cheekFeel === 'comfortable';

  if (overallFeel === 'oily') {
    oily += 2;
    reasons.push('Overall post-cleanse skin felt noticeably oily or shiny.');
  } else if (overallFeel === 'tight') {
    dry += 2;
    reasons.push('Overall post-cleanse skin felt tight or dry.');
  } else if (overallFeel === 'comfortable') {
    balanced += 2;
    reasons.push('Overall post-cleanse skin felt comfortable and balanced.');
  }

  if (tZoneShine === 'high') {
    oily += 2;
    reasons.push('Forehead and nose showed noticeable shine.');
  } else if (tZoneShine === 'low') {
    dry += 1;
  } else if (tZoneShine === 'moderate') {
    balanced += 1;
  }

  if (cheekFeel === 'dry') {
    dry += 2;
    reasons.push('Cheeks felt dry or tight.');
  } else if (cheekFeel === 'oily') {
    oily += 2;
    reasons.push('Cheeks felt oily or shiny.');
  } else if (cheekFeel === 'comfortable') {
    balanced += 1;
  }

  if (tightnessFlaking === 'yes') {
    dry += 2;
    reasons.push('You observed tightness, roughness, or visible flaking.');
  }

  if (blotting === 'all_over') {
    oily += 2;
    reasons.push('Blotting paper showed oil across most facial areas.');
  } else if (blotting === 'tzone_only') {
    reasons.push('Blotting paper showed oil mainly along the T-zone (forehead, nose, chin).');
  } else if (blotting === 'minimal') {
    dry += 1;
    reasons.push('Blotting paper picked up very little oil.');
  } else if (blotting === 'modest') {
    balanced += 1;
    reasons.push('Blotting paper showed modest, balanced oil.');
  }

  if (reasons.length === 0) {
    return {
      skinType: 'Uncertain',
      explanation: 'Not enough observations were selected yet to suggest a clear skin type.',
      reasons: ['Try completing more steps or repeating the observation when comfortable.'],
      uncertainty: 'Incomplete input — no forced classification.',
    };
  }

  if (blotting === 'tzone_only' || (tOily && cDryOrNormal && (cheekFeel === 'dry' || cZones.includes('dry') || cZones.includes('flaky')))) {
    return {
      skinType: 'Combination',
      explanation: 'Different facial areas behaved differently: an oilier T-zone alongside normal or drier cheeks.',
      reasons,
      uncertainty: 'Seasonal humidity and cleansers can shift how noticeable the T-zone feels.',
    };
  }

  if (oily >= dry + 2 && oily > balanced) {
    return {
      skinType: 'Oily',
      explanation: 'Noticeable shine or oiliness appeared across most facial areas after waiting.',
      reasons,
      uncertainty: 'Temporary heat or skincare residue can increase apparent shine.',
    };
  }

  if (dry >= oily + 2 && dry > balanced) {
    return {
      skinType: 'Dry',
      explanation: 'Tightness, dryness, roughness, or flaking appeared with little oiliness.',
      reasons,
      uncertainty: 'Temporary dehydration can resemble dry skin; harsh cleansers can also cause tightness.',
    };
  }

  if (balanced >= 2 && Math.abs(oily - dry) <= 1) {
    return {
      skinType: 'Normal',
      explanation: 'Your skin felt generally comfortable and balanced without strong excess oil or dryness.',
      reasons,
      uncertainty: 'Normal-feeling skin can still fluctuate with weather and routine changes.',
    };
  }

  return {
    skinType: 'Uncertain',
    explanation: 'Your observations showed mixed signals across facial areas and questions.',
    reasons,
    uncertainty: 'Rather than forcing a single label, you can pick the closest option below or re-test later.',
  };
}

function ManualSkinAssessment() {
  const location = useLocation();
  const aiSkinType = location.state?.aiSkinType || '';
  const aiConfidence = location.state?.aiConfidence;
  const isAuthenticated =
    localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'));

  const [step, setStep] = useState(0);
  const [zones, setZones] = useState({});
  const [blotting, setBlotting] = useState('');
  const [overallFeel, setOverallFeel] = useState('');
  const [tZoneShine, setTZoneShine] = useState('');
  const [cheekFeel, setCheekFeel] = useState('');
  const [tightnessFlaking, setTightnessFlaking] = useState('');
  const [sensitivitySigns, setSensitivitySigns] = useState([]);
  const [confirmedType, setConfirmedType] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  const result = classifySkin({ zones, blotting, overallFeel, tZoneShine, cheekFeel, tightnessFlaking });
  const selectedType = confirmedType || result.skinType;
  const sensitivityLabel =
    sensitivitySigns.length > 0
      ? `Reported sensitivity tendency (${sensitivitySigns.join(', ')})`
      : 'No reported sensitivity signs';

  const toggleSensitivity = (sign) => {
    setSensitivitySigns((prev) =>
      prev.includes(sign) ? prev.filter((s) => s !== sign) : [...prev, sign]
    );
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in or sign up to save your skin assessment to your profile.');
      return;
    }
    setSaving(true);
    try {
      await addAnalysisHistory({
        date: new Date().toISOString(),
        result: `Manual Skin Assessment: ${selectedType}`,
        skinType: selectedType,
        skinIssues: sensitivityLabel,
        confidence: null,
        source: 'manual',
        method: 'manual_wash_and_wait',
        sensitivityTendency: sensitivityLabel,
        notes: `${result.explanation}${aiSkinType ? ` | AI photo estimate: ${aiSkinType}` : ''}${blotting ? ` | Blotting: ${blotting}` : ''}`,
      });
      setSavedOk(true);
      toast.success(`Saved "${selectedType}" to your Skin Profile & screening history.`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save assessment right now.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setStep(0);
    setZones({});
    setBlotting('');
    setOverallFeel('');
    setTZoneShine('');
    setCheekFeel('');
    setTightnessFlaking('');
    setSensitivitySigns([]);
    setConfirmedType('');
    setSavedOk(false);
  };

  const pct = Math.round(((step + 1) / STEPS.length) * 100);

  return (
    <div className="dashboard-page rh-page">
      <div className="dashboard-container" style={{ maxWidth: '900px' }}>
        <WorkspaceHeader
          variant="skin"
          breadcrumbs={[
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Skin Care Dashboard', to: '/skin/dashboard' },
            { label: 'Manual Skin Assessment' },
          ]}
          eyebrow="Guided Manual Skin-Type Identification"
          title="Wash-and-Wait Skin Assessment"
          subtitle={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]} — Educational self-assessment only, not a medical diagnosis.`}
          meta={
            <div
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Assessment progress"
              style={{
                width: '100%',
                height: '8px',
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.72)',
                border: '1px solid rgba(107, 70, 193, 0.16)',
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
          }
        />

        {/* STEP 1: Preparation */}
        {step === 0 && (
          <section className="rh-card" style={{ display: 'grid', gap: '0.9rem' }}>
            <h2 style={{ margin: 0 }}>Step 1 — Preparation &amp; Safety</h2>
            <p className="rh-muted" style={{ margin: 0 }}>
              Follow these simple steps before making your observations:
            </p>
            <ol style={{ margin: 0, paddingLeft: '1.25rem', lineHeight: 1.85 }}>
              <li>Wash your face gently with a mild cleanser and lukewarm water.</li>
              <li>Pat your skin dry softly with a clean towel — avoid rubbing.</li>
              <li>Do <strong>not</strong> apply moisturizers, serums, or sunscreen during the observation period.</li>
              <li>Wait approximately <strong>30–60 minutes</strong>, provided your skin stays comfortable.</li>
              <li><strong>Stop immediately</strong> if stinging, redness, or irritation develops.</li>
            </ol>
            <p className="rh-muted" style={{ margin: 0, fontSize: '0.88rem' }}>
              This manual guide uses zero image uploads and never replaces professional dermatological care.
            </p>
            <div>
              <button type="button" className="btn btn-primary" onClick={() => setStep(1)}>
                I&apos;m Ready — Observe Facial Areas <Icon name="arrowRight" size={16} />
              </button>
            </div>
          </section>
        )}

        {/* STEP 2: Wash-and-Wait Observation */}
        {step === 1 && (
          <section className="rh-card" style={{ display: 'grid', gap: '1.1rem' }}>
            <div>
              <h2 style={{ margin: '0 0 0.25rem' }}>Step 2 — Facial-Area Observations</h2>
              <p className="rh-muted" style={{ margin: 0 }}>
                Look in a mirror under neutral light and note how each zone feels and looks.
              </p>
            </div>

            {/* Clean Labelled SVG Face Diagram */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <svg width="210" height="230" viewBox="0 0 210 230" role="img" aria-label="Facial observation zones: forehead, nose, chin, left cheek, and right cheek">
                <ellipse cx="105" cy="115" rx="74" ry="96" fill="rgba(243,232,255,0.6)" stroke="#6B46C1" strokeWidth="2" />
                <line x1="60" y1="74" x2="150" y2="74" stroke="#6B46C1" strokeDasharray="4 4" strokeOpacity="0.45" />
                <line x1="88" y1="74" x2="88" y2="178" stroke="#6B46C1" strokeDasharray="4 4" strokeOpacity="0.45" />
                <line x1="122" y1="74" x2="122" y2="178" stroke="#6B46C1" strokeDasharray="4 4" strokeOpacity="0.45" />
                <text x="105" y="54" textAnchor="middle" fontSize="11" fill="#4c1d95" fontWeight="600">Forehead</text>
                <text x="105" y="120" textAnchor="middle" fontSize="11" fill="#4c1d95" fontWeight="600">Nose</text>
                <text x="105" y="182" textAnchor="middle" fontSize="11" fill="#4c1d95" fontWeight="600">Chin</text>
                <text x="61" y="124" textAnchor="middle" fontSize="10" fill="#be185d" fontWeight="600">Cheek</text>
                <text x="149" y="124" textAnchor="middle" fontSize="10" fill="#be185d" fontWeight="600">Cheek</text>
              </svg>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
              {FACIAL_ZONES.map((z) => (
                <label key={z.id} style={{ display: 'grid', gap: '0.3rem' }}>
                  <strong>{z.label}</strong>
                  <select
                    className="form-select"
                    value={zones[z.id] || ''}
                    onChange={(e) => setZones({ ...zones, [z.id]: e.target.value })}
                  >
                    <option value="">Select observation…</option>
                    <option value="oily">Shiny / oily</option>
                    <option value="balanced">Balanced / comfortable</option>
                    <option value="dry">Tight / dry</option>
                    <option value="flaky">Rough / flaking</option>
                  </select>
                </label>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(0)}>Back</button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>
                Continue <Icon name="arrowRight" size={16} />
              </button>
            </div>
          </section>
        )}

        {/* STEP 3: Optional Blotting Paper Test */}
        {step === 2 && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <span className="rh-badge" style={{ marginBottom: '0.4rem' }}>Optional Step</span>
              <h2 style={{ margin: '0 0 0.25rem' }}>Step 3 — Blotting Paper Check</h2>
              <p className="rh-muted" style={{ margin: 0 }}>
                Gently press clean blotting paper against your forehead, nose, chin, and both cheeks. This gives extra
                clues — it is not a definitive test.
              </p>
            </div>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {[
                { val: 'all_over', label: 'Oil across most areas (may suggest oily skin)' },
                { val: 'tzone_only', label: 'Oil mainly in the T-zone (may suggest combination skin)' },
                { val: 'modest', label: 'Modest, even oil with comfortable skin (may suggest normal skin)' },
                { val: 'minimal', label: 'Very little oil alongside tightness or flaking (may suggest dry skin)' },
              ].map((opt) => (
                <label
                  key={opt.val}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    padding: '0.7rem 0.9rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(107, 70, 193, 0.16)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="blotting"
                    checked={blotting === opt.val}
                    onChange={() => setBlotting(opt.val)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setBlotting('');
                    setStep(3);
                  }}
                >
                  Skip Optional Step
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>
                  Continue <Icon name="arrowRight" size={16} />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* STEP 4: Guided Questionnaire */}
        {step === 3 && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <h2 style={{ margin: 0 }}>Step 4 — Guided Questions</h2>
            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>1. How does your face feel overall after cleansing and waiting?</strong>
              <select className="form-select" value={overallFeel} onChange={(e) => setOverallFeel(e.target.value)}>
                <option value="">Choose…</option>
                <option value="tight">Tight or dry</option>
                <option value="comfortable">Comfortable and balanced</option>
                <option value="oily">Noticeably shiny or oily</option>
              </select>
            </label>
            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>2. How much shine do you notice on your forehead and nose (T-zone)?</strong>
              <select className="form-select" value={tZoneShine} onChange={(e) => setTZoneShine(e.target.value)}>
                <option value="">Choose…</option>
                <option value="high">Noticeable shine / oiliness</option>
                <option value="moderate">Light, comfortable shine</option>
                <option value="low">Matte or dry</option>
              </select>
            </label>
            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>3. How do your cheeks feel?</strong>
              <select className="form-select" value={cheekFeel} onChange={(e) => setCheekFeel(e.target.value)}>
                <option value="">Choose…</option>
                <option value="dry">Dry or tight</option>
                <option value="comfortable">Comfortable / neutral</option>
                <option value="oily">Oily or shiny</option>
              </select>
            </label>
            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <strong>4. Do you experience tightness, roughness, or visible flaking?</strong>
              <select className="form-select" value={tightnessFlaking} onChange={(e) => setTightnessFlaking(e.target.value)}>
                <option value="">Choose…</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>Back</button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(4)}>
                Continue <Icon name="arrowRight" size={16} />
              </button>
            </div>
          </section>
        )}

        {/* STEP 5: Separate Sensitivity Check */}
        {step === 4 && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <span className="rh-badge" style={{ marginBottom: '0.4rem' }}>Tracked Separately</span>
              <h2 style={{ margin: '0 0 0.25rem' }}>Step 5 — Skin Sensitivity Check</h2>
              <p className="rh-muted" style={{ margin: 0 }}>
                Sensitivity is <strong>separate</strong> from your skin type (Normal, Oily, Dry, or Combination). Select
                any signs you frequently experience:
              </p>
            </div>
            <div role="group" aria-label="Sensitivity signs" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
              {SENSITIVITY_SIGNS.map((sign) => {
                const active = sensitivitySigns.includes(sign);
                return (
                  <button
                    key={sign}
                    type="button"
                    aria-pressed={active}
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => toggleSensitivity(sign)}
                  >
                    {sign}
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(3)}>Back</button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(5)}>
                View Result <Icon name="arrowRight" size={16} />
              </button>
            </div>
          </section>
        )}

        {/* STEP 6: Result, Explanation & Confirm */}
        {step === 5 && (
          <section className="rh-card" style={{ display: 'grid', gap: '1rem' }}>
            <span className="rh-badge">Method: Manual Wash-and-Wait · Non-clinical</span>
            <h2 style={{ margin: 0 }}>Suggested Skin Type: {result.skinType}</h2>
            <p className="rh-muted" style={{ margin: 0 }}>{result.explanation}</p>
            {aiSkinType && (
              <div
                role="status"
                style={{
                  padding: '1rem',
                  borderRadius: '14px',
                  border: '1px solid rgba(107, 70, 193, 0.2)',
                  background: 'linear-gradient(135deg, rgba(243, 232, 255, 0.65), rgba(253, 242, 248, 0.8))',
                  display: 'grid',
                  gap: '0.4rem',
                }}
              >
                <strong>Compare both assessment methods</strong>
                <p style={{ margin: 0 }}>AI photo estimate: <strong>{aiSkinType}</strong>{typeof aiConfidence === 'number' ? ` (model confidence: ${aiConfidence}%)` : ''}</p>
                <p style={{ margin: 0 }}>Manual observation: <strong>{result.skinType}</strong></p>
                {aiSkinType.toLowerCase().startsWith(result.skinType.toLowerCase()) || result.skinType.toLowerCase().startsWith(aiSkinType.toLowerCase()) ? (
                  <p className="rh-muted" style={{ margin: 0 }}>Both methods currently suggest a similar skin type. Your day-to-day observations still matter when building your profile.</p>
                ) : (
                  <p className="rh-muted" style={{ margin: 0 }}>The methods differ. This can happen because a photo cannot reliably measure how your skin behaves throughout the day. Review your observations and choose the type that best matches your usual skin behaviour.</p>
                )}
                <p className="rh-muted" style={{ margin: 0, fontSize: '0.85rem' }}>The manual result is based on your answers, not a correction to the image model. You can review and confirm the final type below.</p>
              </div>
            )}
            <ul style={{ margin: 0, paddingLeft: '1.25rem', lineHeight: 1.75 }}>
              {result.reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
            <p style={{ margin: 0 }}>
              <strong>Separate sensitivity summary:</strong> {sensitivityLabel}
            </p>
            <p className="rh-muted" style={{ margin: 0, fontSize: '0.86rem' }}>
              <strong>Uncertainty note:</strong> {result.uncertainty}
            </p>

            <label style={{ display: 'grid', gap: '0.35rem', maxWidth: '320px' }}>
              <strong>Confirm or edit your skin type</strong>
              <select className="form-select" value={selectedType} onChange={(e) => setConfirmedType(e.target.value)}>
                <option>Normal</option>
                <option>Oily</option>
                <option>Dry</option>
                <option>Combination</option>
                <option>Uncertain</option>
              </select>
            </label>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button type="button" className="btn btn-primary" disabled={saving} onClick={handleSave}>
                <Icon name="checkCircle" size={16} />{' '}
                {saving ? 'Saving…' : savedOk ? 'Saved to History' : 'Confirm & Save to Profile'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                Edit Observations
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleReset}>
                Restart Assessment
              </button>
              <Link to="/skin/dashboard" className="btn btn-secondary">
                Back to Skin Dashboard
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default ManualSkinAssessment;
