import { Component, Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate, useParams, Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { PageLoader } from './components/ui/KeepsakeLoader';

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

const isChunkLoadError = (error) => {
  const msg = String(error?.message || error || '').toLowerCase();
  return (
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('error loading dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('loading chunk') ||
    msg.includes('chunkloaderror')
  );
};

const lazyWithRetry = (importer, key) =>
  lazy(() =>
    importer()
      .then((mod) => {
        try {
          window.sessionStorage.removeItem(`keepsake_chunk_retry_${key}`);
        } catch {
          // ignore storage errors
        }
        return mod;
      })
      .catch((err) => {
        if (typeof window !== 'undefined' && isChunkLoadError(err)) {
          const storageKey = `keepsake_chunk_retry_${key}`;
          const alreadyRetried = window.sessionStorage.getItem(storageKey) === '1';
          if (!alreadyRetried) {
            try {
              window.sessionStorage.setItem(storageKey, '1');
            } catch {
              // ignore storage errors
            }
            window.location.reload();
            return new Promise(() => {});
          }
        }
        throw err;
      })
  );

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, isChunkError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, isChunkError: isChunkLoadError(error) };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, isChunkError: false });
    }
  }

  componentDidCatch(error) {
    console.error('Unhandled UI error:', error);
  }

  handleRetry = () => {
    if (this.state.isChunkError) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, isChunkError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas text-charcoal flex items-center justify-center p-6">
          <div className="editorial-card p-8 sm:p-10 max-w-md w-full text-center space-y-4">
            <h1 className="font-serif text-3xl font-medium">
              {this.state.isChunkError ? 'App Updated' : 'Something went wrong'}
            </h1>
            <p className="text-sm text-mutedInk leading-relaxed">
              {this.state.isChunkError
                ? 'A newer version of Keepsake is available. Please reload once to continue smoothly.'
                : 'We encountered an unexpected error loading this page. Try again or return home.'}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleRetry}
                className="rounded-full bg-charcoal text-white px-5 py-2.5 text-sm font-medium hover:opacity-90 transition"
              >
                {this.state.isChunkError ? 'Reload Page' : 'Try Again'}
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

// SaaS Pages (route-level code splitting with automatic chunk-error retry)
const LandingPage = lazyWithRetry(() => import('./pages/LandingPage'), 'landing');
const OccasionsPage = lazyWithRetry(() => import('./pages/OccasionsPage'), 'occasions');
const OccasionDetailPage = lazyWithRetry(() => import('./pages/OccasionDetailPage'), 'occasion-detail');
const BirthdayLandingPage = lazyWithRetry(() => import('./pages/BirthdayLandingPage'), 'birthday-landing');
const BestFriendLandingPage = lazyWithRetry(() => import('./pages/BestFriendLandingPage'), 'best-friend-landing');
const AnniversaryLandingPage = lazyWithRetry(() => import('./pages/AnniversaryLandingPage'), 'anniversary-landing');
const ValentineLandingPage = lazyWithRetry(() => import('./pages/ValentineLandingPage'), 'valentine-landing');
const ExploreTemplates = lazyWithRetry(() => import('./pages/ExploreTemplates'), 'explore');
const TemplatePreview = lazyWithRetry(() => import('./pages/TemplatePreview'), 'template-preview');
const CreateSurprise = lazyWithRetry(() => import('./pages/CreateSurprise'), 'create');
const AuthPage = lazyWithRetry(() => import('./pages/AuthPage'), 'auth');
const UserDashboard = lazyWithRetry(() => import('./pages/UserDashboard'), 'dashboard');
const MyGiftsPage = lazyWithRetry(() => import('./pages/MyGiftsPage'), 'my-gifts');
const CheckoutPublishPage = lazyWithRetry(() => import('./pages/CheckoutPublishPage'), 'checkout');
const HowItWorksPricingPage = lazyWithRetry(() => import('./pages/HowItWorksPricingPage'), 'pricing');
const AdminDashboard = lazyWithRetry(() => import('./pages/AdminDashboard'), 'admin');
const SharedSurprise = lazyWithRetry(() => import('./pages/SharedSurprise'), 'shared-surprise');
const InfoPage = lazyWithRetry(() => import('./pages/InfoPage'), 'info');
const NocturnalBirthdayExperience = lazyWithRetry(() => import('./components/templates/birthday/nocturnal/NocturnalBirthdayExperience'), 'nocturnal-birthday');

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
        <a href="#top" className="skip-link">
          Skip to main content
        </a>
        <ScrollToTop />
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
  if (!params.has('sort')) {
    params.set('sort', 'price-asc');
  }
  if (params.has('category') && !params.has('style')) {
    params.set('style', params.get('category'));
    params.delete('category');
  }
  return <Navigate to={`/explore?${params.toString()}`} replace />;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AppErrorBoundary resetKey={location.pathname}>
      <Suspense fallback={<PageLoader />}>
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
        <Route
          path="*"
          element={
            <div className="min-h-screen bg-canvas text-charcoal flex items-center justify-center p-6">
              <div className="editorial-card p-8 sm:p-10 max-w-md w-full text-center space-y-4">
                <h1 className="font-serif text-3xl font-medium">Page Not Found</h1>
                <p className="text-sm text-mutedInk leading-relaxed">
                  The page you&apos;re looking for doesn&apos;t exist or may have moved.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <Link
                    to="/"
                    className="rounded-full bg-charcoal text-white px-5 py-2.5 text-sm font-medium hover:opacity-90 transition"
                  >
                    Go Home
                  </Link>
                  <Link
                    to="/explore"
                    className="rounded-full border border-borderWarm bg-white text-charcoal px-5 py-2.5 text-sm font-medium hover:bg-surfaceLow transition"
                  >
                    Explore Templates
                  </Link>
                </div>
              </div>
            </div>
          }
        />
      </Routes>
        </AnimatePresence>
      </Suspense>
    </AppErrorBoundary>
  );
};

export default App;
