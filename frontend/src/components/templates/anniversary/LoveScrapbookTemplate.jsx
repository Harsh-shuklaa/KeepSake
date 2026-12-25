import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ChevronLeft, ChevronRight, Sparkles, Play, Pause } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';

const SAMPLE_PHOTOS = [
  { url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=80', caption: 'Our rainy coffee date' },
  { url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80', caption: 'Saved this sunset forever' },
  { url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80', caption: 'My favorite smile' },
  { url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80', caption: 'Always us' },
];

const TILTS = ['-2.5deg', '2deg', '-1.5deg', '3deg'];

const LoveScrapbookTemplate = ({ content = {}, isPreview = false }) => {
  const partner1 = content.partner1Name || content.senderName || 'Kabir';
  const partner2 = content.partner2Name || content.recipientName || 'Isha';
  const duration = content.relationshipDuration || '2 Years Together';
  const heading = content.heading || 'Pages From Our Little Universe';
  const message =
    content.message ||
    'I gathered my favorite snapshots and secret notes here so you can flip through them whenever you miss us.';
  const notes =
    Array.isArray(content.notes) && content.notes.length > 0
      ? content.notes
      : [
          'Keep saving ticket stubs and coffee sleeves — I want a whole box of them by the time we are eighty.',
          'You make even grocery runs feel like a tiny romantic movie.',
          'My favorite place will always be whichever room you are laughing in.',
        ];
  const photos =
    Array.isArray(content.photos) && content.photos.length > 0 ? content.photos : SAMPLE_PHOTOS;
  const musicUrl = content.musicUrl || '';

  const [page, setPage] = useState(0); // 0: polaroids, 1: handwritten notes, 2: back cover letter
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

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
      className="min-h-full py-12 px-5 sm:px-10 relative"
      style={{
        backgroundColor: '#F6EFE4',
        backgroundImage: 'radial-gradient(rgba(193,139,127,0.12) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
        color: '#2D2420',
        fontFamily: "'Lora', Georgia, serif",
      }}
    >
      {musicUrl && !isPreview && (
        <>
          <audio ref={audioRef} src={musicUrl} loop />
          <button
            onClick={toggleMusic}
            className="fixed bottom-4 right-4 z-40 px-4 py-2 rounded-full bg-[#C18B7F] text-white text-xs font-sans font-semibold flex items-center gap-1.5 shadow-lg"
          >
            {playing ? <Pause size={13} /> : <Play size={13} />} Soundtrack
          </button>
        </>
      )}

      <div className="max-w-4xl mx-auto space-y-8">
        {/* Scrapbook Cover Title */}
        <header className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-sm bg-[#E5D3BD]/80 border border-[#D4BC9F] text-[11px] font-sans uppercase tracking-[0.2em] text-[#6D4E42] -rotate-1 shadow-sm">
            <Sparkles size={11} /> <EditableText fieldKey="partner1Name" label="Your Name" as="span">{partner1}</EditableText> &amp; <EditableText fieldKey="partner2Name" label="Partner Name" as="span">{partner2}</EditableText> · <EditableText fieldKey="relationshipDuration" label="Duration" as="span">{duration}</EditableText>
          </div>
          <EditableText
            fieldKey="heading"
            label="Scrapbook Title"
            as="h1"
            className="text-4xl sm:text-5xl text-[#2D2420]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontWeight: 600 }}
          >
            {heading}
          </EditableText>
        </header>

        {/* Page Switcher Tabs */}
        <div className="flex justify-center gap-2 font-sans text-xs">
          {[
            { id: 0, label: 'Polaroid Board' },
            { id: 1, label: 'Love Notes' },
            { id: 2, label: 'Back Cover' },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setPage(p.id)}
              className={`px-4 py-2 rounded-full font-semibold transition border ${
                page === p.id
                  ? 'bg-[#2D2420] text-[#FBF7F0] border-[#2D2420]'
                  : 'bg-white/80 text-[#5C4A42] border-[#DCC8B0]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Interactive Pages */}
        <AnimatePresence mode="wait">
          {page === 0 && (
            <motion.section
              key="polaroids"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-8 py-4"
            >
              {photos.map((photo, idx) => (
                <div
                  key={photo.id || idx}
                  className="relative bg-white p-3.5 pb-7 shadow-[0_14px_30px_rgba(45,36,32,0.12)] border border-[#EDE3D6] transition-transform hover:rotate-0 hover:scale-[1.02]"
                  style={{ transform: `rotate(${TILTS[idx % TILTS.length]})` }}
                >
                  {/* Washi Tape */}
                  <div
                    className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 opacity-75 rounded-sm"
                    style={{
                      backgroundColor: idx % 2 === 0 ? '#E8C9C3' : '#DFC9A6',
                      transform: `translateX(-50%) rotate(${idx % 2 === 0 ? '-4deg' : '3deg'})`,
                    }}
                  />
                  <EditableImage index={idx} label={`Polaroid #${idx + 1}`}>
                    <div className="aspect-[4/3] overflow-hidden bg-stone-100">
                      <CroppedPhoto
                        src={photo.url || photo.src}
                        alt={photo.caption || 'Memory'}
                        crop={photo.crop}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </EditableImage>
                  <p className="text-center text-sm italic text-[#5B483E] pt-3">
                    {photo.caption || `Snapshot #${idx + 1}`}
                  </p>
                </div>
              ))}
            </motion.section>
          )}

          {page === 1 && (
            <motion.section
              key="notes"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6"
            >
              {notes.map((note, idx) => (
                <EditableSection key={idx} fieldKey="notes" label="Love Notes">
                  <div
                    className="relative p-6 rounded-md shadow-md border border-[#E6D4B8] min-h-[200px] flex flex-col justify-between"
                    style={{
                      backgroundColor: idx % 2 === 0 ? '#FFFDF8' : '#FAF0EC',
                      transform: `rotate(${idx === 1 ? '1.5deg' : '-1.5deg'})`,
                    }}
                  >
                    <Heart size={16} className="text-[#C18B7F] fill-[#E8C9C3]" />
                    <p className="text-base italic leading-relaxed text-[#3A2E28] my-4">
                      “{note}”
                    </p>
                    <span className="text-[11px] font-sans uppercase tracking-widest text-[#9C7D6C]">
                      Note 0{idx + 1}
                    </span>
                  </div>
                </EditableSection>
              ))}
            </motion.section>
          )}

          {page === 2 && (
            <motion.section
              key="letter"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="max-w-2xl mx-auto py-8"
            >
              <div className="bg-[#FFFDF8] p-8 sm:p-12 shadow-lg border border-[#E3D1B6] text-center space-y-5 relative">
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-28 h-7 bg-[#E8C9C3]/80 -rotate-1" />
                <p className="text-[11px] font-sans uppercase tracking-[0.26em] text-[#C18B7F]">
                  Back Cover Note
                </p>
                <EditableText fieldKey="message" label="Back Cover Note" as="p" multiline className="text-lg sm:text-xl italic leading-relaxed text-[#2D2420]">
                  “{message}”
                </EditableText>
                <p className="text-base font-semibold text-[#8A6158] pt-3">
                  With all my love, {partner1}
                </p>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Bottom Page Flip Arrows */}
        <div className="flex items-center justify-center gap-4 pt-4 font-sans text-xs">
          <button
            onClick={() => setPage((p) => (p - 1 + 3) % 3)}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-white border border-[#DCC8B0] font-semibold"
          >
            <ChevronLeft size={14} /> Previous Page
          </button>
          <span className="text-[#7D6652] font-semibold">Page {page + 1} of 3</span>
          <button
            onClick={() => setPage((p) => (p + 1) % 3)}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#2D2420] text-white font-semibold"
          >
            Next Page <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoveScrapbookTemplate;
