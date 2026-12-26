import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Star, Mail, ChevronDown } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';
import {
  resolveBirthdayMoodboardSlots,
  PhotoLightbox,
} from './birthdayShared';
import { STITCH_BIRTHDAY_PHOTOS } from '../../../lib/stitchBirthdayPhotos';

const POLAROID_TILTS = [
  'sm:-rotate-2 sm:hover:rotate-0',
  'sm:rotate-2 sm:hover:rotate-0 sm:mt-8',
  'sm:rotate-1 sm:hover:rotate-0',
  'sm:-rotate-1 sm:hover:rotate-0 sm:mt-8',
  'sm:-rotate-2 sm:hover:rotate-0',
  'sm:rotate-1 sm:hover:rotate-0 sm:mt-8',
];

const TAPE_TILTS = [
  'rotate-2',
  '-rotate-3',
  '-rotate-1',
  'rotate-3',
  '-rotate-2',
  'rotate-1',
];

const DEFAULT_CAPTIONS = [
  'Slow Sunday coffee & endless laughs',
  'Golden hour drives with no destination',
  'Midnight wishes & candlelight',
  'Just us, being completely ourselves',
  'Moments we still smile about',
  'Keeping this day forever',
];

const DEFAULT_NOTES = [
  {
    title: 'Your effortless warmth',
    body: 'You have a way of making every room feel softer, kinder, and immediately like home just by walking in.',
  },
  {
    title: 'The way you listen',
    body: 'Whether it is a 2 AM ramble or a quiet coffee chat, you always remember the smallest details.',
  },
  {
    title: 'Your contagious laugh',
    body: 'Even on the heaviest days, one look at you laughing turns everything around in seconds.',
  },
  {
    title: 'Your quiet strength',
    body: 'You handle life with so much grace, patience, and heart—I admire you more every single year.',
  },
];

const WashiTapeStrip = ({ className = '', widthClass = 'w-24' }) => (
  <div
    aria-hidden="true"
    className={`h-6 ${widthClass} rounded-[2px] pointer-events-none ${className}`}
    style={{
      backgroundColor: 'rgba(251, 182, 162, 0.45)',
      backdropFilter: 'blur(2px)',
      boxShadow: '0 1px 2px rgba(33, 26, 22, 0.06)',
    }}
  />
);

