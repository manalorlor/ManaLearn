/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LmsProvider, useLms } from './context/LmsContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './components/HomePage';
import { AppShell } from './components/AppShell';
import { StudentDashboard } from './components/StudentDashboard';
import { CoursesCatalog } from './components/CoursesCatalog';
import { CoursePlayer } from './components/CoursePlayer';
import { AiAssistantView } from './components/AiAssistantView';
import { CodeLabView } from './components/CodeLabView';
import { VoiceLearningView } from './components/VoiceLearningView';
import { OfficeLabsView } from './components/OfficeLabsView';
import { AssessmentsView } from './components/AssessmentsView';
import { AssignmentsView } from './components/AssignmentsView';
import { AchievementsView } from './components/AchievementsView';
import { CertificatesView } from './components/CertificatesView';
import { CommunityView } from './components/CommunityView';
import { InstructorConsole } from './components/InstructorConsole';
import { AdminConsole } from './components/AdminConsole';
import { NotificationsView, ProfileSettingsView } from './components/AccountAndNotifs';
import { LegalCenterView } from './components/LegalCenterView';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { ToastContainer } from './components/ToastContainer';
import { AuthModal } from './components/AuthModal';

const MainRouter: React.FC = () => {
  const { activeView, firebaseUser } = useLms();

  return (
    <>
      {activeView === 'home' ? (
        <HomePage />
      ) : activeView === 'legal' && !firebaseUser ? (
        <LegalCenterView standalone />
      ) : (
        <AppShell>
          {activeView === 'dashboard' && <StudentDashboard />}
          {activeView === 'explore' && <CoursesCatalog />}
          {activeView === 'my-learning' && <CoursesCatalog onlyEnrolled />}
          {activeView === 'course-player' && <CoursePlayer />}
          {activeView === 'office-labs' && <OfficeLabsView />}
          {activeView === 'codelab' && <CodeLabView />}
          {activeView === 'ai-assistant' && <AiAssistantView />}
          {activeView === 'voice-learning' && <VoiceLearningView />}
          {activeView === 'assessments' && <AssessmentsView />}
          {activeView === 'assignments' && <AssignmentsView />}
          {activeView === 'achievements' && <AchievementsView />}
          {activeView === 'certificates' && <CertificatesView />}
          {activeView === 'community' && <CommunityView />}
          {activeView === 'notifications' && <NotificationsView />}
          {(activeView === 'profile' || activeView === 'settings') && <ProfileSettingsView />}
          {activeView === 'legal' && <LegalCenterView />}
          {activeView === 'instructor-dashboard' && <InstructorConsole initialTab="overview" />}
          {activeView === 'instructor-builder' && <InstructorConsole initialTab="builder" />}
          {activeView === 'instructor-grading' && <InstructorConsole initialTab="grading" />}
          {activeView === 'admin-dashboard' && <AdminConsole initialTab="analytics" />}
          {activeView === 'admin-users' && <AdminConsole initialTab="users" />}
        </AppShell>
      )}
      <AuthModal />
      <CookieConsentBanner />
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <LmsProvider>
        <MainRouter />
      </LmsProvider>
    </ErrorBoundary>
  );
}
