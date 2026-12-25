import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Play, Pause, Music, Calendar, MailOpen, Sparkles } from 'lucide-react';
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

const DEFAULT_TIMELINE = [
  { year: '1999', title: 'The First Hello', description: 'Two paths crossed and quietly changed everything forever.' },
  { year: '2001', title: 'Their Wedding Day', description: 'Vows spoken before family, wrapped in marigolds and joy.' },
  { year: '2003', title: 'Our First Home', description: 'Bare walls turned into warmth with your patience and care.' },
  { year: '2006', title: 'Growing Family', description: 'Sleepless nights, bedtime stories, and endless love.' },
  { year: '2016', title: 'Family Road Trips', description: 'Thermos chai, old songs on the radio, and window-seat laughs.' },
  { year: '2026', title: 'Still Hand in Hand', description: 'Twenty-five years later, you are still each other’s favourite person.' },
];

const DEFAULT_SIX_CARDS = [
  { title: 'Your unconditional love', message: 'You loved us at our best and held us closer at our worst.' },
  { title: 'Your sacrifices', message: 'Every quiet dream you paused so ours could take flight.' },
  { title: 'Your little arguments', message: 'Five minutes of teasing over tea, followed by a shared smile.' },
  { title: 'Your endless support', message: 'Our loudest cheerleaders in every exam, job, and milestone.' },
  { title: 'Our childhood memories', message: 'Festival mornings, Sunday breakfasts, and feeling completely safe.' },
  { title: 'Everything you taught us', message: 'Kindness, honesty, and how to stand together as a family.' },
];

