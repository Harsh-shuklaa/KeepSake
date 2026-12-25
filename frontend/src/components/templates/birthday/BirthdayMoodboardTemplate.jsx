import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Sparkles, Pin, Heart, Cake } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';
import {
  resolveBirthdayMoodboardSlots,
  WashiTape,
  DoodleStar,
  StickerHeart,
  PhotoLightbox,
} from './birthdayShared';

// Explicit 6-slot Pinterest-inspired asymmetric collage layout metadata
const MOODBOARD_SLOTS = [
  {
    aspect: 'aspect-[3/4]',
    tilt: '-rotate-2 hover:rotate-0',
    tapeColor: 'bg-rose-200/85',
    decoration: 'tape',
    spanClass: 'col-span-1 sm:col-span-4',
    defaultCaption: 'Golden hour stillness',
  },
  {
    aspect: 'aspect-square',
    tilt: 'rotate-1 hover:rotate-0',
    tapeColor: 'bg-amber-200/85',
    decoration: 'pin',
    spanClass: 'col-span-1 sm:col-span-4 sm:mt-6',
    defaultCaption: 'Morning light & blooms',
  },
  {
    aspect: 'aspect-[4/5]',
    tilt: '-rotate-1 hover:rotate-0',
    tapeColor: 'bg-sky-200/80',
    decoration: 'tape',
    spanClass: 'col-span-1 sm:col-span-4',
    defaultCaption: 'Coastal dusk together',
  },
  {
    aspect: 'aspect-[4/3]',
    tilt: 'rotate-2 hover:rotate-0',
    tapeColor: 'bg-emerald-200/80',
    decoration: 'pin',
    spanClass: 'col-span-1 sm:col-span-5',
    defaultCaption: 'Pressed wildflowers',
  },
  {
    aspect: 'aspect-square',
    tilt: '-rotate-2 hover:rotate-0',
    tapeColor: 'bg-violet-200/80',
    decoration: 'tape',
    spanClass: 'col-span-1 sm:col-span-3 sm:-mt-4',
    defaultCaption: 'Midnight cinema frame',
  },
  {
    aspect: 'aspect-[4/3]',
    tilt: 'rotate-1 hover:rotate-0',
    tapeColor: 'bg-rose-200/80',
    decoration: 'tape',
    spanClass: 'col-span-1 sm:col-span-4 sm:mt-2',
    defaultCaption: 'Soft pastel afternoon',
  },
];

