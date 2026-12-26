import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate, useParams } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';

// SaaS Pages (route-level code splitting for faster initial load)
const LandingPage = lazy(() => import('./pages/LandingPage'));
const OccasionsPage = lazy(() => import('./pages/OccasionsPage'));
const OccasionDetailPage = lazy(() => import('./pages/OccasionDetailPage'));
const BirthdayLandingPage = lazy(() => import('./pages/BirthdayLandingPage'));
const BestFriendLandingPage = lazy(() => import('./pages/BestFriendLandingPage'));
const AnniversaryLandingPage = lazy(() => import('./pages/AnniversaryLandingPage'));
const ValentineLandingPage = lazy(() => import('./pages/ValentineLandingPage'));
const ExploreTemplates = lazy(() => import('./pages/ExploreTemplates'));
const TemplatePreview = lazy(() => import('./pages/TemplatePreview'));
const CreateSurprise = lazy(() => import('./pages/CreateSurprise'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const UserDashboard = lazy(() => import('./pages/UserDashboard'));
const MyGiftsPage = lazy(() => import('./pages/MyGiftsPage'));
const CheckoutPublishPage = lazy(() => import('./pages/CheckoutPublishPage'));
const HowItWorksPricingPage = lazy(() => import('./pages/HowItWorksPricingPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const SharedSurprise = lazy(() => import('./pages/SharedSurprise'));
const InfoPage = lazy(() => import('./pages/InfoPage'));

const RouteLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-canvas text-charcoal">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-charcoal/20 border-t-charcoal animate-spin" aria-hidden="true" />
      <span className="text-sm text-mutedInk">Loading…</span>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Suspense fallback={<RouteLoader />}>
          <AnimatedRoutes />
        </Suspense>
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
      </Routes>
    </AnimatePresence>
  );
};

export default App;
