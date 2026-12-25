import React, { useState } from 'react';
import { Sparkles, Heart, Star, HandHeart } from 'lucide-react';
import { CONGRATS_COLORS, CONGRATS_FONTS } from './congratulationsShared';
import { EditableSection } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';

const CARD_BACKGROUNDS = [
  CONGRATS_COLORS.softPeach,
  CONGRATS_COLORS.lavender,
  CONGRATS_COLORS.goldSoft,
];

const CARD_ICONS = [Sparkles, Heart, Star];

const CelebrationCards = ({ cards = [], maxCards = 3, senderName = 'With Love' }) => {
  const [revealed, setRevealed] = useState({});
  const visibleCards = (Array.isArray(cards) ? cards : []).slice(0, maxCards);

  if (visibleCards.length === 0) return null;

  const toggleCard = (idx) => {
    setRevealed((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const gridCols =
    maxCards >= 10
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      className="py-14 sm:py-20 px-5 sm:px-8 lg:px-16"
      style={{ backgroundColor: CONGRATS_COLORS.warmCream, fontFamily: CONGRATS_FONTS.body }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#735C00]">
              Click Each Card To Reveal
            </span>
            <h2
              className="text-3xl sm:text-5xl font-semibold mt-1"
              style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
            >
              You Deserve All The Appreciation!
            </h2>
          </div>
          <span className="inline-flex items-center self-start sm:self-auto rounded-full bg-white px-4 py-1.5 border border-[#D4AF37] text-xs font-bold text-[#152238] tabular-nums">
            {visibleCards.length} Celebration {visibleCards.length === 1 ? 'Card' : 'Cards'}
          </span>
        </div>

        <EditableSection fieldKey="celebrationCards" label="Celebration Cards">
          <div className={`grid ${gridCols} gap-4 sm:gap-5 items-stretch`}>
          {visibleCards.map((card, idx) => {
            const isOpen = Boolean(revealed[idx]);
            const bg = CARD_BACKGROUNDS[idx % CARD_BACKGROUNDS.length];
            const IconComp = CARD_ICONS[idx % CARD_ICONS.length];
            const cardImage = card.imageUrl || card.photoUrl || card.image || '';

            return (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                onClick={() => toggleCard(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleCard(idx);
                  }
                }}
                className="rounded-2xl p-5 sm:p-6 border cursor-pointer transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[210px] shadow-sm select-none focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                style={{
                  backgroundColor: isOpen ? CONGRATS_COLORS.pureWhite : bg,
                  borderColor: CONGRATS_COLORS.gold,
                }}
              >
                {!isOpen ? (
                  <>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <IconComp size={18} style={{ color: CONGRATS_COLORS.midnight }} />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#735C00]">
                        Tap to open
                      </span>
                    </div>
                    <h3
                      className="text-xl sm:text-2xl font-semibold leading-snug"
                      style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
                    >
                      {card.title || `Celebration Note #${idx + 1}`}
                    </h3>
                    <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[#44474D]">
                      <HandHeart size={14} /> Tap to reveal message
                    </div>
                  </>
                ) : (
                  <div className="space-y-3 flex flex-col justify-between h-full">
                    <div className="space-y-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#735C00] block">
                        Revealed Note
                      </span>
                      {cardImage && (
                        <CroppedPhoto
                          src={cardImage}
                          alt={card.title || 'Celebration card'}
                          className="w-full h-28 object-cover rounded-xl border border-[#E7E2DA]"
                        />
                      )}
                      <p className="text-sm sm:text-base leading-relaxed text-[#1D1C17]">
                        {card.message || 'So proud of everything you accomplished!'}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-[#E7E2DA] flex items-center justify-between text-xs">
                      <span className="font-bold text-[#152238]">
                        — {card.from || senderName}
                      </span>
                      <span className="text-[#735C00] font-semibold">Tap to close</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          </div>
        </EditableSection>
      </div>
    </section>
  );
};

export default CelebrationCards;
