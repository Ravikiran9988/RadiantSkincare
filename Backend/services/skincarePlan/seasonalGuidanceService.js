const { CLIMATE_GUIDANCE } = require('../recommendations/recommendationEngine');

const SEASONAL_PLAYBOOK = {
  hot: {
    key: 'hot',
    label: 'Hot Weather',
    summary: 'Warm weather often brings sweat and extra surface shine, making lighter layers feel more comfortable.',
    adaptations: [
      'Consider lighter lotion or gel moisturizer textures if heavier creams feel uncomfortable.',
      'Cleanse gently after heavy perspiration rather than aggressively over-washing.',
      'Stay consistent with daily broad-spectrum sunscreen and shade/protective clothing outdoors.',
    ],
    routineNote: 'Avoid abruptly adding strong new actives during peak heat or prolonged outdoor sun exposure.',
  },
  humid: {
    key: 'humid',
    label: 'Humid Weather',
    summary: 'High humidity can slow sweat evaporation and make thick occlusive textures feel heavy on some skin types.',
    adaptations: [
      'Favor lightweight hydrating layers over heavy balms if your skin feels congested.',
      'Keep gentle cleansing steady morning and evening, especially after being outdoors.',
      'Continue applying moisturizer and sunscreen—humidity alone does not replace UV protection.',
    ],
    routineNote: 'Adjust one layer at a time instead of replacing your entire routine during a humid spell.',
  },
  dry: {
    key: 'dry',
    label: 'Dry Weather / Low Humidity',
    summary: 'Dry air pulls moisture away from the skin surface, often making skin feel tighter or rougher.',
    adaptations: [
      'Apply hydrating serums or essences onto slightly damp skin and seal with a moisturizer.',
      'Use lukewarm water rather than hot water when cleansing.',
      'Space out exfoliating acids or retinoids if skin starts feeling tight or flaky.',
    ],
    routineNote: 'Focus on hydration comfort rather than reacting to minor daily humidity swings.',
  },
  cold: {
    key: 'cold',
    label: 'Cold Weather',
    summary: 'Cold wind and indoor heating commonly increase surface dryness and barrier discomfort.',
    adaptations: [
      'Swap stripping cleansers for gentler low-lather options if skin feels tight after rinsing.',
      'Consider a richer moisturizer texture if your regular lotion no longer feels comfortable.',
      'Keep daily sunscreen in your morning routine even on cool or overcast days.',
    ],
    routineNote: 'Gradual seasonal texture adjustments are easier on sensitive skin than sudden active changes.',
  },
  sunny: {
    key: 'sunny',
    label: 'Sunny Conditions',
    summary: 'Clear, bright outdoor conditions highlight the value of consistent daily sun-protection habits.',
    adaptations: [
      'Apply broad-spectrum sunscreen as your final AM step and reapply per the product label when outdoors.',
      'Pair sunscreen with shade, hats, and sunglasses during peak midday sun.',
      'Remember exfoliating acids and retinoids can increase sun sensitivity.',
    ],
    routineNote: 'Never assume a moisturizer or serum replaces a dedicated sunscreen label.',
  },
  mild: {
    key: 'mild',
    label: 'Mild / Balanced Weather',
    summary: 'Comfortable temperatures and moderate humidity support a steady, uncomplicated routine.',
    adaptations: [
      'Maintain your consistent cleanse, moisturize, and morning sunscreen baseline.',
      'Introduce any optional new product gradually while conditions feel calm.',
      'Re-evaluate textures slowly as seasons transition.',
    ],
    routineNote: 'Mild weather requires fewer routine adjustments—consistency usually works best.',
  },
  general: {
    key: 'general',
    label: 'General Seasonal Guidance',
    summary: 'Live weather data is not currently available, so general seasonal habits are shown without invented temperature or UV values.',
    adaptations: [
      'In warmer or more humid periods, lighter textures and gentle post-sweat cleansing often feel comfortable.',
      'In cooler or drier periods, gentler cleansers and richer moisturizers help maintain comfort.',
      'Keep daily broad-spectrum sunscreen part of your morning routine year-round.',
    ],
    routineNote: 'Select your climate manually or check a city to view localized environmental guidance.',
  },
};

