import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspaceHeader from '../components/ui/WorkspaceHeader.jsx';
import { Icon } from '../components/GlowIcon.jsx';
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
    <div className="dashboard-page rh-page">
      <div className="dashboard-container">
        <WorkspaceHeader
          variant="lavender"
          breadcrumbs={[
            { label: 'Home', to: '/' },
            { label: 'Dashboard', to: '/dashboard' },
            { label: 'Personal Care Planner' },
          ]}
          eyebrow="Personal Care Planner"
          title="Unified Skincare & Haircare Schedule"
          subtitle="Review today's scheduled steps, browse your recurring calendar in your configured timezone, and manage in-app reminder preferences."
          actions={
            <>
              <Link to="/routines" className="btn btn-secondary btn-sm">Routine Studio</Link>
              <Link to="/shelf" className="btn btn-secondary btn-sm">My Shelf</Link>
              <Link to="/journal" className="btn btn-secondary btn-sm">Journal &amp; Progress</Link>
            </>
          }
        />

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
