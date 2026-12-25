import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';
import { Heart, Calendar, Play, Pause, Volume2, VolumeX, Sparkles } from 'lucide-react';

const SAMPLE_PHOTOS = [
  { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80', caption: 'Golden hour, hand in hand' },
  { url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80', caption: 'Still my favorite place to be' },
  { url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1000&q=80', caption: 'Quiet laughter, endless warmth' },
];

const OurLoveStoryTemplate = ({ content = {}, isPreview = false }) => {
  const partner1 = content.partner1Name || content.senderName || 'Aarav';
  const partner2 = content.partner2Name || content.recipientName || 'Meera';
  const duration = content.relationshipDuration || '3 Years Together';
  const dateStr = content.anniversaryDate || '';
  const heading = content.heading || 'Three Years of Quiet Magic';
  const intro =
    content.introText ||
    'From a nervous coffee conversation on a rainy evening to building a life full of laughter, every chapter with you feels like coming home.';
  const storySections =
    Array.isArray(content.storySections) && content.storySections.length > 0
      ? content.storySections
      : [
          {
            title: 'How It Began',
            body: 'A borrowed umbrella, two cups of masala chai, and a conversation that made three hours feel like three minutes.',
          },
          {
            title: 'What You Taught Me',
            body: 'You taught me that love lives in morning texts, shared playlists, and holding hands in silence.',
          },
        ];
  const memories =
    Array.isArray(content.specialMemories) && content.specialMemories.length > 0
      ? content.specialMemories
      : [
          'Watching the sunrise over Udaipur with no alarm set',
          'Cooking our first terrible pasta and laughing until midnight',
          'Dancing in the living room during a power cut',
        ];
  const message =
    content.message ||
    'Thank you for choosing me in every season. Here is to the years we have lived and the lifetime still waiting for us.';
  const photos =
    Array.isArray(content.photos) && content.photos.length > 0 ? content.photos : SAMPLE_PHOTOS;
  const musicUrl = content.musicUrl || '';

  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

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
      style={{
        backgroundColor: '#FBF7F0',
        color: '#2B221E',
        fontFamily: "'Lora', Georgia, serif",
      }}
    >
      {/* Subtle champagne radial accents */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-35 blur-3xl"
        style={{ background: 'radial-gradient(circle, #E8C9C3 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute top-1/2 -left-24 w-96 h-96 rounded-full opacity-30 blur-3xl"
        style={{ background: 'radial-gradient(circle, #D8BE8F 0%, transparent 70%)' }}
      />

      {musicUrl && !isPreview && (
        <>
          <audio ref={audioRef} src={musicUrl} loop muted={muted} />
          <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#FBF7F0]/95 border border-[#DEC9A4] shadow-lg backdrop-blur-md">
            <button
              onClick={toggleMusic}
              className="w-8 h-8 rounded-full bg-[#B8925A] text-white flex items-center justify-center"
              aria-label={playing ? 'Pause music' : 'Play music'}
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <span className="text-[11px] font-sans font-medium tracking-wide text-[#5B4A3C]">Our Song</span>
            <button
              onClick={() => setMuted(!muted)}
              className="p-1 text-[#7D6652] hover:text-[#2B221E]"
              aria-label={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          </div>
        </>
      )}

      {/* Editorial Opening */}
      <section className="relative max-w-4xl mx-auto px-6 sm:px-10 pt-16 pb-14 text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#DEC9A4] bg-white/70 text-[11px] font-sans uppercase tracking-[0.22em] text-[#8E6F43]"
        >
          <Sparkles size={12} /> <EditableText fieldKey="relationshipDuration" label="Relationship Duration" as="span">{duration}</EditableText>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.8 }}
          className="text-sm sm:text-base uppercase tracking-[0.3em] text-[#B8925A] font-sans"
        >
          <EditableText fieldKey="partner1Name" label="Your Name" as="span">{partner1}</EditableText> &amp; <EditableText fieldKey="partner2Name" label="Partner Name" as="span">{partner2}</EditableText>
        </motion.p>

        <EditableText
          fieldKey="heading"
          label="Headline"
          as="h1"
          className="text-4xl sm:text-6xl font-normal leading-[1.12] tracking-tight text-[#2B221E]"
          style={{ fontFamily: "'DM Serif Display', 'Cormorant Garamond', Georgia, serif" }}
        >
          {heading}
        </EditableText>

        <div className="flex items-center justify-center gap-3 py-1">
          <span className="w-12 h-px bg-[#D5BA8D]" />
          <Heart size={14} className="text-[#C7938C] fill-[#C7938C]" />
          <span className="w-12 h-px bg-[#D5BA8D]" />
        </div>

        <EditableText
          fieldKey="introText"
          label="Opening Note"
          as="p"
          multiline
          className="max-w-2xl mx-auto text-base sm:text-lg leading-relaxed text-[#5C4C42] italic"
        >
          {intro}
        </EditableText>

        {dateStr && (
          <p className="inline-flex items-center gap-1.5 text-xs font-sans tracking-widest uppercase text-[#8E6F43]">
            <Calendar size={13} /> {dateStr}
          </p>
        )}
      </section>

      {/* Editorial Lead Photo */}
      {photos[0] && (
        <section className="max-w-4xl mx-auto px-6 sm:px-10 pb-16">
          <EditableImage index={0} label="Lead Photo">
            <motion.figure
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="p-3 sm:p-4 bg-white rounded-[2rem] border border-[#E7DAC3] shadow-[0_24px_60px_rgba(43,34,30,0.08)]"
            >
              <div className="aspect-[16/9] overflow-hidden rounded-[1.5rem]">
                <CroppedPhoto
                  src={photos[0].url || photos[0].src}
                  alt={photos[0].caption || `${partner1} and ${partner2}`}
                  crop={photos[0].crop}
                  className="w-full h-full object-cover"
                />
              </div>
              {photos[0].caption && (
                <figcaption className="text-center text-xs italic text-[#7A6658] pt-3 pb-1">
                  {photos[0].caption}
                </figcaption>
              )}
            </motion.figure>
          </EditableImage>
        </section>
      )}

      {/* Our Story Chapters */}
      <section className="max-w-4xl mx-auto px-6 sm:px-10 py-12 space-y-10 border-t border-[#E8DBC5]">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-sans uppercase tracking-[0.28em] text-[#B8925A]">
            Our Story
          </p>
          <h2
            className="text-3xl sm:text-4xl text-[#2B221E]"
            style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
          >
            Written in Quiet Moments
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {storySections.map((sec, idx) => (
            <motion.article
              key={idx}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="rounded-3xl p-7 bg-white/85 border border-[#E7DAC3] space-y-3"
            >
              <span className="text-[11px] font-sans font-semibold tracking-[0.25em] uppercase text-[#C7938C]">
                Chapter 0{idx + 1}
              </span>
              <h3
                className="text-2xl text-[#2B221E]"
                style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
              >
                {sec.title}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#5C4C42]">{sec.body}</p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Secondary Gallery */}
      {photos.length > 1 && (
        <section className="max-w-4xl mx-auto px-6 sm:px-10 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {photos.slice(1).map((p, i) => (
              <EditableImage key={p.id || i} index={i + 1} label={`Couple Photo #${i + 2}`}>
                <figure
                  className="bg-white p-3 rounded-3xl border border-[#E7DAC3] shadow-sm"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-2xl">
                    <CroppedPhoto
                      src={p.url || p.src}
                      alt={p.caption || 'Couple memory'}
                      crop={p.crop}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {p.caption && (
                    <figcaption className="text-center text-xs italic text-[#7A6658] pt-3 pb-1">
                      {p.caption}
                    </figcaption>
                  )}
                </figure>
              </EditableImage>
            ))}
          </div>
        </section>
      )}

      {/* Special Memories */}
      <section className="max-w-3xl mx-auto px-6 sm:px-10 py-12 space-y-6">
        <h2
          className="text-2xl sm:text-3xl text-center text-[#2B221E]"
          style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
        >
          Moments I Keep Close
        </h2>
        <EditableSection fieldKey="specialMemories" label="Special Memories">
          <div className="space-y-3">
            {memories.map((mem, idx) => (
              <div
                key={idx}
                className="flex items-start gap-4 p-4 rounded-2xl bg-[#F5EDE1] border border-[#E4D3B8]"
              >
                <span className="text-xs font-sans font-semibold text-[#B8925A] pt-1">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <p className="text-sm sm:text-base text-[#3D312B] leading-relaxed">{mem}</p>
              </div>
            ))}
          </div>
        </EditableSection>
      </section>

      {/* Final Anniversary Letter */}
      <section className="max-w-3xl mx-auto px-6 sm:px-10 py-16 text-center space-y-6 border-t border-[#E8DBC5]">
        <div className="rounded-[2rem] p-8 sm:p-12 bg-white border border-[#DEC9A4] shadow-[0_18px_45px_rgba(184,146,90,0.12)] space-y-5">
          <Heart size={20} className="mx-auto text-[#C7938C] fill-[#E8C9C3]" />
          <p className="text-xs font-sans uppercase tracking-[0.28em] text-[#B8925A]">
            Happy Anniversary
          </p>
          <EditableText fieldKey="message" label="Anniversary Message" as="p" multiline className="text-base sm:text-xl leading-relaxed text-[#2B221E] italic">
            “{message}”
          </EditableText>
          <div className="pt-4">
            <span className="block w-14 h-px bg-[#DEC9A4] mx-auto mb-3" />
            <p
              className="text-xl text-[#8E6F43]"
              style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
            >
              Forever yours, {partner1}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default OurLoveStoryTemplate;
