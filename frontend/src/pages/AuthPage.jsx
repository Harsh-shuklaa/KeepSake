import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/dashboard';
  const [mode, setMode] = useState(searchParams.get('mode') === 'register' ? 'register' : 'login'); // login | register | forgot
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const { login, register, forgotPassword, resendVerification } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setNeedsConfirmation(false);
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        navigate(redirectTo);
      } else if (mode === 'register') {
        const res = await register(email, password, fullName);
        if (res.session) navigate(redirectTo);
        else {
          setInfo(res.message || 'Please check your email to confirm your account.');
          setNeedsConfirmation(true);
        }
      } else {
        const res = await forgotPassword(email);
        setInfo(res.message || 'Password reset email sent.');
      }
    } catch (err) {
      setError(err.message);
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
      const res = await resendVerification(email);
      setInfo(res.message || 'Confirmation email resent.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="saas-card p-8 sm:p-10 max-w-md w-full space-y-6">
          <div className="text-center space-y-1.5">
            <h1 className="font-serif text-3xl font-semibold text-charcoal">
              {mode === 'login'
                ? 'Welcome back'
                : mode === 'register'
                  ? 'Create your account'
                  : 'Reset password'}
            </h1>
            <p className="text-sm text-mutedInk">
              {mode === 'login'
                ? 'Sign in to manage your surprises and orders'
                : mode === 'register'
                  ? 'Start crafting personalized digital gifts'
                  : 'Enter your email to receive a reset link'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rahul Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm bg-white text-sm focus:outline-none focus:border-charcoal"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm bg-white text-sm focus:outline-none focus:border-charcoal"
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-charcoal">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setInfo('');
                      }}
                      className="text-xs text-roseAccent hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm bg-white text-sm focus:outline-none focus:border-charcoal"
                />
              </div>
            )}

            {error && <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}
            {info && <p className="text-xs text-emerald-700 bg-emerald-50 p-3 rounded-lg">{info}</p>}
            {needsConfirmation && email && (
              <button
                type="button"
                onClick={handleResend}
                className="text-xs font-semibold text-charcoal underline"
              >
                Resend confirmation email
              </button>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-charcoal text-white text-sm font-semibold hover:bg-roseAccent transition disabled:opacity-60"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Send Reset Link'}
            </button>
          </form>

          <p className="text-center text-xs text-mutedInk">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
                setInfo('');
                setNeedsConfirmation(false);
              }}
              className="text-charcoal font-semibold underline"
            >
              {mode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AuthPage;
