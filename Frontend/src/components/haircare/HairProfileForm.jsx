import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

function HairProfileForm({ education, profile, onSave, saving = false }) {
  const [hairType, setHairType] = useState('Unknown');
  const [subcategory, setSubcategory] = useState('');
  const [porosity, setPorosity] = useState('Unknown');
  const [scalpType, setScalpType] = useState('Unknown');
  const [concerns, setConcerns] = useState([]);
  const [goals, setGoals] = useState([]);
  const [length, setLength] = useState('');
  const [density, setDensity] = useState('');
  const [strandThickness, setStrandThickness] = useState('');
  const [chemicalHistory, setChemicalHistory] = useState([]);
  const [heatStylingFrequency, setHeatStylingFrequency] = useState('');
  const [washFrequencyPreference, setWashFrequencyPreference] = useState('');
  const [fragrancePreference, setFragrancePreference] = useState('no_preference');
  const [sensitivitiesText, setSensitivitiesText] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!profile) return;
    setHairType(profile.hairType?.value || 'Unknown');
    setSubcategory(profile.hairType?.subcategory || '');
    setPorosity(profile.porosity?.value || 'Unknown');
    setScalpType(profile.scalpType?.value || 'Unknown');
    setConcerns(Array.isArray(profile.concerns) ? profile.concerns.map((c) => c.value) : []);
    const p = profile.preferences || {};
    setGoals(Array.isArray(p.goals) ? p.goals : []);
    setLength(p.length || '');
    setDensity(p.density || '');
    setStrandThickness(p.strandThickness || '');
    setChemicalHistory(Array.isArray(p.chemicalHistory) ? p.chemicalHistory : []);
    setHeatStylingFrequency(p.heatStylingFrequency || '');
    setWashFrequencyPreference(p.washFrequencyPreference || '');
    setFragrancePreference(p.fragrancePreference || 'no_preference');
    setSensitivitiesText(Array.isArray(p.knownSensitivities) ? p.knownSensitivities.join(', ') : '');
    setNotes(profile.notes || '');
  }, [profile]);

  if (!education) return null;

  const subOptions = education.subcategoriesByType?.[hairType] || [];

  const toggleItem = (list, setter, value) => {
    if (list.includes(value)) setter(list.filter((item) => item !== value));
    else setter([...list, value]);
  };

  const handleHairTypeChange = (nextType) => {
    setHairType(nextType);
    const validSubs = education.subcategoriesByType?.[nextType] || [];
    if (!validSubs.includes(subcategory)) {
      setSubcategory('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const knownSensitivities = sensitivitiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await onSave({
        hairType,
        subcategory: subOptions.includes(subcategory) ? subcategory : '',
        porosity,
        scalpType,
        concerns,
        notes,
        preferences: {
          length,
          density,
          strandThickness,
          chemicalHistory,
          heatStylingFrequency,
          washFrequencyPreference,
          fragrancePreference,
          knownSensitivities,
          goals,
        },
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save hair profile.');
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit} aria-labelledby="hair-profile-form-title">
      <div className="card-header">
        <div>
          <h2 id="hair-profile-form-title" className="card-title">
            Your Personal Hair Profile
          </h2>
          <p className="card-subtitle">
            Stored separately from your skin profile. All optional details remain optional, and leaving fields as Unknown is completely fine.
          </p>
        </div>
      </div>

      <div className="hair-form-grid">
        <div className="form-field">
          <label className="form-label" htmlFor="hp-type">Hair type</label>
          <select
            id="hp-type"
            className="form-select"
            value={hairType}
            onChange={(e) => handleHairTypeChange(e.target.value)}
          >
            {education.hairTypes.map((type) => (
              <option key={type} value={type}>
                {education.guides?.hairTypes?.[type]?.label || type}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="hp-sub">Subcategory (optional)</label>
          <select
            id="hp-sub"
            className="form-select"
            value={subcategory}
            disabled={subOptions.length === 0}
            onChange={(e) => setSubcategory(e.target.value)}
          >
            <option value="">Skip / Not sure</option>
            {subOptions.map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="hp-porosity">Hair porosity</label>
          <select
            id="hp-porosity"
            className="form-select"
            value={porosity}
            onChange={(e) => setPorosity(e.target.value)}
          >
            {education.porosities.map((p) => (
              <option key={p} value={p}>
                {education.guides?.porosities?.[p]?.label || p}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="hp-scalp">Scalp characteristics (self-reported)</label>
          <select
            id="hp-scalp"
            className="form-select"
            value={scalpType}
            onChange={(e) => setScalpType(e.target.value)}
          >
            {education.scalpTypes.map((s) => (
              <option key={s} value={s}>
                {education.guides?.scalpTypes?.[s]?.label || s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <p className="form-label">Cosmetic hair &amp; scalp concerns</p>
        <div className="hair-chip-row">
          {education.concerns.map((c) => (
            <button
              key={c}
              type="button"
              className="chip"
              aria-pressed={concerns.includes(c)}
              onClick={() => toggleItem(concerns, setConcerns, c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <p className="form-label">Haircare goals (optional)</p>
        <div className="hair-chip-row">
          {education.goals.map((g) => (
            <button
              key={g}
              type="button"
              className="chip"
              aria-pressed={goals.includes(g)}
              onClick={() => toggleItem(goals, setGoals, g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <details className="hair-disclosure" style={{ marginTop: '1rem' }}>
        <summary>Optional hair details &amp; preferences</summary>
        <div className="hair-form-grid" style={{ marginTop: '0.75rem' }}>
          <div className="form-field">
            <label className="form-label" htmlFor="hp-length">Hair length</label>
            <select id="hp-length" className="form-select" value={length} onChange={(e) => setLength(e.target.value)}>
              <option value="">Not specified</option>
              {education.options.lengths.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="hp-density">Density (self-reported)</label>
            <select id="hp-density" className="form-select" value={density} onChange={(e) => setDensity(e.target.value)}>
              <option value="">Not specified</option>
              {education.options.densities.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="hp-thickness">Strand thickness</label>
            <select id="hp-thickness" className="form-select" value={strandThickness} onChange={(e) => setStrandThickness(e.target.value)}>
              <option value="">Not specified</option>
              {education.options.strandThicknesses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="hp-heat">Heat styling frequency</label>
            <select id="hp-heat" className="form-select" value={heatStylingFrequency} onChange={(e) => setHeatStylingFrequency(e.target.value)}>
              <option value="">Not specified</option>
              {education.options.heatStylingFrequencies.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="hp-wash">Wash frequency preference</label>
            <select id="hp-wash" className="form-select" value={washFrequencyPreference} onChange={(e) => setWashFrequencyPreference(e.target.value)}>
              <option value="">Not specified</option>
              {education.options.washFrequencyPreferences.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="hp-fragrance">Fragrance preference</label>
            <select id="hp-fragrance" className="form-select" value={fragrancePreference} onChange={(e) => setFragrancePreference(e.target.value)}>
              <option value="no_preference">No preference</option>
              <option value="fragrance_free">Prefer fragrance-free</option>
            </select>
          </div>
        </div>

        <div style={{ marginTop: '0.75rem' }}>
          <p className="form-label">Chemical or coloring history (optional)</p>
          <div className="hair-chip-row">
            {education.options.chemicalHistories.map((item) => (
              <button
                key={item}
                type="button"
                className="chip"
                aria-pressed={chemicalHistory.includes(item)}
                onClick={() => toggleItem(chemicalHistory, setChemicalHistory, item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="hair-form-grid" style={{ marginTop: '0.75rem' }}>
          <div className="form-field">
            <label className="form-label" htmlFor="hp-sens">Known ingredient sensitivities (comma-separated)</label>
            <input
              id="hp-sens"
              type="text"
              className="form-input"
              placeholder="e.g., Fragrance, Heavy silicones"
              value={sensitivitiesText}
              onChange={(e) => setSensitivitiesText(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="hp-notes">Personal notes (optional)</label>
            <input
              id="hp-notes"
              type="text"
              className="form-input"
              maxLength={500}
              placeholder="Optional reminder about how your hair behaves"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>
      </details>

      <div className="hair-actions-bar" style={{ marginTop: '1.25rem' }}>
        <p className="hair-muted">Your hair profile never overrides or reads your skin type.</p>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save Hair Profile'}
        </button>
      </div>
    </form>
  );
}

export default HairProfileForm;
