import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Heart, PenTool, Star, Coffee, Sun, Music } from 'lucide-react';
import confetti from 'canvas-confetti';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';
import { resolveBirthdayMoodboardSlots, PhotoLightbox } from './birthdayShared';
import { STITCH_BIRTHDAY_PHOTOS } from '../../../lib/stitchBirthdayPhotos';
import { VoiceMessageCard, VideoMessageCard } from './SignatureMediaBlock';

const TIMELINE_CHAPTERS = [
  { chapter: 'I', year: 'Beginning', title: 'The First Conversation', body: 'Where a simple hello quietly turned into hours of effortless laughter.' },
  { chapter: 'II', year: 'Golden Days', title: 'Unplanned Adventures', body: 'Late-night drives, shared playlists, and chasing every sunset together.' },
  { chapter: 'III', year: 'Inside Jokes', title: 'Our Own Language', body: 'Stories that make no sense to anyone else and make us laugh every time.' },
  { chapter: 'IV', year: 'Quiet Strength', title: 'Showing Up Always', body: 'Through every high and every storm, knowing you are always in my corner.' },
  { chapter: 'V', year: 'Today', title: 'Celebrating You', body: 'Honoring the luminous person you are and every chapter still ahead.' },
];

const ADORE_LIST = [
  { icon: Sparkles, title: 'Timeless Poise', body: 'You bring calm, elegance, and quiet confidence everywhere you go.' },
  { icon: Heart, title: 'Generous Soul', body: 'You love sincerely and show up for the people who matter most.' },
  { icon: Star, title: 'Brilliant Mind', body: 'Your curiosity and creativity turn simple ideas into magic.' },
  { icon: Coffee, title: 'Warm Presence', body: 'Even a quiet cup of coffee beside you feels like home.' },
  { icon: Sun, title: 'Golden Light', body: 'You carry sunshine into rooms long before anyone notices.' },
  { icon: Music, title: 'Unforgettable Spirit', body: 'A rare melody the world is infinitely lucky to hear.' },
];

