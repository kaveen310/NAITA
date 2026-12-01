import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { SavedCoursesProvider } from './context/SavedCoursesContext';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { BoardOfManagementPage } from './pages/BoardOfManagementPage';
import { ManagementPage } from './pages/ManagementPage';
import { TrainingMethodologiesPage } from './pages/TrainingMethodologiesPage';
import { RplTradeTestPage } from './pages/RplTradeTestPage';
import { CoursesDirectoryPage } from './pages/CoursesDirectoryPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { InstitutionsPage } from './pages/InstitutionsPage';
import { InstitutionDetailPage } from './pages/InstitutionDetailPage';
import { OnlineRegistrationPage } from './pages/OnlineRegistrationPage';
import { ApplicationStatusPage } from './pages/ApplicationStatusPage';
import { CareersPage } from './pages/CareersPage';
import { NewsEventsPage } from './pages/NewsEventsPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { DownloadsPage } from './pages/DownloadsPage';
import { ContactPage } from './pages/ContactPage';
import { RtiPage } from './pages/RtiPage';
import { CertificateValidationPage } from './pages/CertificateValidationPage';
import { LegalPage } from './pages/LegalPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export function App() {
  return (
    <LanguageProvider>
      <SavedCoursesProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/board-of-management" element={<BoardOfManagementPage />} />
          <Route path="/management" element={<ManagementPage />} />
          <Route path="/training" element={<TrainingMethodologiesPage />} />
          <Route path="/rpl" element={<RplTradeTestPage />} />
          <Route path="/courses" element={<CoursesDirectoryPage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          <Route path="/courses/:id/enroll" element={<OnlineRegistrationPage />} />
          <Route path="/institutions" element={<InstitutionsPage />} />
          <Route path="/institutions/:id" element={<InstitutionDetailPage />} />
          <Route path="/register" element={<OnlineRegistrationPage />} />
          <Route path="/application-status" element={<ApplicationStatusPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/partners" element={<Navigate to="/careers#partners" replace />} />
          <Route path="/vacancies" element={<Navigate to="/careers" replace />} />
          <Route path="/news" element={<NewsEventsPage />} />
          <Route path="/news/:slug" element={<NewsDetailPage />} />
          <Route path="/event" element={<Navigate to="/news?tab=events" replace />} />
          <Route path="/downloads" element={<DownloadsPage />} />
          <Route path="/tender" element={<Navigate to="/downloads?category=Procurement%20%26%20Tenders" replace />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/complaint" element={<Navigate to="/contact#inquiry" replace />} />
          <Route path="/rti" element={<RtiPage />} />
          <Route path="/certificate-validation" element={<CertificateValidationPage />} />
          <Route path="/privacy-policy" element={<LegalPage mode="privacy" />} />
          <Route path="/terms-of-use" element={<LegalPage mode="terms" />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </SavedCoursesProvider>
    </LanguageProvider>
  );
}

export default App;
