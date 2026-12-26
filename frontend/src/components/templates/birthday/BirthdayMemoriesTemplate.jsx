import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Music,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ArrowDown,
  PenTool,
  Film,
} from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';
import { resolveBirthdayMoodboardSlots, PhotoLightbox } from './birthdayShared';
import { STITCH_BIRTHDAY_PHOTOS } from '../../../lib/stitchBirthdayPhotos';

const FRAME_TAGS = ["SPRING '22", "SUMMER '23", "AUTUMN '23", "WINTER '24", "SPRING '25", "TODAY"];
const DEFAULT_FRAME_CAPTIONS = [
  'The coffee shop where we talked for four hours straight.',
  'Chasing the last light on our spontaneous coastal drive.',
  'Quiet Sunday afternoons with old records and warm tea.',
  'Midnight cake and making wishes we swore to keep.',
  'A moment that still feels warm every time I revisit it.',
  'Here is to every frame still waiting to be captured.',
];

const DEFAULT_TIMELINE = [
  {
    date: '14 FEB 2022',
    title: 'Getting caught in the rain without an umbrella',
    body: 'We ducked under the awning of that tiny bookstore and ended up buying three books we still haven’t finished.',
  },
  {
    date: '09 AUG 2023',
    title: 'The rooftop dinner under string lights',
    body: 'Everything was slightly burnt, the playlist kept skipping, and it was easily the best night of the entire summer.',
  },
  {
    date: 'TODAY',
    title: 'Celebrating you',
    body: 'Grateful for every quiet check-in, every inside joke, and every mile we’ve walked together.',
  },
];

const SprocketStrip = () => (
  <div
    aria-hidden="true"
    className="w-full h-3.5"
    style={{
      backgroundImage:
        'repeating-linear-gradient(to right, transparent 0px, transparent 14px, rgba(255, 248, 246, 0.85) 14px, rgba(255, 248, 246, 0.85) 26px, transparent 26px, transparent 40px)',
    }}
  />
);

