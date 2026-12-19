const HAIR_SEASONAL_PLAYBOOK = {
  hot: {
    key: 'hot',
    label: 'Hot Weather',
    summary: 'Warm weather often increases sweat and scalp oiliness; lighter textures and gentle post-sweat rinsing may feel more comfortable.',
    adaptations: [
      'Consider lighter leave-in or styling options so hair does not feel sticky or weighed down.',
      'Rinse or cleanse gently after heavy sweating according to scalp comfort.',
      'Limit unnecessary extra heat-styling tools on hot days and consider shade/hats outdoors.',
    ],
  },
  humid: {
    key: 'humid',
    label: 'Humid Weather',
    summary: 'High humidity can make waves, curls, and rough ends react with extra frizz or puffiness.',
    adaptations: [
      'Focus on smooth conditioning and light frizz-control styling on damp hair.',
      'Pay attention to how humectant-heavy products feel in very humid air—adjust based on real-world feel.',
      'Keep cleansing gentle if scalp feels damp or congested sooner.',
    ],
  },
  dry: {
    key: 'dry',
    label: 'Dry Weather / Low Humidity',
    summary: 'Dry air can make hair feel static-prone, frizzy, or dry again quickly after washing.',
    adaptations: [
      'Prioritize conditioning lengths/ends and an optional light leave-in or sealing drop on dry ends.',
      'Use lukewarm water rather than hot water to avoid added dryness.',
      'Minimize high-heat styling friction when air is already dry.',
    ],
  },
  cold: {
    key: 'cold',
    label: 'Cold Weather',
    summary: 'Cold air, wind, and indoor heating often contribute to static, tangling, and dry-feeling ends.',
    adaptations: [
      'Tuck delicate ends lightly under scarves/hats made of softer fabrics when windy to reduce friction.',
      'Consider slightly richer conditioning if strands feel rough or knotty.',
      'Keep scalp cleansing gentle if indoor heating makes your scalp feel tight.',
    ],
  },
  mild: {
    key: 'mild',
    label: 'Mild / Balanced Weather',
    summary: 'Comfortable moderate weather supports a steady wash, condition, and low-fuss haircare rhythm.',
    adaptations: [
      'Maintain your comfortable baseline wash schedule without abrupt unnecessary changes.',
      'Use mild conditions as a convenient time to introduce one optional product slowly.',
    ],
  },
  general: {
    key: 'general',
    label: 'General Seasonal Haircare Guidance',
    summary: 'Live weather data is currently unavailable, so general seasonal habits are shown without invented temperature or humidity values.',
    adaptations: [
      'In humid or hot weather, lighter styling and gentle scalp cleansing often feel more comfortable.',
      'In dry or cold weather, conditioning lengths and reducing heat/friction help maintain softness.',
      'Weather alone does not determine your hair condition—adjust based on how your hair feels.',
    ],
  },
};

function resolveHairSeasonalKey({ climateCategory, temperatureC, humidity, condition }) {
  if (Number.isFinite(temperatureC) && temperatureC >= 32) return 'hot';
  const condLower = String(condition || '').toLowerCase();
  if (climateCategory === 'humid' || condLower.includes('rain') || condLower.includes('humid') || (Number.isFinite(humidity) && humidity > 75)) {
    return 'humid';
  }
  if (climateCategory === 'cold' || condLower.includes('snow') || condLower.includes('cold') || (Number.isFinite(temperatureC) && temperatureC < 15)) {
    return 'cold';
  }
  if (climateCategory === 'dry' || (Number.isFinite(humidity) && humidity < 35)) {
    return 'dry';
  }
  if (climateCategory === 'sunny') return 'hot';
  return 'mild';
}

function buildHairSeasonalGuidance({ weather = null, manualClimate = null } = {}) {
  if (weather && weather.isLiveWeather === true) {
    const temp = weather.temperatureC !== null && Number.isFinite(Number(weather.temperatureC))
      ? Number(weather.temperatureC)
      : null;
    const hum = weather.humidity !== null && Number.isFinite(Number(weather.humidity))
      ? Number(weather.humidity)
      : null;
    const key = resolveHairSeasonalKey({
      climateCategory: weather.climateCategory,
      temperatureC: temp,
      humidity: hum,
      condition: weather.condition,
    });
    const p = HAIR_SEASONAL_PLAYBOOK[key] || HAIR_SEASONAL_PLAYBOOK.mild;

    return {
      key: p.key,
      label: p.label,
      isLiveWeather: true,
      source: weather.source || 'openweathermap',
      location: typeof weather.location === 'string' && weather.location.trim() ? weather.location.trim() : null,
      temperatureC: temp,
      humidity: hum,
      condition: typeof weather.condition === 'string' ? weather.condition : null,
      updatedAt: typeof weather.updatedAt === 'string' ? weather.updatedAt : null,
      summary: p.summary,
      adaptations: p.adaptations,
      nonMedicalNotice: 'Environmental haircare guidance is general education—weather does not determine your hair condition and this is not medical advice.',
    };
  }

  const manual = typeof manualClimate === 'string' ? manualClimate.trim().toLowerCase() : '';
  if (manual && HAIR_SEASONAL_PLAYBOOK[manual]) {
    const p = HAIR_SEASONAL_PLAYBOOK[manual];
    return {
      key: p.key,
      label: p.label,
      isLiveWeather: false,
      source: 'manual_selection',
      location: null,
      temperatureC: null,
      humidity: null,
      condition: p.label,
      updatedAt: null,
      summary: p.summary,
      adaptations: p.adaptations,
      nonMedicalNotice: 'Environmental haircare guidance is general education—no live measurements are shown in manual mode.',
    };
  }

  const fallback = HAIR_SEASONAL_PLAYBOOK.general;
  return {
    key: fallback.key,
    label: fallback.label,
    isLiveWeather: false,
    source: 'general_fallback',
    location: null,
    temperatureC: null,
    humidity: null,
    condition: null,
    updatedAt: null,
    summary: fallback.summary,
    adaptations: fallback.adaptations,
    nonMedicalNotice: 'Environmental haircare guidance is general education—weather service data is unavailable.',
  };
}

module.exports = {
  HAIR_SEASONAL_PLAYBOOK,
  buildHairSeasonalGuidance,
};
