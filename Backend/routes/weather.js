const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');

const router = express.Router();

const weatherCache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function buildClimateGuidance({ temp, humidity, condition }) {
  const condLower = String(condition || '').toLowerCase();

  if (condLower.includes('rain') || condLower.includes('humid') || humidity > 75) {
    return {
      climateCategory: 'humid',
      tips:
        'High humidity detected. Opt for lightweight, non-comedogenic gel textures and gentle pore-clearing care to prevent congestion.',
      recommendedProductTypes: ['Foaming Gel Cleanser', 'Niacinamide Serum', 'Oil-Free Gel Moisturizer'],
    };
  }

  if (condLower.includes('clear') || condLower.includes('sun') || temp > 30) {
    return {
      climateCategory: 'sunny',
      tips:
        'High heat/UV conditions. Prioritize broad-spectrum SPF 50+ reapplication and antioxidant protection during the day.',
      recommendedProductTypes: ['Mineral or Lightweight SPF 50', 'Vitamin C Serum', 'Hydrating Mist'],
    };
  }

  if (condLower.includes('snow') || condLower.includes('cold') || temp < 15) {
    return {
      climateCategory: 'cold',
      tips:
        'Cool or dry air can stress your moisture barrier. Layer humectants under ceramide-rich creams and avoid harsh foaming cleansers.',
      recommendedProductTypes: ['Ceramide Barrier Cream', 'Hyaluronic Acid Serum', 'Gentle Cream Cleanser'],
    };
  }

  return {
    climateCategory: 'mild',
    tips:
      'Mild, balanced conditions. Maintain a consistent cleanse-hydrate-protect routine with daily sunscreen.',
    recommendedProductTypes: ['Gentle Daily Cleanser', 'Hyaluronic Acid Serum', 'Broad-Spectrum SPF 30+'],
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
    const latNum = Number(lat);
    const lonNum = Number(lon);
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
    const temp = Number(w.main?.temp);
    const humidity = Number(w.main?.humidity);
    const condition = w.weather?.[0]?.main || 'Clear';
    const description = w.weather?.[0]?.description || condition;
    const locationName = w.name || (typeof city === 'string' ? city.trim() : 'Current Location');

    const guidance = buildClimateGuidance({ temp, humidity, condition });
    const payload = {
      location: locationName,
      temperatureC: Number.isFinite(temp) ? Math.round(temp * 10) / 10 : null,
      humidity: Number.isFinite(humidity) ? humidity : null,
      condition,
      description,
      ...guidance,
    };

    weatherCache.set(cacheKey, { ts: Date.now(), payload });
    return res.json({ success: true, cached: false, ...payload });
  } catch (err) {
    const status = err.response?.status;
    if (status === 404) {
      return res.status(404).json({ message: 'Location not found. Try another city or use manual climate mode.' });
    }
    console.error('Weather API proxy error:', err.message);
    return res.status(502).json({ message: 'Unable to fetch live weather right now. Use manual climate selection.' });
  }
});

module.exports = router;
