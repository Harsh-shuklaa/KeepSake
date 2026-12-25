import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Gift, Sparkles, LockOpen } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';

export const VINTAGE_PALETTE = {
  ivory: '#FFF9F0',
  ivoryDeep: '#F7EFE2',
  beige: '#E9DDCC',
  gold: '#C5A46D',
  goldDark: '#9E7D47',
  rose: '#D9B5AD',
  roseDeep: '#B87D72',
  brown: '#3B2820',
  brownMuted: '#6E5549',
};

export const SAMPLE_PARENTS_PHOTOS = [
  {
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    caption: '14 Feb 2001 — The day two worlds became one',
  },
  {
    url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80',
    caption: 'Holding hands through every season',
  },
  {
    url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80',
    caption: 'Laughter that still fills our living room',
  },
  {
    url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1000&q=80',
    caption: 'Sunday mornings together as a family',
  },
  {
    url: 'https://images.unsplash.com/photo-1475503572774-15a45e5d60b9?auto=format&fit=crop&w=1000&q=80',
    caption: 'Summer road trips and endless stories',
  },
  {
    url: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80',
    caption: 'Every celebration made brighter by you',
  },
  {
    url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1000&q=80',
    caption: 'Quiet evenings on the balcony',
  },
  {
    url: 'https://images.unsplash.com/photo-1509909756405-be0199881695?auto=format&fit=crop&w=1000&q=80',
    caption: 'Building a home full of warmth',
  },
  {
    url: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80',
    caption: 'The vows that stood the test of time',
  },
  {
    url: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1000&q=80',
    caption: 'Still looking at each other the same way',
  },
  {
    url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
    caption: 'Always smiling for the camera',
  },
  {
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    caption: 'Dad’s proudest moments',
  },
  {
    url: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1000&q=80',
    caption: 'Festivals, sweets & late-night talks',
  },
  {
    url: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=80',
    caption: 'Gratitude in every shared meal',
  },
  {
    url: 'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=1000&q=80',
    caption: 'Forever our favourite couple',
  },
];

export const FloralCorner = ({ position = 'top-left', className = '' }) => {
  const rotateMap = {
    'top-left': 'rotate-0',
    'top-right': 'rotate-90',
    'bottom-right': 'rotate-180',
    'bottom-left': '-rotate-90',
  };

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`w-20 h-20 sm:w-28 sm:h-28 pointer-events-none select-none ${rotateMap[position] || ''} ${className}`}
    >
      <path
        d="M8 112 C8 54, 54 8, 112 8"
        stroke="#C5A46D"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <path
        d="M18 96 C20 58, 58 20, 96 18"
        stroke="#D9B5AD"
        strokeWidth="1"
        strokeDasharray="3 4"
        strokeOpacity="0.7"
      />
      <path
        d="M28 28 C38 18, 52 18, 58 26 C50 34, 36 36, 28 28 Z"
        fill="#D9B5AD"
        fillOpacity="0.45"
        stroke="#C5A46D"
        strokeWidth="0.9"
      />
      <path
        d="M24 44 C16 54, 16 68, 24 74 C32 66, 34 52, 24 44 Z"
        fill="#E9DDCC"
        fillOpacity="0.75"
        stroke="#C5A46D"
        strokeWidth="0.9"
      />
      <circle cx="24" cy="24" r="4.5" fill="#C5A46D" fillOpacity="0.8" />
      <circle cx="44" cy="14" r="2.2" fill="#D9B5AD" />
      <circle cx="14" cy="44" r="2.2" fill="#D9B5AD" />
    </svg>
  );
};

export const getPhotoUrl = (photo) => {
  if (!photo) return '';
  if (typeof photo === 'string') return photo;
  return photo.url || photo.src || photo.image_url || photo.publicUrl || '';
};

