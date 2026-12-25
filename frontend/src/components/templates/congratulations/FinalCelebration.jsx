import React from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import {
  CONGRATS_COLORS,
  CONGRATS_FONTS,
  fireCelebrationConfetti,
  formatAchievementDate,
} from './congratulationsShared';
import { EditableText } from '../../studio/StudioEditContext';

const FinalCelebration = ({ content = {}, tier, onReplay }) => {
  const recipientName = content.recipientName || 'Someone Special';
  const senderName = content.senderName || 'Someone Who Cares';
  const achievementTitle = content.achievementTitle || 'Your Big Achievement';
  const closingHeading = content.closingHeading || 'THIS IS YOUR MOMENT!';
  const closingMessage =
    content.closingMessage || 'May this be the first of many beautiful achievements.';
  const formattedDate = formatAchievementDate(content.achievementDate);

  const handleReplay = () => {
    fireCelebrationConfetti(tier.key === 'ultimate' ? 'grand' : 'normal');
    if (onReplay) onReplay();
  };

  return (
    <footer
      className="py-16 sm:py-24 px-5 sm:px-8 lg:px-16 text-center"
      style={{
        backgroundColor: CONGRATS_COLORS.midnightDeep,
        color: CONGRATS_COLORS.warmCream,
        fontFamily: CONGRATS_FONTS.body,
      }}
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-1 border text-[11px] font-bold uppercase tracking-widest"
          style={{ borderColor: CONGRATS_COLORS.gold, color: CONGRATS_COLORS.gold }}
        >
          <Sparkles size={13} />
          {tier.key === 'ultimate' ? 'Ultimate Keepsake Edition' : 'A Keepsake Forever'}
        </span>

        <EditableText
          fieldKey="closingHeading"
          label="Closing Heading"
          as="h2"
          className="text-3xl sm:text-5xl font-bold text-white"
          style={{ fontFamily: CONGRATS_FONTS.display }}
        >
          {closingHeading}
        </EditableText>

        <EditableText fieldKey="closingMessage" label="Closing Message" as="p" multiline className="text-base sm:text-lg text-[#C5C6CD] max-w-xl mx-auto leading-relaxed">
          {closingMessage}
        </EditableText>

        <div
          className="rounded-2xl p-5 border max-w-md mx-auto space-y-1"
          style={{
            backgroundColor: CONGRATS_COLORS.midnight,
            borderColor: CONGRATS_COLORS.outlineDark,
          }}
        >
          <p className="text-lg font-bold text-white">{recipientName}</p>
          <p className="text-sm font-semibold" style={{ color: CONGRATS_COLORS.gold }}>
            {achievementTitle}
          </p>
          <p className="text-xs text-[#C5C6CD] pt-1">
            Gifted with love by {senderName} • {formattedDate}
          </p>
        </div>

        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-wider border transition hover:bg-white/10"
          style={{ borderColor: CONGRATS_COLORS.gold, color: CONGRATS_COLORS.goldSoft }}
        >
          <RotateCcw size={14} /> Replay Celebration
        </button>
      </div>
    </footer>
  );
};

export default FinalCelebration;
