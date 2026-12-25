import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Play, Pause, Volume2, Calendar, MailOpen, Sparkles } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';
import {
  SAMPLE_PARENTS_PHOTOS,
  getPhotoUrl,
  FloralCorner,
  PolaroidFrame,
  FloatingPetals,
  GoldenConfetti,
  InteractiveMemoryCard,
  InteractiveGiftBox,
} from './parentsAnniversaryShared';

const DEFAULT_TEN_MILESTONES = [
  { year: '1999', title: 'First Met', description: 'A quiet introduction that turned into hours of effortless conversation.' },
  { year: '2001', title: 'Their Wedding Day', description: 'Two families united in joy, blessings, and lifelong promises.' },
  { year: '2002', title: 'First Home Together', description: 'Turning an empty apartment into a sanctuary full of laughter.' },
  { year: '2004', title: 'Welcoming Ananya', description: 'The day you became Mom & Dad and our world began.' },
  { year: '2007', title: 'Aarav Arrives', description: 'Double the noise, double the chaos, and twice the love.' },
  { year: '2010', title: 'Family Road Trips', description: 'Singing old classics together through mountain bends.' },
  { year: '2014', title: 'Building Dreams', description: 'Working tirelessly so every opportunity stayed open for us.' },
  { year: '2018', title: 'Kabir’s Graduation', description: 'The proudest tears we ever saw in your eyes.' },
  { year: '2022', title: 'Quiet Milestones', description: 'Evening walks, shared chai, and growing even closer.' },
  { year: '2026', title: '25th Anniversary', description: 'A quarter century of grace, loyalty, and unconditional love.' },
];

const DEFAULT_TEN_CARDS = [
  { title: 'Your unconditional love', message: 'You loved us fiercely through every phase, mistake, and triumph.' },
  { title: 'Your biggest sacrifices', message: 'All the quiet ways you put our needs ahead of your own.' },
  { title: 'The little things you do', message: 'Cutting fruit late at night and calling just to check we ate.' },
  { title: 'Our childhood memories', message: 'Rainy-day pakoras, bedtime stories, and feeling completely safe.' },
  { title: 'Your funniest moments', message: 'Dad’s terrible jokes and Mom’s infectious laugh at the dinner table.' },
  { title: 'What you taught us', message: 'Integrity, humility, and never giving up on the people you love.' },
  { title: 'Why we admire you', message: 'You faced every storm together without ever letting go of each other.' },
  { title: 'Your beautiful journey', message: 'Twenty-five years of turning ordinary days into cherished memories.' },
  { title: 'Our favourite family moments', message: 'Festivals, midnight birthday cakes, and Sunday afternoon naps.' },
  { title: 'Why you’re our heroes', message: 'Everything good in us started with the example you set.' },
];

const DEFAULT_FAMILY_WISHES = [
  {
    name: 'Dadi',
    relation: 'Grandmother',
    wish: 'May God continue to bless your home with health, laughter, and endless peace.',
  },
  {
    name: 'Chachu & Chachi',
    relation: 'Family',
    wish: 'Happy 25th! You two have always been the couple everyone looks up to.',
  },
  {
    name: 'Ananya',
    relation: 'Daughter',
    wish: 'Thank you for being my first home and my forever safe place.',
  },
  {
    name: 'Aarav',
    relation: 'Son',
    wish: 'Still amazed by how much love and patience you carry every day.',
  },
  {
    name: 'Kabir',
    relation: 'Son',
    wish: 'Here is to another 25 years of your iconic tea-time debates!',
  },
];

