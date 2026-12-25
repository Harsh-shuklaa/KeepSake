import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Heart, Calendar, Sparkles } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';
import {
  SAMPLE_PARENTS_PHOTOS,
  getPhotoUrl,
  FloralCorner,
  PolaroidFrame,
  GoldenConfetti,
  InteractiveMemoryCard,
} from './parentsAnniversaryShared';

const DEFAULT_MILESTONES = [
  {
    year: '1999',
    title: 'When They First Met',
    description: 'Two strangers, a shared umbrella, and a conversation neither of you wanted to end.',
  },
  {
    year: '2001',
    title: 'The Wedding Day',
    description: 'Surrounded by blessings, marigolds, and promises that have carried our family for 25 years.',
  },
  {
    year: '2026',
    title: '25 Years of Togetherness',
    description: 'Still laughing over morning chai, still each other’s safest place in the world.',
  },
];

const DEFAULT_LOVE_CARDS = [
  {
    title: 'Your Unconditional Love',
    message: 'No matter how busy life got, you always made sure we felt deeply loved and supported.',
  },
  {
    title: 'Your Quiet Sacrifices',
    message: 'You gave up your own comforts without a second thought so our dreams could grow.',
  },
  {
    title: 'The Warmth of Our Home',
    message: 'Because of the two of you, home has always been our favourite place to return to.',
  },
];

