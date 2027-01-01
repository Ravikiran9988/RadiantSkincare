import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getIngredientPreferences, saveIngredientPreferences } from '../../services/api.js';

function TagListEditor({ label, hint, inputId, items, onAdd, onRemove, placeholder }) {
  const [draft, setDraft] = useState('');

  const handleAdd = () => {
    const clean = draft.trim().toLowerCase();
    if (!clean) return;
    if (items.includes(clean)) {
      setDraft('');
      return;
    }
    onAdd(clean);
    setDraft('');
  };

  return (
    <div style={{ display: 'grid', gap: '0.45rem' }}>
      <label htmlFor={inputId} className="form-label" style={{ marginBottom: 0 }}>
        {label}
      </label>
      <p className="pi-muted" style={{ margin: 0, fontSize: '0.8rem' }}>{hint}</p>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <input
          id={inputId}
          type="text"
          className="form-input"
          style={{ flex: '1 1 200px', maxWidth: '320px' }}
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
        />
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleAdd}>
          Add
        </button>
      </div>
      {items.length > 0 && (
        <div className="filter-chips" style={{ marginTop: '0.2rem' }}>
          {items.map((item) => (
            <button
              key={item}
              type="button"
              className="chip"
              aria-label={`Remove ${item} from ${label}`}
              onClick={() => onRemove(item)}
            >
              {item} ×
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function IngredientPreferencesCard() {
  const [prefs, setPrefs] = useState({
    avoidedIngredients: [],
    preferredIngredients: [],
    irritatingIngredients: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getIngredientPreferences()
      .then(({ data }) => {
        if (active && data?.preferences) {
          setPrefs({
            avoidedIngredients: Array.isArray(data.preferences.avoidedIngredients) ? data.preferences.avoidedIngredients : [],
            preferredIngredients: Array.isArray(data.preferences.preferredIngredients) ? data.preferences.preferredIngredients : [],
            irritatingIngredients: Array.isArray(data.preferences.irritatingIngredients) ? data.preferences.irritatingIngredients : [],
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await saveIngredientPreferences(prefs);
      if (data?.preferences) setPrefs(data.preferences);
      toast.success('Ingredient preferences saved. Compatibility checks will flag your avoided & irritating items.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save ingredient preferences.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card" style={{ display: 'grid', gap: '1rem' }} aria-labelledby="ing-prefs-title">
      <div>
        <h2 id="ing-prefs-title" style={{ margin: '0 0 0.2rem' }}>Personal Ingredient Preferences</h2>
        <p className="pi-muted" style={{ margin: 0, fontSize: '0.86rem' }}>
          Private to your account. Avoided and irritating ingredients are automatically flagged in the Compatibility Checker.
        </p>
      </div>
      {loading ? (
        <p className="pi-muted" style={{ margin: 0 }}>Loading your ingredient preferences…</p>
      ) : (
        <>
          <TagListEditor
            inputId="pref-avoid-ing"
            label="Ingredients to avoid"
            hint="Optional personal avoidance list (e.g., fragrance, alcohol denat, essential oils)."
            placeholder="e.g., fragrance"
            items={prefs.avoidedIngredients}
            onAdd={(v) => setPrefs((p) => ({ ...p, avoidedIngredients: [...p.avoidedIngredients, v] }))}
            onRemove={(v) => setPrefs((p) => ({ ...p, avoidedIngredients: p.avoidedIngredients.filter((x) => x !== v) }))}
          />
          <TagListEditor
            inputId="pref-prefer-ing"
            label="Preferred ingredients"
            hint="Ingredients you enjoy using in routines (e.g., niacinamide, panthenol, squalane)."
            placeholder="e.g., niacinamide"
            items={prefs.preferredIngredients}
            onAdd={(v) => setPrefs((p) => ({ ...p, preferredIngredients: [...p.preferredIngredients, v] }))}
            onRemove={(v) => setPrefs((p) => ({ ...p, preferredIngredients: p.preferredIngredients.filter((x) => x !== v) }))}
          />
          <TagListEditor
            inputId="pref-irritate-ing"
            label="Previously irritating ingredients"
            hint="Voluntary personal notes so compatibility checks remind you to proceed carefully."
            placeholder="e.g., glycolic acid"
            items={prefs.irritatingIngredients}
            onAdd={(v) => setPrefs((p) => ({ ...p, irritatingIngredients: [...p.irritatingIngredients, v] }))}
            onRemove={(v) => setPrefs((p) => ({ ...p, irritatingIngredients: p.irritatingIngredients.filter((x) => x !== v) }))}
          />
          <div>
            <button type="button" className="btn btn-primary btn-sm" disabled={saving} onClick={handleSave}>
              {saving ? 'Saving…' : 'Save Ingredient Preferences'}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default IngredientPreferencesCard;
