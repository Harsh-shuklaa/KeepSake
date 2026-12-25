import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gem, Sparkles, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import CroppedPhoto from '../../studio/CroppedPhoto';

export default function TheBigQuestionTemplate({ content = {}, isPreview = false }) {
  const {
    senderName = 'Siddharth',
    recipientName = 'Ira',
    introPrompt = 'I have a question that changes our forever',
    letterTitle = 'My Forever Person,',
    proposalLetter = '',
    questionText = 'Will You Marry Me?',
    yesButtonText = 'Yes, Forever!',
    secondButtonText = 'A Thousand Times Yes!',
    photos = [],
  } = content;

  const [revealed, setRevealed] = useState(Boolean(isPreview));
  const [saidYes, setSaidYes] = useState(false);

  const safePhotos = (Array.isArray(photos) ? photos : []).slice(0, 40);

  const handleSayYes = () => {
    setSaidYes(true);
    try {
      confetti({
        particleCount: 110,
        spread: 80,
        origin: { y: 0.65 },
        colors: ['#D4AF37', '#FAF6EE', '#F4C2C2'],
      });
    } catch {
      // Ignore confetti error in headless/test environments
    }
  };

  return (
    <div className="min-h-screen bg-[#141115] text-[#FAF6EE] py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-3xl mx-auto">
        <AnimatePresence mode="wait">
          {!revealed ? (
            <motion.div
              key="intro"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="min-h-[70vh] flex items-center justify-center"
            >
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="w-full max-w-md rounded-3xl bg-[#1F1A20] border border-[#D4AF37]/40 shadow-2xl p-10 text-center space-y-5 hover:border-[#D4AF37] transition"
              >
                <div className="w-16 h-16 mx-auto rounded-2xl bg-[#D4AF37]/15 text-[#D4AF37] flex items-center justify-center">
                  <Gem size={30} />
                </div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">
                  For {recipientName}
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FAF6EE]">
                  {introPrompt}
                </h1>
                <span className="inline-block px-6 py-2.5 rounded-full bg-[#D4AF37] text-[#141115] text-xs font-bold tracking-wider uppercase">
                  Open Your Surprise
                </span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="proposal"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <section className="rounded-3xl bg-[#1F1A20] border border-[#D4AF37]/30 p-8 sm:p-12 space-y-6">
                <div className="flex items-center justify-between text-xs text-[#D4AF37] uppercase tracking-[0.2em] font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles size={13} />
                    <span>The Big Question</span>
                  </span>
                  <span>From {senderName}</span>
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FAF6EE]">
                  {letterTitle}
                </h1>
                <p className="text-base sm:text-lg text-[#E6DFD3] leading-relaxed whitespace-pre-line">
                  {proposalLetter}
                </p>
              </section>

              {safePhotos.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-serif text-2xl font-semibold text-[#FAF6EE]">
                    Our Memory Vault
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    {safePhotos.map((photo, idx) => {
                      const src = typeof photo === 'string' ? photo : photo?.url;
                      const caption = typeof photo === 'object' ? photo?.caption : '';
                      if (!src) return null;
                      return (
                        <figure
                          key={idx}
                          className="rounded-2xl overflow-hidden bg-[#1F1A20] border border-[#D4AF37]/25"
                        >
                          <CroppedPhoto
                            src={src}
                            crop={photo?.crop}
                            alt={caption || `Memory ${idx + 1}`}
                            className="w-full h-44 object-cover"
                          />
                          {caption && (
                            <figcaption className="p-2.5 text-xs text-[#D6CFC2] italic">
                              {caption}
                            </figcaption>
                          )}
                        </figure>
                      );
                    })}
                  </div>
                </section>
              )}

              <section className="rounded-3xl bg-gradient-to-b from-[#241D22] to-[#1A1418] border border-[#D4AF37]/50 p-8 sm:p-12 text-center space-y-6">
                <Gem size={30} className="mx-auto text-[#D4AF37]" />
                <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#FAF6EE]">
                  {questionText}
                </h2>
                {!saidYes ? (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleSayYes}
                      className="px-7 py-3.5 rounded-full bg-[#D4AF37] text-[#141115] text-sm font-bold tracking-wide hover:bg-[#E2C04F] transition shadow-lg"
                    >
                      {yesButtonText}
                    </button>
                    <button
                      type="button"
                      onClick={handleSayYes}
                      className="px-7 py-3.5 rounded-full bg-white/10 text-[#FAF6EE] border border-[#D4AF37]/40 text-sm font-semibold hover:bg-white/15 transition"
                    >
                      {secondButtonText}
                    </button>
                  </div>
                ) : (
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37] text-[#F7E39C] text-sm font-semibold"
                  >
                    <Heart size={16} className="fill-current" />
                    <span>She said YES! Forever begins now, {senderName} &amp; {recipientName}.</span>
                  </motion.div>
                )}
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
