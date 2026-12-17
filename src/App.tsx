import { DriveLive } from './components/DriveLive';
import { StudyLinks } from './components/StudyLinks';
import { Fun } from './components/Fun';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { QuickActionModals } from './components/QuickActionModals';
import { NotificationCentre } from './components/NotificationCentre';
import { HomeDashboard } from './pages/HomeDashboard';
import { TaskManagerPage } from './pages/TaskManagerPage';
import { DSATrackerPage } from './pages/DSATrackerPage';
import { DevTrackerPage } from './pages/DevTrackerPage';
import { AssignmentsPage } from './pages/AssignmentsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { HealthSelfCarePage } from './pages/HealthSelfCarePage';
import { FocusModePage } from './pages/FocusModePage';
import { WeeklyAnalyticsPage } from './pages/WeeklyAnalyticsPage';
import { SettingsDataPage } from './pages/SettingsDataPage';

function Page() {
  const { activeTab } = useApp();
  return <div key={activeTab} className="page-in"><StudyLinks /><DriveLive /><ActivePageRouter /></div>;
}

function ActivePageRouter() {
  const { activeTab } = useApp();

  switch (activeTab) {
    case 'home':
      return <HomeDashboard />;
    case 'tasks':
      return <TaskManagerPage />;
    case 'dsa':
      return <DSATrackerPage />;
    case 'dev':
      return <DevTrackerPage />;
    case 'assignments':
      return <AssignmentsPage />;
    case 'projects':
      return <ProjectsPage />;
    case 'health':
      return <HealthSelfCarePage />;
    case 'focus':
      return <FocusModePage />;
    case 'analytics':
      return <WeeklyAnalyticsPage />;
    case 'settings':
      return <SettingsDataPage />;
    default:
      return <HomeDashboard />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <AppShell>
        <Page />
      </AppShell>
      <Fun />
      <QuickActionModals />
      <NotificationCentre />
    </AppProvider>
  );
}
