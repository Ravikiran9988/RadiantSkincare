import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import TodayTab from '../components/routineHub/TodayTab.jsx';
import CalendarTab from '../components/routineHub/CalendarTab.jsx';
import RemindersHistoryTab from '../components/routineHub/RemindersHistoryTab.jsx';
import './RoutineHub.css';

const PLANNER_TABS = [
  { id: 'calendar', label: 'Calendar Schedule', icon: 'calendar' },
  { id: 'today', label: 'Today’s Checklist', icon: 'checkCircle' },
  { id: 'reminders', label: 'In-App Reminders & History', icon: 'clock' },
];

function PersonalCarePlanner() {
  const [activeTab, setActiveTab] = useState('calendar');

  return (
    <div className="rh-page">
      <header className="rh-hero">
        <div className="rh-hero-inner">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Dashboard', to: '/dashboard' },
              { label: 'Personal Care Planner' },
            ]}
          />
          <div className="rh-eyebrow" style={{ marginTop: '0.75rem' }}>
            <BrandSparkle size={14} />
            Personal Care Planner
          </div>
          <h1>Unified Skincare &amp; Haircare Schedule</h1>
          <p>
            Review today&apos;s scheduled steps, browse your recurring calendar in your configured timezone, and manage
            in-app reminder preferences. External email, SMS, and push reminders are not currently enabled.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.85rem' }}>
            <Link to="/routines" className="btn btn-secondary btn-sm">Routine Studio</Link>
            <Link to="/shelf" className="btn btn-secondary btn-sm">My Shelf</Link>
            <Link to="/progress" className="btn btn-secondary btn-sm">Progress Centre</Link>
            <Link to="/journal" className="btn btn-secondary btn-sm">Journal</Link>
          </div>
        </div>
      </header>

      <div className="rh-shell">
        <div className="rh-tabs" role="tablist" aria-label="Personal care planner views">
          {PLANNER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`planner-tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              className={`rh-tab-btn${activeTab === tab.id ? ' is-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon name={tab.icon} size={16} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div role="tabpanel" aria-labelledby={`planner-tab-${activeTab}`}>
          {activeTab === 'calendar' && <CalendarTab />}
          {activeTab === 'today' && (
            <TodayTab
              onGoBuilder={() => setActiveTab('calendar')}
              onGoReminders={() => setActiveTab('reminders')}
            />
          )}
          {activeTab === 'reminders' && <RemindersHistoryTab />}
        </div>
      </div>
    </div>
  );
}

export default PersonalCarePlanner;
