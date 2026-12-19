import React, { useState } from 'react';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import TodayTab from '../components/routineHub/TodayTab.jsx';
import RoutineBuilderTab from '../components/routineHub/RoutineBuilderTab.jsx';
import CalendarTab from '../components/routineHub/CalendarTab.jsx';
import ProductShelfTab from '../components/routineHub/ProductShelfTab.jsx';
import PatchTestsTab from '../components/routineHub/PatchTestsTab.jsx';
import RemindersHistoryTab from '../components/routineHub/RemindersHistoryTab.jsx';
import './RoutineHub.css';

const TABS = [
  { id: 'today', label: 'Today', icon: 'checkCircle' },
  { id: 'builder', label: 'Routine Builder', icon: 'clipboard' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar' },
  { id: 'shelf', label: 'My Products', icon: 'bottle' },
  { id: 'patch', label: 'Patch Tests', icon: 'shield' },
  { id: 'reminders', label: 'Reminders & History', icon: 'clock' },
];

function RoutineHub() {
  const [activeTab, setActiveTab] = useState('today');

  return (
    <div className="rh-page">
      <header className="rh-hero">
        <div className="rh-hero-inner">
          <div className="rh-eyebrow">
            <BrandSparkle size={14} />
            Routine &amp; Product Management
          </div>
          <h1>My Routine, Calendar, Product Shelf &amp; Reminders</h1>
          <p>
            Turn your personalized skincare and haircare plans into tracked habits, monitor product expiry and PAO dates,
            log patch-test observations, and manage timezone-aware in-app reminders—all private to your account.
          </p>
        </div>
      </header>

      <div className="rh-shell">
        <div className="rh-tabs" role="tablist" aria-label="Routine management sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`rh-tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              className={`rh-tab-btn${activeTab === tab.id ? ' is-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon name={tab.icon} size={16} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div role="tabpanel" aria-labelledby={`rh-tab-${activeTab}`}>
          {activeTab === 'today' && (
            <TodayTab
              onGoBuilder={() => setActiveTab('builder')}
              onGoReminders={() => setActiveTab('reminders')}
            />
          )}
          {activeTab === 'builder' && <RoutineBuilderTab />}
          {activeTab === 'calendar' && <CalendarTab />}
          {activeTab === 'shelf' && <ProductShelfTab />}
          {activeTab === 'patch' && <PatchTestsTab />}
          {activeTab === 'reminders' && <RemindersHistoryTab />}
        </div>
      </div>
    </div>
  );
}

export default RoutineHub;
