import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Zap } from 'lucide-react';
import { resolveBirthdayPhotos, PhotoLightbox, WashiTape } from '../birthday/birthdayShared';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';
import { STICKER_PRESETS } from '../../../lib/bestFriendTemplates';

const FRAME_STYLES = [
  'rounded-3xl border-2 border-[#1E1B18] shadow-[4px_4px_0px_#FF5A5F] -rotate-1',
  'rounded-2xl border-2 border-[#1E1B18] shadow-[4px_4px_0px_#2563EB] rotate-1',
  'rounded-3xl border-2 border-[#1E1B18] shadow-[4px_4px_0px_#FACC15] -rotate-2',
  'rounded-2xl border-2 border-[#1E1B18] shadow-[4px_4px_0px_#10B981] rotate-2',
];

const ASPECTS = ['aspect-[3/4]', 'aspect-square', 'aspect-[4/5]', 'aspect-[4/3]'];
const TAPES = ['bg-amber-300/85', 'bg-sky-300/80', 'bg-rose-300/80', 'bg-lime-300/80'];

const DoodleSquiggle = ({ className = '' }) => (
  <svg viewBox="0 0 120 24" className={`w-24 h-5 pointer-events-none ${className}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
    <path d="M4 14 Q 18 2, 32 14 T 60 14 T 88 14 T 116 14" />
  </svg>
);

const OurCrazyMemoriesTemplate = ({ content = {}, isPreview = false }) => {
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Zoya';
  const recipientName = content.recipientName || 'Kabir';
  const heading = content.heading || 'Certified Partners in Chaos';
  const message =
    content.message ||
    'From 2 AM Maggie runs to laughing at literally nothing—nobody else matches my weird like you do.';
  const activeStickerIds = Array.isArray(content.stickers) && content.stickers.length > 0
    ? content.stickers
    : ['chaos', 'coffee', 'camera', 'star'];
  const activeStickers = STICKER_PRESETS.filter((s) => activeStickerIds.includes(s.id));
  const highlights = Array.isArray(content.highlights) && content.highlights.length > 0
    ? content.highlights.filter(Boolean)
    : [
        'Zero judgment, 100% chaotic energy',
        'Our playlist still hits harder than any DJ',
        'Always one text away, no matter what',
      ];
  const photos = resolveBirthdayPhotos(content.photos);

  return (
    <div className="min-h-full w-full bg-[#FFFDF5] text-[#1E1B18] relative overflow-hidden">
      {/* Playful Vibrant Halos */}
      <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#FFE066]/45 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 -left-20 w-72 h-72 rounded-full bg-[#FF5A5F]/20 blur-3xl" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
        {/* Expressive Header */}
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFE066] border-2 border-[#1E1B18] shadow-[2px_2px_0px_#1E1B18] text-xs font-extrabold uppercase tracking-wider">
            <Zap size={13} /> Besties Forever · {recipientName} &amp; {senderName}
          </div>

          <EditableText fieldKey="heading" label="Headline" as="h1" className="font-serif text-4xl sm:text-6xl font-bold tracking-tight text-[#1E1B18] leading-[1.06]">
            {heading}
          </EditableText>

          <DoodleSquiggle className="mx-auto text-[#FF5A5F]" />

          {/* Configurable Stickers Row */}
          {activeStickers.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {activeStickers.map((st, idx) => (
                <span
                  key={st.id}
                  className={`px-3 py-1 rounded-full border-2 border-[#1E1B18] text-xs font-bold shadow-[2px_2px_0px_#1E1B18] ${
                    idx % 3 === 0
                      ? 'bg-[#FFE066] -rotate-2'
                      : idx % 3 === 1
                      ? 'bg-[#BAE6FD] rotate-2'
                      : 'bg-[#FBCFE8] -rotate-1'
                  }`}
                >
                  {st.label}
                </span>
              ))}
            </div>
          )}
        </motion.header>

        {/* Asymmetric Pinterest Moodboard Collage */}
        <section className="columns-2 sm:columns-3 gap-5 space-y-5">
          {photos.map((photo, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.05, 0.3) }}
              onClick={() => !isPreview && setLightboxIdx(idx)}
              className={`break-inside-avoid relative group bg-white p-2.5 transition duration-300 hover:rotate-0 hover:-translate-y-1 ${
                FRAME_STYLES[idx % FRAME_STYLES.length]
              } ${isPreview ? '' : 'cursor-pointer'}`}
            >
              <WashiTape
                colorClass={TAPES[idx % TAPES.length]}
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 -rotate-2"
              />
              <EditableImage index={idx} label={`Memory Photo #${idx + 1}`}>
                <div className={`${ASPECTS[idx % ASPECTS.length]} rounded-xl overflow-hidden bg-stone-100`}>
                  <CroppedPhoto
                    src={photo.src}
                    alt={photo.caption || `Best friend memory ${idx + 1}`}
                    crop={photo.crop}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
              </EditableImage>
              {photo.caption && (
                <p className="mt-2.5 px-1 font-handwritten text-xl text-[#1E1B18] leading-tight">
                  {photo.caption}
                </p>
              )}
            </motion.div>
          ))}
        </section>

        {/* Friendship Highlights */}
        {highlights.length > 0 && (
          <EditableSection fieldKey="highlights" label="Friendship Highlights">
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {highlights.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-white border-2 border-[#1E1B18] shadow-[3px_3px_0px_#1E1B18] flex items-start gap-2.5"
                >
                  <Sparkles size={16} className="text-[#FF5A5F] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm font-semibold leading-snug">{item}</p>
                </div>
              ))}
            </section>
          </EditableSection>
        )}

        {/* Personal Note Card */}
        <section className="max-w-2xl mx-auto bg-[#2563EB] text-white rounded-3xl p-7 sm:p-10 border-2 border-[#1E1B18] shadow-[6px_6px_0px_#1E1B18] text-center space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FFE066]">
            A Note To My Favorite Human
          </p>
          <EditableText fieldKey="message" label="Personal Note" as="p" multiline className="text-base sm:text-lg leading-relaxed whitespace-pre-line font-medium">
            {message}
          </EditableText>
          <p className="font-handwritten text-3xl text-[#FFE066]">
            — Forever your bestie, <EditableText fieldKey="senderName" label="Your Name" as="span">{senderName}</EditableText>
          </p>
        </section>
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

export default OurCrazyMemoriesTemplate;
