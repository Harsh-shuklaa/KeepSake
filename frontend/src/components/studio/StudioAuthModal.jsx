import React, { useState } from 'react';
import { X, Lock, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const StudioAuthModal = ({ isOpen, onClose, onSuccess, actionLabel = 'save & publish your surprise' }) => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'); // login | register
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await login(email.trim(), password);
        if (res?.accessToken) {
          onSuccess?.();
        }
      } else {
        const res = await register(email.trim(), password, fullName.trim());
        if (res?.session?.access_token) {
          onSuccess?.();
        } else {
          setInfoMsg('Account created! Please check your email to confirm, then sign in.');
          setMode('login');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-borderWarm shadow-2xl max-w-md w-full p-6 sm:p-8 space-y-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-mutedInk hover:bg-canvas"
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        <div className="space-y-1.5 text-center">
          <div className="w-11 h-11 mx-auto rounded-2xl bg-roseSoft text-roseAccent flex items-center justify-center">
            <Lock size={20} />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-charcoal">
            {mode === 'login' ? 'Sign in to continue' : 'Create your free account'}
          </h2>
          <p className="text-xs text-mutedInk">
            Your edits are safely preserved — sign in to {actionLabel}.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-canvas border border-borderWarm text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`py-2 rounded-lg transition ${mode === 'login' ? 'bg-white text-charcoal shadow-sm' : 'text-mutedInk'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`py-2 rounded-lg transition ${mode === 'register' ? 'bg-white text-charcoal shadow-sm' : 'text-mutedInk'}`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}
        {infoMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {mode === 'register' && (
            <div>
              <label className="block font-semibold text-charcoal mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm focus:outline-none focus:border-charcoal"
              />
            </div>
          )}

          <div>
            <label className="block font-semibold text-charcoal mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm focus:outline-none focus:border-charcoal"
            />
          </div>

          <div>
            <label className="block font-semibold text-charcoal mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm focus:outline-none focus:border-charcoal"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-charcoal text-white text-sm font-semibold hover:bg-roseAccent transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={15} />}
            {mode === 'login' ? 'Sign In & Continue' : 'Create Account & Continue'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default StudioAuthModal;