const MemoryScrapbookTemplate = ({ content = {}, isPreview = false }) => {
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Aarav';
  const recipientName = content.recipientName || 'Ananya';
  const heading = content.heading || 'A Little Surprise For You';
  const subtitle =
    content.subtitle ||
    'A quiet collection of our favourite moments, little notes, and everything that makes you so deeply loved.';

  // Show 4 polaroid slots by default (or up to what the user uploaded)
  const rawSlots = resolveBirthdayMoodboardSlots(
    content.photos,
    6,
    isPreview,
    STITCH_BIRTHDAY_PHOTOS['birthday-scrapbook']
  );
  const uploadedCount = rawSlots.filter((p) => !p.isSample).length;
  const photos = uploadedCount > 4 ? rawSlots : rawSlots.slice(0, 4);

  const customMemories =
    Array.isArray(content.memories) && content.memories.filter(Boolean).length > 0
      ? content.memories.filter(Boolean)
      : null;

  const noteItems = customMemories
    ? customMemories.slice(0, 4).map((mem, idx) => ({
        title: `Memory ${String(idx + 1).padStart(2, '0')}`,
        body: mem,
      }))
    : DEFAULT_NOTES;

  const letterText =
    content.notes ||
    'Happy Birthday! I wanted to make something small and lasting to remind you how much you mean to me. Looking back at all our photos and inside jokes, I am endlessly grateful that our paths crossed.\n\nMay this new year bring you slow mornings, exciting adventures, and every bit of happiness you so generously give to everyone around you.';

  const finalMessage =
    content.finalMessage || 'Happy Birthday, Forever Special.';

  const letterParagraphs = letterText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      className="min-h-full w-full text-[#211a16] antialiased selection:bg-[#ffdbd1] selection:text-[#351005]"
      style={{
        backgroundColor: '#fff8f6',
        backgroundImage:
          'radial-gradient(rgba(134, 81, 65, 0.055) 1px, transparent 0)',
        backgroundSize: '24px 24px',
        fontFamily: "'DM Sans', system-ui, sans-serif",
      }}
    >
      <main className="max-w-5xl mx-auto px-5 sm:px-8 pb-20 sm:pb-24">
        {/* 1. Opening Screen */}
        <section className="min-h-[72vh] sm:min-h-[78vh] flex flex-col items-center justify-center text-center py-12 sm:py-16 relative">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="relative bg-[#fff1eb] border border-[#d7c2bd]/60 rounded-xl px-6 sm:px-16 py-12 sm:py-14 max-w-2xl w-full shadow-[0_10px_30px_rgba(33,26,22,0.04)]"
          >
            <WashiTapeStrip
              widthClass="w-28"
              className="absolute -top-3 left-1/2 -translate-x-1/2 -rotate-2"
            />
            <div className="flex items-center justify-center gap-2 text-[#865141] mb-5">
              <Heart size={16} className="fill-[#865141]" />
              <Star size={16} className="fill-[#865141]" />
              <Heart size={16} className="fill-[#865141]" />
            </div>
            <p className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.14em] text-[#6a5b54] mb-4">
              A Keepsake Digital Gift
            </p>
            <EditableText
              fieldKey="heading"
              label="Scrapbook Cover Heading"
              as="h1"
              className="text-[36px] leading-[42px] sm:text-[54px] sm:leading-[62px] tracking-[-0.02em] font-normal text-[#211a16] mb-5"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              {heading}
            </EditableText>
            <EditableText
              fieldKey="subtitle"
              label="Cover Subtitle"
              as="p"
              className="text-[16px] leading-[26px] sm:text-[18px] sm:leading-[28px] text-[#524440] max-w-md mx-auto"
            >
              {subtitle}
            </EditableText>
          </motion.div>

          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="mt-10 sm:mt-12 inline-flex flex-col items-center gap-1 text-[#6a5b54]"
          >
            <span className="text-[12px] font-medium tracking-[0.06em]">
              Scroll to unwrap
            </span>
            <ChevronDown size={18} />
          </motion.div>
        </section>

        {/* 2. Main Birthday Greeting */}
        <section
          id="birthday-greeting"
          className="py-14 sm:py-22 text-center border-t border-[#d7c2bd]/40"
        >
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#ffdbd1] text-[#351005] text-[12px] font-medium tracking-[0.05em] mb-6">
            Chapter One &bull; Today Is Yours
          </span>
          <h2
            className="text-[32px] leading-[38px] sm:text-[52px] sm:leading-[60px] tracking-[-0.02em] font-normal text-[#211a16] mb-4"
            style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
          >
            Happy Birthday,{' '}
            <EditableText
              fieldKey="recipientName"
              label="Recipient Name"
              as="span"
              className="italic text-[#865141]"
            >
              {recipientName}
            </EditableText>
          </h2>
          <p className="text-[16px] leading-[26px] sm:text-[18px] sm:leading-[28px] text-[#524440] max-w-xl mx-auto">
            Collected and taped together with love by{' '}
            <EditableText
              fieldKey="senderName"
              label="Sender Name"
              as="span"
              className="font-medium text-[#211a16]"
            >
              {senderName}
            </EditableText>{' '}
            — filled with the moments worth keeping forever.
          </p>
        </section>

        {/* 3. Our Favourite Memories (Polaroid Collage) */}
        <section className="py-14 sm:py-20 border-t border-[#d7c2bd]/40">
          <div className="text-center mb-12 sm:mb-14">
            <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#6a5b54] mb-2">
              Scrapbook Collage
            </p>
            <h3
              className="text-[30px] leading-[36px] sm:text-[40px] sm:leading-[48px] tracking-[-0.015em] font-normal text-[#211a16]"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              Our Favourite Memories
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 sm:gap-12 max-w-4xl mx-auto">
            {photos.map((photo, idx) => {
              const captionText =
                photo.caption ||
                (photo.isSample
                  ? DEFAULT_CAPTIONS[idx % DEFAULT_CAPTIONS.length]
                  : `Memory #${idx + 1}`);
              return (
                <motion.figure
                  key={photo.id || idx}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ delay: Math.min(idx * 0.07, 0.25) }}
                  onClick={() => !isPreview && setLightboxIdx(idx)}
                  className={`relative bg-white p-3.5 sm:p-4 pb-7 sm:pb-8 border border-[#d7c2bd]/70 rounded-[3px] shadow-[0_6px_22px_rgba(33,26,22,0.06)] transition-transform duration-300 ${
                    POLAROID_TILTS[idx % POLAROID_TILTS.length]
                  } ${isPreview ? '' : 'cursor-pointer'}`}
                >
                  <WashiTapeStrip
                    widthClass="w-24"
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 z-10 ${
                      TAPE_TILTS[idx % TAPE_TILTS.length]
                    }`}
                  />
                  <EditableImage
                    photoIndex={idx}
                    photo={photo}
                    className="block w-full"
                    label={`Memory ${idx + 1}`}
                  >
                    <div className="relative aspect-[4/3] bg-[#faebe4] overflow-hidden">
                      <CroppedPhoto
                        src={photo.src}
                        crop={photo.crop}
                        alt={captionText}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </EditableImage>
                  <figcaption
                    className="mt-4 sm:mt-5 text-[20px] sm:text-[22px] leading-[28px] italic text-[#211a16] text-center"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    {captionText}
                  </figcaption>
                </motion.figure>
              );
            })}
          </div>
        </section>

        {/* 4. Things I Love About You (01-04 Editorial Cards) */}
        <section className="py-14 sm:py-20 border-t border-[#d7c2bd]/40">
          <div className="text-center mb-10 sm:mb-12">
            <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#6a5b54] mb-2">
              Little Notes
            </p>
            <h3
              className="text-[30px] leading-[36px] sm:text-[40px] sm:leading-[48px] tracking-[-0.015em] font-normal text-[#211a16]"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              Things I Love About You
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 max-w-4xl mx-auto">
            {noteItems.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-[#fff1eb] border border-[#d7c2bd]/60 rounded-xl p-6 sm:p-8"
              >
                <span
                  className="text-[28px] leading-[34px] italic text-[#865141] block mb-2"
                  style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                >
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <h4
                  className="text-[22px] leading-[28px] font-medium text-[#211a16] mb-2"
                  style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                >
                  {item.title}
                </h4>
                <p className="text-[15px] sm:text-[16px] leading-[25px] text-[#524440]">
                  {item.body}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 5. A Birthday Letter (Lined-Paper Card) */}
        <section className="py-14 sm:py-20 border-t border-[#d7c2bd]/40">
          <div className="max-w-3xl mx-auto bg-white border border-[#d7c2bd]/70 rounded-xl p-7 sm:p-14 relative shadow-[0_8px_28px_rgba(33,26,22,0.04)]">
            <WashiTapeStrip
              widthClass="w-32"
              className="absolute -top-3 left-1/2 -translate-x-1/2 rotate-1"
            />
            <div className="text-center mb-8">
              <Mail size={22} className="text-[#865141] mx-auto mb-2" />
              <h3
                className="text-[30px] leading-[36px] sm:text-[40px] sm:leading-[48px] tracking-[-0.015em] font-normal text-[#211a16]"
                style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
              >
                A Birthday Letter
              </h3>
            </div>

            <div
              className="pt-1 pb-4"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, transparent, transparent 31px, rgba(132, 115, 111, 0.16) 31px, rgba(132, 115, 111, 0.16) 32px)',
                lineHeight: '32px',
              }}
            >
              <p
                className="text-[22px] italic text-[#211a16] mb-6"
                style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
              >
                Dearest {recipientName},
              </p>
              <EditableText
                fieldKey="notes"
                label="Personal Letter"
                as="div"
                multiline
                className="text-[16px] sm:text-[18px] leading-[32px] text-[#524440] space-y-6"
              >
                {letterParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </EditableText>
              <p
                className="text-[22px] italic text-[#865141] mt-8 text-right"
                style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
              >
                With all my love, {senderName}.
              </p>
            </div>
          </div>
        </section>

        {/* 6. Final Screen */}
        <section className="py-16 sm:py-24 text-center border-t border-[#d7c2bd]/40">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#c98a78] text-[#502518] mb-6 shadow-sm">
            <Heart size={28} className="fill-[#502518]" />
          </div>
          <EditableText
            fieldKey="finalMessage"
            label="Final Message"
            as="h2"
            className="text-[34px] leading-[40px] sm:text-[52px] sm:leading-[60px] tracking-[-0.02em] font-normal text-[#211a16] mb-4 max-w-2xl mx-auto"
            style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
          >
            {finalMessage}
          </EditableText>
          <p className="text-[14px] sm:text-[16px] text-[#6a5b54]">
            Crafted with love on Keepsake &bull; Birthday Edition
          </p>
        </section>
      </main>

      {!isPreview && lightboxIdx !== null && (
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
