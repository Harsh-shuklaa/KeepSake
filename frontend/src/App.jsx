import { Component, Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate, useParams, Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
};

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('Unhandled UI error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas text-charcoal flex items-center justify-center p-6">
          <div className="editorial-card p-8 sm:p-10 max-w-md w-full text-center space-y-4">
            <h1 className="font-serif text-3xl font-medium">Something went wrong</h1>
            <p className="text-sm text-mutedInk leading-relaxed">
              We encountered an unexpected error loading this page. Please refresh or return home.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-full bg-charcoal text-white px-5 py-2.5 text-sm font-medium hover:opacity-90 transition"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="rounded-full border border-borderWarm bg-white text-charcoal px-5 py-2.5 text-sm font-medium hover:bg-surfaceLow transition"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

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
const NocturnalBirthdayExperience = lazy(() => import('./components/templates/birthday/nocturnal/NocturnalBirthdayExperience'));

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
    <AppErrorBoundary>
      <AuthProvider>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <a href="#top" className="skip-link">
            Skip to main content
          </a>
          <ScrollToTop />
          <Suspense fallback={<RouteLoader />}>
            <AnimatedRoutes />
          </Suspense>
        </Router>
      </AuthProvider>
    </AppErrorBoundary>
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
        <Route
          path="/birthday-luxury"
          element={
            <div className="relative">
              <NocturnalBirthdayExperience />
              <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
                <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-charcoal/90 backdrop-blur-md text-white px-4 py-2 border border-white/15 shadow-2xl text-xs">
                  <Link to="/explore?occasion=birthday" className="text-white/80 hover:text-white transition">
                    ← All Templates
                  </Link>
                  <span className="w-px h-3.5 bg-white/20" aria-hidden="true" />
                  <Link
                    to="/create?template=birthday-nocturnal-luxury&occasion=birthday"
                    className="rounded-full bg-stitchGold text-charcoal font-semibold px-3.5 py-1 hover:opacity-90 transition"
                  >
                    Customize — ₹149
                  </Link>
                </div>
              </div>
            </div>
          }
        />
      </Routes>
    </AnimatePresence>
  );
};

export default App;
