import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bookmark, Sparkles, Scissors, Heart } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';
import {
  resolveBirthdayMoodboardSlots,
  WashiTape,
  DoodleStar,
  StickerHeart,
  PhotoLightbox,
} from './birthdayShared';

const ROTATIONS = [
  '-rotate-2 hover:rotate-0',
  'rotate-2 hover:rotate-0',
  '-rotate-1 hover:rotate-0',
  'rotate-1 hover:rotate-0',
  '-rotate-3 hover:rotate-0',
  'rotate-2 hover:rotate-0',
];
const WASHI_COLORS = [
  'bg-rose-200/85',
  'bg-amber-200/85',
  'bg-emerald-200/80',
  'bg-violet-200/80',
  'bg-sky-200/80',
  'bg-orange-200/80',
];
const STICKY_STYLES = [
  'bg-[#FFF9DC] border-amber-200 -rotate-1 hover:rotate-0',
  'bg-[#FCEEF0] border-rose-200 rotate-1 hover:rotate-0',
  'bg-[#EEF6F0] border-emerald-200 -rotate-1 hover:rotate-0',
  'bg-[#F2EFFA] border-violet-200 rotate-1 hover:rotate-0',
];

const DEFAULT_MEMORIES = [
  'Our spontaneous midnight chai run after the rain',
  'Laughing until our cheeks hurt on the road trip',
  'Every inside joke only the two of us understand',
];

