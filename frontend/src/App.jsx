import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';

// SaaS Pages
import LandingPage from './pages/LandingPage';
import OccasionsPage from './pages/OccasionsPage';
import OccasionDetailPage from './pages/OccasionDetailPage';
import BirthdayLandingPage from './pages/BirthdayLandingPage';
import BirthdayTemplatesPage from './pages/BirthdayTemplatesPage';
import BestFriendLandingPage from './pages/BestFriendLandingPage';
import BestFriendTemplatesPage from './pages/BestFriendTemplatesPage';
import AnniversaryLandingPage from './pages/AnniversaryLandingPage';
import AnniversaryTemplatesPage from './pages/AnniversaryTemplatesPage';
import ValentineLandingPage from './pages/ValentineLandingPage';
import ValentineTemplatesPage from './pages/ValentineTemplatesPage';
import ExploreTemplates from './pages/ExploreTemplates';
import TemplatePreview from './pages/TemplatePreview';
import CreateSurprise from './pages/CreateSurprise';
import AuthPage from './pages/AuthPage';
import UserDashboard from './pages/UserDashboard';
import MyGiftsPage from './pages/MyGiftsPage';
import CheckoutPublishPage from './pages/CheckoutPublishPage';
import HowItWorksPricingPage from './pages/HowItWorksPricingPage';
import AdminDashboard from './pages/AdminDashboard';
import SharedSurprise from './pages/SharedSurprise';
import InfoPage from './pages/InfoPage';

// Preserved Legacy Gift Routes (Mtto Experience)
import Layout from './components/Layout';
import Welcome from './pages/Welcome';
import Proposal from './pages/Proposal';
import NameInput from './pages/NameInput';
import PreferencesForm from './pages/PreferencesForm';
import FinalPage from './pages/FinalPage';
import DateSelection from './pages/DateSelection';
import LoveQuizPage from './pages/LoveQuizPage';
import SecretPage from './pages/SecretPage';

function App() {
  return (
    <AuthProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AnimatedRoutes />
      </Router>
    </AuthProvider>
  );
}

const OccasionTemplatesRedirect = ({ forcedSlug = null }) => {
  const { slug } = useParams();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  params.set('occasion', forcedSlug || slug || 'all');
  if (params.has('category') && !params.has('style')) {
    params.set('style', params.get('category'));
    params.delete('category');
  }
  return <Navigate to={`/explore?${params.toString()}`} replace />;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Commercial SaaS Platform Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/occasions" element={<OccasionsPage />} />
        <Route path="/occasions/birthday" element={<BirthdayLandingPage />} />
        <Route path="/occasions/birthday/templates" element={<OccasionTemplatesRedirect forcedSlug="birthday" />} />
        <Route path="/occasions/best-friend" element={<BestFriendLandingPage />} />
        <Route path="/occasions/best-friend/templates" element={<OccasionTemplatesRedirect forcedSlug="best-friend" />} />
        <Route path="/occasions/anniversary" element={<AnniversaryLandingPage />} />
        <Route path="/occasions/anniversary/templates" element={<OccasionTemplatesRedirect forcedSlug="anniversary" />} />
        <Route path="/occasions/valentines-day" element={<ValentineLandingPage />} />
        <Route path="/occasions/valentines-day/templates" element={<OccasionTemplatesRedirect forcedSlug="valentines-day" />} />
        <Route path="/occasions/:slug/templates" element={<OccasionTemplatesRedirect />} />
        <Route path="/occasions/:slug" element={<OccasionDetailPage />} />
        <Route path="/explore" element={<ExploreTemplates />} />
        <Route path="/templates/:slug" element={<TemplatePreview />} />
        <Route path="/templates/:slug/demo" element={<TemplatePreview />} />
        <Route path="/create" element={<CreateSurprise />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/dashboard" element={<UserDashboard />} />
        <Route path="/my-gifts" element={<MyGiftsPage />} />
        <Route path="/how-it-works" element={<HowItWorksPricingPage />} />
        <Route path="/pricing" element={<HowItWorksPricingPage />} />
        <Route path="/checkout" element={<CheckoutPublishPage />} />
        <Route path="/checkout/:id" element={<CheckoutPublishPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/surprise/:slug" element={<SharedSurprise />} />
        <Route path="/s/:id" element={<SharedSurprise />} />
        <Route path="/info/:page" element={<InfoPage />} />

        {/* Preserved Personal Gift Routes */}
        <Route path="/mtto" element={<Layout><Welcome /></Layout>} />
        <Route path="/name" element={<Layout><NameInput /></Layout>} />
        <Route path="/proposal" element={<Layout><Proposal /></Layout>} />
        <Route path="/love-quiz" element={<Layout><LoveQuizPage /></Layout>} />
        <Route path="/date-selection" element={<Layout><DateSelection /></Layout>} />
        <Route path="/secret-moon" element={<Layout><SecretPage /></Layout>} />
        <Route path="/preferences" element={<Layout><PreferencesForm /></Layout>} />
        <Route path="/final" element={<Layout><FinalPage /></Layout>} />
      </Routes>
    </AnimatePresence>
  );
};

export default App;
