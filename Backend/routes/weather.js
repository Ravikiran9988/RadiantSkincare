const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');

const router = express.Router();

const weatherCache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_CACHE_ENTRIES = 100;

function setCacheEntry(key, payload) {
  if (weatherCache.has(key)) {
    weatherCache.delete(key);
  } else if (weatherCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = weatherCache.keys().next().value;
    if (oldestKey !== undefined) weatherCache.delete(oldestKey);
  }
  weatherCache.set(key, { ts: Date.now(), payload });
}

function buildClimateGuidance({ temp, humidity, condition }) {
  const condLower = String(condition || '').toLowerCase();
  const hasTemp = Number.isFinite(temp);
  const hasHumidity = Number.isFinite(humidity);

  if (condLower.includes('rain') || condLower.includes('humid') || (hasHumidity && humidity > 75)) {
    return {
      climateCategory: 'humid',
      tips:
        'Humid air can make heavier creams feel sticky. Consider lightweight gel or fluid textures, gentle cleansing after perspiration, and steady daily sun protection.',
      recommendedProductTypes: ['Cleanser', 'Serum', 'Moisturizer', 'Sunscreen'],
    };
  }

  if (condLower.includes('snow') || condLower.includes('cold') || (hasTemp && temp < 15)) {
    return {
      climateCategory: 'cold',
      tips:
        'Cool air can leave skin feeling tight or dry. Gentle, low-lather cleansing and sealing hydration with a supportive moisturizer help maintain comfort.',
      recommendedProductTypes: ['Cleanser', 'Serum', 'Moisturizer', 'Essence'],
    };
  }

  if (hasHumidity && humidity < 35) {
    return {
      climateCategory: 'dry',
      tips:
        'Low-humidity air increases surface moisture loss. Apply humectants on slightly damp skin and follow with a moisturizer rather than layering acids aggressively.',
      recommendedProductTypes: ['Cleanser', 'Essence', 'Serum', 'Moisturizer'],
    };
  }

  if (condLower.includes('clear') || condLower.includes('sun') || (hasTemp && temp >= 30)) {
    return {
      climateCategory: 'sunny',
      tips:
        'Warm or bright outdoor conditions warrant attentive broad-spectrum sunscreen application and reapplication per product label directions, plus lightweight hydration.',
      recommendedProductTypes: ['Sunscreen', 'Serum', 'Moisturizer'],
    };
  }

  return {
    climateCategory: 'mild',
    tips:
      'Mild, balanced conditions support a steady cleanse, moisturize, and daily broad-spectrum sunscreen routine without abrupt product changes.',
    recommendedProductTypes: ['Cleanser', 'Serum', 'Moisturizer', 'Sunscreen'],
  };
}

// GET /api/weather?lat=...&lon=... OR ?city=...
router.get('/', auth, async (req, res) => {
  const apiKey = (process.env.OPENWEATHER_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(503).json({
      message: 'Weather service is not configured on the server. Use manual climate selection.',
    });
  }

  const { lat, lon, city } = req.query;
  let queryParams;
  let cacheKey;

  if (typeof city === 'string' && city.trim()) {
    const cleanCity = city.trim().slice(0, 80);
    queryParams = { q: cleanCity, units: 'metric', appid: apiKey };
    cacheKey = `city:${cleanCity.toLowerCase()}`;
  } else if (lat !== undefined && lon !== undefined) {
    const latStr = String(lat).trim();
    const lonStr = String(lon).trim();
    if (!latStr || !lonStr) {
      return res.status(400).json({ message: 'Valid latitude (-90..90) and longitude (-180..180) are required' });
    }
    const latNum = Number(latStr);
    const lonNum = Number(lonStr);
    if (
      !Number.isFinite(latNum) ||
      !Number.isFinite(lonNum) ||
      latNum < -90 ||
      latNum > 90 ||
      lonNum < -180 ||
      lonNum > 180
    ) {
      return res.status(400).json({ message: 'Valid latitude (-90..90) and longitude (-180..180) are required' });
    }
    queryParams = { lat: latNum, lon: lonNum, units: 'metric', appid: apiKey };
    cacheKey = `geo:${latNum.toFixed(2)},${lonNum.toFixed(2)}`;
  } else {
    return res.status(400).json({ message: 'Provide either city or lat/lon coordinates' });
  }

  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return res.json({ success: true, cached: true, ...cached.payload });
  }

  try {
    const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: queryParams,
      timeout: 8000,
    });

    const w = response.data || {};
    const temp = w.main?.temp !== undefined ? Number(w.main.temp) : NaN;
    const humidity = w.main?.humidity !== undefined ? Number(w.main.humidity) : NaN;
    const condition = w.weather?.[0]?.main || null;
    const description = w.weather?.[0]?.description || condition || null;
    const locationName = w.name || (typeof city === 'string' ? city.trim() : null);

    const guidance = buildClimateGuidance({ temp, humidity, condition });
    const payload = {
      location: locationName,
      temperatureC: Number.isFinite(temp) ? Math.round(temp * 10) / 10 : null,
      humidity: Number.isFinite(humidity) ? humidity : null,
      uvIndex: null,
      uvNote: 'UV index is not returned by the current weather endpoint.',
      condition,
      description,
      source: 'openweathermap',
      isLiveWeather: true,
      updatedAt: new Date().toISOString(),
      ...guidance,
    };

    setCacheEntry(cacheKey, payload);
    return res.json({ success: true, cached: false, ...payload });
  } catch (err) {
    const status = err.response?.status;
    if (status === 404) {
      return res.status(404).json({ message: 'Location not found. Try another city or use manual climate mode.' });
    }
    logger.error('Weather API proxy error', { status: status || null, message: err.message });
    return res.status(502).json({ message: 'Unable to fetch live weather right now. Use manual climate selection.' });
  }
});

module.exports = router;
module.exports.buildClimateGuidance = buildClimateGuidance;
module.exports.MAX_CACHE_ENTRIES = MAX_CACHE_ENTRIES;
