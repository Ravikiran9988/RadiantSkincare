const STORAGE_KEY = 'radiant_guest_trial_v1';

const DEFAULT_TRIAL = {
  skinProfile: { skinType: '', concerns: [], goal: '' },
  hairProfile: { hairType: '', porosity: '', scalp: '', goal: '' },
  routines: [],
  shelf: [],
  journal: [],
};

export function loadGuestTrial() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_TRIAL };
    const parsed = JSON.parse(raw);
    return {
      skinProfile: { ...DEFAULT_TRIAL.skinProfile, ...(parsed.skinProfile || {}) },
      hairProfile: { ...DEFAULT_TRIAL.hairProfile, ...(parsed.hairProfile || {}) },
      routines: Array.isArray(parsed.routines) ? parsed.routines : [],
      shelf: Array.isArray(parsed.shelf) ? parsed.shelf : [],
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
    };
  } catch {
    return { ...DEFAULT_TRIAL };
  }
}

export function saveGuestTrial(next) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
  return next;
}

export function clearGuestTrial() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