const TheDreamGalleryTemplate = ({ content = {}, isPreview = false }) => {
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [letterOpen, setLetterOpen] = useState(isPreview);

  const senderName = content.senderName || 'Kabir';
  const recipientName = content.recipientName || 'Aarohi';
  const heading = content.heading || 'Fifteen Frames of Us';
  const message =
    content.message ||
    'If I could frame a single feeling and hand it to you today, it would be the quiet comfort of knowing you are in my life. Thank you for turning ordinary days into gallery-worthy memories.\n\nMay this new year bring you champagne mornings, golden horizons, and every dream you have been patiently building.';
  const finalGreeting = content.finalGreeting || 'To Every Chapter Still Unwritten.';

  const photos = resolveBirthdayMoodboardSlots(
    content.photos,
    15,
    isPreview,
    STITCH_BIRTHDAY_PHOTOS['birthday-dream-gallery']
  );

  const heroBgPhoto = STITCH_BIRTHDAY_PHOTOS['birthday-dream-gallery'][0]?.src || photos[0]?.src;
  const editorialPhoto = STITCH_BIRTHDAY_PHOTOS['birthday-dream-gallery'][1]?.src || photos[1]?.src;

  const letterParagraphs = message
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const fireGoldConfetti = () => {
    try {
      confetti({
        particleCount: 120,
        spread: 85,
        origin: { y: 0.6 },
        colors: ['#c9a96e', '#e4cb98', '#865141', '#fff8f6', '#372f2a'],
      });
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="min-h-full w-full text-[#211a16] antialiased selection:bg-[#f2dfd5]"
      style={{
        backgroundColor: '#fff8f6',
        fontFamily: "'DM Sans', system-ui, sans-serif",
      }}
    >
      {/* 1. CINEMATIC INTRODUCTION — Full-Bleed Editorial Background Photo */}
      <section className="relative min-h-[82vh] sm:min-h-[92vh] w-full flex items-center justify-center overflow-hidden bg-[#fff1eb]">
        {heroBgPhoto && (
          <div className="absolute inset-0">
            <img
              src={heroBgPhoto}
              alt={`${recipientName} cinematic opening`}
              className="w-full h-full object-cover object-center opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#fff8f6]/55 via-[#fff8f6]/35 to-[#fff8f6]" />
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-4xl w-full mx-auto px-5 sm:px-8 py-14 text-center"
        >
          <div className="border border-[#c9a96e]/45 bg-[#fff8f6]/78 backdrop-blur-sm px-6 sm:px-16 py-12 sm:py-20 shadow-[0_20px_60px_rgba(33,26,22,0.08)]">
            <p className="text-[11px] sm:text-[12px] font-medium text-[#865141] tracking-[0.22em] uppercase mb-5">
              KEEPSAKE &middot; THE DREAM GALLERY
            </p>
            <h1
              className="text-[52px] leading-[58px] sm:text-[84px] sm:leading-[90px] font-medium tracking-[-0.02em] text-[#211a16] mb-4"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              <EditableText fieldKey="recipientName" label="Recipient Name" as="span">
                {recipientName}
              </EditableText>
            </h1>
            <p
              className="text-[20px] sm:text-[24px] italic text-[#6a5b54] mb-9"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              A Day As Special As You
            </p>
            <a
              href="#dream-chapter-one"
              className="inline-flex items-center gap-3 px-7 sm:px-8 py-3.5 bg-[#231914] text-[#fff8f6] text-[14px] font-medium tracking-[0.02em] hover:bg-[#6a5b54] transition"
            >
              <span>Enter Your Birthday World</span>
              <span>&darr;</span>
            </a>
          </div>
        </motion.div>
      </section>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 space-y-20 sm:space-y-28">
        {/* 2. LUXURY BIRTHDAY HERO — Editorial 2-Column Split */}
        <section id="dream-chapter-one" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block text-[11px] font-medium uppercase tracking-[0.14em] px-3 py-1 bg-[#f0dcd2] text-[#231914]">
              CHAPTER I &middot; CELEBRATION
            </span>
            <h2
              className="text-[40px] leading-[46px] sm:text-[58px] sm:leading-[64px] font-normal text-[#211a16]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Happy Birthday,
              <br />
              <span className="italic text-[#865141]">Dearest {recipientName}</span>
            </h2>
            <p className="text-[16px] sm:text-[18px] leading-[28px] text-[#524440]">
              Today is a quiet, golden pause in time—a curated gallery of every sunlit afternoon, shared laugh, and unspoken wish gathered by{' '}
              <EditableText fieldKey="senderName" label="Sender Name" as="span" className="text-[#211a16] font-medium">
                {senderName}
              </EditableText>
              . May this year bring you the same warmth and grace you bring into every room.
            </p>
            <blockquote
              className="border-l-2 border-[#c9a96e] pl-5 py-1 italic text-[21px] sm:text-[23px] leading-[30px] text-[#211a16]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              &ldquo;Some people make the world feel softer just by being in it.&rdquo;
            </blockquote>
          </div>

          <div className="lg:col-span-6">
            <div className="relative p-4 sm:p-5 bg-[#fff1eb] border border-[#c9a96e]/35 shadow-[0_14px_40px_rgba(33,26,22,0.06)]">
              <img
                src={editorialPhoto}
                alt="Editorial Birthday Composition"
                className="w-full h-[360px] sm:h-[480px] object-cover"
              />
              <div className="mt-4 flex justify-between items-center pt-2.5 border-t border-[#c9a96e]/25 text-[11px] uppercase tracking-[0.12em]">
                <span className="text-[#524440]">EDITION NO. 01 &middot; KEEPSAKE JOURNAL</span>
                <span className="text-[#865141] font-medium">SIGNATURE</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. PREMIUM 15-PHOTO MASONRY GALLERY */}
        <section className="space-y-10">
          <div className="text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#a07f47]">
              Exhibition &bull; 15 Works
            </span>
            <EditableText
              fieldKey="heading"
              label="Gallery Headline"
              as="h2"
              className="text-[34px] leading-[40px] sm:text-[46px] sm:leading-[52px] font-normal text-[#211a16] mt-2"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              {heading}
            </EditableText>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {photos.slice(0, 15).map((photo, idx) => {
              const caption = photo.caption || (photo.isSample ? `Frame ${String(idx + 1).padStart(2, '0')}` : '');
              const aspect = idx % 2 === 0 ? 'aspect-[3/4]' : 'aspect-square';
              return (
                <motion.figure
                  key={photo.id || idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  onClick={() => !isPreview && setLightboxIdx(idx)}
                  className={`group bg-white border border-[#c9a96e]/35 p-2.5 pb-4 rounded-sm ${
                    isPreview ? '' : 'cursor-pointer'
                  }`}
                >
                  <EditableImage photoIndex={idx} photo={photo} className="block w-full" label={`Frame ${idx + 1}`}>
                    <div className={`${aspect} overflow-hidden bg-[#faebe4]`}>
                      <CroppedPhoto
                        src={photo.src}
                        crop={photo.crop}
                        alt={caption || `Frame ${idx + 1}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </EditableImage>
                  <figcaption className="mt-2.5 flex items-center justify-between text-[11px] uppercase tracking-[0.08em] text-[#6a5b54]">
                    <span className="truncate">{caption || `No. ${String(idx + 1).padStart(2, '0')}`}</span>
                    <span className="text-[#c9a96e] shrink-0">{String(idx + 1).padStart(2, '0')}</span>
                  </figcaption>
                </motion.figure>
              );
            })}
          </div>
        </section>

        {/* 4. FIVE CHAPTERS IN TIME (Timeline) */}
        <section className="max-w-4xl mx-auto bg-[#fff1eb] border border-[#c9a96e]/35 rounded-2xl p-7 sm:p-12 space-y-10">
          <div className="text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#a07f47]">
              Our Story
            </span>
            <h2
              className="text-[34px] leading-[40px] sm:text-[44px] sm:leading-[50px] font-normal text-[#211a16] mt-2"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Five Chapters in Time
            </h2>
          </div>

          <div className="space-y-6">
            {TIMELINE_CHAPTERS.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row gap-2 sm:gap-8 border-l-2 border-[#c9a96e]/70 pl-5 py-1"
              >
                <div className="sm:w-32 shrink-0">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#a07f47] block">
                    Chapter {item.chapter}
                  </span>
                  <span className="text-[13px] text-[#6a5b54]">{item.year}</span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-[23px] leading-[28px] text-[#211a16]" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#524440]">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. SIX THINGS I ADORE ABOUT YOU */}
        <section className="space-y-10">
          <div className="text-center">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#a07f47]">
              Curated Notes
            </span>
            <h2
              className="text-[34px] leading-[40px] sm:text-[44px] sm:leading-[50px] font-normal text-[#211a16] mt-2"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Six Things I Love About You
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ADORE_LIST.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="bg-white border border-[#c9a96e]/35 rounded-xl p-6 space-y-2">
                  <Icon size={20} className="text-[#a07f47]" />
                  <h3 className="text-[23px] text-[#211a16]" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-[22px] text-[#524440]">{item.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6 & 7. VIDEO & VOICE MESSAGES */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <VideoMessageCard
            url={content.videoUrl || ''}
            fieldKey="videoUrl"
            title="A Video Message"
            subtitle="A cinematic clip recorded just for you."
            accentColor="#865141"
            surfaceColor="#fff1eb"
            borderColor="#c9a96e"
            textColor="#211a16"
            isPreview={isPreview}
          />
          <VoiceMessageCard
            url={content.voiceUrl || ''}
            fieldKey="voiceUrl"
            title="A Voice From My Heart"
            subtitle="Listen closely when you have a quiet moment."
            accentColor="#865141"
            surfaceColor="#fff1eb"
            borderColor="#c9a96e"
            textColor="#211a16"
            isPreview={isPreview}
          />
        </section>

        {/* 8. INTERACTIVE PERSONAL LETTER */}
        <section className="max-w-3xl mx-auto">
          <div className="bg-white border border-[#c9a96e]/45 rounded-2xl p-8 sm:p-14 text-center space-y-6 shadow-sm">
            <PenTool size={22} className="text-[#a07f47] mx-auto" />
            <h2
              className="text-[32px] sm:text-[42px] leading-[46px] font-normal text-[#211a16]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Sealed With Warmth
            </h2>
            {!letterOpen ? (
              <button
                type="button"
                onClick={() => {
                  setLetterOpen(true);
                  fireGoldConfetti();
                }}
                className="rounded-full bg-[#372f2a] text-[#fdeee7] px-7 py-3 text-[14px] font-medium hover:bg-[#865141] transition"
              >
                Break the Seal &amp; Read Letter
              </button>
            ) : (
              <div className="text-left space-y-4 pt-4 border-t border-[#c9a96e]/30">
                <p className="text-[22px] italic text-[#211a16]" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                  Dearest {recipientName},
                </p>
                <EditableText
                  fieldKey="message"
                  label="Personal Letter"
                  as="div"
                  multiline
                  className="text-[17px] leading-[30px] text-[#524440] space-y-4"
                >
                  {letterParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </EditableText>
                <p className="text-[24px] italic text-[#865141] text-right pt-2" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                  Always, {senderName}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* 9. CINEMATIC ENDING */}
        <section className="rounded-2xl bg-[#211a16] text-[#fdeee7] px-6 py-16 sm:py-24 text-center space-y-5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c9a96e]">
            Fin &bull; Keepsake Signature
          </span>
          <EditableText
            fieldKey="finalGreeting"
            label="Ending Line"
            as="h2"
            className="text-[38px] leading-[44px] sm:text-[60px] sm:leading-[66px] font-normal text-[#fdeee7] max-w-2xl mx-auto"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            {finalGreeting}
          </EditableText>
          <p className="text-[14px] text-[#d6c3b9]">
            Happy Birthday, {recipientName}.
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

export default TheDreamGalleryTemplate;
