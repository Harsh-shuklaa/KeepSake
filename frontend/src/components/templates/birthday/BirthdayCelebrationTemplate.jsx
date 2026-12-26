import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Heart,
  RotateCcw,
  PartyPopper,
  Mail,
  Flower2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';
import { resolveBirthdayMoodboardSlots, PhotoLightbox } from './birthdayShared';
import { STITCH_BIRTHDAY_PHOTOS } from '../../../lib/stitchBirthdayPhotos';

const FALLING_PETALS = [
  { left: '8%', delay: 0, duration: 9, size: 12, rotate: 20 },
  { left: '22%', delay: 2.1, duration: 11, size: 10, rotate: -35 },
  { left: '38%', delay: 1.0, duration: 10, size: 14, rotate: 45 },
  { left: '56%', delay: 3.2, duration: 12, size: 11, rotate: -20 },
  { left: '72%', delay: 0.6, duration: 9.5, size: 13, rotate: 30 },
  { left: '88%', delay: 2.8, duration: 10.5, size: 10, rotate: -40 },
];

const COLLAGE_CAPTIONS = [
  'Morning tea & warm sunlight',
  'Pressed blooms from your favorite day',
  'Golden laughter that never fades',
  'Soft evenings & quiet conversations',
  'A frame worth keeping forever',
  'Golden Hour Train Journey',
];

const REASONS = [
  {
    num: '01',
    title: 'Your Gentle Kindness',
    body: 'You make everyone feel seen, valued, and deeply cared for without even trying.',
  },
  {
    num: '02',
    title: 'Your Radiant Laughter',
    body: 'One sound of your laugh turns ordinary afternoons into unforgettable memories.',
  },
  {
    num: '03',
    title: 'Your Effortless Grace',
    body: 'You carry warmth and poise into every room, every challenge, and every chapter.',
  },
  {
    num: '04',
    title: 'Your Thoughtful Heart',
    body: 'You remember the smallest details—the songs, stories, and dreams people hold close.',
  },
  {
    num: '05',
    title: 'Your Quiet Strength',
    body: 'Through every season, you stand tall with courage, patience, and endless hope.',
  },
  {
    num: '06',
    title: 'Simply Being You',
    body: 'Out of every bloom in the garden, there is truly no one quite like you.',
  },
];

const TIMELINE_ITEMS = [
  {
    label: 'CHAPTER I',
    title: 'First Candle & Blush Roses',
    body: 'The beginning of another luminous year filled with quiet grace and warm beginnings.',
  },
  {
    label: 'CHAPTER II',
    title: 'The Wax-Sealed Note',
    body: 'Every handwritten wish and inside joke saved safely like a treasured keepsake.',
  },
  {
    label: 'CHAPTER III',
    title: 'Golden Laurel Keepsake',
    body: 'Celebrating every milestone you have reached—and every dream still blooming ahead.',
  },
  {
    label: 'CHAPTER IV',
    title: 'Reflections & Gratitude',
    body: 'Thankful for every season shared with you and every sunrise still waiting.',
  },
];

