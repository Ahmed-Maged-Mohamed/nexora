import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { Layout } from './components/Layout.jsx';
import { Spinner } from './components/UI.jsx';

import { LandingPage } from './pages/LandingPage.jsx';
import { AboutPage, ContactPage, HowItWorksPage, NotFoundPage, PrivacyPage, TermsPage } from './pages/InfoPages.jsx';
import { LoginPage, RegisterPage } from './pages/AuthPages.jsx';
import { ChallengesPage } from './pages/ChallengesPage.jsx';
import { ChallengeDetailPage } from './pages/ChallengeDetailPage.jsx';
import { CompaniesPage } from './pages/CompaniesPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { TeamsPage } from './pages/TeamsPage.jsx';
import { CompanyChallengesPage } from './pages/CompanyChallengesPage.jsx';
import { ProposalsPage } from './pages/ProposalsPage.jsx';
import { ProjectsPage } from './pages/ProjectsPage.jsx';
import { NotificationsPage } from './pages/NotificationsPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';

function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <Layout>
      <Routes>
        {/* Public Pages (FR-01..05) */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/challenges" element={<ChallengesPage />} />
        <Route path="/challenges/:id" element={<ChallengeDetailPage />} />
        <Route path="/companies" element={<CompaniesPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Role Pages */}
        <Route path="/dashboard" element={<Protected><DashboardPage /></Protected>} />
        <Route path="/profile" element={<Protected roles={['STUDENT', 'COMPANY']}><ProfilePage /></Protected>} />
        <Route path="/teams" element={<Protected roles={['STUDENT']}><TeamsPage /></Protected>} />
        <Route path="/company/challenges" element={<Protected roles={['COMPANY']}><CompanyChallengesPage /></Protected>} />
        <Route path="/proposals" element={<Protected roles={['STUDENT', 'COMPANY', 'ADMIN']}><ProposalsPage /></Protected>} />
        <Route path="/projects" element={<Protected roles={['STUDENT', 'COMPANY', 'ADMIN']}><ProjectsPage /></Protected>} />
        <Route path="/notifications" element={<Protected><NotificationsPage /></Protected>} />
        <Route path="/admin" element={<Protected roles={['ADMIN']}><AdminPage /></Protected>} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}
