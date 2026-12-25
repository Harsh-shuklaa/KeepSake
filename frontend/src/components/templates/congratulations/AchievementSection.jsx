import React from 'react';
import { Award } from 'lucide-react';
import {
  CONGRATS_COLORS,
  CONGRATS_FONTS,
  TrophyCrestIllustration,
  formatAchievementDate,
} from './congratulationsShared';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';

const AchievementSection = ({ content = {}, spotlightPhoto = null }) => {
  const achievementType = content.achievementType || 'Achievement';
  const achievementTitle = content.achievementTitle || 'Proud Milestone';
  const formattedDate = formatAchievementDate(content.achievementDate);
  const summary =
    content.achievementSummary ||
    `Celebrating ${achievementTitle} — a milestone earned through quiet persistence, dedication, and heart.`;

  return (
    <section
      className="py-14 sm:py-20 px-5 sm:px-8 lg:px-16 border-y"
      style={{
        backgroundColor: CONGRATS_COLORS.lightSurface,
        borderColor: CONGRATS_COLORS.outline,
        fontFamily: CONGRATS_FONTS.body,
      }}
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5">
          <div
            className="bg-white p-3.5 rounded-2xl border shadow-lg"
            style={{ borderColor: CONGRATS_COLORS.gold }}
          >
            <EditableImage index={0} label="Achievement Photo">
              <div className="w-full h-64 sm:h-72 rounded-xl overflow-hidden bg-[#152238] flex items-center justify-center">
                {spotlightPhoto?.src ? (
                  <CroppedPhoto
                    photo={spotlightPhoto}
                    alt={achievementTitle}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-6 space-y-2">
                    <TrophyCrestIllustration className="w-32 h-36" />
                    <span
                      className="text-xs uppercase tracking-widest"
                      style={{ fontFamily: CONGRATS_FONTS.mono, color: CONGRATS_COLORS.goldSoft }}
                    >
                      Official Keepsake Crest
                    </span>
                  </div>
                )}
              </div>
            </EditableImage>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#735C00]">
              <Award size={14} /> Achievement Spotlight
            </span>
            <h2
              className="text-3xl sm:text-5xl font-semibold mt-1"
              style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
            >
              Look How Far You&apos;ve Come!
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-xl p-4" style={{ backgroundColor: CONGRATS_COLORS.softPeach }}>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#44474D] block">
                Category
              </span>
              <span className="text-base font-bold text-[#152238] mt-1 block">{achievementType}</span>
            </div>
            <div className="rounded-xl p-4" style={{ backgroundColor: CONGRATS_COLORS.lavender }}>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#44474D] block">
                Milestone Date
              </span>
              <span className="text-base font-bold text-[#152238] mt-1 block tabular-nums">
                {formattedDate}
              </span>
            </div>
            <div className="rounded-xl p-4" style={{ backgroundColor: CONGRATS_COLORS.goldSoft }}>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#44474D] block">
                Title
              </span>
              <span className="text-base font-bold text-[#152238] mt-1 block truncate" title={achievementTitle}>
                {achievementTitle}
              </span>
            </div>
          </div>

          <EditableText fieldKey="achievementSummary" label="Achievement Summary" as="p" multiline className="text-base sm:text-lg leading-relaxed max-w-2xl" style={{ color: CONGRATS_COLORS.ink }}>
            {summary}
          </EditableText>
        </div>
      </div>
    </section>
  );
};

export default AchievementSection;