const BirthdayMoodboardTemplate = ({ content = {}, isPreview = false }) => {
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Harsh';
  const recipientName = content.recipientName || 'Mallika';
  const heading = content.heading || `Happy Birthday, ${recipientName}`;
  const subtitle =
    content.subtitle ||
    'Six little snapshots of why you make every day brighter.';
  const message =
    content.message ||
    'A curated board of your brightest smiles, golden afternoons, and all the little moments that make you unforgettable.';
  const birthdayDate = content.birthdayDate || '';

  // Keep all 6 visual slots visible in preview/live-editor so the collage never collapses
  // while the user uploads photos one by one.
  const photos = resolveBirthdayMoodboardSlots(content.photos, 6, isPreview);

  const formattedDate = birthdayDate
    ? (() => {
        const parsed = new Date(`${birthdayDate}T00:00:00`);
        if (Number.isNaN(parsed.getTime())) return birthdayDate;
        return parsed.toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        });
      })()
    : '';

  const uploadedCount = photos.filter((p) => !p.isSample).length;

  return (
    <div
      className="min-h-full w-full paper-grid-bg text-[#24211F] relative overflow-hidden"
      style={{ backgroundColor: '#FAF7F2' }}
    >
      {/* Soft pastel ambient washes */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#F7D7DC]/55 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-[#F4DFC8]/55 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 left-1/4 w-72 h-72 rounded-full bg-[#E6E0F8]/50 blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10 sm:space-y-12">
        {/* Top Pinboard Header */}
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative text-center space-y-3"
        >
          {/* Floating corner stickers */}
          <div className="hidden sm:flex items-center gap-1.5 absolute -top-1 left-2 -rotate-6 bg-white/95 border border-rose-200 shadow-sm rounded-full px-3 py-1 text-[11px] font-handwritten text-base text-[#C85A72]">
            <Cake size={13} /> make a wish!
          </div>
          <div className="hidden sm:flex items-center gap-1 absolute top-2 right-4 rotate-6 bg-[#FFF8DB] border border-amber-200 shadow-sm rounded-lg px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-800">
            <Heart size={11} className="fill-rose-400 text-rose-400" /> moodboard
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-stone-200 shadow-sm text-[11px] font-semibold tracking-widest uppercase text-[#C85A72]">
            <Sparkles size={12} />
            <span>Birthday Moodboard · For {recipientName}</span>
          </div>

          <EditableText fieldKey="heading" label="Main Heading" as="h1" className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#24211F] leading-tight">
            {heading}
          </EditableText>

          {subtitle && (
            <EditableText fieldKey="subtitle" label="Subtitle" as="p" className="font-handwritten text-xl sm:text-2xl text-stone-600 max-w-xl mx-auto leading-snug">
              {subtitle}
            </EditableText>
          )}

          {formattedDate && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FCECEE] border border-[#F5D3D9] text-[#B84A62] text-xs font-medium">
              <Calendar size={13} />
              <span>{formattedDate}</span>
            </div>
          )}
        </motion.header>

        {/* 6-Photo Asymmetric Pinterest Moodboard Collage */}
        <section className="relative">
          <DoodleStar className="hidden sm:block absolute -top-6 -left-3 text-[#E06D7A]/65 z-20" />
          <DoodleStar className="hidden sm:block absolute top-1/2 -right-4 text-amber-400/80 z-20 scale-75" />
          <StickerHeart className="hidden sm:flex absolute -bottom-4 -right-2 rotate-12 z-20" />

          <div className="grid grid-cols-2 sm:grid-cols-12 gap-4 sm:gap-5 items-start">
            {photos.map((photo, idx) => {
              const slot = MOODBOARD_SLOTS[idx % MOODBOARD_SLOTS.length];
              const captionText = photo.caption || (photo.isSample ? slot.defaultCaption : '');

              return (
                <motion.figure
                  key={photo.id || idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.06, 0.36) }}
                  onClick={() => !isPreview && setLightboxIdx(idx)}
                  className={`${slot.spanClass} ${slot.tilt} relative group bg-white p-2.5 pb-4 rounded-2xl shadow-[0_6px_24px_rgba(36,33,31,0.07)] border border-stone-200/85 transition duration-300 hover:shadow-xl hover:-translate-y-1 hover:z-20 ${
                    isPreview ? '' : 'cursor-pointer'
                  }`}
                >
                  {slot.decoration === 'tape' ? (
                    <WashiTape
                      colorClass={slot.tapeColor}
                      className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 -rotate-2"
                    />
                  ) : (
                    <div className="absolute -top-2.5 right-4 z-10 w-6 h-6 rounded-full bg-[#E06D7A] text-white flex items-center justify-center shadow-md border-2 border-white">
                      <Pin size={11} />
                    </div>
                  )}

                  <EditableImage index={idx} label={`Moodboard Photo #${idx + 1}`}>
                    <div className={`${slot.aspect} relative rounded-xl overflow-hidden bg-stone-100`}>
                      <CroppedPhoto
                        src={photo.src}
                        alt={captionText || `Birthday memory ${idx + 1}`}
                        crop={photo.crop}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      {isPreview && photo.isSample && (
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-white/90 text-[9px] font-semibold uppercase tracking-wider text-stone-500 shadow-sm">
                          Slot {idx + 1}
                        </span>
                      )}
                    </div>
                  </EditableImage>

                  {captionText && (
                    <figcaption className="mt-2.5 px-1 font-handwritten text-lg sm:text-xl text-stone-700 leading-tight text-center">
                      {captionText}
                    </figcaption>
                  )}
                </motion.figure>
              );
            })}
          </div>

          {isPreview && uploadedCount > 0 && uploadedCount < 6 && (
            <p className="text-center text-[11px] text-stone-500 mt-5">
              {uploadedCount} of 6 moodboard slots personalized · upload {6 - uploadedCount} more to replace the remaining sample frames.
            </p>
          )}
        </section>

        {/* Handwritten Note Card */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="relative max-w-2xl mx-auto bg-white/95 rounded-3xl p-6 sm:p-10 border border-stone-200/85 shadow-[0_10px_35px_rgba(36,33,31,0.06)] text-center space-y-4"
        >
          <WashiTape colorClass="bg-amber-200/85" className="mx-auto -mt-10 sm:-mt-12 mb-2 rotate-1" />
          <p className="font-handwritten text-2xl sm:text-3xl text-[#C85A72]">A note for you</p>
          <EditableText fieldKey="message" label="Personal Note" as="p" multiline className="text-sm sm:text-base text-stone-700 leading-relaxed whitespace-pre-line">
            {message}
          </EditableText>
          <div className="pt-3 flex items-center justify-center gap-2 text-[#C85A72]/70">
            <span className="h-px w-8 bg-rose-200" />
            <Heart size={12} className="fill-rose-300 text-rose-300" />
            <span className="h-px w-8 bg-rose-200" />
          </div>
          <p className="font-handwritten text-2xl sm:text-3xl text-[#24211F]">
            With love, <EditableText fieldKey="senderName" label="Your Name" as="span">{senderName}</EditableText>
          </p>
        </motion.section>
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

export default BirthdayMoodboardTemplate;
