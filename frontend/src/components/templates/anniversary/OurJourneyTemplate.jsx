import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Film, Sparkles, Lock, Unlock, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';

const SAMPLE_PHOTOS = [
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80',
];

const DEFAULT_CHAPTERS = [
  {
    label: 'Act I',
    title: 'The First Spark',
    description: 'One glance across a crowded train platform, and the story quietly started rolling.',
  },
  {
    label: 'Act II',
    title: 'Building Our World',
    description: 'Late-night dreams, new apartments, shared resilience, and learning to dance in the rain.',
  },
  {
    label: 'Act III',
    title: 'Still My Favorite View',
    description: 'Six years later, the lighting is warmer, the laughs are louder, and my favorite scene is still you.',
  },
];

const OurJourneyTemplate = ({ content = {}, isPreview = false }) => {
  const partner1 = content.partner1Name || content.senderName || 'Dev';
  const partner2 = content.partner2Name || content.recipientName || 'Tara';
  const duration = content.relationshipDuration || '6 Years Together';
  const heading = content.heading || 'A Film About Us';
  const chapters =
    Array.isArray(content.chapters) && content.chapters.length > 0
      ? content.chapters
      : DEFAULT_CHAPTERS;
  const photos = Array.isArray(content.photos) ? content.photos : [];
  const secretReveal =
    content.secretReveal ||
    'Check your coat pocket tonight — there is a golden envelope waiting with two tickets to Goa.';
  const message =
    content.message ||
    'If I could live every scene again, I would still find you in Act I and choose you before the credits roll.';
  const musicUrl = content.musicUrl || '';

  const [curtainOpen, setCurtainOpen] = useState(isPreview);
  const [revealed, setRevealed] = useState(false);
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  const openFilm = () => {
    setCurtainOpen(true);
    if (musicUrl && audioRef.current) {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  return (
    <div
      className="min-h-full relative overflow-hidden"
      style={{ backgroundColor: '#1A1514', color: '#F9F3EB', fontFamily: "'Lora', Georgia, serif" }}
    >
      {musicUrl && !isPreview && (
        <>
          <audio ref={audioRef} src={musicUrl} loop muted={muted} />
          {curtainOpen && (
            <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#2A2220]/95 border border-[#D6B278]/40 shadow-xl backdrop-blur-md">
              <button
                onClick={toggleMusic}
                className="w-8 h-8 rounded-full bg-[#D6B278] text-[#1A1514] flex items-center justify-center"
                aria-label={playing ? 'Pause music' : 'Play music'}
              >
                {playing ? <Pause size={13} /> : <Play size={13} />}
              </button>
              <span className="text-[11px] font-sans tracking-wide text-[#E7D8C3]">Score</span>
              <button onClick={() => setMuted(!muted)} className="p-1 text-[#C7B39C]">
                {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              </button>
            </div>
          )}
        </>
      )}

      <AnimatePresence mode="wait">
        {!curtainOpen ? (
          <motion.section
            key="curtain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex flex-col items-center justify-center text-center px-6 space-y-7 relative"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                background: 'radial-gradient(circle at 50% 45%, #D6B278 0%, transparent 55%)',
              }}
            />
            <Film size={28} className="text-[#D6B278] relative z-10" />
            <p className="text-[11px] font-sans uppercase tracking-[0.38em] text-[#D6B278] relative z-10">
              {partner1} &amp; {partner2} · {duration}
            </p>
            <h1
              className="text-5xl sm:text-7xl font-normal tracking-tight relative z-10"
              style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
            >
              {heading}
            </h1>
            <button
              onClick={openFilm}
              className="relative z-10 mt-2 px-8 py-3.5 rounded-full bg-[#D6B278] text-[#1A1514] text-xs font-sans font-bold uppercase tracking-[0.2em] hover:bg-[#E7CA99] transition shadow-lg"
            >
              Begin The Journey
            </button>
          </motion.section>
        ) : (
          <motion.div
            key="film"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-4xl mx-auto px-6 sm:px-10 py-16 space-y-20"
          >
            {/* Opening Title */}
            <header className="text-center space-y-4">
              <p className="text-[11px] font-sans uppercase tracking-[0.38em] text-[#D6B278]">
                <EditableText fieldKey="partner1Name" label="Your Name" as="span">{partner1}</EditableText> &amp; <EditableText fieldKey="partner2Name" label="Partner Name" as="span">{partner2}</EditableText> · <EditableText fieldKey="relationshipDuration" label="Duration" as="span">{duration}</EditableText>
              </p>
              <EditableText
                fieldKey="heading"
                label="Film Title"
                as="h1"
                className="text-4xl sm:text-6xl font-normal"
                style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
              >
                {heading}
              </EditableText>
              <div className="w-16 h-px bg-[#D6B278]/60 mx-auto" />
            </header>

            {/* Acts / Chapters */}
            <div className="space-y-16">
              {chapters.map((ch, idx) => {
                const pObj = photos[idx];
                const imgSrc = pObj?.url || pObj?.src || SAMPLE_PHOTOS[idx % SAMPLE_PHOTOS.length];
                return (
                  <motion.article
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="space-y-5"
                  >
                    <EditableImage index={idx} label={`Chapter Photo #${idx + 1}`}>
                      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-[#D6B278]/30">
                        <CroppedPhoto src={imgSrc} alt={ch.title} crop={photos[idx]?.crop} className="w-full h-full object-cover opacity-90" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1514] via-transparent to-transparent" />
                        <div className="absolute bottom-5 left-6 right-6 space-y-1">
                          <span className="text-[11px] font-sans uppercase tracking-[0.32em] text-[#D6B278]">
                            {ch.label || `Act ${idx + 1}`}
                          </span>
                          <h2
                            className="text-3xl sm:text-4xl text-[#F9F3EB]"
                            style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
                          >
                            {ch.title}
                          </h2>
                        </div>
                      </div>
                    </EditableImage>
                    <EditableSection fieldKey="chapters" label="Story Chapters">
                      <p className="text-base sm:text-lg text-[#DDD1C4] leading-relaxed max-w-2xl">
                        {ch.description}
                      </p>
                    </EditableSection>
                  </motion.article>
                );
              })}
            </div>

            {/* Interactive Hidden Memory Reveal */}
            <section className="rounded-3xl p-8 sm:p-12 border border-[#D6B278]/40 bg-[#231D1B] text-center space-y-5">
              <Sparkles size={20} className="mx-auto text-[#D6B278]" />
              <h3
                className="text-2xl sm:text-3xl"
                style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
              >
                Post-Credits Surprise
              </h3>
              {!revealed ? (
                <button
                  onClick={() => setRevealed(true)}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#D6B278] text-[#1A1514] text-xs font-sans font-bold uppercase tracking-widest"
                >
                  <Lock size={14} /> Tap To Reveal
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-6 rounded-2xl border border-[#D6B278]/50 bg-[#1A1514]/80 space-y-2"
                >
                  <Unlock size={18} className="mx-auto text-[#D6B278]" />
                  <EditableText fieldKey="secretReveal" label="Post-Credits Surprise" as="p" multiline className="text-base sm:text-lg text-[#F9F3EB] italic">{secretReveal}</EditableText>
                </motion.div>
              )}
            </section>

            {/* Credits / Closing */}
            <footer className="text-center space-y-5 pt-10 border-t border-[#D6B278]/25">
              <p className="text-xs font-sans uppercase tracking-[0.35em] text-[#D6B278]">
                Fin · Happy Anniversary
              </p>
              <EditableText fieldKey="message" label="Closing Message" as="p" multiline className="text-xl sm:text-2xl italic text-[#F9F3EB] max-w-2xl mx-auto">
                “{message}”
              </EditableText>
              <p className="text-xs font-sans uppercase tracking-[0.28em] text-[#C9988D]">
                Directed &amp; Loved by {partner1}
              </p>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OurJourneyTemplate;