const OurBeautifulBeginningTemplate = ({ content = {}, isPreview = false }) => {
  const storyRef = useRef(null);

  const parentsNames =
    content.parentsNames ||
    (content.partner1Name && content.partner2Name
      ? `${content.partner1Name} & ${content.partner2Name}`
      : 'Ramesh & Sunita');
  const senderName = content.senderName || 'With all our love, Ananya & Aarav';
  const weddingDate = content.anniversaryDate || '14 February 2001';
  const heading = content.heading || 'Happy Anniversary, Mom & Dad';
  const subtitle = content.subtitle || 'Your love story is our greatest blessing.';
  const letterText =
    content.message ||
    'Thank you for filling our childhood with warmth, patience, and laughter. Watching the way you care for each other every single day has taught us what true partnership looks like. We are endlessly proud to be your children.';

  const photos =
    Array.isArray(content.photos) && content.photos.length > 0
      ? content.photos
      : SAMPLE_PARENTS_PHOTOS;

  const milestones =
    Array.isArray(content.milestones) && content.milestones.length > 0
      ? content.milestones.slice(0, 3)
      : DEFAULT_MILESTONES;

  const loveCards =
    Array.isArray(content.specialMemories) && content.specialMemories.length > 0
      ? content.specialMemories.slice(0, 3).map((item, idx) =>
          typeof item === 'string'
            ? { title: DEFAULT_LOVE_CARDS[idx]?.title || `Reason #${idx + 1}`, message: item }
            : item
        )
      : DEFAULT_LOVE_CARDS;

  const scrollToStory = () => {
    storyRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      className="min-h-full relative overflow-hidden"
      style={{
        backgroundColor: '#FFF9F0',
        color: '#3B2820',
        fontFamily: "'Lora', Georgia, serif",
      }}
    >
      {/* 1. OPENING SCREEN */}
      <section className="relative min-h-[88vh] flex items-center justify-center px-6 py-16 overflow-hidden">
        <div className="absolute inset-0">
          <CroppedPhoto
            src={getPhotoUrl(photos[0])}
            crop={photos[0]?.crop}
            alt="Mom and Dad wedding portrait"
            className="w-full h-full object-cover sepia-[0.12]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,249,240,0.82) 0%, rgba(255,249,240,0.72) 48%, rgba(255,249,240,0.96) 100%)',
            }}
          />
        </div>

        <FloralCorner position="top-left" className="absolute top-3 left-3 z-10" />
        <FloralCorner position="top-right" className="absolute top-3 right-3 z-10" />
        <FloralCorner position="bottom-left" className="absolute bottom-3 left-3 z-10" />
        <FloralCorner position="bottom-right" className="absolute bottom-3 right-3 z-10" />

        <motion.div
          initial={isPreview ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75 }}
          className="relative z-10 max-w-2xl mx-auto text-center"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF9F0]/90 border border-[#C5A46D]/60 text-[11px] uppercase tracking-[0.24em] text-[#9E7D47] font-sans font-semibold mb-6">
            <Heart size={12} className="fill-[#D9B5AD] text-[#B87D72]" />
            Our Beautiful Beginning
          </span>

          <EditableText
            fieldKey="heading"
            label="Main Heading"
            as="h1"
            className="text-4xl sm:text-6xl leading-[1.12] tracking-tight text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {heading}
          </EditableText>

          <EditableText
            fieldKey="subtitle"
            label="Subtitle"
            as="p"
            className="mt-4 text-2xl sm:text-3xl text-[#6E5549]"
            style={{ fontFamily: "'Caveat', cursive" }}
          >
            {subtitle}
          </EditableText>

          <EditableText
            fieldKey="parentsNames"
            label="Parents Names"
            as="p"
            className="mt-3 text-xs uppercase tracking-[0.25em] text-[#9E7D47] font-sans"
          >
            {parentsNames}
          </EditableText>

          <motion.button
            type="button"
            onClick={scrollToStory}
            animate={isPreview ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="mt-9 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#C5A46D] hover:bg-[#9E7D47] text-[#FFF9F0] text-sm font-sans font-semibold tracking-wide shadow-[0_12px_28px_-10px_rgba(158,125,71,0.75)] transition cursor-pointer"
          >
            Open Your Gift ♡
          </motion.button>
        </motion.div>
      </section>

      {/* 2. LOVE STORY — 3 MILESTONES */}
      <section ref={storyRef} className="px-6 py-16 sm:py-20 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7D47] font-sans font-semibold">
            Chapter One
          </p>
          <h2
            className="mt-2 text-3xl sm:text-4xl text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Where It All Began...
          </h2>
        </div>

        <div className="relative pl-6 sm:pl-10 border-l-2 border-[#C5A46D]/50 space-y-10">
          {milestones.map((m, idx) => {
            const photo = photos[(idx + 1) % photos.length];
            return (
              <motion.div
                key={idx}
                initial={isPreview ? false : { opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="relative bg-[#FFFDF9] border border-[#E9DDCC] rounded-2xl p-5 sm:p-6 shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] sm:-left-[49px] top-6 w-4 h-4 rounded-full bg-[#C5A46D] border-4 border-[#FFF9F0]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  <div className="sm:col-span-5 aspect-[4/3] rounded-xl overflow-hidden border border-[#E9DDCC]">
                    <EditableImage index={(idx + 1) % photos.length} label={`Milestone Photo #${idx + 1}`}>
                      <CroppedPhoto
                        src={getPhotoUrl(photo)}
                        crop={photo?.crop}
                        alt={m.title}
                        className="w-full h-full object-cover"
                      />
                    </EditableImage>
                  </div>
                  <div className="sm:col-span-7">
                    <EditableSection fieldKey="milestones" label="Milestones Timeline">
                      <span className="inline-block px-3 py-0.5 rounded-full bg-[#E9DDCC]/70 text-[11px] font-sans font-semibold tracking-widest text-[#3B2820]">
                        {m.year || m.date || `Moment ${idx + 1}`}
                      </span>
                      <h3
                        className="mt-2.5 text-2xl text-[#3B2820]"
                        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                      >
                        {m.title}
                      </h3>
                      <p
                        className="mt-2 text-xl text-[#6E5549] leading-relaxed"
                        style={{ fontFamily: "'Caveat', cursive" }}
                      >
                        {m.description || m.caption}
                      </p>
                    </EditableSection>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. WEDDING MEMORIES — 1 LARGE + 2 POLAROIDS */}
      <section className="px-6 py-16 bg-[#F6EDE0]/70 border-y border-[#E9DDCC]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-[#9E7D47] font-sans font-semibold">
              <Calendar size={13} /> {weddingDate}
            </span>
            <h2
              className="mt-2 text-3xl sm:text-4xl text-[#3B2820]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Wedding Memories
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <EditableImage index={0} label="Wedding Lead Photo" className="lg:col-span-7">
              <div className="bg-[#FFFDF9] p-3.5 rounded-xl border-2 border-[#C5A46D]/60 shadow-[0_18px_40px_-18px_rgba(59,40,32,0.28)]">
                <div className="aspect-[4/3] overflow-hidden rounded-lg">
                  <CroppedPhoto
                    src={getPhotoUrl(photos[0])}
                    crop={photos[0]?.crop}
                    alt="Featured wedding photograph"
                    className="w-full h-full object-cover sepia-[0.08]"
                  />
                </div>
                <p
                  className="mt-3 text-center text-2xl text-[#3B2820]"
                  style={{ fontFamily: "'Caveat', cursive" }}
                >
                  {photos[0]?.caption || 'The day our family story began'}
                </p>
              </div>
            </EditableImage>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
              <EditableImage index={1} label="Wedding Polaroid #2">
                <PolaroidFrame
                  photo={photos[1] || null}
                  caption={photos[1]?.caption || 'Promises spoken from the heart'}
                  dateLabel={weddingDate}
                  tilt={-2}
                />
              </EditableImage>
              <EditableImage index={2} label="Wedding Polaroid #3">
                <PolaroidFrame
                  photo={photos[2] || null}
                  caption={photos[2]?.caption || 'Smiles that never faded'}
                  dateLabel="Forever Cherished"
                  tilt={2}
                />
              </EditableImage>
            </div>
          </div>
        </div>
      </section>

      {/* 4. A LETTER FOR YOU */}
      <section className="px-6 py-16 sm:py-20 max-w-3xl mx-auto">
        <div className="relative bg-[#FFFDF8] border border-[#C5A46D]/70 rounded-2xl p-7 sm:p-12 shadow-[0_20px_50px_-24px_rgba(59,40,32,0.22)]">
          <FloralCorner position="top-right" className="absolute top-2 right-2 opacity-60" />
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#9E7D47] font-sans font-semibold">
            A Letter For You
          </p>
          <h2
            className="mt-2 text-3xl sm:text-4xl text-[#3B2820]"
            style={{ fontFamily: "'Caveat', cursive" }}
          >
            Dear Mom &amp; Dad...
          </h2>
          <EditableText
            fieldKey="message"
            label="Your Letter"
            as="p"
            multiline
            className="mt-5 text-2xl sm:text-[26px] leading-relaxed text-[#3B2820] whitespace-pre-line"
            style={{ fontFamily: "'Caveat', cursive" }}
          >
            {letterText}
          </EditableText>
          <div className="mt-7 pt-5 border-t border-[#E9DDCC] flex items-center justify-between">
            <EditableText
              fieldKey="senderName"
              label="Signed By"
              as="span"
              className="text-2xl text-[#9E7D47]"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              {senderName}
            </EditableText>
            <Heart size={18} className="fill-[#D9B5AD] text-[#B87D72]" />
          </div>
        </div>
      </section>

      {/* 5. THINGS WE LOVE ABOUT YOU — 3 INTERACTIVE CARDS */}
      <section className="px-6 py-14 max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#9E7D47] font-sans font-semibold">
            Tap Each Note
          </p>
          <h2
            className="mt-2 text-3xl sm:text-4xl text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Things We Love About You
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {loveCards.map((card, idx) => (
            <EditableSection key={idx} fieldKey="specialMemories" label="Love Notes">
              <InteractiveMemoryCard
                index={idx}
                title={card.title}
                message={card.message}
                defaultOpen={idx === 0}
              />
            </EditableSection>
          ))}
        </div>
      </section>

      {/* 6. FINAL SCREEN */}
      <section className="relative px-6 py-20 mt-8 bg-[#E9DDCC]/60 border-t border-[#C5A46D]/40 overflow-hidden text-center">
        <GoldenConfetti isPreview={isPreview} />
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="w-64 sm:w-72 mx-auto mb-8">
            <PolaroidFrame
              photo={photos[3] || null}
              caption={parentsNames}
              dateLabel="Happy Anniversary"
              tilt={-1.5}
            />
          </div>

          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#9E7D47] font-sans font-semibold mb-3">
            <Sparkles size={13} /> With Endless Gratitude
          </div>
          <h2
            className="text-3xl sm:text-5xl text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            We Love You, Mom &amp; Dad.
          </h2>
          <p className="mt-6 text-[11px] uppercase tracking-[0.22em] text-[#6E5549] font-sans">
            Crafted with love on Keepsake
          </p>
        </div>
      </section>
    </div>
  );
};

export default OurBeautifulBeginningTemplate;
