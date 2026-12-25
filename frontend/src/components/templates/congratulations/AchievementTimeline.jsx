import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import { CONGRATS_COLORS, CONGRATS_FONTS } from './congratulationsShared';
import { EditableSection } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';

const AchievementTimeline = ({ timeline = [], maxItems = 6 }) => {
  const items = (Array.isArray(timeline) ? timeline : []).slice(0, maxItems);
  const [activeIdx, setActiveIdx] = useState(0);

  if (items.length === 0) return null;

  const safeIdx = Math.min(activeIdx, items.length - 1);
  const activeItem = items[safeIdx] || items[0];

  return (
    <section
      className="py-14 sm:py-20 px-5 sm:px-8 lg:px-16"
      style={{
        backgroundColor: CONGRATS_COLORS.midnight,
        color: CONGRATS_COLORS.warmCream,
        fontFamily: CONGRATS_FONTS.body,
      }}
    >
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span
              className="text-[11px] font-bold uppercase tracking-widest"
              style={{ color: CONGRATS_COLORS.gold }}
            >
              Interactive Journey
            </span>
            <h2
              className="text-3xl sm:text-5xl font-semibold mt-1 text-white"
              style={{ fontFamily: CONGRATS_FONTS.display }}
            >
              Milestones That Brought You Here
            </h2>
          </div>
          <span
            className="text-xs text-[#FFEFCC]"
            style={{ fontFamily: CONGRATS_FONTS.mono }}
          >
            {items.length} CHAPTERS
          </span>
        </div>

        {/* Interactive Chapter Pills */}
        <div className="flex flex-wrap gap-2.5">
          {items.map((item, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className="px-4 py-2.5 rounded-full text-xs font-bold transition-all border text-left"
                style={{
                  backgroundColor: isActive ? CONGRATS_COLORS.gold : CONGRATS_COLORS.midnightCard,
                  color: isActive ? CONGRATS_COLORS.midnightDeep : CONGRATS_COLORS.warmCream,
                  borderColor: isActive ? CONGRATS_COLORS.gold : CONGRATS_COLORS.outlineDark,
                }}
              >
                <span style={{ fontFamily: CONGRATS_FONTS.mono }}>
                  {String(idx + 1).padStart(2, '0')}
                  {item.date || item.year ? ` • ${item.date || item.year}` : ''}
                </span>
                {' — '}
                <span>{item.title || item.text || `Milestone ${idx + 1}`}</span>
              </button>
            );
          })}
        </div>

        {/* Active Milestone Spotlight */}
        {activeItem && (
          <EditableSection fieldKey="timeline" label="Achievement Timeline">
            <div
              className="rounded-2xl p-6 sm:p-8 border grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              style={{
                backgroundColor: CONGRATS_COLORS.midnightDeep,
                borderColor: CONGRATS_COLORS.gold,
              }}
            >
              <div className={activeItem.photoUrl ? 'lg:col-span-7 space-y-3' : 'lg:col-span-12 space-y-3'}>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                  <Calendar size={14} />
                  <span style={{ fontFamily: CONGRATS_FONTS.mono }}>
                    {activeItem.date || activeItem.year || `Chapter ${safeIdx + 1}`}
                  </span>
                </div>
                <h3
                  className="text-2xl sm:text-4xl font-semibold text-white"
                  style={{ fontFamily: CONGRATS_FONTS.display }}
                >
                  {activeItem.title || activeItem.text || `Milestone ${safeIdx + 1}`}
                </h3>
                <p className="text-base sm:text-lg leading-relaxed text-[#C5C6CD]">
                  {activeItem.description || activeItem.caption || 'An unforgettable step on the journey.'}
                </p>
              </div>

              {activeItem.photoUrl && (
                <div className="lg:col-span-5">
                  <CroppedPhoto
                    src={activeItem.photoUrl}
                    alt={activeItem.title || 'Milestone'}
                    className="w-full h-56 sm:h-64 object-cover rounded-xl border border-[#D4AF37]/50"
                  />
                </div>
              )}
            </div>
          </EditableSection>
        )}
      </div>
    </section>
  );
};

export default AchievementTimeline;