const ForeverOurFavouriteCoupleTemplate = ({ content = {}, isPreview = false }) => {
  const storyRef = useRef(null);
  const voiceAudioRef = useRef(null);

  const [envelopeOpen, setEnvelopeOpen] = useState(true);
  const [voicePlaying, setVoicePlaying] = useState(false);

  const parentsNames =
    content.parentsNames ||
    (content.partner1Name && content.partner2Name
      ? `${content.partner1Name} & ${content.partner2Name}`
      : 'Ramesh & Sunita');
  const senderName = content.senderName || 'Ananya, Aarav & Kabir';
  const recipientName = content.recipientName || 'Mom & Dad';
  const weddingDate = content.anniversaryDate || '14 February 2001';
  const heading = content.heading || 'A Lifetime of Love';
  const subtitle = content.subtitle || 'Two Hearts. One Family. Endless Memories.';
  const letterText =
    content.message ||
    'Through twenty-five years of changing seasons, early mornings, late-night prayers, and quiet sacrifices, the two of you built more than a marriage — you built a sanctuary for all of us.\n\nThank you for every warm meal, every gentle correction, and every proud smile from the front row. You showed us that real love isn’t loud; it is steady, patient, and endlessly generous.';

  const photos =
    Array.isArray(content.photos) && content.photos.length > 0
      ? content.photos
      : SAMPLE_PARENTS_PHOTOS;

  const milestones =
    Array.isArray(content.milestones) && content.milestones.length > 0
      ? content.milestones.slice(0, 10)
      : DEFAULT_TEN_MILESTONES;

  const memoryCards =
    Array.isArray(content.specialMemories) && content.specialMemories.length > 0
      ? content.specialMemories.slice(0, 10).map((item, idx) =>
          typeof item === 'string'
            ? { title: DEFAULT_TEN_CARDS[idx]?.title || `Memory ${idx + 1}`, message: item }
            : item
        )
      : DEFAULT_TEN_CARDS;

  const familyWishes =
    Array.isArray(content.familyWishes) && content.familyWishes.length > 0
      ? content.familyWishes
      : DEFAULT_FAMILY_WISHES;

  const voiceTitle = content.voiceTitle || 'A Midnight Wish from Your Kids — Press Play';
  const voiceDuration = content.voiceDuration || '02:48';
  const voiceUrl = content.musicUrl || content.voiceUrl || '';

  const toggleVoice = () => {
    const audio = voiceAudioRef.current;
    if (audio && voiceUrl) {
      if (voicePlaying) {
        audio.pause();
        setVoicePlaying(false);
      } else {
        audio.play().then(() => setVoicePlaying(true)).catch(() => setVoicePlaying(false));
      }
      return;
    }
    setVoicePlaying((prev) => !prev);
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
      {voiceUrl && (
        <audio
          ref={voiceAudioRef}
          src={voiceUrl}
          onEnded={() => setVoicePlaying(false)}
        />
      )}

      {/* 1. CINEMATIC OPENING */}
      <section className="relative min-h-[92vh] flex items-center justify-center px-6 py-20 overflow-hidden">
        <div className="absolute inset-0">
          <CroppedPhoto
            src={getPhotoUrl(photos[0])}
            crop={photos[0]?.crop}
            alt="Cinematic wedding backdrop"
            className="w-full h-full object-cover sepia-[0.16]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,249,240,0.8) 0%, rgba(255,249,240,0.68) 45%, rgba(255,249,240,0.98) 100%)',
            }}
          />
        </div>
        <FloatingPetals count={14} isPreview={isPreview} />
        <FloralCorner position="top-left" className="absolute top-3 left-3 z-10" />
        <FloralCorner position="top-right" className="absolute top-3 right-3 z-10" />
        <FloralCorner position="bottom-left" className="absolute bottom-3 left-3 z-10" />
        <FloralCorner position="bottom-right" className="absolute bottom-3 right-3 z-10" />

        <motion.div
          initial={isPreview ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85 }}
          className="relative z-10 max-w-3xl mx-auto text-center"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFDF8]/90 border border-[#C5A46D] text-[11px] uppercase tracking-[0.26em] text-[#9E7D47] font-sans font-semibold mb-6">
            Forever Our Favourite Couple • <EditableText fieldKey="parentsNames" label="Parents Names" as="span">{parentsNames}</EditableText>
          </span>
          <EditableText
            fieldKey="heading"
            label="Main Heading"
            as="h1"
            className="text-5xl sm:text-7xl leading-[1.06] text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {heading}
          </EditableText>
          <EditableText
            fieldKey="subtitle"
            label="Subtitle"
            as="p"
            className="mt-5 text-2xl sm:text-3xl text-[#6E5549]"
            style={{ fontFamily: "'Caveat', cursive" }}
          >
            {subtitle}
          </EditableText>
          <motion.button
            type="button"
            onClick={() => storyRef.current?.scrollIntoView({ behavior: 'smooth' })}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="mt-10 inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#C5A46D] hover:bg-[#9E7D47] text-[#FFF9F0] text-sm font-sans font-semibold tracking-wide shadow-[0_14px_34px_-12px_rgba(158,125,71,0.85)] transition cursor-pointer"
          >
            Open Your Memory Album ♡
          </motion.button>
        </motion.div>
      </section>

      {/* 2. COMPLETE LOVE STORY TIMELINE — 10 MILESTONES */}
      <section ref={storyRef} className="px-6 py-16 sm:py-24 max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9E7D47] font-sans font-semibold">
            Ten Milestones
          </p>
          <h2
            className="mt-2 text-3xl sm:text-5xl text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Two Hearts, One Beautiful Journey
          </h2>
        </div>

        <div className="relative space-y-12">
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-[#C5A46D]/50 -translate-x-1/2"
          />
          {milestones.map((m, idx) => {
            const isEven = idx % 2 === 0;
            const photo = photos[idx % photos.length];
            return (
              <motion.div
                key={idx}
                initial={isPreview ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45 }}
                className="relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-center"
              >
                <span
                  aria-hidden="true"
                  className="hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#C5A46D] border-4 border-[#FFF9F0] z-10"
                />
                <div className={isEven ? 'md:order-1' : 'md:order-2'}>
                  <EditableImage index={idx % photos.length} label={`Milestone Photo #${idx + 1}`}>
                    <PolaroidFrame
                      photo={photo}
                      caption={m.title}
                      dateLabel={m.year || m.date}
                      tilt={isEven ? -1.4 : 1.4}
                    />
                  </EditableImage>
                </div>
                <div className={`${isEven ? 'md:order-2 md:pl-4' : 'md:order-1 md:pr-4 md:text-right'}`}>
                  <EditableSection fieldKey="milestones" label="Milestones Timeline">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#E9DDCC] text-[11px] font-sans font-semibold tracking-widest text-[#3B2820]">
                      {m.year || m.date || `Chapter ${idx + 1}`}
                    </span>
                    <h3
                      className="mt-3 text-2xl sm:text-3xl text-[#3B2820]"
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                      {m.title}
                    </h3>
                    <p
                      className="mt-2 text-2xl text-[#6E5549] leading-relaxed"
                      style={{ fontFamily: "'Caveat', cursive" }}
                    >
                      {m.description || m.caption}
                    </p>
                  </EditableSection>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. WEDDING MEMORY ALBUM — 10 PHOTOGRAPHS */}
      <section className="px-6 py-16 sm:py-20 bg-[#F6EDE0]/80 border-y border-[#E9DDCC]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.24em] text-[#9E7D47] font-sans font-semibold">
              <Calendar size={13} /> {weddingDate}
            </span>
            <h2
              className="mt-2 text-3xl sm:text-5xl text-[#3B2820]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Where It All Began
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8">
            <div className="lg:col-span-6 bg-[#FFFDF9] p-4 rounded-xl border-2 border-[#C5A46D] shadow-xl">
              <div className="aspect-[4/3] overflow-hidden rounded-lg">
                <CroppedPhoto src={getPhotoUrl(photos[0])} crop={photos[0]?.crop} alt="Wedding centerpiece" className="w-full h-full object-cover" />
              </div>
              <p
                className="mt-3 text-center text-2xl text-[#3B2820]"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                {photos[0]?.caption || 'The vows that started our family'}
              </p>
            </div>
            <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {Array.from({ length: 9 }, (_, i) => {
                const photo = photos[(i + 1) % photos.length];
                return (
                  <PolaroidFrame
                    key={i}
                    photo={photo}
                    caption={photo?.caption || `Wedding Moment ${i + 2}`}
                    tilt={i % 2 === 0 ? -2 : 2}
                    aspectClass="aspect-square"
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. PERSONALIZED LETTER + TUCKED FAMILY PORTRAIT */}
      <section className="px-6 py-16 sm:py-24 max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <button
            type="button"
            onClick={() => setEnvelopeOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E9DDCC] hover:bg-[#D9B5AD]/45 text-xs uppercase tracking-[0.2em] font-sans font-semibold text-[#3B2820] transition cursor-pointer"
          >
            <MailOpen size={14} /> {envelopeOpen ? 'Seal Wax Envelope' : 'Break Wax Seal & Read Letter'}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {envelopeOpen && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-8 relative bg-[#FFFDF8] border border-[#C5A46D] rounded-2xl p-8 sm:p-12 shadow-[0_24px_60px_-24px_rgba(59,40,32,0.25)]">
                <FloralCorner position="top-left" className="absolute top-2 left-2 opacity-50" />
                <h2
                  className="text-3xl sm:text-4xl text-[#3B2820] relative z-10"
                  style={{ fontFamily: "'Caveat', cursive" }}
                >
                  Dear {recipientName}...
                </h2>
                <EditableText
                  fieldKey="message"
                  label="Your Letter"
                  as="p"
                  multiline
                  className="mt-5 text-2xl sm:text-[26px] leading-relaxed text-[#3B2820] whitespace-pre-line relative z-10"
                  style={{ fontFamily: "'Caveat', cursive" }}
                >
                  {letterText}
                </EditableText>
                <div className="mt-8 pt-5 border-t border-[#E9DDCC] flex items-center justify-between">
                  <EditableText fieldKey="senderName" label="Signed By" as="span" className="text-2xl text-[#9E7D47]" style={{ fontFamily: "'Caveat', cursive" }}>
                    With all our love, {senderName}
                  </EditableText>
                  <Heart size={18} className="fill-[#D9B5AD] text-[#B87D72]" />
                </div>
              </div>

              <div className="lg:col-span-4">
                <PolaroidFrame
                  photo={photos[3] || null}
                  caption="Our whole heart in one frame"
                  dateLabel={parentsNames}
                  tilt={2.5}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 5. TEN INTERACTIVE MEMORY CARDS */}
      <section className="px-6 py-16 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7D47] font-sans font-semibold">
            Tap to Unfold Each Note
          </p>
          <h2
            className="mt-2 text-3xl sm:text-5xl text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Ten Things We Love About You
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {memoryCards.map((card, idx) => (
            <InteractiveMemoryCard
              key={idx}
              index={idx}
              title={card.title}
              message={card.message}
              defaultOpen={idx === 0}
            />
          ))}
        </div>
      </section>

      {/* 6. FAMILY MEMORY GALLERY — 15 PHOTOGRAPHS */}
      <section className="px-6 py-16 sm:py-20 bg-[#F6EDE0]/65 border-y border-[#E9DDCC]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2
              className="text-3xl sm:text-5xl text-[#3B2820]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Our Family Memories
            </h2>
            <p className="mt-2 text-sm text-[#6E5549] font-sans">
              Fifteen timeless snapshots from our favourite album
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {Array.from({ length: 15 }, (_, idx) => {
              const photo = photos[idx % photos.length];
              return (
                <EditableImage key={idx} index={idx % photos.length} label={`Family Photo #${idx + 1}`}>
                  <PolaroidFrame
                    photo={photo}
                    caption={photo?.caption || `Family Snapshot #${idx + 1}`}
                    tilt={idx % 2 === 0 ? -1.8 : 1.5}
                    aspectClass="aspect-square"
                  />
                </EditableImage>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. VOICE MESSAGE SECTION */}
      <section className="px-6 py-16 max-w-3xl mx-auto">
        <div className="bg-[#FFFDF8] border border-[#C5A46D] rounded-2xl p-6 sm:p-9 shadow-[0_18px_42px_-18px_rgba(59,40,32,0.22)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={toggleVoice}
                aria-label={voicePlaying ? 'Pause voice message' : 'Play voice message'}
                className="w-14 h-14 rounded-full bg-[#C5A46D] hover:bg-[#9E7D47] text-[#FFF9F0] flex items-center justify-center shadow-md shrink-0 transition cursor-pointer"
              >
                {voicePlaying ? <Pause size={22} /> : <Play size={22} className="ml-0.5" />}
              </button>
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#9E7D47] font-sans font-semibold flex items-center gap-1.5">
                  <Volume2 size={13} /> Voice Message
                </p>
                <h3
                  className="text-xl sm:text-2xl text-[#3B2820] mt-0.5"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {voiceTitle}
                </h3>
              </div>
            </div>
            <span className="text-xs font-sans font-semibold tracking-widest text-[#6E5549]">
              {voiceDuration}
            </span>
          </div>

          <div className="mt-6 flex items-end gap-1.5 h-10 px-2" aria-hidden="true">
            {[12, 22, 16, 30, 20, 34, 24, 18, 28, 14, 32, 22, 16, 26, 18, 30, 20, 14, 24, 12].map(
              (barHeight, i) => (
                <motion.span
                  key={i}
                  animate={
                    voicePlaying
                      ? { height: [barHeight, Math.max(8, 36 - barHeight), barHeight] }
                      : { height: Math.max(8, Math.round(barHeight * 0.55)) }
                  }
                  transition={{ duration: 0.65, repeat: Infinity, delay: i * 0.04 }}
                  className="flex-1 rounded-full bg-gradient-to-t from-[#C5A46D] to-[#D9B5AD]"
                />
              )
            )}
          </div>
        </div>
      </section>

      {/* 8. MESSAGES FROM THE FAMILY */}
      <section className="px-6 py-14 max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7D47] font-sans font-semibold">
            Warmest Wishes
          </p>
          <h2
            className="mt-2 text-3xl sm:text-4xl text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Messages From The Family
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {familyWishes.map((member, idx) => (
            <div
              key={idx}
              className="bg-[#FFFDF9] border border-[#E9DDCC] rounded-xl p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-[#C5A46D]/60 shrink-0">
                    <CroppedPhoto
                      src={getPhotoUrl(photos[(idx + 10) % photos.length])}
                      crop={photos[(idx + 10) % photos.length]?.crop}
                      alt={member.name}
                      className="w-full h-full object-cover sepia-[0.15]"
                    />
                  </div>
                  <div>
                    <h4
                      className="text-base font-semibold text-[#3B2820]"
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                      {member.name}
                    </h4>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#9E7D47] font-sans">
                      {member.relation || 'Family'}
                    </p>
                  </div>
                </div>
                <p
                  className="text-xl text-[#3B2820] leading-snug"
                  style={{ fontFamily: "'Caveat', cursive" }}
                >
                  &ldquo;{member.wish}&rdquo;
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. INTERACTIVE GIFT REVEAL */}
      <section className="px-6 py-16 sm:py-20">
        <InteractiveGiftBox
          quote="Thank you for showing us what love, commitment and family truly mean."
          surpriseMessage={
            content.surpriseMessage ||
            'A weekend family celebration & a keepsake heirloom album await you this evening!'
          }
        />
      </section>

      {/* 10. FINAL CELEBRATION */}
      <section className="relative px-6 py-20 bg-[#E9DDCC]/75 border-t border-[#C5A46D]/45 overflow-hidden text-center">
        <GoldenConfetti isPreview={isPreview} />
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="max-w-md mx-auto mb-8">
            <PolaroidFrame
              photo={photos[14] || null}
              caption={parentsNames}
              dateLabel={weddingDate}
              tilt={-1}
            />
          </div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#9E7D47] font-sans font-semibold mb-2">
            <Sparkles size={13} /> Happy Anniversary
          </div>
          <h2
            className="text-4xl sm:text-5xl text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Forever Grateful for Your Love.
          </h2>
          <EditableText
            fieldKey="closingNote"
            label="Closing Note"
            as="p"
            className="mt-3 text-2xl text-[#6E5549]"
            style={{ fontFamily: "'Caveat', cursive" }}
          >
            {content.closingNote || 'Here is to many more healthy, joyful, unforgettable years together.'}
          </EditableText>
          <p className="mt-6 text-[11px] uppercase tracking-[0.22em] text-[#6E5549] font-sans">
            Crafted with love on Keepsake
          </p>
        </div>
      </section>
    </div>
  );
};

export default ForeverOurFavouriteCoupleTemplate;
