import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, PartyPopper, Sparkles, Cake, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';
import { resolveBirthdayPhotos, PhotoLightbox } from './birthdayShared';

const BALLOON_COLORS = [
  { bg: '#FF5E7E', label: 'Joy' },
  { bg: '#FFB703', label: 'Laughs' },
  { bg: '#38BDF8', label: 'Dreams' },
  { bg: '#A855F7', label: 'Magic' },
  { bg: '#10B981', label: 'Health' },
];

const BirthdayCelebrationTemplate = ({ content = {}, isPreview = false }) => {
  const [candlesLit, setCandlesLit] = useState([true, true, true, true, true]);
  const [poppedBalloons, setPoppedBalloons] = useState([]);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Riya';
  const recipientName = content.recipientName || 'Dev';
  const heading = content.heading || `Let’s Celebrate You, ${recipientName}!`;
  const message =
    content.message ||
    'Pop the balloons, blow out the candles, and make the biggest wish—today is all about celebrating how awesome you are!';
  const birthdayWish =
    content.birthdayWish ||
    'May this year bring endless laughter, bold adventures, and cake on every good day.';
  const photos = resolveBirthdayPhotos(content.photos);

  const fireConfetti = (count = 80) => {
    try {
      confetti({ particleCount: count, spread: 80, origin: { y: 0.6 } });
    } catch {
      // Safe fallback
    }
  };

  const blowCandle = (idx) => {
    if (!candlesLit[idx]) return;
    const next = [...candlesLit];
    next[idx] = false;
    setCandlesLit(next);
    if (next.every((lit) => !lit)) {
      fireConfetti(120);
    }
  };

  const blowAllCandles = () => {
    setCandlesLit([false, false, false, false, false]);
    fireConfetti(130);
  };

  const popBalloon = (idx) => {
    if (poppedBalloons.includes(idx)) return;
    setPoppedBalloons([...poppedBalloons, idx]);
    fireConfetti(45);
  };

  const allOut = candlesLit.every((c) => !c);

  return (
    <div
      className="min-h-full w-full text-[#241C1A] relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #FFF5D6 0%, #FFF8EB 45%, #FFEFF4 100%)',
      }}
    >
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-12">
        {/* Joyful Celebration Header */}
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-3"
        >
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FF5E7E] text-white text-xs font-bold uppercase tracking-wider shadow">
            <PartyPopper size={14} /> Birthday Celebration
          </span>
          <EditableText fieldKey="heading" label="Headline" as="h1" className="font-serif text-3xl sm:text-5xl font-bold text-[#241C1A] leading-tight">
            {heading}
          </EditableText>
          <EditableText fieldKey="message" label="Celebration Message" as="p" multiline className="text-sm sm:text-base text-stone-600 max-w-xl mx-auto">
            {message}
          </EditableText>
        </motion.header>

        {/* Poppable Floating Balloons */}
        <section className="bg-white/85 backdrop-blur-sm rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-md text-center space-y-5">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF5E7E]">
            Tap the Balloons to Pop Wishes ({poppedBalloons.length}/{BALLOON_COLORS.length})
          </p>
          <div className="flex flex-wrap justify-center gap-5 sm:gap-7 py-2">
            {BALLOON_COLORS.map((b, idx) => {
              const popped = poppedBalloons.includes(idx);
              return (
                <motion.button
                  key={idx}
                  type="button"
                  onClick={() => popBalloon(idx)}
                  animate={popped ? { scale: 0.85, opacity: 0.4 } : { y: [0, -8, 0] }}
                  transition={{ repeat: popped ? 0 : Infinity, duration: 2.4 + idx * 0.25 }}
                  className="flex flex-col items-center cursor-pointer"
                >
                  <div
                    className="w-14 h-16 rounded-full flex items-center justify-center text-white text-[11px] font-bold shadow-md transition"
                    style={{ backgroundColor: popped ? '#E5E7EB' : b.bg, color: popped ? '#6B7280' : '#FFFFFF' }}
                  >
                    {popped ? 'POP!' : b.label}
                  </div>
                  <div className="w-0.5 h-6 bg-stone-300" />
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Interactive Birthday Cake */}
        <section className="bg-white rounded-3xl p-7 sm:p-10 border border-rose-200 shadow-lg text-center space-y-6">
          <div className="inline-flex items-center gap-2 text-[#FF5E7E] font-semibold text-xs uppercase tracking-widest">
            <Cake size={15} /> Interactive Birthday Cake
          </div>

          {/* Candles */}
          <div className="flex justify-center gap-5 sm:gap-7 pt-2">
            {candlesLit.map((lit, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => blowCandle(idx)}
                className="flex flex-col items-center gap-1 group cursor-pointer"
                aria-label={`Candle ${idx + 1}`}
              >
                <span className="h-6 flex items-center justify-center">
                  {lit ? (
                    <Flame size={22} className="text-amber-500 fill-amber-400 animate-pulse" />
                  ) : (
                    <span className="text-[11px] text-stone-400 font-semibold">💨</span>
                  )}
                </span>
                <span className="w-3.5 h-12 rounded-t-md bg-gradient-to-b from-[#FF5E7E] to-[#FF9EBB] border border-rose-300" />
              </button>
            ))}
          </div>

          {/* Cake Base */}
          <div className="max-w-xs mx-auto space-y-1">
            <div className="h-8 rounded-t-2xl bg-[#FFD6E0] border-b-4 border-[#FF9EBB]" />
            <div className="h-10 rounded-b-2xl bg-[#FDE68A] shadow-inner flex items-center justify-center text-xs font-bold text-[#92400E]">
              HAPPY BIRTHDAY {recipientName.toUpperCase()}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {!allOut ? (
              <button
                type="button"
                onClick={blowAllCandles}
                className="px-6 py-2.5 rounded-full bg-[#FF5E7E] text-white text-xs font-bold shadow hover:opacity-90 transition"
              >
                Make a Wish &amp; Blow Out Candles
              </button>
            ) : (
              <div className="space-y-3">
                <p className="font-serif text-xl text-[#FF5E7E] font-semibold">
                  🎉 Wish made! Happy Birthday, {recipientName}!
                </p>
                <button
                  type="button"
                  onClick={() => setCandlesLit([true, true, true, true, true])}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-stone-200 text-xs font-medium text-stone-600 hover:bg-stone-50"
                >
                  <RotateCcw size={12} /> Relight Candles
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Celebration Photos */}
        <section className="space-y-4">
          <h2 className="text-center font-serif text-2xl sm:text-3xl font-semibold">
            Birthday Highlights
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {photos.map((photo, idx) => (
              <EditableImage key={idx} index={idx} label={`Celebration Photo #${idx + 1}`}>
                <div
                  onClick={() => !isPreview && setLightboxIdx(idx)}
                  className={`group bg-white p-2 rounded-2xl border border-amber-200/70 shadow-sm hover:shadow-md transition ${
                    isPreview ? '' : 'cursor-pointer'
                  }`}
                >
                  <div className="aspect-square rounded-xl overflow-hidden bg-stone-100">
                    <CroppedPhoto
                      src={photo.src}
                      alt={photo.caption || `Celebration ${idx + 1}`}
                      crop={photo.crop}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  {photo.caption && (
                    <p className="mt-1.5 text-[11px] text-stone-600 text-center">{photo.caption}</p>
                  )}
                </div>
              </EditableImage>
            ))}
          </div>
        </section>

        {/* Birthday Wish Footer */}
        {birthdayWish && (
          <footer className="bg-[#241C1A] text-[#FFF8EB] rounded-3xl p-7 sm:p-9 text-center space-y-3 shadow-lg">
            <Sparkles size={18} className="mx-auto text-amber-300" />
            <EditableText fieldKey="birthdayWish" label="Birthday Wish" as="p" multiline className="font-serif text-xl sm:text-2xl leading-relaxed">
              {birthdayWish}
            </EditableText>
            <p className="text-xs uppercase tracking-widest text-amber-200">
              Cheers to you · From <EditableText fieldKey="senderName" label="Your Name" as="span">{senderName}</EditableText>
            </p>
          </footer>
        )}
      </div>

      {!isPreview && (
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
