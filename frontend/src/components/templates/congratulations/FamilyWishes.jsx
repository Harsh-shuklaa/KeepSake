import React from 'react';
import { HeartHandshake, Quote } from 'lucide-react';
import { CONGRATS_COLORS, CONGRATS_FONTS } from './congratulationsShared';
import { EditableSection } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';

const FamilyWishes = ({ wishes = [] }) => {
  const validWishes = (Array.isArray(wishes) ? wishes : []).filter(
    (w) => w && (w.name?.trim() || w.message?.trim())
  );

  if (validWishes.length === 0) return null;

  return (
    <section
      className="py-14 sm:py-20 px-5 sm:px-8 lg:px-16 border-t"
      style={{
        backgroundColor: CONGRATS_COLORS.lightSurface,
        borderColor: CONGRATS_COLORS.outline,
        fontFamily: CONGRATS_FONTS.body,
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#735C00]">
            <HeartHandshake size={14} /> Loved Ones
          </span>
          <h2
            className="text-3xl sm:text-5xl font-semibold"
            style={{ fontFamily: CONGRATS_FONTS.display, color: CONGRATS_COLORS.midnight }}
          >
            Wishes From Friends &amp; Family
          </h2>
        </div>

        <EditableSection fieldKey="familyWishes" label="Family & Friends Wishes">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {validWishes.map((wish, idx) => {
            const avatar = wish.photoUrl || wish.imageUrl || '';
            return (
              <article
                key={idx}
                className="rounded-2xl p-6 bg-white border border-[#C5C6CD] shadow-sm flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <Quote size={20} style={{ color: CONGRATS_COLORS.gold }} />
                  <p className="text-base leading-relaxed text-[#1D1C17]">
                    &ldquo;{wish.message || 'So proud of you!'}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E7E2DA] flex items-center gap-3">
                  {avatar ? (
                    <CroppedPhoto
                      src={avatar}
                      alt={wish.name || 'Friend'}
                      className="w-11 h-11 rounded-full object-cover border border-[#D4AF37]"
                    />
                  ) : (
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
                      style={{
                        backgroundColor: CONGRATS_COLORS.midnight,
                        color: CONGRATS_COLORS.gold,
                      }}
                    >
                      {(wish.name || 'F').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#152238] truncate">
                      {wish.name || 'Loved One'}
                    </p>
                    {wish.relation && (
                      <p className="text-xs text-[#44474D] truncate">{wish.relation}</p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          </div>
        </EditableSection>
      </div>
    </section>
  );
};

export default FamilyWishes;