const MemoryScrapbookTemplate = ({ content = {}, isPreview = false }) => {
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Aarav';
  const recipientName = content.recipientName || 'Ananya';
  const heading = content.heading || `Happy Birthday, ${recipientName}!`;
  const subtitle =
    content.subtitle ||
    `Collected & taped together with love by ${senderName}`;
  const photos = resolveBirthdayMoodboardSlots(content.photos, 6, isPreview);
  const uploadedCount = photos.filter((p) => !p.isSample).length;

  const memories =
    Array.isArray(content.memories) && content.memories.filter(Boolean).length > 0
      ? content.memories.filter(Boolean)
      : DEFAULT_MEMORIES;
  const notes =
    content.notes ||
    'I taped all my favorite snapshots here so you can flip through them whenever you want a reminder of how loved you are.';
  const finalMessage =
    content.finalMessage ||
    'Here is to another chapter of messy adventures and unforgettable memories. Happy Birthday!';

  return (
    <div
      className="min-h-full w-full scrapbook-paper-bg text-[#2C241E] relative overflow-hidden"
      style={{ backgroundColor: '#F7F0E3' }}
    >
      {/* Subtle warm paper washes */}
      <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#F3DFC1]/50 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 -left-24 w-72 h-72 rounded-full bg-[#F7D7DC]/40 blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-12">
        {/* Scrapbook Cover Header */}
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-white/95 border border-[#E5DAC7] rounded-2xl p-6 sm:p-10 shadow-[0_8px_28px_rgba(44,36,30,0.06)] text-center space-y-3"
        >
          <WashiTape colorClass="bg-amber-200/85" className="absolute -top-2 left-8 -rotate-6" />
          <WashiTape colorClass="bg-rose-200/85" className="absolute -top-2 right-8 rotate-6" />
          <DoodleStar className="hidden sm:block absolute top-5 left-5 text-[#B85D43]/60" />
          <div className="hidden sm:flex items-center gap-1 absolute top-5 right-5 rotate-3 bg-[#FFF9DC] border border-amber-200 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-900 shadow-sm">
            <Scissors size={10} /> keep forever
          </div>
          <StickerHeart className="hidden sm:flex absolute -bottom-4 right-8 rotate-12" />

          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B85D43]">
            Handmade Digital Scrapbook · For {recipientName}
          </p>
          <EditableText fieldKey="heading" label="Scrapbook Title" as="h1" className="font-handwritten text-4xl sm:text-6xl text-[#2C241E] leading-tight">
            {heading}
          </EditableText>
          <EditableText fieldKey="subtitle" label="Subtitle" as="p" className="text-xs sm:text-sm text-stone-600 max-w-xl mx-auto">
            {subtitle}
          </EditableText>
        </motion.header>

        {/* Polaroid Collage Wall */}
        <section className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-7">
            {photos.map((photo, idx) => {
              const captionText = photo.caption || (photo.isSample ? `Memory #${idx + 1}` : '');
              return (
                <motion.figure
                  key={photo.id || idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: Math.min(idx * 0.06, 0.35) }}
                  onClick={() => !isPreview && setLightboxIdx(idx)}
                  className={`relative bg-white p-2.5 sm:p-3 pb-5 sm:pb-7 shadow-md border border-stone-200 transition duration-300 hover:scale-[1.03] hover:z-20 ${
                    ROTATIONS[idx % ROTATIONS.length]
                  } ${isPreview ? '' : 'cursor-pointer'}`}
                >
                  <WashiTape
                    colorClass={WASHI_COLORS[idx % WASHI_COLORS.length]}
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 -rotate-3 z-10"
                  />
                  <EditableImage index={idx} label={`Polaroid #${idx + 1}`}>
                    <div className="relative aspect-square overflow-hidden bg-stone-100">
                      <CroppedPhoto
                        src={photo.src}
                        alt={captionText || `Scrapbook Polaroid ${idx + 1}`}
                        crop={photo.crop}
                        className="w-full h-full object-cover"
                      />
                      {isPreview && photo.isSample && (
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-white/90 text-[9px] font-semibold uppercase tracking-wider text-stone-500 shadow-sm">
                          Slot {idx + 1}
                        </span>
                      )}
                    </div>
                  </EditableImage>
                  <figcaption className="font-handwritten text-lg sm:text-xl text-stone-700 text-center mt-2.5 sm:mt-3 leading-tight min-h-[1.5rem]">
                    {captionText}
                  </figcaption>
                </motion.figure>
              );
            })}
          </div>

          {isPreview && uploadedCount > 0 && uploadedCount < 6 && (
            <p className="text-center text-[11px] text-stone-600">
              {uploadedCount} of 6 Polaroid slots personalized · upload {6 - uploadedCount} more to replace the remaining sample frames.
            </p>
          )}
        </section>

        {/* Special Memories Sticky Notes */}
        {memories.length > 0 && (
          <section className="space-y-5">
            <div className="flex items-center justify-center gap-2 text-[#B85D43]">
              <Bookmark size={16} />
              <h2 className="font-handwritten text-3xl sm:text-4xl text-[#2C241E]">
                Special Memories I Keep Close
              </h2>
            </div>
            <EditableSection fieldKey="memories" label="Special Memories">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {memories.map((mem, idx) => (
                  <div
                    key={idx}
                    className={`relative p-5 pt-6 rounded-xl border shadow-sm transition duration-300 hover:shadow-md ${
                      STICKY_STYLES[idx % STICKY_STYLES.length]
                    }`}
                  >
                    <WashiTape
                      colorClass={WASHI_COLORS[idx % WASHI_COLORS.length]}
                      className="mx-auto -mt-8 mb-3"
                    />
                    <p className="font-handwritten text-2xl text-stone-800 leading-snug text-center">
                      “{mem}”
                    </p>
                  </div>
                ))}
              </div>
            </EditableSection>
          </section>
        )}

        {/* Personal Handwritten Notes & Final Scrapbook Page */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <div className="relative bg-white/95 rounded-2xl p-6 sm:p-8 border border-[#E5DAC7] shadow-sm space-y-3">
            <WashiTape colorClass="bg-rose-200/85" className="absolute -top-2 left-6 -rotate-3" />
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B85D43]">
                Personal Note
              </p>
              <Heart size={14} className="text-rose-400 fill-rose-200" />
            </div>
            <EditableText fieldKey="notes" label="Personal Note" as="p" multiline className="font-handwritten text-2xl text-stone-800 leading-relaxed whitespace-pre-line">
              {notes}
            </EditableText>
          </div>

          <div className="relative bg-[#2C241E] text-[#FAF6EE] rounded-2xl p-6 sm:p-8 shadow-md flex flex-col justify-between space-y-4">
            <Sparkles size={20} className="text-amber-300" />
            <EditableText fieldKey="finalMessage" label="Final Message" as="p" multiline className="font-serif text-xl sm:text-2xl leading-relaxed">{finalMessage}</EditableText>
            <p className="font-handwritten text-2xl text-amber-200">— Always, <EditableText fieldKey="senderName" label="Your Name" as="span">{senderName}</EditableText></p>
          </div>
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

export default MemoryScrapbookTemplate;
