import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Music, Play, Pause, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { resolveBirthdayPhotos, PhotoLightbox } from '../birthday/birthdayShared';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';

const TheUnbreakableDuoTemplate = ({ content = {}, isPreview = false }) => {
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef(null);

  const senderName = content.senderName || 'Maya';
  const recipientName = content.recipientName || 'Tara';
  const heading = content.heading || 'The Unbreakable Duo';
  const message =
    content.message ||
    'Some friendships feel like home—quietly steady, endlessly loyal, and impossible to replace.';
  const storySections =
    Array.isArray(content.storySections) && content.storySections.length > 0
      ? content.storySections
      : [
          { heading: 'Chapter 01 · How It Started', body: 'Two strangers sharing notes turned into inseparable confidantes.' },
          { heading: 'Chapter 02 · Through Every Season', body: 'You showed up for every milestone, every quiet crisis, and every celebration.' },
        ];
  const highlights =
    Array.isArray(content.highlights) && content.highlights.length > 0
      ? content.highlights.filter(Boolean)
      : ['Unfiltered honesty', 'Shared silence that feels effortless', 'Loyalty that never wavers'];
  const closingMessage =
    content.closingMessage || 'To decades more of growing, laughing, and cheering each other on.';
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

  return (
    <div className="min-h-full w-full bg-[#FAF8F5] text-[#18181B] relative overflow-hidden">
      {musicUrl && <audio ref={audioRef} src={musicUrl} loop preload="none" />}

      {musicUrl && (
        <div className="sticky top-4 z-30 flex justify-end px-4 sm:px-8 pt-4 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm">
            <Music size={14} className="text-slate-700" />
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900"
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
              <span>{playing ? 'Pause' : 'Play Soundtrack'}</span>
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="p-1 text-slate-500 hover:text-slate-900"
              aria-label={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-14">
        {/* Editorial Cover */}
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4 max-w-2xl mx-auto"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">
            Editorial Issue · {recipientName} &amp; {senderName}
          </p>
          <EditableText fieldKey="heading" label="Headline" as="h1" className="font-serif text-4xl sm:text-6xl font-medium tracking-tight leading-tight">
            {heading}
          </EditableText>
          <EditableText fieldKey="message" label="Opening Message" as="p" multiline className="text-sm sm:text-base text-slate-600 leading-relaxed">{message}</EditableText>
        </motion.header>

        {/* Large Feature Photographs */}
        <section className="space-y-10">
          {photos.map((photo, idx) => (
            <motion.figure
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              onClick={() => !isPreview && setLightboxIdx(idx)}
              className={`group space-y-3 ${isPreview ? '' : 'cursor-pointer'}`}
            >
              <EditableImage index={idx} label={`Feature Photo #${idx + 1}`}>
                <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <CroppedPhoto
                    src={photo.src}
                    alt={photo.caption || `Friendship frame ${idx + 1}`}
                    crop={photo.crop}
                    className="w-full h-full object-cover group-hover:scale-[1.015] transition duration-700"
                  />
                </div>
              </EditableImage>
              {photo.caption && (
                <figcaption className="flex items-center justify-between text-xs text-slate-500 px-1">
                  <span className="font-serif italic text-sm text-slate-800">{photo.caption}</span>
                  <span className="font-mono">NO. {String(idx + 1).padStart(2, '0')}</span>
                </figcaption>
              )}
            </motion.figure>
          ))}
        </section>

        {/* Story Sections */}
        {storySections.length > 0 && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {storySections.map((sec, idx) => (
              <div
                key={idx}
                className="p-7 rounded-2xl bg-white border border-slate-200/90 space-y-2.5"
              >
                <p className="font-serif text-xl font-medium text-slate-900">{sec.heading}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </section>
        )}

        {/* Minimal Highlights */}
        {highlights.length > 0 && (
          <EditableSection fieldKey="highlights" label="Friendship Highlights">
            <section className="border-y border-slate-200 py-8 flex flex-wrap justify-center gap-3">
              {highlights.map((h, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-700"
                >
                  <Sparkles size={12} className="text-slate-500" /> {h}
                </span>
              ))}
            </section>
          </EditableSection>
        )}

        {/* Elegant Closing Screen */}
        <footer className="bg-[#1E293B] text-white rounded-3xl p-8 sm:p-12 text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.25em] text-slate-300">
            Dedicated To <EditableText fieldKey="recipientName" label="Recipient Name" as="span">{recipientName}</EditableText>
          </p>
          <EditableText fieldKey="closingMessage" label="Closing Message" as="p" multiline className="font-serif text-2xl sm:text-3xl leading-relaxed">“{closingMessage}”</EditableText>
          <p className="text-xs uppercase tracking-widest text-slate-300 pt-2">
            Always in your corner — <EditableText fieldKey="senderName" label="Your Name" as="span">{senderName}</EditableText>
          </p>
        </footer>
      </div>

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

export default TheUnbreakableDuoTemplate;