export const PolaroidFrame = ({
  photo,
  caption,
  dateLabel,
  tilt = 0,
  aspectClass = 'aspect-[4/3]',
  showTape = true,
  className = '',
}) => {
  const src = getPhotoUrl(photo);
  return (
    <motion.div
      whileHover={{ rotate: 0, y: -4, scale: 1.015 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      style={{ transform: `rotate(${tilt}deg)` }}
      className={`relative bg-[#FFFDF9] p-3 sm:p-3.5 pb-6 sm:pb-7 rounded-sm border border-[#E9DDCC] shadow-[0_12px_30px_-12px_rgba(59,40,32,0.22)] ${className}`}
    >
      {showTape && (
        <div
          aria-hidden="true"
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 bg-[#E9DDCC]/80 border border-[#C5A46D]/30 shadow-xs rotate-[-2deg]"
        />
      )}
      <div className={`w-full ${aspectClass} overflow-hidden bg-[#E9DDCC]/50 border border-[#E9DDCC]`}>
        <CroppedPhoto
          src={src}
          crop={photo?.crop}
          alt={caption || 'Anniversary memory'}
          className="w-full h-full object-cover sepia-[0.08] contrast-[1.02]"
        />
      </div>
      {(caption || dateLabel) && (
        <div className="mt-3 text-center px-1">
          {caption && (
            <p
              className="text-lg sm:text-xl leading-snug text-[#3B2820]"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              {caption}
            </p>
          )}
          {dateLabel && (
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#6E5549] mt-1 font-sans">
              {dateLabel}
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
};

export const FloatingPetals = ({ count = 10, isPreview = false }) => {
  if (isPreview) return null;
  const items = Array.from({ length: count }, (_, idx) => ({
    id: idx,
    left: `${(idx * 11 + 7) % 92}%`,
    delay: (idx % 5) * 1.4,
    duration: 9 + (idx % 4) * 2.5,
    size: 8 + (idx % 3) * 4,
    isGold: idx % 2 === 0,
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((item) => (
        <motion.span
          key={item.id}
          initial={{ y: '-10%', opacity: 0, rotate: 0 }}
          animate={{
            y: ['0%', '110%'],
            x: [0, 18, -12, 10],
            opacity: [0, 0.7, 0.6, 0],
            rotate: [0, 140, 260],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{
            left: item.left,
            width: item.size,
            height: item.size * 1.35,
            backgroundColor: item.isGold ? '#C5A46D' : '#D9B5AD',
            borderRadius: '60% 40% 70% 30% / 50% 60% 40% 50%',
          }}
          className="absolute top-0 opacity-50"
        />
      ))}
    </div>
  );
};

export const GoldenConfetti = ({ isPreview = false }) => {
  if (isPreview) return null;
  const specks = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    left: `${(i * 17 + 5) % 95}%`,
    top: `${(i * 23 + 10) % 85}%`,
    delay: (i % 6) * 0.6,
    size: i % 3 === 0 ? 6 : 4,
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {specks.map((s) => (
        <motion.span
          key={s.id}
          animate={{
            opacity: [0.2, 0.9, 0.2],
            scale: [0.8, 1.35, 0.8],
            y: [0, -14, 0],
          }}
          transition={{
            duration: 3.5 + (s.id % 3),
            delay: s.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
          className="absolute rounded-full bg-[#C5A46D] shadow-[0_0_8px_rgba(197,164,109,0.75)]"
        />
      ))}
    </div>
  );
};

export const InteractiveMemoryCard = ({
  title,
  message,
  index = 0,
  defaultOpen = false,
}) => {
  const [opened, setOpened] = useState(defaultOpen);

  return (
    <motion.button
      type="button"
      onClick={() => setOpened((prev) => !prev)}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      aria-expanded={opened}
      className={`group text-left w-full rounded-xl border transition-all duration-300 p-5 sm:p-6 relative overflow-hidden cursor-pointer ${
        opened
          ? 'bg-[#FFFDF8] border-[#C5A46D] shadow-[0_14px_30px_-14px_rgba(197,164,109,0.45)]'
          : 'bg-[#F6EDE0] border-[#D9C6AE] hover:border-[#C5A46D] shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#9E7D47] font-sans font-semibold">
          <span>Memory {String(index + 1).padStart(2, '0')}</span>
        </span>
        <span
          className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full border font-sans transition ${
            opened
              ? 'bg-[#C5A46D]/15 border-[#C5A46D]/40 text-[#3B2820]'
              : 'bg-[#D9B5AD]/30 border-[#D9B5AD] text-[#3B2820]'
          }`}
        >
          {opened ? (
            <>
              <Heart size={11} className="fill-[#B87D72] text-[#B87D72]" /> Opened
            </>
          ) : (
            <>
              <LockOpen size={11} /> Tap to Read
            </>
          )}
        </span>
      </div>

      <h3
        className="mt-3 text-xl sm:text-2xl text-[#3B2820] leading-snug"
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        {title}
      </h3>

      <AnimatePresence initial={false}>
        {opened ? (
          <motion.div
            key="open"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28 }}
            className="overflow-hidden"
          >
            <div className="mt-3 pt-3 border-t border-[#E9DDCC]">
              <p
                className="text-xl text-[#3B2820] leading-relaxed"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                {message}
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.p
            key="closed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 text-xs text-[#6E5549] italic font-serif"
          >
            Sealed with love — click to unfold this note.
          </motion.p>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

export const InteractiveGiftBox = ({
  quote = 'Thank you for showing us what love, commitment and family truly mean.',
  surpriseMessage = 'We planned a special family dinner & a weekend getaway just for the two of you. Happy Anniversary!',
  defaultOpened = false,
}) => {
  const [unwrapped, setUnwrapped] = useState(defaultOpened);

  return (
    <div className="max-w-xl mx-auto text-center">
      {!unwrapped ? (
        <motion.button
          type="button"
          onClick={() => setUnwrapped(true)}
          whileHover={{ scale: 1.03, y: -4 }}
          whileTap={{ scale: 0.97 }}
          className="group relative inline-flex flex-col items-center justify-center px-10 py-10 rounded-2xl bg-[#FFFDF8] border-2 border-dashed border-[#C5A46D] shadow-[0_18px_40px_-16px_rgba(59,40,32,0.2)] cursor-pointer"
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#D9B5AD] to-[#C5A46D] flex items-center justify-center shadow-md mb-4 relative"
          >
            <Gift size={36} className="text-[#FFF9F0]" />
            <Sparkles size={16} className="text-[#FFF9F0] absolute -top-2 -right-2" />
          </motion.div>
          <span
            className="text-2xl text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            A Surprise For You
          </span>
          <span className="mt-2 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-[#9E7D47] font-sans font-semibold">
            Tap to Unwrap Your Gift
          </span>
        </motion.button>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative bg-[#FFFDF9] border border-[#C5A46D] rounded-2xl p-7 sm:p-10 shadow-[0_22px_50px_-18px_rgba(59,40,32,0.25)]"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D9B5AD]/25 text-[#3B2820] text-xs uppercase tracking-[0.18em] font-sans mb-4">
            <Sparkles size={13} className="text-[#9E7D47]" /> Unwrapped With Love
          </div>
          <blockquote
            className="text-2xl sm:text-3xl text-[#3B2820] leading-snug italic"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            &ldquo;{quote}&rdquo;
          </blockquote>
          {surpriseMessage && (
            <p
              className="mt-5 text-2xl text-[#6E5549] leading-relaxed"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              {surpriseMessage}
            </p>
          )}
          <button
            type="button"
            onClick={() => setUnwrapped(false)}
            className="mt-6 text-[11px] uppercase tracking-[0.18em] text-[#9E7D47] hover:text-[#3B2820] underline underline-offset-4 font-sans cursor-pointer"
          >
            Wrap Gift Again
          </button>
        </motion.div>
      )}
    </div>
  );
};