const AJourneyOfTogethernessTemplate = ({ content = {}, isPreview = false }) => {
  const timelineRef = useRef(null);
  const audioRef = useRef(null);

  const [letterOpened, setLetterOpened] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  const parentsNames =
    content.parentsNames ||
    (content.partner1Name && content.partner2Name
      ? `${content.partner1Name} & ${content.partner2Name}`
      : 'Ramesh & Sunita');
  const senderName = content.senderName || 'With all our love, Ananya, Aarav & Kabir';
  const weddingDate = content.anniversaryDate || '14 February 2001';
  const heading = content.heading || 'Two Hearts, One Beautiful Journey.';
  const subtitle = content.subtitle || 'Celebrating every chapter of love, laughter & family.';
  const letterText =
    content.message ||
    'Dear Mom & Dad,\n\nLooking back at all the years you have walked side by side, we realize how lucky we are to have grown up inside the home you built. You taught us that love is shown in a thousand small, daily acts of care — packing lunches early in the morning, waiting up until we reached home safely, and always putting family first.\n\nThank you for being our anchor, our teachers, and our greatest blessing.';

  const photos =
    Array.isArray(content.photos) && content.photos.length > 0
      ? content.photos
      : SAMPLE_PARENTS_PHOTOS;

  const milestones =
    Array.isArray(content.milestones) && content.milestones.length > 0
      ? content.milestones.slice(0, 6)
      : DEFAULT_TIMELINE;

  const memoryCards =
    Array.isArray(content.specialMemories) && content.specialMemories.length > 0
      ? content.specialMemories.slice(0, 6).map((item, idx) =>
          typeof item === 'string'
            ? { title: DEFAULT_SIX_CARDS[idx]?.title || `Memory ${idx + 1}`, message: item }
            : item
        )
      : DEFAULT_SIX_CARDS;

  const musicUrl = content.musicUrl || '';

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (audio && musicUrl) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
      return;
    }
    setIsPlaying((prev) => !prev);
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
      {musicUrl && <audio ref={audioRef} src={musicUrl} loop />}

      {/* 7. FLOATING BACKGROUND MUSIC PLAYER */}
      {!isPreview && (
        <div className="fixed bottom-4 right-4 z-40">
          <button
            type="button"
            onClick={toggleMusic}
            className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#FFFDF8]/95 backdrop-blur-md border border-[#C5A46D] shadow-[0_12px_30px_-10px_rgba(59,40,32,0.3)] text-left cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#C5A46D] text-[#FFF9F0] flex items-center justify-center shrink-0">
              {isPlaying ? <Pause size={14} /> : <Play size={14} className="ml-0.5" />}
            </span>
            <div className="pr-1">
              <p className="text-[11px] font-sans font-semibold text-[#3B2820] leading-tight flex items-center gap-1">
                <Music size={11} className="text-[#9E7D47]" />
                {content.musicTitle || "Our Parents' Song"}
              </p>
              <div className="flex items-end gap-0.5 h-3 mt-1" aria-hidden="true">
                {[4, 9, 6, 11, 7, 10, 5].map((h, i) => (
                  <motion.span
                    key={i}
                    animate={
                      isPlaying
                        ? { height: [h, Math.max(3, 12 - h), h] }
                        : { height: 4 }
                    }
                    transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.08 }}
                    className="w-0.5 rounded-full bg-[#C5A46D]"
                  />
                ))}
              </div>
            </div>
          </button>
        </div>
      )}

      {/* 1. GRAND ANNIVERSARY INTRO */}
      <section className="relative min-h-[90vh] flex items-center justify-center px-6 py-20 overflow-hidden">
        <div className="absolute inset-0">
          <CroppedPhoto
            src={getPhotoUrl(photos[0])}
            crop={photos[0]?.crop}
            alt="Parents wedding hero"
            className="w-full h-full object-cover sepia-[0.14]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,249,240,0.78) 0%, rgba(255,249,240,0.72) 50%, rgba(255,249,240,0.98) 100%)',
            }}
          />
        </div>
        <FloatingPetals count={12} isPreview={isPreview} />
        <FloralCorner position="top-left" className="absolute top-3 left-3 z-10" />
        <FloralCorner position="top-right" className="absolute top-3 right-3 z-10" />

        <motion.div
          initial={isPreview ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-3xl mx-auto text-center"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFDF8]/90 border border-[#C5A46D]/70 text-[11px] uppercase tracking-[0.24em] text-[#9E7D47] font-sans font-semibold mb-6">
            A Journey of Togetherness • <EditableText fieldKey="parentsNames" label="Parents Names" as="span">{parentsNames}</EditableText>
          </span>
          <EditableText
            fieldKey="heading"
            label="Main Heading"
            as="h1"
            className="text-4xl sm:text-6xl leading-[1.1] text-[#3B2820]"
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
          <button
            type="button"
            onClick={() => timelineRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="mt-9 inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#3B2820] hover:bg-[#52392E] text-[#FFF9F0] text-sm font-sans font-semibold tracking-wide shadow-lg transition cursor-pointer"
          >
            Relive Their Story
          </button>
        </motion.div>
      </section>

      {/* 2. THEIR LOVE STORY — 6 INTERACTIVE MILESTONES */}
      <section ref={timelineRef} className="px-6 py-16 sm:py-24 max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7D47] font-sans font-semibold">
            Six Chapters of Love
          </p>
          <h2
            className="mt-2 text-3xl sm:text-5xl text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Their Love Story
          </h2>
        </div>

        <div className="relative space-y-12">
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-[#C5A46D]/50 -translate-x-1/2"
          />
          {milestones.map((m, idx) => {
            const isEven = idx % 2 === 0;
            const photo = photos[(idx + 1) % photos.length];
            return (
              <motion.div
                key={idx}
                initial={isPreview ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5 }}
                className="relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-center"
              >
                <span
                  aria-hidden="true"
                  className="hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#C5A46D] border-4 border-[#FFF9F0] z-10"
                />
                <div className={isEven ? 'md:order-1' : 'md:order-2'}>
                  <EditableImage index={(idx + 1) % photos.length} label={`Milestone Photo #${idx + 1}`}>
                    <PolaroidFrame
                      photo={photo}
                      caption={m.title}
                      dateLabel={m.year || m.date}
                      tilt={isEven ? -1.5 : 1.5}
                    />
                  </EditableImage>
                </div>
                <div className={`${isEven ? 'md:order-2 md:pl-4' : 'md:order-1 md:pr-4 md:text-right'}`}>
                  <EditableSection fieldKey="milestones" label="Milestones Timeline">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#E9DDCC] text-[11px] font-sans font-semibold tracking-widest text-[#3B2820]">
                      {m.year || m.date || `Milestone ${idx + 1}`}
                    </span>
                    <h3
                      className="mt-3 text-2xl sm:text-3xl text-[#3B2820]"
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                      {m.title}
                    </h3>
                    <p
                      className="mt-2.5 text-2xl text-[#6E5549] leading-relaxed"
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

      {/* 3. WEDDING MEMORIES COLLAGE */}
      <section className="px-6 py-16 bg-[#F6EDE0]/80 border-y border-[#E9DDCC]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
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
            <div className="lg:col-span-6 bg-[#FFFDF9] p-4 rounded-xl border-2 border-[#C5A46D] shadow-lg">
              <div className="aspect-[4/3] overflow-hidden rounded-lg">
                <CroppedPhoto src={getPhotoUrl(photos[0])} crop={photos[0]?.crop} alt="Wedding featured" className="w-full h-full object-cover" />
              </div>
              <p
                className="mt-3 text-center text-2xl text-[#3B2820]"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                {photos[0]?.caption || 'Where forever began'}
              </p>
            </div>
            <div className="lg:col-span-6 grid grid-cols-2 gap-5">
              {[1, 2, 3, 4].map((offset, i) => (
                <PolaroidFrame
                  key={offset}
                  photo={photos[offset % photos.length]}
                  caption={photos[offset % photos.length]?.caption || `Wedding Moment ${i + 1}`}
                  tilt={i % 2 === 0 ? -2.5 : 2}
                  aspectClass="aspect-square"
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. A LETTER FROM YOUR CHILDREN (ANIMATED OPENING) */}
      <section className="px-6 py-16 sm:py-20 max-w-3xl mx-auto">
        <div className="text-center mb-6">
          <button
            type="button"
            onClick={() => setLetterOpened((prev) => !prev)}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#E9DDCC] hover:bg-[#D9B5AD]/45 text-xs uppercase tracking-[0.2em] font-sans font-semibold text-[#3B2820] transition cursor-pointer"
          >
            <MailOpen size={14} /> {letterOpened ? 'Fold Letter' : 'Open Letter From Your Children'}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {letterOpened && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.4 }}
              className="relative bg-[#FFFDF8] border border-[#C5A46D] rounded-2xl p-8 sm:p-12 shadow-[0_24px_54px_-22px_rgba(59,40,32,0.24)]"
            >
              <FloralCorner position="top-left" className="absolute top-2 left-2 opacity-50" />
              <EditableText
                fieldKey="message"
                label="Your Letter"
                as="p"
                multiline
                className="text-2xl sm:text-[26px] leading-relaxed text-[#3B2820] whitespace-pre-line relative z-10"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                {letterText}
              </EditableText>
              <div className="mt-7 pt-5 border-t border-[#E9DDCC] flex items-center justify-between">
                <EditableText fieldKey="senderName" label="Signed By" as="span" className="text-2xl text-[#9E7D47]" style={{ fontFamily: "'Caveat', cursive" }}>
                  {senderName}
                </EditableText>
                <Heart size={18} className="fill-[#D9B5AD] text-[#B87D72]" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 5. SIX MEMORY CARDS */}
      <section className="px-6 py-16 max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#9E7D47] font-sans font-semibold">
            Six Notes From Our Hearts
          </p>
          <h2
            className="mt-2 text-3xl sm:text-4xl text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Things We Cherish Most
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

      {/* 6. FAMILY PHOTO GALLERY (8 PHOTOS) */}
      <section className="px-6 py-16 bg-[#F6EDE0]/60 border-y border-[#E9DDCC]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2
              className="text-3xl sm:text-4xl text-[#3B2820]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Our Family Scrapbook
            </h2>
            <p className="mt-2 text-sm text-[#6E5549] font-sans">
              Eight cherished frames from the life you built for us
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }, (_, idx) => {
              const photo = photos[idx % photos.length];
              return (
                <EditableImage key={idx} index={idx % photos.length} label={`Scrapbook Photo #${idx + 1}`}>
                  <PolaroidFrame
                    photo={photo}
                    caption={photo?.caption || `Family Memory #${idx + 1}`}
                    tilt={idx % 2 === 0 ? -1.8 : 1.6}
                    aspectClass="aspect-square"
                  />
                </EditableImage>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. SPECIAL SURPRISE */}
      <section className="px-6 py-16 sm:py-20">
        <InteractiveGiftBox
          quote="Thank you for showing us what love, commitment and family truly mean."
          surpriseMessage={
            content.surpriseMessage ||
            'Pack your bags for a surprise weekend getaway — our treat for the best parents in the world!'
          }
        />
      </section>

      {/* 9. FINAL ANNIVERSARY SCREEN */}
      <section className="relative px-6 py-20 bg-[#E9DDCC]/70 border-t border-[#C5A46D]/40 overflow-hidden text-center">
        <GoldenConfetti isPreview={isPreview} />
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="max-w-md mx-auto mb-8">
            <PolaroidFrame
              photo={photos[4] || null}
              caption={parentsNames}
              dateLabel={weddingDate}
              tilt={1}
            />
          </div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#9E7D47] font-sans font-semibold mb-2">
            <Sparkles size={13} /> A Journey of Togetherness
          </div>
          <h2
            className="text-4xl sm:text-5xl text-[#3B2820]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Here&rsquo;s to Forever.
          </h2>
          <EditableText
            fieldKey="closingNote"
            label="Closing Note"
            as="p"
            className="mt-3 text-2xl text-[#6E5549]"
            style={{ fontFamily: "'Caveat', cursive" }}
          >
            {content.closingNote || 'May every year ahead be as warm and joyful as the home you gave us.'}
          </EditableText>
          <p className="mt-6 text-[11px] uppercase tracking-[0.22em] text-[#6E5549] font-sans">
            Crafted with love on Keepsake
          </p>
        </div>
      </section>
    </div>
  );
};

export default AJourneyOfTogethernessTemplate;