function resolveSeasonalKey({ climateCategory, temperatureC, humidity, condition, uvIndex }) {
  if (Number.isFinite(uvIndex) && uvIndex >= 6) return 'sunny';
  if (Number.isFinite(temperatureC) && temperatureC >= 32) return 'hot';
  const condLower = String(condition || '').toLowerCase();
  if (climateCategory && SEASONAL_PLAYBOOK[climateCategory]) {
    if (climateCategory === 'sunny' && Number.isFinite(temperatureC) && temperatureC >= 30) return 'hot';
    return climateCategory;
  }
  if (condLower.includes('rain') || condLower.includes('humid') || (Number.isFinite(humidity) && humidity > 75)) {
    return 'humid';
  }
  if (condLower.includes('snow') || condLower.includes('cold') || (Number.isFinite(temperatureC) && temperatureC < 15)) {
    return 'cold';
  }
  if (Number.isFinite(humidity) && humidity < 35) return 'dry';
  if (condLower.includes('clear') || condLower.includes('sun')) return 'sunny';
  return 'mild';
}

/**
 * Normalizes live, manual, or fallback environmental guidance without ever
 * fabricating temperature, humidity, UV index, or location values.
 */
function buildSeasonalGuidance({ weather = null, manualClimate = null } = {}) {
  if (weather && weather.isLiveWeather === true) {
    const temp = Number.isFinite(Number(weather.temperatureC)) && weather.temperatureC !== null
      ? Number(weather.temperatureC)
      : null;
    const hum = Number.isFinite(Number(weather.humidity)) && weather.humidity !== null
      ? Number(weather.humidity)
      : null;
    const uv = Number.isFinite(Number(weather.uvIndex)) && weather.uvIndex !== null
      ? Number(weather.uvIndex)
      : null;
    const key = resolveSeasonalKey({
      climateCategory: weather.climateCategory,
      temperatureC: temp,
      humidity: hum,
      condition: weather.condition,
      uvIndex: uv,
    });
    const playbook = SEASONAL_PLAYBOOK[key] || SEASONAL_PLAYBOOK.mild;

    return {
      key: playbook.key,
      label: playbook.label,
      isLiveWeather: true,
      source: weather.source || 'openweathermap',
      location: typeof weather.location === 'string' && weather.location.trim() ? weather.location.trim() : null,
      temperatureC: temp,
      humidity: hum,
      uvIndex: uv,
      uvNote: uv !== null ? null : 'UV index is not available from the current weather source.',
      condition: typeof weather.condition === 'string' && weather.condition.trim() ? weather.condition.trim() : null,
      updatedAt: typeof weather.updatedAt === 'string' ? weather.updatedAt : null,
      summary: playbook.summary,
      adaptations: playbook.adaptations,
      routineNote: playbook.routineNote,
      highUvReminder:
        uv !== null && uv >= 6
          ? 'Elevated UV index reported. Prioritize shade, protective clothing, and sunscreen reapplication per the product label.'
          : null,
      nonMedicalNotice:
        'Environmental guidance is general cosmetic care education, not a medical recommendation.',
    };
  }

  const normalizedManual =
    typeof manualClimate === 'string' && manualClimate.trim()
      ? manualClimate.trim().toLowerCase()
      : null;

  if (normalizedManual && (SEASONAL_PLAYBOOK[normalizedManual] || CLIMATE_GUIDANCE[normalizedManual])) {
    const playbook = SEASONAL_PLAYBOOK[normalizedManual] || SEASONAL_PLAYBOOK.mild;
    return {
      key: playbook.key,
      label: playbook.label,
      isLiveWeather: false,
      source: 'manual_selection',
      location: null,
      temperatureC: null,
      humidity: null,
      uvIndex: null,
      uvNote: 'Live temperature, humidity, and UV index are not fetched in manual climate mode.',
      condition: playbook.label,
      updatedAt: null,
      summary: playbook.summary,
      adaptations: playbook.adaptations,
      routineNote: playbook.routineNote,
      highUvReminder: null,
      nonMedicalNotice:
        'Environmental guidance is general cosmetic care education, not a medical recommendation.',
    };
  }

  const fallback = SEASONAL_PLAYBOOK.general;
  return {
    key: fallback.key,
    label: fallback.label,
    isLiveWeather: false,
    source: 'general_fallback',
    location: null,
    temperatureC: null,
    humidity: null,
    uvIndex: null,
    uvNote: 'Live weather and UV index are currently unavailable.',
    condition: null,
    updatedAt: null,
    summary: fallback.summary,
    adaptations: fallback.adaptations,
    routineNote: fallback.routineNote,
    highUvReminder: null,
    nonMedicalNotice:
      'Environmental guidance is general cosmetic care education, not a medical recommendation.',
  };
}

module.exports = {
  SEASONAL_PLAYBOOK,
  buildSeasonalGuidance,
};
