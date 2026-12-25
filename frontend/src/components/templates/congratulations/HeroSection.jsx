import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Sparkles, Star, RotateCcw } from 'lucide-react';
import {
  CONGRATS_COLORS,
  CONGRATS_FONTS,
  TrophyCrestIllustration,
  fireCelebrationConfetti,
  formatAchievementDate,
} from './congratulationsShared';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';

const CONFETTI_PIECES = [
  { left: '8%', w: 'w-2.5 h-4', bg: '#D4AF37', delay: '0s', round: 'rounded-sm' },
  { left: '22%', w: 'w-2 h-2', bg: '#F7D9C4', delay: '1.2s', round: 'rounded-full' },
  { left: '38%', w: 'w-3 h-1.5', bg: '#FFEFCC', delay: '2.1s', round: 'rounded-sm' },
  { left: '64%', w: 'w-2.5 h-3.5', bg: '#D4AF37', delay: '0.8s', round: 'rounded-sm' },
  { left: '78%', w: 'w-2 h-2', bg: '#E6DDF2', delay: '2.7s', round: 'rounded-full' },
  { left: '90%', w: 'w-2.5 h-4', bg: '#FFEFCC', delay: '1.6s', round: 'rounded-sm' },
];

const HeroSection = ({
  content = {},
  tier,
  heroPhoto = null,
  isPreview = false,
  onCelebrateClick,
}) => {
  const [revealKey, setRevealKey] = useState(0);
  const recipientName = content.recipientName || 'Someone Special';
  const senderName = content.senderName || 'Someone Who Cares';
  const achievementType = content.achievementType || 'Achievement';
  const achievementTitle = content.achievementTitle || 'An Unforgettable Milestone';
  const formattedDate = formatAchievementDate(content.achievementDate);
  const heroHeading = content.heroHeading || 'YOU DID IT!';
  const heroSubtext =
    content.heroSubtext || 'Every dream deserves a celebration. And today, this one is all yours.';

  const handleCelebrate = () => {
    fireCelebrationConfetti(tier.key === 'ultimate' ? 'grand' : 'normal');
    if (onCelebrateClick) onCelebrateClick();
  };

  const handleReplayTrophy = () => {
    setRevealKey((k) => k + 1);
    fireCelebrationConfetti(tier.key === 'ultimate' ? 'grand' : 'normal');
  };

  return (
    <section
      className="relative min-h-[88vh] flex items-center overflow-hidden py-14 sm:py-20 px-5 sm:px-8 lg:px-16"
      style={{
        backgroundColor: CONGRATS_COLORS.midnight,
        color: CONGRATS_COLORS.warmCream,
        fontFamily: CONGRATS_FONTS.body,
      }}
    >
      {/* Floating Golden Confetti & Stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {CONFETTI_PIECES.map((piece, idx) => (
          <motion.span
            key={idx}
            initial={{ y: -20, opacity: 0.7 }}
            animate={{ y: ['0%', '100vh'], rotate: [0, 360], opacity: [0.85, 0.2] }}
            transition={{
              duration: 7 + idx,
              repeat: Infinity,
              delay: parseFloat(piece.delay),
              ease: 'linear',
            }}
            className={`absolute top-0 ${piece.w} ${piece.round}`}
            style={{ left: piece.left, backgroundColor: piece.bg }}
          />
        ))}
        <Star
          size={18}
          className="absolute left-[10%] top-[18%] opacity-50 animate-pulse"
          style={{ color: CONGRATS_COLORS.gold, fill: CONGRATS_COLORS.gold }}
        />
        <Star
          size={16}
          className="absolute right-[12%] top-[22%] opacity-40 animate-pulse"
          style={{ color: CONGRATS_COLORS.goldSoft, fill: CONGRATS_COLORS.goldSoft }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column */}
        <div className="lg:col-span-7 flex flex-col items-start gap-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 border text-xs font-bold uppercase tracking-wider"
              style={{
                backgroundColor: CONGRATS_COLORS.midnightCard,
                borderColor: tier.key === 'ultimate' ? CONGRATS_COLORS.gold : CONGRATS_COLORS.outlineDark,
                color: CONGRATS_COLORS.gold,
              }}
            >
              <Award size={14} />
              {achievementType} Celebration
            </span>
            <span
              className="inline-flex items-center rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider border"
              style={{
                backgroundColor: tier.key === 'ultimate' ? CONGRATS_COLORS.gold : CONGRATS_COLORS.midnightCard,
                color: tier.key === 'ultimate' ? CONGRATS_COLORS.midnightDeep : CONGRATS_COLORS.gold,
                borderColor: CONGRATS_COLORS.gold,
              }}
            >
              {tier.badge}
            </span>
          </div>

          <div className="space-y-2">
            <p
              className="text-xs uppercase tracking-[0.2em]"
              style={{ fontFamily: CONGRATS_FONTS.mono, color: CONGRATS_COLORS.goldSoft }}
            >
              {formattedDate} • PRESENTED TO {recipientName.toUpperCase()}
            </p>
            <EditableText
              fieldKey="heroHeading"
              label="Hero Heading"
              as="h1"
              className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05]"
              style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.pureWhite }}
            >
              {heroHeading}
            </EditableText>
            <EditableText fieldKey="heroSubtext" label="Hero Subtitle" as="p" multiline className="text-base sm:text-lg max-w-xl leading-relaxed text-[#C5C6CD]">
              {heroSubtext}
            </EditableText>
          </div>

          {/* Recipient & Achievement Card */}
          <div
            className="w-full sm:w-auto rounded-2xl p-5 border flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8"
            style={{
              backgroundColor: CONGRATS_COLORS.midnightDeep,
              borderColor: CONGRATS_COLORS.outlineDark,
            }}
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C5C6CD] block">
                Honoree
              </span>
              <EditableText fieldKey="recipientName" label="Recipient Name" as="span" className="text-lg sm:text-xl font-bold text-white">{recipientName}</EditableText>
            </div>
            <div className="hidden sm:block w-px h-10 bg-[#3A475F]" />
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C5C6CD] block">
                Achievement
              </span>
              <EditableText fieldKey="achievementTitle" label="Achievement Title" as="span" className="text-lg sm:text-xl font-bold" style={{ color: CONGRATS_COLORS.gold }}>
                {achievementTitle}
              </EditableText>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={handleCelebrate}
              className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold transition-transform hover:scale-[1.02] active:scale-[0.98]"
              style={{
                backgroundColor: CONGRATS_COLORS.gold,
                color: CONGRATS_COLORS.midnightDeep,
              }}
            >
              <Sparkles size={16} />
              Let&apos;s Celebrate!
            </button>
            <span className="text-xs font-semibold text-[#C5C6CD]">
              A personalized keepsake from {senderName}
            </span>
          </div>
        </div>

        {/* Right Column: Trophy Reveal / Hero Frame */}
        <div className="lg:col-span-5 relative flex items-center justify-center">
          <div
            className="absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full blur-3xl opacity-30 pointer-events-none"
            style={{ backgroundColor: CONGRATS_COLORS.gold }}
          />
          <motion.div
            key={revealKey}
            initial={isPreview ? false : { opacity: 0, scale: 0.9, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="relative w-full max-w-xs sm:max-w-sm rounded-2xl p-4 border shadow-2xl"
            style={{
              backgroundColor: CONGRATS_COLORS.midnightDeep,
              borderColor: CONGRATS_COLORS.gold,
            }}
          >
            <EditableImage index={0} label="Hero Celebration Photo">
              <div className="w-full h-72 sm:h-80 rounded-xl overflow-hidden bg-[#1B2A44] flex items-center justify-center">
                {heroPhoto?.src ? (
                  <CroppedPhoto
                    photo={heroPhoto}
                    alt={`${recipientName} celebration`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <TrophyCrestIllustration className="w-48 h-52" />
                )}
              </div>
            </EditableImage>
            <div className="mt-3.5 flex items-center justify-between px-1">
              <span
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: CONGRATS_COLORS.gold }}
              >
                Milestone Honoree
              </span>
              {tier.key !== 'basic' ? (
                <button
                  type="button"
                  onClick={handleReplayTrophy}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FFEFCC] hover:underline"
                >
                  <RotateCcw size={12} /> Replay Reveal
                </button>
              ) : (
                <span className="text-[11px] text-[#C5C6CD]" style={{ fontFamily: CONGRATS_FONTS.mono }}>
                  {formattedDate.split(' ').pop() || '2026'} EDITION
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
