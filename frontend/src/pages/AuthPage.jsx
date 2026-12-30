import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { KeepsakeLogoMark } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.6l4 3.1c1-2.9 3.7-4.9 6.8-4.9z"
    />
  </svg>
);

const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/my-gifts';
  const [mode, setMode] = useState(
    searchParams.get('mode') === 'register'
      ? 'register'
      : searchParams.get('mode') === 'password'
      ? 'login'
      : 'otp'
  ); // 'otp' | 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const {
    login,
    register,
    sendEmailOtp,
    verifyEmailOtp,
    completeOAuthSession,
    startGoogleSignIn,
    forgotPassword,
    resendVerification,
  } = useAuth();
  const navigate = useNavigate();

  // Handle Google OAuth redirect callback (#access_token=...&refresh_token=...)
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || hash.length < 2) return;
    const hashParams = new URLSearchParams(hash.slice(1));
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');
    const oauthError =
      hashParams.get('error_description') || hashParams.get('error');

    if (oauthError) {
      setError(decodeURIComponent(oauthError.replace(/\+/g, ' ')));
      window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
      return;
    }

    if (accessToken) {
      setGoogleLoading(true);
      window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
      completeOAuthSession(accessToken, refreshToken)
        .then(() => navigate(redirectTo, { replace: true }))
        .catch((err) => {
          setError(err?.message || 'Google sign-in could not be completed.');
          setGoogleLoading(false);
        });
    }
  }, [completeOAuthSession, navigate, redirectTo]);

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'register') setMode('register');
    else if (paramMode === 'login') setMode('login');
    else if (paramMode === 'otp') setMode('otp');
  }, [searchParams]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfo('');
    setOtpSent(false);
    setOtpCode('');
    setNeedsConfirmation(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setNeedsConfirmation(false);
    setLoading(true);
    try {
      if (mode === 'otp') {
        if (!otpSent) {
          const res = await sendEmailOtp(email.trim(), fullName.trim());
          setOtpSent(true);
          setInfo(res.message || 'We sent a 6-digit verification code to your email.');
        } else {
          await verifyEmailOtp(email.trim(), otpCode.trim(), fullName.trim());
          navigate(redirectTo);
        }
      } else if (mode === 'login') {
        await login(email, password);
        navigate(redirectTo);
      } else if (mode === 'register') {
        const res = await register(email, password, fullName);
        if (res.session) {
          navigate(redirectTo);
        } else {
          setInfo(
            res.message || 'Please check your email to confirm your account.'
          );
          setNeedsConfirmation(true);
        }
      } else {
        const res = await forgotPassword(email);
        setInfo(res.message || 'Password reset email sent.');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      if (err.message?.toLowerCase().includes('confirm')) {
        setNeedsConfirmation(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) return;
    setError('');
    try {
      if (mode === 'otp') {
        const res = await sendEmailOtp(email.trim(), fullName.trim());
        setInfo(res.message || 'Verification code resent.');
      } else {
        const res = await resendVerification(email);
        setInfo(res.message || 'Confirmation email resent.');
      }
    } catch (err) {
      setError(err.message || 'Unable to resend email.');
    }
  };

  const handleGoogleClick = async () => {
    setError('');
    setInfo('');
    setGoogleLoading(true);
    try {
      await startGoogleSignIn(redirectTo);
    } catch (err) {
      setError(err?.message || 'Unable to start Google sign-in.');
      setGoogleLoading(false);
    }
  };

  const isOtp = mode === 'otp';
  const isLogin = mode === 'login';
  const isRegister = mode === 'register';
  const isForgot = mode === 'forgot';

  const desktopHeading = isOtp
    ? 'Sign In'
    : isLogin
    ? 'Sign In'
    : isRegister
    ? 'Create Account'
    : 'Reset Password';

  const desktopSubheading = isOtp
    ? otpSent
      ? `Enter the 6-digit code sent to ${email}.`
      : 'No password needed — continue with Google or email code.'
    : isLogin
    ? 'Enter your details to access My Gifts.'
    : isRegister
    ? 'Create your account to start crafting Keepsakes.'
    : 'Enter your email to receive a password reset link.';

  const mobileHeading = isOtp
    ? 'Welcome'
    : isLogin
    ? 'Welcome Back'
    : isRegister
    ? 'Create Account'
    : 'Reset Password';

  const mobileSubheading = isOtp
    ? otpSent
      ? `Enter the 6-digit code sent to ${email}.`
      : 'Continue with Google or a quick email code.'
    : isLogin
    ? 'Sign in to open your drafts and live Keepsakes.'
    : isRegister
    ? 'Start crafting personalized digital gifts in minutes.'
    : 'Enter your email to receive a reset link.';

  const editorialBadge = isRegister ? 'Start Creating' : 'Welcome Back';
  const editorialHeading = isRegister
    ? 'Turn Moments Into Keepsakes.'
    : 'Your Memories Are Waiting Inside.';
  const editorialCopy = isRegister
    ? 'Join Keepsake to craft personalized gift websites, add photos and notes, and share a link they will treasure.'
    : 'Sign in to continue editing your drafts, view opens on published gifts, or craft a new surprise.';

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col justify-between bg-canvas text-charcoal font-sans antialiased selection:bg-stitchAccent/30 px-5 py-6 lg:px-0 lg:py-0">
      {/* Minimal Auth Header */}
      <header className="w-full max-w-[1320px] mx-auto flex items-center justify-between lg:px-8 lg:h-20">
        <Link
          to="/"
          className="flex items-center gap-1.5 lg:gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-charcoal rounded-sm"
        >
          <span className="lg:hidden inline-flex">
            <KeepsakeLogoMark size={24} />
          </span>
          <span className="hidden lg:inline-flex">
            <KeepsakeLogoMark size={28} />
          </span>
          <span className="font-serif text-[20px] leading-[28px] lg:text-[24px] lg:leading-[32px] font-medium text-charcoal tracking-tight">
            Keepsake
          </span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1 text-[13px] font-medium text-mutedInk hover:text-charcoal transition-colors duration-150"
        >
          <ArrowLeft size={16} className="hidden lg:inline-block" aria-hidden="true" />
          <span className="lg:hidden">Back</span>
          <span className="hidden lg:inline">Back to Keepsake</span>
        </Link>
      </header>

      {/* Main Auth Content */}
      <main className="flex-1 w-full max-w-[1320px] mx-auto my-8 lg:my-0 lg:px-8 lg:py-8 flex flex-col justify-center lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
        {/* Left Editorial Scrapbook Panel (Desktop Only) */}
        <div className="hidden lg:flex lg:col-span-6 rounded-2xl bg-stitchSecondary/60 border border-borderWarm p-12 flex-col justify-between gap-8 min-h-[600px]">
          <div>
            <span className="inline-flex items-center rounded-full bg-white text-charcoal px-3.5 py-1 text-[12px] font-semibold uppercase tracking-[0.8px] border border-borderWarm">
              {editorialBadge}
            </span>
            <h1 className="font-serif text-[48px] leading-[56px] tracking-[-0.6px] font-medium text-charcoal mt-4 text-balance">
              {editorialHeading}
            </h1>
            <p className="text-[18px] leading-[28px] text-mutedInk mt-2 max-w-md">
              {editorialCopy}
            </p>
          </div>

          <div className="grid grid-cols-12 gap-4 items-center">
            <div className="col-span-7 rounded-lg bg-white p-2.5 border border-borderWarm shadow-md -rotate-2">
              <img
                src="/images/stitch/auth-envelopes.jpg"
                alt="Sealed Keepsake envelopes"
                className="w-full h-48 object-cover rounded-sm"
              />
              <p className="font-serif italic text-[14px] leading-[20px] text-mutedInk text-center pt-2">
                &ldquo;Some feelings deserve more than just a message.&rdquo;
              </p>
            </div>
            <div className="col-span-5 rounded-lg bg-white p-2.5 border border-borderWarm shadow-md rotate-2">
              <img
                src="/images/stitch/auth-couple.jpg"
                alt="Couple laughing together"
                className="w-full h-36 object-cover rounded-sm"
              />
              <p className="text-[12px] font-semibold text-mutedInk text-center pt-2">
                {isRegister ? 'Ready in 5 mins' : '2 Live Keepsakes'}
              </p>
            </div>
          </div>
        </div>

        {/* Right Auth Card (Desktop) / Centered Stack (Mobile) */}
        <div className="w-full lg:col-span-6 flex flex-col items-center gap-6 lg:gap-0">
          {/* Mobile Heading Outside Card */}
          <div className="w-full max-w-md flex flex-col gap-1 lg:hidden">
            <h1 className="font-serif text-[32px] leading-[38px] tracking-[-0.4px] font-medium text-charcoal">
              {mobileHeading}
            </h1>
            <p className="text-[16px] leading-[24px] text-mutedInk">
              {mobileSubheading}
            </p>
          </div>

          {/* Auth Card */}
          <div className="w-full max-w-md rounded-2xl bg-white border border-borderWarm p-5 lg:p-12 lg:shadow-sm flex flex-col gap-4 lg:block">
            {/* Desktop Heading Inside Card */}
            <div className="hidden lg:block mb-6">
              <h2 className="font-serif text-[36px] leading-[44px] tracking-[-0.4px] font-medium text-charcoal">
                {desktopHeading}
              </h2>
              <p className="text-[14px] leading-[20px] text-mutedInk mt-1">
                {desktopSubheading}
              </p>
            </div>

            {!isForgot && (
              <>
                <button
                  type="button"
                  onClick={handleGoogleClick}
                  disabled={googleLoading || loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#CCC5C0] bg-white text-charcoal py-3 px-4 lg:px-5 text-[13px] lg:text-[15px] font-medium transition-colors duration-150 hover:bg-stitchSecondary/50 disabled:opacity-60"
                >
                  <GoogleIcon />
                  <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
                </button>

                <div className="flex items-center gap-2 lg:gap-4 lg:my-6">
                  <span className="flex-1 h-px bg-borderWarm" />
                  <span className="text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                    <span className="lg:hidden">or</span>
                    <span className="hidden lg:inline">or with email code</span>
                  </span>
                  <span className="flex-1 h-px bg-borderWarm" />
                </div>
              </>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {isRegister && (
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="auth-fullname"
                    className="text-[13px] font-medium text-charcoal"
                  >
                    Full name
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="w-full rounded-xl border border-[#CCC5C0] bg-canvas px-3.5 py-2.5 lg:px-4 lg:py-3 text-[16px] text-charcoal placeholder:text-mutedInk/60 focus:outline-none focus:border-charcoal focus:ring-0"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="auth-email"
                  className="text-[13px] font-medium text-charcoal"
                >
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  disabled={isOtp && otpSent}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ananya@example.com"
                  className="w-full rounded-xl border border-[#CCC5C0] bg-canvas px-3.5 py-2.5 lg:px-4 lg:py-3 text-[16px] text-charcoal placeholder:text-mutedInk/60 focus:outline-none focus:border-charcoal focus:ring-0 disabled:opacity-60"
                />
              </div>

              {isOtp && otpSent && (
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="auth-otp"
                      className="text-[13px] font-medium text-charcoal"
                    >
                      6-digit verification code
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpCode('');
                        setInfo('');
                        setError('');
                      }}
                      className="text-[12px] font-semibold text-mutedInk hover:text-charcoal underline underline-offset-4"
                    >
                      Change email
                    </button>
                  </div>
                  <input
                    id="auth-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={8}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="123456"
                    className="w-full rounded-xl border border-[#CCC5C0] bg-canvas px-3 py-2.5 lg:px-4 lg:py-3 text-[18px] sm:text-[20px] tracking-[0.22em] sm:tracking-[0.35em] text-center font-medium text-charcoal placeholder:text-mutedInk/40 placeholder:tracking-normal focus:outline-none focus:border-charcoal focus:ring-0"
                  />
                  <button
                    type="button"
                    onClick={handleResend}
                    className="self-start text-[12px] font-semibold text-charcoal underline underline-offset-4 hover:text-mutedInk mt-1"
                  >
                    Resend code
                  </button>
                </div>
              )}

              {!isForgot && !isOtp && (
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="auth-password"
                      className="text-[13px] font-medium text-charcoal"
                    >
                      Password
                    </label>
                    {isLogin && (
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-[12px] font-semibold text-mutedInk hover:text-charcoal underline underline-offset-4"
                      >
                        <span className="lg:hidden">Forgot?</span>
                        <span className="hidden lg:inline">Forgot password?</span>
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        isRegister ? 'Create a password (min 6 chars)' : 'Enter your password'
                      }
                      className="w-full rounded-xl border border-[#CCC5C0] bg-canvas px-3.5 py-2.5 pr-10 lg:px-4 lg:py-3 lg:pr-11 text-[16px] text-charcoal placeholder:text-mutedInk/60 focus:outline-none focus:border-charcoal focus:ring-0"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-mutedInk hover:text-charcoal"
                    >
                      {showPassword ? (
                        <EyeOff size={18} aria-hidden="true" />
                      ) : (
                        <Eye size={18} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <p className="text-[13px] text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-lg">
                  {error}
                </p>
              )}

              {info && (
                <p className="text-[13px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-lg">
                  {info}
                </p>
              )}

              {needsConfirmation && email && !isOtp && (
                <button
                  type="button"
                  onClick={handleResend}
                  className="self-start text-[12px] font-semibold text-charcoal underline underline-offset-4 hover:text-mutedInk"
                >
                  Resend confirmation email
                </button>
              )}

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="mt-1 lg:mt-2 w-full inline-flex items-center justify-center rounded-full bg-stitchAccent text-charcoal py-3 lg:py-3.5 px-6 text-[15px] font-medium transition-transform duration-150 hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading
                  ? 'Please wait...'
                  : isOtp
                  ? otpSent
                    ? 'Verify & Sign In'
                    : 'Send 6-digit Code'
                  : isLogin
                  ? 'Sign In'
                  : isRegister
                  ? 'Create Account'
                  : 'Send Reset Link'}
              </button>
            </form>

            {/* Desktop Switch Mode Link Inside Card */}
            <p className="hidden lg:block mt-6 text-center text-[14px] text-mutedInk">
              {isOtp ? (
                <>
                  Have a password?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-[13px] font-medium text-charcoal underline underline-offset-4 hover:text-mutedInk"
                  >
                    Sign in with password
                  </button>
                </>
              ) : isLogin ? (
                <>
                  Prefer no password?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('otp')}
                    className="text-[13px] font-medium text-charcoal underline underline-offset-4 hover:text-mutedInk"
                  >
                    Use email code
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('otp')}
                    className="text-[13px] font-medium text-charcoal underline underline-offset-4 hover:text-mutedInk"
                  >
                    Continue with email code
                  </button>
                </>
              )}
            </p>
          </div>

          {/* Mobile Switch Mode Link Outside Card */}
          <p className="lg:hidden text-center text-[14px] text-mutedInk">
            {isOtp ? (
              <>
                Have a password?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-[13px] font-medium text-charcoal underline underline-offset-4"
                >
                  Sign in with password
                </button>
              </>
            ) : (
              <>
                Prefer no password?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('otp')}
                  className="text-[13px] font-medium text-charcoal underline underline-offset-4"
                >
                  Use email code
                </button>
              </>
            )}
          </p>
        </div>
      </main>

      {/* Subtle Mobile Footer */}
      <footer className="lg:hidden text-center text-[14px] text-mutedInk">
        &copy; 2026 Keepsake
      </footer>
    </div>
  );
};

export default AuthPage;