const BirthdayMemoriesTemplate = ({ content = {}, isPreview = false }) => {
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef(null);

  const senderName = content.senderName || 'Meera';
  const recipientName = content.recipientName || 'Aarav';
  const heading = content.heading || 'Let’s Revisit Our Memories';
  const closingMessage =
    content.closingMessage ||
    'If I could bottle up a single feeling and hand it to you today, it would be the quiet comfort of knowing you’re in my corner. Thank you for turning ordinary Tuesdays into stories worth keeping, and for always showing up with warmth.\n\nMay this next year bring you slow mornings, bold adventures, and every good thing you’ve been patiently working toward.';
  const musicUrl = content.musicUrl || '';

  const rawSlots = resolveBirthdayMoodboardSlots(
    content.photos,
    6,
    isPreview,
    STITCH_BIRTHDAY_PHOTOS['birthday-memories']
  );
  const uploadedCount = rawSlots.filter((p) => !p.isSample).length;
  const photos = uploadedCount > 4 ? rawSlots : rawSlots.slice(0, 4);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) audio.pause();
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !muted;
      setMuted(!muted);
    }
  };

  const letterParagraphs = closingMessage
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      className="min-h-full w-full text-[#211a16] antialiased selection:bg-[#ffdbd1] selection:text-[#351005]"
      style={{
        backgroundColor: '#fff8f6',
        backgroundImage:
          'radial-gradient(rgba(33, 26, 22, 0.035) 1px, transparent 0)',
        backgroundSize: '3px 3px',
        fontFamily: "'DM Sans', system-ui, sans-serif",
      }}
    >
      {musicUrl && <audio ref={audioRef} src={musicUrl} loop preload="none" />}

      {/* Recipient-Initiated Music Pill */}
      {musicUrl && (
        <div className="sticky top-4 z-30 flex justify-end px-4 sm:px-8 pt-4 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#372f2a]/95 backdrop-blur-md border border-[#d7c2bd]/30 shadow-lg text-[#fdeee7]">
            <Music size={14} className="text-[#fbb6a2]" />
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1.5 text-xs font-medium hover:text-[#fbb6a2] transition"
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
              <span>{playing ? 'Pause Soundtrack' : 'Play Soundtrack'}</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="p-1 text-[#d6c3b9] hover:text-white"
              aria-label={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          </div>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-5 md:px-8 pb-20 md:pb-24 space-y-16 md:space-y-24">
        {/* 1. Opening 35mm Film Leader */}
        <section className="pt-8 md:pt-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="bg-[#372f2a] text-[#fdeee7] rounded-xl overflow-hidden border border-[#84736f]/30"
          >
            <div className="w-full py-2.5 px-4 border-b border-[#84736f]/25">
              <SprocketStrip />
            </div>

            <div className="px-6 md:px-12 py-12 md:py-16 text-center space-y-6">
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-[#fbb6a2] text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.12em]">
                <span>KODAK PORTRA 400</span>
                <span>&bull;</span>
                <span>FRAME 00A</span>
                <span>&bull;</span>
                <span>35MM ARCHIVE</span>
              </div>
              <EditableText
                fieldKey="heading"
                label="Headline"
                as="h1"
                className="text-[36px] leading-[42px] md:text-[56px] md:leading-[64px] tracking-[-0.02em] font-normal text-[#fdeee7] max-w-2xl mx-auto"
                style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
              >
                {heading}
              </EditableText>
              <p className="text-[16px] leading-[26px] md:text-[18px] md:leading-[28px] text-[#d6c3b9] max-w-xl mx-auto">
                A curated roll of our favorite afternoons, quiet laughs, and milestones—developed just for your birthday.
              </p>
              <div className="pt-2 inline-flex items-center justify-center gap-2 text-[#d6c3b9] text-[12px] font-medium tracking-[0.08em] uppercase">
                <ArrowDown size={15} />
                <span>Scroll to develop roll</span>
              </div>
            </div>

            <div className="w-full py-2.5 px-4 border-t border-[#84736f]/25">
              <SprocketStrip />
            </div>
          </motion.div>
        </section>

        {/* 2. Birthday Greeting */}
        <section className="text-center max-w-3xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#faebe4] border border-[#d7c2bd]/50 text-[#524440] text-[11px] sm:text-[12px] font-medium tracking-[0.05em]">
            <span className="w-2 h-2 rounded-full bg-[#865141]" />
            <span>REC &bull; BIRTHDAY REEL</span>
            <span>&bull;</span>
            <span>f/2.8 &middot; 1/125s</span>
          </div>
          <h2
            className="text-[32px] leading-[38px] md:text-[44px] md:leading-[52px] tracking-[-0.015em] font-normal text-[#211a16]"
            style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
          >
            Happy Birthday,{' '}
            <EditableText
              fieldKey="recipientName"
              label="Recipient Name"
              as="span"
              className="text-[#865141] italic"
            >
              {recipientName}
            </EditableText>
          </h2>
          <p className="text-[16px] leading-[26px] md:text-[18px] md:leading-[28px] text-[#524440] max-w-xl mx-auto">
            Another year around the sun, and somehow every frame with you only gets warmer.
          </p>
        </section>

        {/* 3. Our Story — 35mm Contact Sheet Grid */}
        <section className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 border-b border-[#d7c2bd]/50 pb-4">
            <div>
              <span className="text-[12px] font-medium text-[#865141] uppercase tracking-[0.1em]">
                ROLL 01 &middot; CONTACT SHEET
              </span>
              <h3
                className="text-[28px] leading-[34px] font-medium text-[#211a16] mt-1"
                style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
              >
                Our Story
              </h3>
            </div>
            <p className="text-[13px] text-[#6a5b54]">
              Curated by {senderName}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {photos.map((photo, idx) => {
              const captionText =
                photo.caption ||
                (photo.isSample
                  ? DEFAULT_FRAME_CAPTIONS[idx % DEFAULT_FRAME_CAPTIONS.length]
                  : `Frame 0${idx + 1}A`);
              return (
                <motion.article
                  key={photo.id || idx}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ delay: Math.min(idx * 0.06, 0.25) }}
                  onClick={() => !isPreview && setLightboxIdx(idx)}
                  className={`bg-white p-4 pb-6 rounded-xl border border-[#d7c2bd]/60 space-y-3.5 ${
                    isPreview ? '' : 'cursor-pointer group'
                  }`}
                >
                  <div className="flex items-center justify-between text-[#524440] text-[11px] sm:text-[12px] font-medium tracking-[0.06em]">
                    <span>0{idx + 1}A &middot; PORTRA 400</span>
                    <span>{FRAME_TAGS[idx % FRAME_TAGS.length]}</span>
                  </div>
                  <EditableImage
                    photoIndex={idx}
                    photo={photo}
                    className="block w-full"
                    label={`Frame 0${idx + 1}A`}
                  >
                    <div className="relative overflow-hidden rounded bg-[#faebe4] aspect-[4/3]">
                      <CroppedPhoto
                        src={photo.src}
                        crop={photo.crop}
                        alt={captionText}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  </EditableImage>
                  <p
                    className="text-[20px] sm:text-[22px] leading-[28px] font-medium text-[#211a16] pt-1"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    {captionText}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* 4. Moments I Never Want To Forget — Archive Timeline */}
        <section className="bg-[#fff1eb] rounded-2xl border border-[#d7c2bd]/50 p-6 md:p-10 space-y-8">
          <div className="border-b border-[#d7c2bd]/50 pb-4">
            <span className="text-[12px] font-medium text-[#2f685f] uppercase tracking-[0.1em]">
              INDEX &middot; ARCHIVE LOG
            </span>
            <h3
              className="text-[28px] leading-[34px] font-medium text-[#211a16] mt-1"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              Moments I Never Want To Forget
            </h3>
          </div>

          <div className="space-y-6">
            {DEFAULT_TIMELINE.map((entry, idx) => (
              <div
                key={idx}
                className={`flex flex-col md:flex-row gap-1.5 md:gap-8 ${
                  idx < DEFAULT_TIMELINE.length - 1
                    ? 'pb-6 border-b border-[#d7c2bd]/40'
                    : ''
                }`}
              >
                <div className="md:w-40 shrink-0">
                  <span className="text-[13px] sm:text-[14px] font-medium tracking-[0.04em] text-[#865141]">
                    {entry.date}
                  </span>
                </div>
                <div className="space-y-1 flex-1">
                  <h4
                    className="text-[21px] sm:text-[22px] leading-[28px] font-medium text-[#211a16]"
                    style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
                  >
                    {entry.title}
                  </h4>
                  <p className="text-[15px] sm:text-[16px] leading-[25px] text-[#524440]">
                    {entry.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. A Personal Letter */}
        <section className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl border border-[#d7c2bd]/60 p-7 md:p-14 space-y-6">
            <div className="flex items-center justify-between border-b border-[#d7c2bd]/40 pb-4">
              <span className="text-[12px] font-medium text-[#524440] uppercase tracking-[0.12em]">
                A Personal Letter
              </span>
              <PenTool size={18} className="text-[#865141]" />
            </div>

            <div
              className="text-[20px] sm:text-[22px] leading-[32px] text-[#211a16] space-y-4"
              style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
            >
              <p>Dearest {recipientName},</p>
              <EditableText
                fieldKey="closingMessage"
                label="Closing Message"
                as="div"
                multiline
                className="space-y-4 text-[#3b302a]"
              >
                {letterParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </EditableText>
            </div>

            <div className="pt-4">
              <p
                className="text-[26px] sm:text-[28px] leading-[34px] text-[#865141] italic"
                style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
              >
                With all my love,
              </p>
              <p className="text-[16px] text-[#211a16] mt-1">
                &mdash;{' '}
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

        {/* 6. Final Film End-Frame */}
        <section className="pt-2">
          <div className="bg-[#372f2a] text-[#fdeee7] rounded-xl overflow-hidden border border-[#84736f]/30 text-center">
            <div className="px-6 py-14 md:py-20 space-y-5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-[#84736f]/50 text-[#fbb6a2]">
                <Film size={22} />
              </div>
              <h2
                className="text-[30px] leading-[36px] md:text-[42px] md:leading-[50px] tracking-[-0.015em] font-normal text-[#fdeee7]"
                style={{ fontFamily: "'EB Garamond', Georgia, serif" }}
              >
                More Memories To Come.
              </h2>
              <p className="text-[11px] sm:text-[12px] font-medium text-[#d6c3b9] tracking-[0.12em] uppercase">
                END OF ROLL &bull; 36 EXP &bull; KEEPSAKE BIRTHDAY EDITION
              </p>
            </div>
            <div className="w-full py-2.5 px-4 border-t border-[#84736f]/25">
              <SprocketStrip />
            </div>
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

export default BirthdayMemoriesTemplate;
