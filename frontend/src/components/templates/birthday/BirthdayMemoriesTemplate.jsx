import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Music, Play, Pause, Volume2, VolumeX, Sparkles } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage } from '../../studio/StudioEditContext';
import { resolveBirthdayPhotos, PhotoLightbox } from './birthdayShared';

const BirthdayMemoriesTemplate = ({ content = {}, isPreview = false }) => {
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef(null);

  const senderName = content.senderName || 'Kabir';
  const recipientName = content.recipientName || 'Sana';
  const heading = content.heading || `Through the Years With You, ${recipientName}`;
  const closingMessage =
    content.closingMessage ||
    'Every frame holds a moment I am endlessly grateful for. Happy Birthday to my favorite person.';
  const musicUrl = content.musicUrl || '';
  const photos = resolveBirthdayPhotos(content.photos);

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

  const heroPhoto = photos[0];
  const galleryPhotos = photos.slice(1).length > 0 ? photos.slice(1) : photos;

  return (
    <div className="min-h-full w-full bg-[#141211] text-[#FAF8F5] relative overflow-hidden">
      {musicUrl && <audio ref={audioRef} src={musicUrl} loop preload="none" />}

      {/* Recipient-Initiated Music Pill */}
      {musicUrl && (
        <div className="sticky top-4 z-30 flex justify-end px-4 sm:px-8 pt-4 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#26211E]/90 backdrop-blur-md border border-[#E5B869]/35 shadow-lg">
            <Music size={14} className="text-[#E5B869]" />
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FAF8F5] hover:text-[#E5B869] transition"
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
              <span>{playing ? 'Pause Soundtrack' : 'Play Soundtrack'}</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="p-1 text-stone-300 hover:text-white"
              aria-label={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen Cinematic Hero */}
      <section className="relative min-h-[70vh] flex flex-col items-center justify-center text-center px-6 py-16">
        {heroPhoto && (
          <div className="absolute inset-0">
            <img
              src={heroPhoto.src}
              alt={heroPhoto.caption || heading}
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#141211]/70 via-[#141211]/55 to-[#141211]" />
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10 max-w-2xl space-y-5"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#E5B869]/40 bg-[#E5B869]/10 text-[#E5B869] text-[11px] font-semibold uppercase tracking-[0.25em]">
            <Sparkles size={12} /> A Birthday Film in Frames
          </span>
          <EditableText fieldKey="heading" label="Headline" as="h1" className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight leading-tight">
            {heading}
          </EditableText>
          <p className="text-xs sm:text-sm uppercase tracking-[0.25em] text-stone-300">
            Curated for <EditableText fieldKey="recipientName" label="Recipient Name" as="span">{recipientName}</EditableText> · By <EditableText fieldKey="senderName" label="Your Name" as="span">{senderName}</EditableText>
          </p>
        </motion.div>
      </section>

      {/* Large Full-Focus Photo Journey */}
      <section className="max-w-5xl mx-auto px-4 sm:px-8 pb-16 space-y-12">
        {galleryPhotos.map((photo, idx) => (
          <motion.figure
            key={idx}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            onClick={() => !isPreview && setLightboxIdx(photos.indexOf(photo) >= 0 ? photos.indexOf(photo) : idx)}
            className={`group space-y-3 ${isPreview ? '' : 'cursor-pointer'}`}
          >
            <EditableImage index={photos.indexOf(photo) >= 0 ? photos.indexOf(photo) : idx} label={`Memory Photo #${idx + 1}`}>
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-white/10 bg-[#1E1B18] shadow-2xl">
                <CroppedPhoto
                  src={photo.src}
                  alt={photo.caption || `Memory ${idx + 1}`}
                  crop={photo.crop}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-700"
                />
              </div>
            </EditableImage>
            {photo.caption && (
              <figcaption className="flex items-center justify-between text-xs sm:text-sm text-stone-300 px-1">
                <span className="font-serif italic text-base text-[#E5B869]">{photo.caption}</span>
                <span className="font-mono text-[11px] text-stone-500">
                  FRAME {String(idx + 1).padStart(2, '0')}
                </span>
              </figcaption>
            )}
          </motion.figure>
        ))}

        {/* Closing Editorial Note */}
        <motion.footer
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center py-12 px-6 rounded-3xl border border-[#E5B869]/25 bg-[#1C1815] space-y-4"
        >
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#E5B869]">Closing Note</p>
          <EditableText fieldKey="closingMessage" label="Closing Note" as="p" multiline className="font-serif text-xl sm:text-3xl leading-relaxed text-[#FAF8F5]">
            “{closingMessage}”
          </EditableText>
          <p className="text-xs uppercase tracking-widest text-stone-400 pt-2">
            Happy Birthday, {recipientName} — {senderName}
          </p>
        </motion.footer>
      </section>

      {!isPreview && (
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
