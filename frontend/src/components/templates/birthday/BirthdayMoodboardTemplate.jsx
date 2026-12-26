import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, Coffee, PartyPopper, Mail } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';
import {
  resolveBirthdayMoodboardSlots,
  PhotoLightbox,
} from './birthdayShared';
import { STITCH_BIRTHDAY_PHOTOS } from '../../../lib/stitchBirthdayPhotos';

const ARCH_DEFAULTS = [
  { title: 'Golden Hour Coffee', sub: 'Our favorite Sunday ritual' },
  { title: 'Peony Season', sub: 'Little blooms for you' },
  { title: 'Make A Wish', sub: 'Here is to another year' },
  { title: 'Soft Afternoons', sub: 'Moments worth framing' },
  { title: 'Sweetest Laughs', sub: 'Always my favorite sound' },
  { title: 'Forever Keepsake', sub: 'Today belongs to you' },
];

const SPECIAL_CARDS = [
  {
    icon: Heart,
    tinted: true,
    title: 'Your Gentle Kindness',
    body: 'You always know how to make everyone around you feel heard, warm, and genuinely appreciated.',
  },
  {
    icon: Sparkles,
    tinted: false,
    title: 'Your Effortless Grace',
    body: 'From your handwritten notes to the way you romanticize everyday moments, you bring beauty everywhere.',
  },
  {
    icon: Coffee,
    tinted: false,
    title: 'Our Endless Laughs',
    body: 'No matter how much time passes, a single coffee date with you feels like coming home.',
  },
  {
    icon: PartyPopper,
    tinted: true,
    title: 'Your Bright Spirit',
    body: 'Thank you for being the most thoughtful, radiant person anyone could ever ask for.',
  },
];

const FLOATING_HEARTS = [
  { left: '12%', delay: 0, duration: 5.5, size: 16 },
  { left: '28%', delay: 1.2, duration: 6.2, size: 14 },
  { left: '46%', delay: 0.6, duration: 5.8, size: 18 },
  { left: '66%', delay: 2.0, duration: 6.5, size: 15 },
  { left: '82%', delay: 0.9, duration: 5.4, size: 17 },
  { left: '90%', delay: 2.6, duration: 6.0, size: 13 },
];

const CoquetteBowSvg = () => (
  <svg
    aria-hidden="true"
    fill="none"
    height="56"
    viewBox="0 0 88 56"
    width="88"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M44 26C35 10 14 4 8 16C2 28 24 34 44 26Z"
      fill="#ffdbd1"
      stroke="#c98a78"
      strokeWidth="1.5"
    />
    <path
      d="M44 26C53 10 74 4 80 16C86 28 64 34 44 26Z"
      fill="#ffdbd1"
      stroke="#c98a78"
      strokeWidth="1.5"
    />
    <path
      d="M44 27L30 52L39 47L44 27Z"
      fill="#fbb6a2"
      stroke="#c98a78"
      strokeWidth="1.5"
    />
    <path
      d="M44 27L58 52L49 47L44 27Z"
      fill="#fbb6a2"
      stroke="#c98a78"
      strokeWidth="1.5"
    />
    <circle cx="44" cy="26" fill="#c98a78" r="5" />
  </svg>
);

