import React, { useState } from 'react';
import { Icon } from './GlowIcon.jsx';

const CLIMATE_OPTIONS = [
  { value: 'hot', label: 'Hot weather' },
  { value: 'humid', label: 'Humid weather' },
  { value: 'dry', label: 'Dry / low humidity' },
  { value: 'cold', label: 'Cold weather' },
  { value: 'sunny', label: 'Sunny conditions' },
  { value: 'mild', label: 'Mild / balanced' },
];

function SeasonalGuidancePanel({
  seasonalGuidance,
  weatherLoading = false,
  weatherError = '',
  onUseGeolocation,
  onSearchCity,
  onSelectManualClimate,
}) {
  const [city, setCity] = useState('');
  const [manual, setManual] = useState('');

  const handleCitySubmit = (e) => {
    e.preventDefault();
    if (!city.trim() || !onSearchCity) return;
    onSearchCity(city.trim());
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manual || !onSelectManualClimate) return;
    onSelectManualClimate(manual);
  };

  const sg = seasonalGuidance || {};

  return (
    <section className="card" aria-labelledby="seasonal-guidance-title">
      <div className="card-header">
        <div>
          <h2 id="seasonal-guidance-title" className="card-title">
            Seasonal &amp; Environmental Guidance
          </h2>
          <p className="card-subtitle">
            {sg.isLiveWeather
              ? 'Adapted using live server-proxied weather conditions.'
              : sg.source === 'manual_selection'
                ? 'Using your manual climate selection (no live weather readings shown).'
                : 'General seasonal habits (live weather unavailable).'}
          </p>
        </div>
        <span className="card-icon" aria-hidden="true">
          <Icon name="cloudSun" size={20} />
        </span>
      </div>

      <div className="plan-weather-grid">
        <div style={{ display: 'grid', gap: '0.6rem' }}>
          <div className="plan-chip-row">
            <span className="plan-badge plan-badge--info">{sg.label || 'General Seasonal Guidance'}</span>
            {sg.isLiveWeather && sg.updatedAt && (
              <span className="plan-muted">
                Updated: {new Date(sg.updatedAt).toLocaleString()}
              </span>
            )}
          </div>

          {sg.isLiveWeather && (
            <div className="plan-weather-metrics">
              {sg.location && <span><strong>Location:</strong> {sg.location}</span>}
              {sg.temperatureC !== null && sg.temperatureC !== undefined && (
                <span><strong>Temperature:</strong> {sg.temperatureC}°C</span>
              )}
              {sg.humidity !== null && sg.humidity !== undefined && (
                <span><strong>Humidity:</strong> {sg.humidity}%</span>
              )}
              {sg.condition && <span><strong>Condition:</strong> {sg.condition}</span>}
              <span>
                <strong>UV index:</strong>{' '}
                {sg.uvIndex !== null && sg.uvIndex !== undefined ? sg.uvIndex : 'Not available'}
              </span>
            </div>
          )}

          {sg.uvNote && <p className="plan-muted">{sg.uvNote}</p>}
          {sg.highUvReminder && (
            <div className="plan-banner" role="status">
              <span>{sg.highUvReminder}</span>
            </div>
          )}

          <p className="plan-step-body">{sg.summary}</p>
          {Array.isArray(sg.adaptations) && sg.adaptations.length > 0 && (
            <ul className="plan-inline-list">
              {sg.adaptations.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}
          {sg.routineNote && <p className="plan-muted">{sg.routineNote}</p>}
          {sg.nonMedicalNotice && <p className="plan-muted">{sg.nonMedicalNotice}</p>}
        </div>

        <div style={{ display: 'grid', gap: '0.75rem', alignContent: 'start' }}>
          {weatherLoading && (
            <div className="loading-state" role="status">
              <span className="spinner" aria-hidden="true" />
              <span>Checking weather service…</span>
            </div>
          )}
          {weatherError && (
            <div className="plan-banner plan-banner--info" role="status">
              <span>{weatherError}</span>
            </div>
          )}

          <form onSubmit={handleCitySubmit} className="plan-weather-form">
            <label htmlFor="plan-city-input" className="visually-hidden">
              City name for weather guidance
            </label>
            <input
              id="plan-city-input"
              type="text"
              className="form-input"
              placeholder="Enter city (e.g., Bengaluru, London)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <button type="submit" className="btn btn-secondary btn-sm" disabled={weatherLoading}>
              Check City
            </button>
          </form>

          {onUseGeolocation && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ justifySelf: 'start' }}
              disabled={weatherLoading}
              onClick={onUseGeolocation}
            >
              <Icon name="sun" size={15} /> Use my current location
            </button>
          )}

          <form onSubmit={handleManualSubmit} className="plan-weather-form">
            <label htmlFor="plan-manual-climate" className="visually-hidden">
              Choose climate manually
            </label>
            <select
              id="plan-manual-climate"
              className="form-select"
              value={manual}
              onChange={(e) => setManual(e.target.value)}
            >
              <option value="">Or select climate manually…</option>
              {CLIMATE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-secondary btn-sm">
              Apply Climate
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default SeasonalGuidancePanel;
