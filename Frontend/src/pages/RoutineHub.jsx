import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BrandSparkle, Icon } from '../components/GlowIcon.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import { flattenTodayRoutines } from '../utils/routineSchedule.js';
import TodayTab from '../components/routineHub/TodayTab.jsx';
import RoutineBuilderTab from '../components/routineHub/RoutineBuilderTab.jsx';
import RoutineTemplatesTab from '../components/routineHub/RoutineTemplatesTab.jsx';
import CalendarTab from '../components/routineHub/CalendarTab.jsx';
import ProductShelfTab from '../components/routineHub/ProductShelfTab.jsx';
import PatchTestsTab from '../components/routineHub/PatchTestsTab.jsx';
import RemindersHistoryTab from '../components/routineHub/RemindersHistoryTab.jsx';
import { getRoutineToday, listTrackedRoutines } from '../services/api.js';
import './RoutineHub.css';

// Core Routine Studio tabs (focused, uncluttered)
const STUDIO_TABS = [
  { id: 'today', label: 'Overview & Today', icon: 'checkCircle' },
  { id: 'builder', label: 'Routine Builder', icon: 'clipboard' },
  { id: 'templates', label: 'Templates', icon: 'copy' },
  { id: 'reminders', label: 'History & Reminders', icon: 'clock' },
];

// Preserved deep-link tab ids so /shelf, /routines?tab=patch, /routines?tab=calendar never break
const ALL_TAB_IDS = new Set([
  'today',
  'builder',
  'templates',
  'calendar',
  'shelf',
  'patch',
  'reminders',
]);

function RoutineHub({ defaultTab = 'today' }) {
  const [searchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  const initialTab =
    paramTab && ALL_TAB_IDS.has(paramTab)
      ? paramTab
      : ALL_TAB_IDS.has(defaultTab)
        ? defaultTab
        : 'today';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [summary, setSummary] = useState({ total: 0, skin: 0, hair: 0, todayTotal: 0, todayDone: 0, loaded: false });

  useEffect(() => {
    const p = searchParams.get('tab');
    if (p && ALL_TAB_IDS.has(p)) {
      setActiveTab(p);
    } else if (ALL_TAB_IDS.has(defaultTab)) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab, searchParams]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([listTrackedRoutines(), getRoutineToday()])
      .then(([rRes, tRes]) => {
        if (!active) return;
        const routines = rRes.status === 'fulfilled' && Array.isArray(rRes.value?.data?.items)
          ? rRes.value.data.items
          : [];
        const todayItems =
          tRes.status === 'fulfilled' ? flattenTodayRoutines(tRes.value?.data) : [];
        setSummary({
          total: routines.filter((r) => r.status !== 'archived').length,
          skin: routines.filter(
            (r) => (r.type || r.routineType) === 'skincare' && r.status !== 'archived'
          ).length,
          hair: routines.filter(
            (r) => (r.type || r.routineType) === 'haircare' && r.status !== 'archived'
          ).length,
          todayTotal: todayItems.length,
          todayDone: todayItems.filter((i) => i?.completed).length,
          loaded: true,
        });
      });
    return () => {
      active = false;
    };
  }, [activeTab]);

  const isShelfMode = activeTab === 'shelf' || activeTab === 'patch';
  const isCalendarMode = activeTab === 'calendar';

  return (
    <div className="rh-page">
      <header className="rh-hero">
        <div className="rh-hero-inner">
          <Breadcrumbs
            items={[
              { label: 'Dashboard', to: '/dashboard' },
              { label: isShelfMode ? 'My Shelf' : 'Routine Studio' },
            ]}
          />
          <div className="rh-eyebrow" style={{ marginTop: '0.65rem' }}>
            <BrandSparkle size={14} />
            {isShelfMode ? 'Personal Product Shelf' : 'Routine Studio'}
          </div>
          <h1>{isShelfMode ? 'My Product Shelf' : 'Your Routine Studio'}</h1>
          <p>
            {isShelfMode
              ? 'Manage products you own, track opening & expiry dates, and record personal patch-test observations.'
              : 'Build, organise, schedule, and track your skincare and haircare routines in one calm workspace.'}
          </p>

          {/* Connected Workspace Shortcuts */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.85rem' }}>
            <Link to="/routines" className="btn btn-secondary btn-sm">Routine Studio</Link>
            <Link to="/shelf" className="btn btn-secondary btn-sm">My Shelf</Link>
            <Link to="/shelf?tab=patch" className="btn btn-secondary btn-sm">Patch Tests</Link>
            <Link to="/planner" className="btn btn-secondary btn-sm">Personal Care Planner</Link>
            <Link to="/progress" className="btn btn-secondary btn-sm">Progress Centre</Link>
          </div>
        </div>
      </header>

      <div className="rh-shell">
        {/* Live Routine Studio Summary Strip (shown in Studio mode only) */}
        {!isShelfMode && !isCalendarMode && (
          <section
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: '0.85rem',
              marginBottom: '1.15rem',
            }}
            aria-label="Routine Studio summary"
          >
            <div className="rh-card" style={{ padding: '0.9rem 1.05rem' }}>
              <div className="rh-muted" style={{ fontSize: '0.82rem' }}>Active Routines</div>
              <strong style={{ fontSize: '1.35rem' }}>{summary.loaded ? summary.total : '—'}</strong>
            </div>
            <div className="rh-card" style={{ padding: '0.9rem 1.05rem' }}>
              <div className="rh-muted" style={{ fontSize: '0.82rem' }}>Skin Care</div>
              <strong style={{ fontSize: '1.35rem' }}>{summary.loaded ? summary.skin : '—'}</strong>
            </div>
            <div className="rh-card" style={{ padding: '0.9rem 1.05rem' }}>
              <div className="rh-muted" style={{ fontSize: '0.82rem' }}>Hair Care</div>
              <strong style={{ fontSize: '1.35rem' }}>{summary.loaded ? summary.hair : '—'}</strong>
            </div>
            <div className="rh-card" style={{ padding: '0.9rem 1.05rem' }}>
              <div className="rh-muted" style={{ fontSize: '0.82rem' }}>Today&apos;s Progress</div>
              <strong style={{ fontSize: '1.35rem' }}>
                {summary.loaded
                  ? summary.todayTotal > 0
                    ? `${summary.todayDone}/${summary.todayTotal}`
                    : 'No tasks'
                  : '—'}
              </strong>
            </div>
          </section>
        )}

        {/* Clean Tab Bar */}
        {isShelfMode ? (
          <div className="rh-tabs" role="tablist" aria-label="My Shelf sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'shelf'}
              className={`rh-tab-btn${activeTab === 'shelf' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('shelf')}
            >
              <Icon name="bottle" size={16} />
              <span>My Products</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'patch'}
              className={`rh-tab-btn${activeTab === 'patch' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('patch')}
            >
              <Icon name="shield" size={16} />
              <span>Patch Tests</span>
            </button>
          </div>
        ) : (
          <div className="rh-tabs" role="tablist" aria-label="Routine Studio sections">
            {STUDIO_TABS.map((tab) => (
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
        )}

        <div role="tabpanel" aria-labelledby={`rh-tab-${activeTab}`}>
          {activeTab === 'today' && (
            <TodayTab
              onGoBuilder={() => setActiveTab('builder')}
              onGoReminders={() => setActiveTab('reminders')}
            />
          )}
          {activeTab === 'builder' && <RoutineBuilderTab />}
          {activeTab === 'templates' && (
            <RoutineTemplatesTab onTemplateCopied={() => setActiveTab('builder')} />
          )}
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
