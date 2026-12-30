import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Loader2 } from 'lucide-react';

const DEFAULT_PHRASES = [
  'Unfolding your memories…',
  'Preparing something heartfelt…',
  'Adding a touch of warmth…',
];

/**
 * Branded inline button/text spinner.
 */
export function InlineLoader({ size = 16, className = '', label = 'Loading' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} role="status" aria-live="polite">
      <Loader2
        size={size}
        className="animate-spin shrink-0"
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/**
 * Warm pulsing skeleton card matching Keepsake TemplateCard proportions.
 */
export function SkeletonCard({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`bg-white border border-borderWarm rounded-3xl overflow-hidden shadow-[0_4px_20px_rgba(37,34,31,0.04)] ${className}`}
    >
      <div className="aspect-[4/3] w-full bg-surfaceLow ks-shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-4 w-2/3 rounded-full bg-surfaceLow ks-shimmer" />
        <div className="h-3 w-full rounded-full bg-surfaceLow ks-shimmer" />
        <div className="h-3 w-4/5 rounded-full bg-surfaceLow ks-shimmer" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-6 w-20 rounded-full bg-surfaceLow ks-shimmer" />
          <div className="h-8 w-24 rounded-full bg-surfaceLow ks-shimmer" />
        </div>
      </div>
    </div>
  );
}

/**
 * Full-screen warm editorial page / route Suspense loader.
 */
export function PageLoader({ message = '', subtext = '' }) {
  const [phraseIdx, setPhraseIdx] = useState(0);

  useEffect(() => {
    if (message) return undefined;
    const id = setInterval(() => {
      setPhraseIdx((i) => (i + 1) % DEFAULT_PHRASES.length);
    }, 2200);
    return () => clearInterval(id);
  }, [message]);

  const activeMessage = message || DEFAULT_PHRASES[phraseIdx];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={activeMessage}
      className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-canvas px-6"
    >
      {/* Subtle warm radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(248,236,239,0.85) 0%, rgba(250,248,245,0.4) 45%, rgba(250,248,245,1) 75%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative flex flex-col items-center text-center"
      >
        {/* Wax-seal / ring emblem */}
        <div className="relative w-20 h-20 flex items-center justify-center mb-5 ks-float">
          <svg
            className="absolute inset-0 w-full h-full -rotate-90"
            viewBox="0 0 80 80"
            aria-hidden="true"
          >
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke="#E8E1DC"
              strokeWidth="2"
            />
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="none"
              stroke="#C6A46D"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="68 160"
              className="origin-center animate-[spin_1.6s_linear_infinite]"
            />
          </svg>
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-roseAccent to-[#c2536c] shadow-[0_8px_22px_rgba(217,108,131,0.35)] flex items-center justify-center">
            <Heart size={20} className="text-white fill-white/90" aria-hidden="true" />
          </div>
        </div>

        <p className="font-serif text-2xl font-medium tracking-tight text-charcoal">
          Keepsake
        </p>

        <div className="mt-2 h-5 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={activeMessage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="text-sm text-mutedInk"
            >
              {activeMessage}
            </motion.p>
          </AnimatePresence>
        </div>

        {subtext && (
          <p className="mt-1 text-xs text-mutedInk/80 max-w-xs">{subtext}</p>
        )}
      </motion.div>
    </div>
  );
}

/**
 * Blocking glass overlay loader for payment verification, publishing, and heavy uploads.
 */
export function ActionLoader({ open = false, message = 'Please wait…', subtext = '', progress = null }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-live="assertive"
          aria-label={message}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[180] flex items-center justify-center bg-canvas/75 backdrop-blur-md p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="w-full max-w-xs rounded-3xl bg-white border border-borderWarm shadow-[0_18px_48px_rgba(37,34,31,0.12)] p-7 text-center"
          >
            <div className="relative mx-auto w-14 h-14 flex items-center justify-center mb-4">
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-2 border-borderWarm border-t-roseAccent border-r-stitchGold animate-spin"
              />
              <Heart size={18} className="text-roseAccent fill-roseSoft" aria-hidden="true" />
            </div>

            <p className="font-serif text-lg font-medium text-charcoal">{message}</p>
            {subtext && (
              <p className="mt-1.5 text-xs text-mutedInk leading-relaxed">{subtext}</p>
            )}

            {typeof progress === 'number' && Number.isFinite(progress) && (
              <div className="mt-4">
                <div className="h-1.5 w-full rounded-full bg-surfaceLow overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-roseAccent to-stitchGold transition-all duration-200"
                    style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] font-medium text-mutedInk">
                  {Math.round(progress)}%
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Unified KeepsakeLoader component supporting 'page' | 'overlay' | 'inline'.
 */
export default function KeepsakeLoader({ variant = 'page', ...props }) {
  if (variant === 'inline') return <InlineLoader {...props} />;
  if (variant === 'overlay') return <ActionLoader {...props} />;
  return <PageLoader {...props} />;
}
