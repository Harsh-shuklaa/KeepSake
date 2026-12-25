import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Lock, HelpCircle, AlertCircle, Loader2 } from 'lucide-react';
import { apiRequest } from '../lib/apiClient';
import SurpriseRenderer from '../components/SurpriseRenderer';
import { KeepsakeLogoMark } from '../components/Navbar';

const SharedSurprise = () => {
  const { id, slug } = useParams();
  const [searchParams] = useSearchParams();
  const lookupKey = slug || id;
  const isPreviewMode =
    searchParams.get('preview') === '1' ||
    searchParams.get('preview') === 'true';

  // Prevent duplicate view events caused by React Strict Mode double-mounting
  const fetchedKeyRef = useRef(null);

  const [surprise, setSurprise] = useState(null);
  const [lockedMeta, setLockedMeta] = useState(null);
  const [unlockToken, setUnlockToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Passcode unlock state
  const [pinInput, setPinInput] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [pinError, setPinError] = useState('');
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [retryAfterSec, setRetryAfterSec] = useState(0);

  // Optional hint state (never displayed automatically)
  const [hintLoading, setHintLoading] = useState(false);
  const [hintText, setHintText] = useState(null);
  const [hintRequested, setHintRequested] = useState(false);
  const [hintError, setHintError] = useState('');

  useEffect(() => {
    const requestKey = `${lookupKey}|${isPreviewMode ? 'preview' : 'live'}`;
    if (fetchedKeyRef.current === requestKey) {
      return undefined;
    }
    fetchedKeyRef.current = requestKey;

    let active = true;
    setLoading(true);
    setError('');
    setLockedMeta(null);
    setSurprise(null);
    setUnlockToken('');
    setPinInput('');
    setPinError('');
    setIsLockedOut(false);
    setRetryAfterSec(0);
    setHintText(null);
    setHintRequested(false);
    setHintError('');

    const qs = isPreviewMode ? '?preview=1' : '';
    apiRequest(`/api/public/surprises/${encodeURIComponent(lookupKey)}${qs}`, {
      auth: true,
      headers: isPreviewMode ? { 'X-Preview-Mode': '1' } : {},
    })
      .then((res) => {
        if (!active) return;
        if (res.locked) {
          setLockedMeta(res);
        } else if (res.scheduled) {
          setError(`This surprise unlocks on ${new Date(res.publishAt).toLocaleString()}.`);
        } else {
          setSurprise(res.surprise);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'This surprise is unavailable or has expired.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      fetchedKeyRef.current = null;
    };
  }, [lookupKey, isPreviewMode]);

  // Countdown timer when temporarily locked out due to repeated failures
  useEffect(() => {
    if (retryAfterSec <= 0) return undefined;
    const t = setInterval(() => {
      setRetryAfterSec((prev) => {
        if (prev <= 1) {
          setIsLockedOut(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [retryAfterSec]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!pinInput.trim() || isLockedOut) return;
    setPinError('');
    setUnlocking(true);
    try {
      const qs = isPreviewMode ? '?preview=1' : '';
      const res = await apiRequest(`/api/public/surprises/${encodeURIComponent(lookupKey)}/unlock${qs}`, {
        method: 'POST',
        auth: true,
        headers: isPreviewMode ? { 'X-Preview-Mode': '1' } : {},
        body: { password: pinInput },
      });
      setSurprise(res.surprise);
      setUnlockToken(res.unlockToken || '');
      setLockedMeta(null);
      setPinInput('');
    } catch (err) {
      if (err?.status === 429 || err?.code === 'PASSCODE_LOCKED') {
        setIsLockedOut(true);
        const secs = Number(err?.details?.retryAfterSec) || 900;
        setRetryAfterSec(secs);
        setPinError(
          'Too many incorrect attempts. For privacy, please wait before trying again or reach out to the sender.'
        );
      } else {
        const remaining = err?.details?.remainingAttempts;
        if (typeof remaining === 'number' && remaining <= 2) {
          setPinError(`Incorrect passcode. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before temporary lockout.`);
        } else {
          setPinError(err?.message || 'Incorrect passcode. Please try again.');
        }
      }
    } finally {
      setUnlocking(false);
    }
  };

  const handleRequestHint = async () => {
    if (hintRequested && hintText) return;
    setHintLoading(true);
    setHintError('');
    try {
      const res = await apiRequest(`/api/public/surprises/${encodeURIComponent(lookupKey)}/hint`);
      setHintRequested(true);
      setHintText(res?.hasHint && res?.hint ? res.hint : null);
    } catch {
      setHintError('Could not load the hint right now. Please try again.');
    } finally {
      setHintLoading(false);
    }
  };

  const formatCountdown = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 gap-4">
        <KeepsakeLogoMark size={32} />
        <p className="font-serif text-xl text-charcoal animate-pulse">Preparing your Keepsake...</p>
      </div>
    );
  }

  if (error || (!surprise && !lockedMeta)) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-6 text-center">
        <div className="rounded-2xl bg-white border border-borderWarm p-8 max-w-md w-full space-y-4 shadow-sm">
          <div className="flex justify-center">
            <KeepsakeLogoMark size={28} />
          </div>
          <h1 className="font-serif text-2xl font-medium text-charcoal">Surprise Unavailable</h1>
          <p className="text-sm text-mutedInk">{error || 'This link may be unpublished or expired.'}</p>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-stitchAccent text-charcoal px-6 py-2.5 text-sm font-medium transition-transform hover:-translate-y-0.5"
          >
            Create Your Own Gift
          </Link>
        </div>
      </div>
    );
  }

  if (lockedMeta) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
        <form
          onSubmit={handleUnlock}
          className="rounded-2xl bg-white border border-borderWarm p-8 max-w-md w-full text-center space-y-5 shadow-sm"
        >
          <div className="w-12 h-12 rounded-full bg-stitchAccentSoft border border-stitchAccent text-charcoal flex items-center justify-center mx-auto">
            <Lock size={20} />
          </div>
          <div>
            <span className="inline-flex items-center rounded-full bg-stitchSecondary text-charcoal px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.8px] mb-2">
              Private Keepsake
            </span>
            <h1 className="font-serif text-3xl font-medium text-charcoal">
              For {lockedMeta.receiverName}
            </h1>
            <p className="text-sm text-mutedInk mt-1">
              From {lockedMeta.senderName} · Enter the secret passcode to unseal
            </p>
          </div>
          <div className="space-y-3">
            <input
              type="password"
              value={pinInput}
              disabled={isLockedOut || unlocking}
              onChange={(e) => {
                setPinInput(e.target.value);
                if (pinError && !isLockedOut) setPinError('');
              }}
              placeholder="Enter passcode"
              autoComplete="off"
              className="w-full px-4 py-3 rounded-xl border border-[#CCC5C0] bg-canvas text-center text-sm text-charcoal outline-none focus:border-charcoal disabled:opacity-50"
            />

            {pinError && (
              <p role="alert" className="text-xs text-roseAccent flex items-start justify-center gap-1.5 text-left bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span>
                  {pinError}
                  {isLockedOut && retryAfterSec > 0 && (
                    <strong className="block mt-1">Try again in {formatCountdown(retryAfterSec)}</strong>
                  )}
                </span>
              </p>
            )}

            <button
              type="submit"
              disabled={isLockedOut || unlocking || !pinInput.trim()}
              className="w-full py-3 rounded-full bg-stitchAccent text-charcoal text-sm font-medium inline-flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {unlocking && <Loader2 size={15} className="animate-spin" />}
              {isLockedOut ? 'Temporarily Locked' : unlocking ? 'Checking...' : 'Unseal Keepsake'}
            </button>
          </div>

          {lockedMeta.hasHint && (
            <div className="pt-2 border-t border-borderWarm/70 space-y-2">
              {!hintRequested ? (
                <button
                  type="button"
                  onClick={handleRequestHint}
                  disabled={hintLoading}
                  className="text-xs font-medium text-charcoal underline underline-offset-4 hover:text-mutedInk inline-flex items-center gap-1 disabled:opacity-50"
                >
                  {hintLoading ? <Loader2 size={12} className="animate-spin" /> : <HelpCircle size={13} />}
                  Need a hint?
                </button>
              ) : hintText ? (
                <div className="rounded-xl bg-surfaceLow border border-borderWarm px-3.5 py-2.5 text-xs text-charcoal space-y-0.5">
                  <p className="font-semibold text-[11px] uppercase tracking-wider text-mutedInk">Passcode Hint</p>
                  <p>{hintText}</p>
                </div>
              ) : null}
              {hintError && <p className="text-[11px] text-roseAccent">{hintError}</p>}
            </div>
          )}

          <p className="text-[11px] text-mutedInk">
            Still can&apos;t remember the passcode? Please reach out to {lockedMeta.senderName} directly.
          </p>
        </form>
      </div>
    );
  }

  return (
    <SurpriseRenderer
      surprise={surprise}
      showIntroGate={true}
      unlockToken={unlockToken}
    />
  );
};

export default SharedSurprise;
