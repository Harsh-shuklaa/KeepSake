import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Sparkles } from 'lucide-react';
import { CONGRATS_COLORS, CONGRATS_FONTS, fireCelebrationConfetti } from './congratulationsShared';
import { EditableText } from '../../studio/StudioEditContext';

const SurpriseReveal = ({
  surpriseTitle = '',
  surpriseMessage = '',
  isUltimate = false,
}) => {
  const [opened, setOpened] = useState(false);

  if (!surpriseTitle && !surpriseMessage) return null;

  const handleOpen = () => {
    setOpened(true);
    fireCelebrationConfetti(isUltimate ? 'grand' : 'normal');
  };

  return (
    <section
      className="py-14 sm:py-20 px-5 sm:px-8 lg:px-16"
      style={{ backgroundColor: CONGRATS_COLORS.warmCream, fontFamily: CONGRATS_FONTS.body }}
    >
      <div className="max-w-3xl mx-auto">
        <div
          className="rounded-3xl p-7 sm:p-10 border-2 text-center shadow-xl"
          style={{
            backgroundColor: CONGRATS_COLORS.midnight,
            borderColor: CONGRATS_COLORS.gold,
            color: CONGRATS_COLORS.warmCream,
          }}
        >
          <span
            className="text-[11px] font-bold uppercase tracking-widest block"
            style={{ color: CONGRATS_COLORS.gold }}
          >
            {isUltimate ? 'Special Celebration Reveal' : 'Hidden Surprise'}
          </span>
          <h2
            className="text-3xl sm:text-4xl font-semibold text-white mt-1.5"
            style={{ fontFamily: CONGRATS_FONTS.display }}
          >
            Wait... There&apos;s More!
          </h2>

          <AnimatePresence mode="wait">
            {!opened ? (
              <motion.div
                key="closed"
                initial={{ opacity: 0.9 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="mt-7 flex flex-col items-center gap-4"
              >
                <button
                  type="button"
                  onClick={handleOpen}
                  className="inline-flex items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-bold transition-transform hover:scale-105 active:scale-95"
                  style={{
                    backgroundColor: CONGRATS_COLORS.gold,
                    color: CONGRATS_COLORS.midnightDeep,
                  }}
                >
                  <Gift size={18} />
                  Open Your Surprise
                </button>
                <p className="text-xs text-[#C5C6CD]">Tap to unwrap your milestone surprise</p>
              </motion.div>
            ) : (
              <motion.div
                key="opened"
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45 }}
                className="mt-6 rounded-2xl p-6 border text-center space-y-2.5"
                style={{
                  backgroundColor: CONGRATS_COLORS.midnightDeep,
                  borderColor: CONGRATS_COLORS.gold,
                }}
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                  <Sparkles size={14} /> Unlocked
                </div>
                {surpriseTitle && (
                  <EditableText
                    fieldKey="surpriseTitle"
                    label="Surprise Title"
                    as="h3"
                    className="text-2xl sm:text-3xl font-semibold text-white"
                    style={{ fontFamily: CONGRATS_FONTS.display }}
                  >
                    {surpriseTitle}
                  </EditableText>
                )}
                {surpriseMessage && (
                  <EditableText
                    fieldKey="surpriseMessage"
                    label="Surprise Message"
                    as="p"
                    multiline
                    className="text-sm sm:text-base leading-relaxed text-[#FFEFCC]"
                  >
                    {surpriseMessage}
                  </EditableText>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default SurpriseReveal;