const BirthdayMoodboardTemplate = ({ content = {}, isPreview = false }) => {
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Harsh';
  const recipientName = content.recipientName || 'Clara';
  const heading = content.heading || 'Someone Special Has A Surprise';
  const subtitle =
    content.subtitle ||
    'Unwrap a little collection of memories, sweet notes, and wishes crafted just for you.';
  const message =
    content.message ||
    'On your birthday, I wanted to give you something you could keep forever—a quiet little space filled with the warmth you bring into my life every single day.\n\nMay this new chapter bring you slow mornings, unexpected joys, and every dream you have been whispering to the stars.';

  const rawSlots = resolveBirthdayMoodboardSlots(
    content.photos,
    6,
    isPreview,
    STITCH_BIRTHDAY_PHOTOS['birthday-moodboard']
  );
  const uploadedCount = rawSlots.filter((p) => !p.isSample).length;
  // Match Stitch Coquette Dream: clean 3-column arch grid by default, expands to 6 if user uploads >3
  const photos = uploadedCount > 3 ? rawSlots : rawSlots.slice(0, 3);

  const letterParagraphs = message
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      className="min-h-full w-full text-[#211a16] antialiased selection:bg-[#ffdbd1] selection:text-[#351005]"
      style={{
        backgroundColor: '#fff8f6',
        fontFamily: "'DM Sans', system-ui, sans-serif",
      }}
    >
      <main className="max-w-4xl mx-auto px-5 sm:px-8 py-6 sm:py-10 pb-20 space-y-14 sm:space-y-16">
        {/* 1. Opening Screen with Delicate Bow */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative pt-12 pb-14 sm:pt-14 sm:pb-16 text-center rounded-2xl overflow-hidden border border-[#d7c2bd]/40 px-6 sm:px-12"
          style={{
            background:
              'linear-gradient(to bottom, rgba(255,219,209,0.42), rgba(255,241,235,0.65), #fff8f6)',
          }}
        >
          <div className="flex justify-center mb-5 sm:mb-6">
            <CoquetteBowSvg />
          </div>
          <p className="text-[11px] sm:text-[12px] font-medium text-[#865141] uppercase tracking-[0.14em] mb-3">
            The Coquette Dream
          </p>
          <EditableText
            fieldKey="heading"
            label="Headline"
            as="h1"
            className="text-[36px] leading-[42px] sm:text-[54px] sm:leading-[62px] tracking-[-0.02em] font-normal text-[#211a16] mb-4"
            style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
          >
            {heading}
          </EditableText>
          <EditableText
            fieldKey="subtitle"
            label="Tagline"
            as="p"
            className="text-[16px] leading-[26px] sm:text-[18px] sm:leading-[28px] text-[#524440] max-w-xl mx-auto"
          >
            {subtitle}
          </EditableText>
        </motion.section>

        {/* 2. Birthday Greeting */}
        <section className="text-center py-4 sm:py-6 px-4">
          <div className="flex items-center justify-center gap-4 mb-6">
            <span className="h-px w-14 sm:w-16 bg-[#d7c2bd]" />
            <Sparkles size={18} className="text-[#c98a78]" />
            <span className="h-px w-14 sm:w-16 bg-[#d7c2bd]" />
          </div>
          <h2
            className="text-[30px] leading-[36px] sm:text-[42px] sm:leading-[50px] tracking-[-0.015em] font-normal text-[#211a16] mb-3"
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
          <p className="text-[15px] sm:text-[16px] leading-[26px] text-[#524440] max-w-lg mx-auto">
            Wishing you a year filled with soft mornings, handwritten letters, and every little thing that makes your heart smile.
          </p>
          <div className="flex items-center justify-center gap-4 mt-6">
            <span className="h-px w-14 sm:w-16 bg-[#d7c2bd]" />
            <Sparkles size={18} className="text-[#c98a78]" />
            <span className="h-px w-14 sm:w-16 bg-[#d7c2bd]" />
          </div>
        </section>

        {/* 3. Beautiful Moments (Arch-Topped Portrait Cards) */}
        <section className="space-y-8">
          <div className="text-center">
            <span className="text-[12px] font-medium text-[#865141] uppercase tracking-[0.12em]">
              Captured Keepsakes
            </span>
            <h3
              className="text-[28px] leading-[34px] sm:text-[34px] sm:leading-[40px] font-medium text-[#211a16] mt-1"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              Beautiful Moments
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {photos.map((photo, idx) => {
              const fallback = ARCH_DEFAULTS[idx % ARCH_DEFAULTS.length];
              const cardTitle = photo.caption || (photo.isSample ? fallback.title : `Moment ${idx + 1}`);
              const cardSub = photo.isSample ? fallback.sub : `Captured for ${recipientName}`;
              return (
                <motion.figure
                  key={photo.id || idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ delay: Math.min(idx * 0.08, 0.3) }}
                  onClick={() => !isPreview && setLightboxIdx(idx)}
                  className={`group bg-[#fff1eb] border border-[#d7c2bd]/50 rounded-2xl p-4 flex flex-col items-center text-center ${
                    isPreview ? '' : 'cursor-pointer'
                  }`}
                >
                  <EditableImage
                    photoIndex={idx}
                    photo={photo}
                    className="block w-full"
                    label={`Photo ${idx + 1}`}
                  >
                    <div className="relative w-full aspect-[3/4] rounded-t-full rounded-b-lg overflow-hidden border border-[#d7c2bd]/60 bg-[#faebe4]">
                      <CroppedPhoto
                        src={photo.src}
                        crop={photo.crop}
                        alt={cardTitle}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </EditableImage>
                  <figcaption className="mt-4">
                    <p
                      className="text-[21px] leading-[27px] font-medium text-[#211a16]"
                      style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                    >
                      {cardTitle}
                    </p>
                    <p className="mt-1 text-[13px] leading-[20px] text-[#524440]">
                      {cardSub}
                    </p>
                  </figcaption>
                </motion.figure>
              );
            })}
          </div>
        </section>

        {/* 4. Why You're So Special */}
        <section className="space-y-8">
          <div className="text-center">
            <span className="text-[12px] font-medium text-[#865141] uppercase tracking-[0.12em]">
              Little Things
            </span>
            <h3
              className="text-[28px] leading-[34px] sm:text-[34px] sm:leading-[40px] font-medium text-[#211a16] mt-1"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              Why You&apos;re So Special
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {SPECIAL_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={idx}
                  className={`${
                    card.tinted ? 'bg-[#ffdbd1]/30' : 'bg-[#fff1eb]'
                  } border border-[#d7c2bd]/60 rounded-2xl p-6 space-y-2`}
                >
                  <Icon size={20} className="text-[#865141]" />
                  <h4
                    className="text-[22px] leading-[28px] font-medium text-[#211a16]"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    {card.title}
                  </h4>
                  <p className="text-[14px] leading-[22px] text-[#524440]">
                    {card.body}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. A Sweet Birthday Letter (Scalloped Top Border) */}
        <section className="relative bg-[#fff1eb] border border-[#d7c2bd]/70 rounded-2xl overflow-hidden">
          <div
            aria-hidden="true"
            className="h-3 w-full bg-[#ffdbd1]/50"
            style={{
              backgroundImage:
                'radial-gradient(circle at 12px 0, transparent 8px, #fff1eb 9px)',
              backgroundSize: '24px 12px',
              backgroundRepeat: 'repeat-x',
            }}
          />
          <div className="p-7 sm:p-12 space-y-6">
            <div className="flex items-center justify-between border-b border-[#d7c2bd]/50 pb-4">
              <h3
                className="text-[26px] sm:text-[30px] leading-[34px] font-medium text-[#211a16]"
                style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
              >
                A Sweet Birthday Letter
              </h3>
              <Mail size={22} className="text-[#c98a78]" />
            </div>

            <div className="text-[16px] sm:text-[18px] leading-[28px] text-[#211a16] space-y-4">
              <p>Dearest {recipientName},</p>
              <EditableText
                fieldKey="message"
                label="Personal Message"
                as="div"
                multiline
                className="space-y-4 text-[#524440]"
              >
                {letterParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </EditableText>
              <p
                className="text-[22px] leading-[28px] text-[#865141] pt-2"
                style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
              >
                With all my love,
                <br />
                <EditableText
                  fieldKey="senderName"
                  label="Your Name"
                  as="span"
                >
                  {senderName}
                </EditableText>
              </p>
            </div>
          </div>
        </section>

        {/* 6. Final Screen with Floating Hearts */}
        <section
          className="relative py-16 sm:py-20 px-6 text-center rounded-2xl overflow-hidden border border-[#d7c2bd]/40"
          style={{
            background:
              'linear-gradient(to top, rgba(255,219,209,0.45), rgba(255,241,235,0.55), #fff8f6)',
          }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none overflow-hidden"
          >
            {FLOATING_HEARTS.map((h, i) => (
              <motion.div
                key={i}
                className="absolute bottom-2 text-[#c98a78]/65"
                style={{ left: h.left }}
                animate={{
                  y: [0, -180],
                  opacity: [0, 0.75, 0.4, 0],
                  scale: [0.85, 1.15],
                }}
                transition={{
                  duration: h.duration,
                  delay: h.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <Heart size={h.size} className="fill-[#fbb6a2]" />
              </motion.div>
            ))}
          </div>

          <div className="relative z-10 max-w-lg mx-auto space-y-4">
            <Heart size={30} className="text-[#865141] fill-[#865141] mx-auto" />
            <h2
              className="text-[30px] leading-[36px] sm:text-[42px] sm:leading-[50px] tracking-[-0.015em] font-normal text-[#211a16]"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              Forever &amp; Always, Happy Birthday
            </h2>
            <p className="text-[14px] sm:text-[16px] text-[#524440]">
              Made with love for {recipientName} on Keepsake
            </p>
          </div>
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

export default BirthdayMoodboardTemplate;
