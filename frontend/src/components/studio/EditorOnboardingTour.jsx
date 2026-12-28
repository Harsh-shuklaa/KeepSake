import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gift,
  Image as ImageIcon,
  PenLine,
  Share2,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Check,
} from 'lucide-react';
import { KeepsakeLogoMark } from '../Navbar';

const TOUR_STORAGE_KEY = 'keepsake_guided_onboarding_done';

const SCREENS = [
  {
    id: 'welcome',
    badge: 'Step 1 of 4',
    title: 'MAKE IT YOURS',
    description: "Your gift, your story. Let's personalize every little detail.",
    Icon: Gift,
    mockup: (
      <div className="w-full max-w-[240px] mx-auto rounded-2xl bg-white border border-borderWarm shadow-sm p-5 text-center space-y-3">
        <div className="w-11 h-11 mx-auto rounded-2xl bg-stitchSecondary/70 text-charcoal flex items-center justify-center">
          <KeepsakeLogoMark size={24} />
        </div>
        <div className="font-serif text-lg font-medium text-charcoal">For Someone Special</div>
        <div className="h-2 w-2/3 mx-auto rounded-full bg-stitchSecondary" />
        <div className="h-2 w-1/2 mx-auto rounded-full bg-stitchAccent/40" />
        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-stitchAccent text-charcoal text-[10px] font-semibold">
          <Check size={10} /> Personalized
        </div>
      </div>
    ),
  },
  {
    id: 'photos',
    badge: 'Step 2 of 4',
    title: 'ADD YOUR MEMORIES',
    description: 'Replace each photograph individually and bring your favourite moments into the design.',
    Icon: ImageIcon,
    mockup: (
      <div className="w-full max-w-[246px] mx-auto grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white border-2 border-stitchAccent shadow-sm p-2 space-y-1.5">
          <div className="aspect-square rounded-xl bg-stitchSecondary/60 flex items-center justify-center text-charcoal">
            <ImageIcon size={20} />
          </div>
          <div className="text-[10px] font-semibold text-charcoal text-center">Slot 1 · Updated</div>
        </div>
        <div className="rounded-2xl bg-white border border-borderWarm p-2 space-y-1.5">
          <div className="aspect-square rounded-xl bg-canvas flex items-center justify-center text-mutedInk">
            <ImageIcon size={18} />
          </div>
          <div className="text-[10px] font-medium text-mutedInk text-center">Slot 2 · Replace</div>
        </div>
      </div>
    ),
  },
  {
    id: 'story',
    badge: 'Step 3 of 4',
    title: 'WRITE YOUR STORY',
    description: 'Customize names, dates and messages to make this gift truly personal.',
    Icon: PenLine,
    mockup: (
      <div className="w-full max-w-[246px] mx-auto rounded-2xl bg-white border border-borderWarm shadow-sm p-4 space-y-2.5 text-left">
        <div className="text-[10px] uppercase tracking-wider font-semibold text-mutedInk">Your Message</div>
        <div className="rounded-xl bg-canvas border border-stitchAccent/70 px-3 py-2 font-serif italic text-xs text-charcoal">
          “Every quiet evening with you feels like home.”
        </div>
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded bg-charcoal text-white text-[9px] font-bold">B</span>
          <span className="px-2 py-0.5 rounded bg-canvas border border-borderWarm text-[9px] italic">I</span>
          <span className="w-4 h-4 rounded-full bg-stitchAccent" />
          <span className="w-4 h-4 rounded-full bg-stitchSecondary border border-borderWarm" />
        </div>
      </div>
    ),
  },
  {
    id: 'share',
    badge: 'Step 4 of 4',
    title: 'PREVIEW & SHARE',
    description: "See your complete gift, make final changes and publish it when you're ready.",
    Icon: Share2,
    mockup: (
      <div className="w-full max-w-[246px] mx-auto rounded-2xl bg-white border border-borderWarm shadow-sm p-4 text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold">
          <Check size={12} /> Ready to Share
        </div>
        <div className="rounded-xl bg-canvas border border-borderWarm px-3 py-2 text-[10px] font-mono text-mutedInk truncate">
          keepsake.gift/s/your-story
        </div>
        <div className="grid grid-cols-2 gap-2">
          <span className="py-1.5 rounded-full bg-charcoal text-white text-[10px] font-semibold">Copy Link</span>
          <span className="py-1.5 rounded-full bg-stitchAccent text-charcoal text-[10px] font-semibold">Share</span>
        </div>
      </div>
    ),
  },
];

export default function EditorOnboardingTour({ forceOpen = false, onClose }) {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (forceOpen) {
      setIdx(0);
      setOpen(true);
      return;
    }
    try {
      const done = window.localStorage.getItem(TOUR_STORAGE_KEY);
      if (!done) setOpen(true);
    } catch {
      // ignore storage errors
    }
  }, [forceOpen]);

  const finish = () => {
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setOpen(false);
    onClose?.();
  };

  if (!open) return null;

  const screen = SCREENS[idx];
  const isLast = idx === SCREENS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keepsake customization guide"
      className="fixed inset-0 z-[100] bg-[#24211F]/45 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl bg-white border border-[#EAE6E1] shadow-[0_24px_70px_rgba(36,33,31,0.18)] overflow-hidden"
      >
        {/* Keepsake-branded warm editorial header */}
        <div className="relative px-6 pt-7 pb-6 border-b border-borderWarm bg-stitchSecondary/45">
          <button
            type="button"
            onClick={finish}
            aria-label="Skip tutorial"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white border border-borderWarm text-mutedInk hover:text-charcoal flex items-center justify-center transition"
          >
            <X size={15} />
          </button>

          <AnimatePresence mode="wait">
            <motion.div
              key={screen.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="pt-2"
            >
              {screen.mockup}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Copy & controls */}
        <div className="p-6 space-y-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={screen.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="text-center space-y-2"
            >
              <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-mutedInk">
                {screen.badge}
              </span>
              <h3 className="font-serif text-2xl font-medium text-charcoal tracking-tight">
                {screen.title}
              </h3>
              <p className="text-sm text-mutedInk leading-relaxed max-w-xs mx-auto">
                {screen.description}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Progress Dots */}
          <div className="flex items-center justify-center gap-1.5">
            {SCREENS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to tutorial step ${i + 1}`}
                onClick={() => setIdx(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === idx ? 'w-7 bg-stitchAccent' : 'w-1.5 bg-borderWarm hover:bg-stitchAccent/60'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={finish}
              className="text-xs font-medium text-mutedInk hover:text-charcoal transition"
            >
              Skip tutorial
            </button>
            <div className="flex items-center gap-2">
              {idx > 0 && (
                <button
                  type="button"
                  onClick={() => setIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-charcoal bg-white text-xs font-medium text-charcoal hover:bg-stitchSecondary transition"
                >
                  <ChevronLeft size={13} /> Back
                </button>
              )}
              <button
                type="button"
                onClick={() => (isLast ? finish() : setIdx((i) => i + 1))}
                className="inline-flex items-center gap-1 px-5 py-2 rounded-full bg-stitchAccent text-charcoal text-xs font-semibold hover:opacity-90 transition shadow-sm"
              >
                <span>{isLast ? "Let's Start" : 'Next'}</span>
                {!isLast && <ChevronRight size={13} />}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