const BirthdayCelebrationTemplate = ({ content = {}, isPreview = false }) => {
  const [candlesLit, setCandlesLit] = useState([true, true, true]);
  const [wishMade, setWishMade] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Riya';
  const recipientName = content.recipientName || 'Dev';
  const heading = content.heading || `A Royal Bloom for ${recipientName}`;
  const message =
    content.message ||
    'Blow out the candles, scroll through our favorite moments, and step into a new year crafted with warmth, grace, and celebration.';
  const birthdayWish =
    content.birthdayWish ||
    'May this year bring endless laughter, golden horizons, and every gentle joy your heart has been wishing for.';

  const photos = resolveBirthdayMoodboardSlots(
    content.photos,
    6,
    isPreview,
    STITCH_BIRTHDAY_PHOTOS['birthday-celebration']
  );
  const allOut = candlesLit.every((lit) => !lit);

  const fireConfetti = (count = 100) => {
    try {
      confetti({
        particleCount: count,
        spread: 85,
        origin: { y: 0.58 },
        colors: ['#c9a96e', '#e7c1c1', '#c98a78', '#f6e4e4', '#865141'],
      });
    } catch {
      // Safe fallback
    }
  };

  const toggleCandle = (idx) => {
    if (!candlesLit[idx]) return;
    const next = [...candlesLit];
    next[idx] = false;
    setCandlesLit(next);
    if (next.every((lit) => !lit)) {
      setWishMade(true);
      fireConfetti(140);
    } else {
      fireConfetti(35);
    }
  };

  const blowAllCandles = () => {
    setCandlesLit([false, false, false]);
    setWishMade(true);
    fireConfetti(150);
  };

  const relightCandles = () => {
    setCandlesLit([true, true, true]);
    setWishMade(false);
  };

  return (
    <div
      className="min-h-full w-full text-[#493536] relative overflow-hidden antialiased selection:bg-[#f6e4e4]"
      style={{
        backgroundColor: '#fff8f6',
        fontFamily: "'DM Sans', system-ui, sans-serif",
      }}
    >
      {/* SECTION 1: GRAND OPENING with Falling Floral Petals */}
      <section className="relative min-h-[74vh] sm:min-h-[82vh] flex items-center justify-center px-5 sm:px-8 py-14 sm:py-20 overflow-hidden bg-gradient-to-b from-[#fdf3f0] via-[#fff8f6] to-[#faf0ec]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {FALLING_PETALS.map((petal, idx) => (
            <motion.div
              key={idx}
              className="absolute -top-6 rounded-full bg-[#e8c5c5]/70"
              style={{
                left: petal.left,
                width: petal.size,
                height: petal.size * 0.72,
              }}
              animate={{
                y: ['0vh', '85vh'],
                x: [0, idx % 2 === 0 ? 28 : -24, 0],
                rotate: [petal.rotate, petal.rotate + 220],
                opacity: [0, 0.75, 0.65, 0],
              }}
              transition={{
                duration: petal.duration,
                delay: petal.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75 }}
          className="relative z-10 max-w-3xl w-full text-center border border-[#c9a96e]/45 rounded-2xl bg-white/75 backdrop-blur-sm px-6 sm:px-14 py-12 sm:py-16 shadow-[0_14px_45px_rgba(73,53,54,0.06)]"
        >
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#f6e4e4] border border-[#c9a96e]/40 text-[#865141] text-[11px] font-semibold uppercase tracking-[0.2em] mb-6">
            <Flower2 size={13} /> The Royal Bloom Edition
          </span>
          <EditableText
            fieldKey="heading"
            label="Headline"
            as="h1"
            className="text-[40px] leading-[46px] sm:text-[64px] sm:leading-[70px] font-normal tracking-[-0.02em] text-[#493536] mb-5"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            {heading}
          </EditableText>
          <p className="text-[16px] leading-[26px] sm:text-[18px] sm:leading-[28px] text-[#6e5858] max-w-xl mx-auto mb-6">
            A luxury botanical keepsake prepared for{' '}
            <EditableText
              fieldKey="recipientName"
              label="Recipient Name"
              as="span"
              className="font-medium text-[#493536]"
            >
              {recipientName}
            </EditableText>{' '}
            with love by{' '}
            <EditableText
              fieldKey="senderName"
              label="Sender Name"
              as="span"
              className="font-medium text-[#493536]"
            >
              {senderName}
            </EditableText>
            .
          </p>
          <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#a07f47]">
            <span className="w-8 h-px bg-[#c9a96e]/60" />
            Scroll to celebrate
            <span className="w-8 h-px bg-[#c9a96e]/60" />
          </div>
        </motion.div>
      </section>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 pb-20 sm:pb-24 space-y-20 sm:space-y-28">
        {/* SECTION 2: INTERACTIVE LUXURY TIERED BIRTHDAY CAKE */}
        <section className="pt-14 sm:pt-20 text-center space-y-8">
          <div className="space-y-3 max-w-xl mx-auto">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#a07f47]">
              Make A Wish
            </span>
            <h2
              className="text-[34px] leading-[40px] sm:text-[48px] sm:leading-[54px] font-normal text-[#493536]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Birthday Celebration
            </h2>
            <EditableText
              fieldKey="message"
              label="Birthday Message"
              as="p"
              className="text-[15px] sm:text-[16px] leading-[25px] text-[#6e5858]"
            >
              {message}
            </EditableText>
          </div>

          <div className="relative max-w-md mx-auto bg-white border border-[#c9a96e]/35 rounded-2xl px-6 py-10 sm:py-12 shadow-[0_12px_36px_rgba(73,53,54,0.05)]">
            {/* Tiered Luxury Cake */}
            <div className="flex flex-col items-center">
              {/* Candles */}
              <div className="flex items-end justify-center gap-6 mb-1">
                {candlesLit.map((lit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleCandle(idx)}
                    aria-label={lit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} out`}
                    className="flex flex-col items-center focus:outline-none group"
                  >
                    <motion.div
                      animate={
                        lit
                          ? { scale: [1, 1.18, 0.96, 1.1, 1], opacity: 1 }
                          : { scale: 0, opacity: 0 }
                      }
                      transition={
                        lit
                          ? { duration: 1.1, repeat: Infinity, delay: idx * 0.2 }
                          : { duration: 0.25 }
                      }
                      className="w-3.5 h-5 rounded-full bg-gradient-to-t from-[#d97706] via-[#fbbf24] to-[#fef3c7] shadow-[0_0_16px_rgba(251,191,36,0.85)] mb-0.5"
                    />
                    <div className="w-2.5 h-9 rounded-t-sm bg-gradient-to-b from-[#fff5f2] to-[#e9c8c4] border border-[#c9a96e]/40 group-hover:brightness-95 transition" />
                  </button>
                ))}
              </div>

              {/* Top Tier */}
              <div className="w-32 h-11 rounded-t-lg bg-gradient-to-b from-[#fdf3f0] to-[#f4dcd8] border border-[#c9a96e]/45 relative">
                <div className="absolute inset-x-0 top-0 h-2.5 rounded-t-lg bg-white/80" />
              </div>
              {/* Middle Tier */}
              <div className="w-44 h-12 bg-gradient-to-b from-[#f6e4e4] to-[#ecd0ce] border-x border-b border-[#c9a96e]/45 relative">
                <div className="absolute inset-x-2 top-1/2 -translate-y-1/2 h-px bg-[#c9a96e]/50" />
              </div>
              {/* Bottom Tier */}
              <div className="w-56 h-14 rounded-b-md bg-gradient-to-b from-[#edd2d0] to-[#e0beb9] border-x border-b border-[#c9a96e]/50 relative">
                <div className="absolute inset-x-3 top-2.5 h-px bg-[#c9a96e]/45" />
                <div className="absolute inset-x-3 bottom-2.5 h-px bg-[#c9a96e]/45" />
              </div>
              {/* Champagne Gold Cake Stand */}
              <div className="w-64 h-2.5 rounded-full bg-gradient-to-r from-[#b89254] via-[#e4cb98] to-[#b89254] shadow-md" />
              <div className="w-12 h-5 bg-gradient-to-r from-[#b89254] via-[#e4cb98] to-[#b89254]" />
              <div className="w-32 h-2 rounded-full bg-gradient-to-r from-[#b89254] via-[#e4cb98] to-[#b89254]" />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {!allOut ? (
                <button
                  type="button"
                  onClick={blowAllCandles}
                  className="inline-flex items-center gap-2 rounded-full bg-[#493536] text-[#fff8f6] px-6 py-2.5 text-[13px] font-medium hover:bg-[#865141] transition"
                >
                  <Sparkles size={15} />
                  Blow Out All Candles
                </button>
              ) : (
                <button
                  type="button"
                  onClick={relightCandles}
                  className="inline-flex items-center gap-2 rounded-full bg-[#f6e4e4] text-[#493536] border border-[#c9a96e]/50 px-6 py-2.5 text-[13px] font-medium hover:bg-[#eed5d5] transition"
                >
                  <RotateCcw size={14} />
                  Relight Candles
                </button>
              )}
            </div>

            {wishMade && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 text-[14px] font-medium text-[#865141]"
              >
                Your wish has been sent to the stars, {recipientName}!
              </motion.p>
            )}
          </div>
        </section>

        {/* SECTION 3: ASYMMETRICAL PINTEREST EDITORIAL COLLAGE (6 Slots) */}
        <section className="space-y-10">
          <div className="text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#a07f47]">
              Gallery
            </span>
            <h2
              className="text-[34px] leading-[40px] sm:text-[48px] sm:leading-[54px] font-normal text-[#493536] mt-2"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Our Beautiful Memories
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {photos.slice(0, 6).map((photo, idx) => {
              const captionText =
                photo.caption ||
                (photo.isSample
                  ? COLLAGE_CAPTIONS[idx % COLLAGE_CAPTIONS.length]
                  : `Memory ${idx + 1}`);
              const aspectClass =
                idx % 3 === 1 ? 'aspect-square' : 'aspect-[4/5]';
              return (
                <motion.figure
                  key={photo.id || idx}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ delay: Math.min(idx * 0.05, 0.25) }}
                  onClick={() => !isPreview && setLightboxIdx(idx)}
                  className={`group bg-white border border-[#d7c2bd]/60 rounded-xl p-3 pb-5 shadow-[0_8px_24px_rgba(73,53,54,0.04)] ${
                    idx % 3 === 1 ? 'lg:mt-8' : ''
                  } ${isPreview ? '' : 'cursor-pointer'}`}
                >
                  <EditableImage
                    photoIndex={idx}
                    photo={photo}
                    className="block w-full"
                    label={`Memory ${idx + 1}`}
                  >
                    <div
                      className={`relative ${aspectClass} overflow-hidden rounded-lg bg-[#faebe4]`}
                    >
                      <CroppedPhoto
                        src={photo.src}
                        crop={photo.crop}
                        alt={captionText}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </EditableImage>
                  <figcaption
                    className="mt-3.5 text-center text-[20px] leading-[26px] text-[#493536]"
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                  >
                    {captionText}
                  </figcaption>
                </motion.figure>
              );
            })}
          </div>
        </section>

        {/* SECTION 4: REASONS YOU'RE SPECIAL (6 Cards) */}
        <section className="space-y-10">
          <div className="text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#a07f47]">
              Adored Details
            </span>
            <h2
              className="text-[34px] leading-[40px] sm:text-[48px] sm:leading-[54px] font-normal text-[#493536] mt-2"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Reasons You&apos;re Special
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {REASONS.map((item) => (
              <div
                key={item.num}
                className="bg-white border border-[#c9a96e]/35 rounded-xl p-6 sm:p-7 space-y-2 shadow-[0_6px_20px_rgba(73,53,54,0.03)]"
              >
                <span
                  className="text-[26px] italic text-[#c9a96e] block"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  {item.num}
                </span>
                <h3
                  className="text-[23px] leading-[28px] text-[#493536]"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  {item.title}
                </h3>
                <p className="text-[14px] leading-[22px] text-[#6e5858]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 5: BIRTHDAY TIMELINE */}
        <section className="bg-[#fff1eb] border border-[#c9a96e]/35 rounded-2xl p-7 sm:p-12 space-y-8">
          <div className="text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#a07f47]">
              The Story
            </span>
            <h2
              className="text-[32px] leading-[38px] sm:text-[44px] sm:leading-[50px] font-normal text-[#493536] mt-2"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Birthday Timeline
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {TIMELINE_ITEMS.map((item, idx) => (
              <div
                key={idx}
                className="border-l-2 border-[#c9a96e]/70 pl-5 py-1 space-y-1"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#a07f47]">
                  {item.label}
                </span>
                <h3
                  className="text-[23px] leading-[28px] text-[#493536]"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  {item.title}
                </h3>
                <p className="text-[14px] leading-[22px] text-[#6e5858]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 6: WAX-SEALED LETTER */}
        <section className="max-w-3xl mx-auto">
          <div className="relative bg-white border border-[#c9a96e]/45 rounded-2xl p-8 sm:p-14 text-center space-y-6 shadow-[0_12px_36px_rgba(73,53,54,0.05)]">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#865141] text-[#fff8f6] shadow-md">
              <Mail size={20} />
            </div>
            <h2
              className="text-[32px] leading-[38px] sm:text-[44px] sm:leading-[50px] font-normal text-[#493536]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              A Letter For You
            </h2>
            <EditableText
              fieldKey="birthdayWish"
              label="Birthday Wish"
              as="p"
              multiline
              className="text-[19px] sm:text-[22px] leading-[32px] text-[#5c4849] italic max-w-xl mx-auto"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              &ldquo;{birthdayWish}&rdquo;
            </EditableText>
            <p className="text-[14px] uppercase tracking-[0.18em] text-[#a07f47] pt-2">
              Always yours, {senderName}
            </p>
          </div>
        </section>

        {/* SECTION 7: FINAL SURPRISE */}
        <section className="text-center py-12 sm:py-16 rounded-2xl bg-gradient-to-b from-[#fdf3f0] to-[#f6e4e4] border border-[#c9a96e]/40 px-6 space-y-5">
          <Heart size={30} className="text-[#865141] fill-[#c98a78] mx-auto" />
          <h2
            className="text-[36px] leading-[42px] sm:text-[54px] sm:leading-[60px] font-normal text-[#493536]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Happy Birthday, {recipientName}
          </h2>
          <p className="text-[15px] text-[#6e5858] max-w-md mx-auto">
            Crafted with royal bloom warmth on Keepsake.
          </p>
          <button
            type="button"
            onClick={() => fireConfetti(140)}
            className="inline-flex items-center gap-2 rounded-full bg-[#493536] text-[#fff8f6] px-7 py-3 text-[14px] font-medium hover:bg-[#865141] transition"
          >
            <PartyPopper size={16} />
            Celebrate Again
          </button>
        </section>
      </main>

      {!isPreview && lightboxIdx !== null && (
        <PhotoLightbox
          photos={photos}
          activeIdx={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onSelect={setLightboxIdx}
        />
      )}
    </div>
  );
};

export default BirthdayCelebrationTemplate;
