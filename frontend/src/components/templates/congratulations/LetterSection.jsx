import React from 'react';
import { BadgeCheck } from 'lucide-react';
import {
  CONGRATS_COLORS,
  CONGRATS_FONTS,
  TrophyCrestIllustration,
  formatAchievementDate,
} from './congratulationsShared';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';

const LetterSection = ({ content = {}, featuredPhoto = null }) => {
  const recipientName = content.recipientName || 'Friend';
  const senderName = content.senderName || 'With Love';
  const letterHeading = content.letterHeading || 'A Message Just For You';
  const letterBody =
    content.letterBody ||
    'Your dedication, resilience, and quiet brilliance have brought you to this unforgettable milestone. We could not be prouder of everything you have achieved.';
  const formattedDate = formatAchievementDate(content.achievementDate);
  const paragraphs = String(letterBody)
    .split(/\n\s*\n|\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section
      id="congrats-letter-section"
      className="py-14 sm:py-20 px-5 sm:px-8 lg:px-16"
      style={{ backgroundColor: CONGRATS_COLORS.warmCream, fontFamily: CONGRATS_FONTS.body }}
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Letter Card */}
        <div className="lg:col-span-7">
          <article
            className="rounded-2xl p-6 sm:p-10 border shadow-lg"
            style={{
              backgroundColor: CONGRATS_COLORS.pureWhite,
              borderColor: CONGRATS_COLORS.outline,
            }}
          >
            <header className="flex items-center justify-between pb-5 border-b border-[#C5C6CD] mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#735C00]">
                  Personal Note
                </span>
                <EditableText
                  fieldKey="letterHeading"
                  label="Letter Heading"
                  as="h2"
                  className="text-2xl sm:text-4xl font-semibold mt-1"
                  style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
                >
                  {letterHeading}
                </EditableText>
              </div>
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center border shrink-0"
                style={{
                  backgroundColor: CONGRATS_COLORS.goldSoft,
                  borderColor: CONGRATS_COLORS.gold,
                  color: '#735C00',
                }}
              >
                <BadgeCheck size={20} />
              </div>
            </header>

            <div className="space-y-4">
              <p
                className="text-xl sm:text-2xl font-semibold"
                style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
              >
                Dear {recipientName},
              </p>
              <EditableText fieldKey="letterBody" label="Letter Body" as="div" multiline className="space-y-4">
                {paragraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className="text-base sm:text-lg leading-relaxed"
                    style={{ color: CONGRATS_COLORS.ink }}
                  >
                    {para}
                  </p>
                ))}
              </EditableText>
            </div>

            <footer className="mt-8 pt-5 border-t border-[#C5C6CD] flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#44474D] block">
                  With endless pride,
                </span>
                <EditableText
                  fieldKey="senderName"
                  label="Your Name"
                  as="span"
                  className="text-xl sm:text-2xl font-semibold"
                  style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
                >
                  {senderName}
                </EditableText>
              </div>
              <span
                className="text-xs text-[#44474D]"
                style={{ fontFamily: CONGRATS_FONTS.mono }}
              >
                {formattedDate}
              </span>
            </footer>
          </article>
        </div>

        {/* Polaroid Photo */}
        <div className="lg:col-span-5 flex justify-center">
          <figure
            className="bg-white p-4 pb-6 rounded-sm border shadow-xl w-full max-w-sm lg:rotate-2 transition-transform duration-300 hover:rotate-0"
            style={{ borderColor: CONGRATS_COLORS.outline }}
          >
            <div className="w-full h-64 sm:h-72 overflow-hidden bg-[#152238] rounded-xs flex items-center justify-center">
              {featuredPhoto?.src ? (
                <CroppedPhoto
                  photo={featuredPhoto}
                  alt={featuredPhoto.caption || 'Celebration memory'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <TrophyCrestIllustration className="w-40 h-44" />
              )}
            </div>
            <figcaption className="mt-4 flex items-center justify-between gap-2">
              <span
                className="text-xl font-semibold truncate"
                style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
              >
                {featuredPhoto?.caption || 'Toast to Chapter One'}
              </span>
              <span
                className="text-xs text-[#44474D] shrink-0"
                style={{ fontFamily: CONGRATS_FONTS.mono }}
              >
                {formattedDate}
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};

export default LetterSection;
