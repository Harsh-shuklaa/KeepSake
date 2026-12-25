import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Sparkles, PartyPopper, Heart, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';
import { resolveBirthdayPhotos, PhotoLightbox } from './birthdayShared';

const SurpriseBoxTemplate = ({ content = {}, isPreview = false }) => {
  const [opened, setOpened] = useState(false);
  const [cheers, setCheers] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Rohan';
  const recipientName = content.recipientName || 'Meera';
  const giftBoxMessage =
    content.giftBoxMessage ||
    'A little birthday box wrapped with all my favorite wishes for you. Tap to unwrap!';
  const hiddenMessage =
    content.hiddenMessage ||
    'Happy Birthday! You deserve every ounce of joy, laughter, and magic coming your way this year.';
  const personalNote =
    content.personalNote ||
    'Thank you for bringing so much warmth into every room you walk into. Scroll through our favorite moments below!';
  const finalGreeting = content.finalGreeting || 'Make a wish and celebrate big today!';
  const photos = resolveBirthdayPhotos(content.photos);

  const fireConfetti = () => {
    try {
      confetti({ particleCount: 95, spread: 80, origin: { y: 0.58 } });
    } catch {
      // Ignore in non-DOM test environments
    }
  };

  const handleOpenBox = () => {
    setOpened(true);
    fireConfetti();
  };

  const handleCheer = () => {
    setCheers((c) => c + 1);
    fireConfetti();
  };

  return (
    <div
      className="min-h-full w-full text-[#241B2F] relative overflow-hidden"
      style={{
        background: 'radial-gradient(circle at top, #FFE9F0 0%, #FFF7F9 50%, #F7F3FF 100%)',
      }}
    >
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-10">
        {/* Top Greeting */}
        <header className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-rose-200 text-[#D9467A] text-xs font-semibold uppercase tracking-widest shadow-sm">
            <Sparkles size={12} /> Interactive Birthday Gift
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#241B2F]">
            For <EditableText fieldKey="recipientName" label="Recipient Name" as="span">{recipientName}</EditableText>, From <EditableText fieldKey="senderName" label="Your Name" as="span">{senderName}</EditableText>
          </h1>
        </header>

        {/* Interactive Gift Box Stage */}
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="closed-box"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              className="max-w-md mx-auto bg-white/95 rounded-3xl p-8 sm:p-10 border border-rose-200/80 shadow-xl text-center space-y-6"
            >
              <motion.button
                type="button"
                onClick={handleOpenBox}
                whileHover={{ scale: 1.06, rotate: [-1, 1, -1, 0] }}
                whileTap={{ scale: 0.95 }}
                className="relative mx-auto w-36 h-36 rounded-3xl bg-gradient-to-br from-[#F472B6] to-[#D9467A] text-white flex flex-col items-center justify-center shadow-lg cursor-pointer group"
              >
                {/* Ribbon */}
                <div className="absolute inset-y-0 w-4 bg-amber-300/90" />
                <div className="absolute inset-x-0 h-4 bg-amber-300/90" />
                <div className="relative z-10 w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Gift size={38} className="text-white drop-shadow" />
                </div>
              </motion.button>

              <div className="space-y-2">
                <EditableText fieldKey="giftBoxMessage" label="Gift Box Prompt" as="p" className="text-base sm:text-lg font-medium text-[#241B2F]">{giftBoxMessage}</EditableText>
                <p className="text-xs text-stone-500">Tap the gift box to reveal your surprise</p>
              </div>

              <button
                type="button"
                onClick={handleOpenBox}
                className="w-full py-3.5 rounded-2xl bg-[#D9467A] hover:bg-[#BE3466] text-white font-semibold text-sm shadow-md transition flex items-center justify-center gap-2"
              >
                <PartyPopper size={16} /> Open Your Gift Box
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="opened-box"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
              className="space-y-10"
            >
              {/* Hidden Message Reveal Card */}
              <div className="max-w-2xl mx-auto bg-white rounded-3xl p-7 sm:p-10 border border-rose-200 shadow-xl text-center space-y-5 relative overflow-hidden">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-[#D9467A] text-xs font-semibold">
                  <PartyPopper size={13} /> Surprise Unwrapped!
                </div>

                <EditableText fieldKey="hiddenMessage" label="Surprise Message" as="h2" className="font-serif text-2xl sm:text-4xl font-semibold text-[#241B2F] leading-snug">
                  {hiddenMessage}
                </EditableText>

                {personalNote && (
                  <EditableText fieldKey="personalNote" label="Personal Note" as="p" multiline className="text-sm sm:text-base text-stone-600 leading-relaxed whitespace-pre-line">
                    {personalNote}
                  </EditableText>
                )}

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCheer}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D9467A] text-white text-xs font-semibold shadow hover:opacity-90 transition"
                  >
                    <Heart size={14} className="fill-white" />
                    Send Birthday Cheer {cheers > 0 ? `(${cheers})` : ''}
                  </button>
                  <button
                    type="button"
                    onClick={fireConfetti}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold hover:bg-amber-200 transition"
                  >
                    <Sparkles size={14} /> Pop Confetti
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpened(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-stone-200 text-stone-600 text-xs font-medium hover:bg-stone-50 transition"
                  >
                    <RotateCcw size={13} /> Re-wrap
                  </button>
                </div>
              </div>

              {/* Revealed Photo Moments */}
              <div className="space-y-4">
                <p className="text-center text-xs font-semibold uppercase tracking-widest text-[#D9467A]">
                  Memories Inside Your Box
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {photos.map((photo, idx) => (
                    <EditableImage key={idx} index={idx} label={`Gift Photo #${idx + 1}`}>
                      <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.06 }}
                        onClick={() => !isPreview && setLightboxIdx(idx)}
                        className={`group bg-white p-2 rounded-2xl border border-rose-100 shadow-sm hover:shadow-md transition ${
                          isPreview ? '' : 'cursor-pointer'
                        }`}
                      >
                        <div className="aspect-square rounded-xl overflow-hidden bg-stone-100">
                          <CroppedPhoto
                            src={photo.src}
                            alt={photo.caption || `Gift photo ${idx + 1}`}
                            crop={photo.crop}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        </div>
                        {photo.caption && (
                          <p className="mt-2 px-1 text-xs text-stone-600 text-center">{photo.caption}</p>
                        )}
                      </motion.div>
                    </EditableImage>
                  ))}
                </div>
              </div>

              {/* Final Greeting */}
              <div className="text-center bg-[#241B2F] text-white rounded-3xl p-7 sm:p-9 max-w-2xl mx-auto space-y-2 shadow-lg">
                <EditableText fieldKey="finalGreeting" label="Final Greeting" as="p" className="font-serif text-xl sm:text-2xl">{finalGreeting}</EditableText>
                <p className="text-xs text-rose-200 uppercase tracking-widest">With love, {senderName}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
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

export default SurpriseBoxTemplate;
