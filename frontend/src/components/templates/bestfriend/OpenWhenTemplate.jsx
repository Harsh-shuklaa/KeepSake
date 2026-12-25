import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MailOpen, X, Sparkles } from 'lucide-react';
import { resolveBirthdayPhotos, PhotoLightbox } from '../birthday/birthdayShared';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';

const DEFAULT_LETTERS = [
  {
    category: "Open when you're sad",
    title: 'Take a deep breath, I’m right here',
    message:
      'Bad days don’t get to erase how strong, kind, and brilliant you are. Call me immediately so we can rant and order comfort food.',
  },
  {
    category: 'Open when you miss me',
    title: 'Distance has nothing on us',
    message:
      'Look at our favorite photo—no matter how busy life gets, you always have a permanent seat in my corner.',
  },
  {
    category: 'Open when you need motivation',
    title: 'You’ve got this, seriously',
    message:
      'Remember every mountain you already climbed when you doubted yourself. Go crush it—I’m cheering the loudest!',
  },
  {
    category: 'Open when you want to laugh',
    title: 'Remember that one disastrous trip?',
    message:
      'Just picturing your face when the GPS led us into a dead-end street still makes me cry-laugh.',
  },
];

const OpenWhenTemplate = ({ content = {}, isPreview = false }) => {
  const [openedMap, setOpenedMap] = useState({});
  const [activeLetterIdx, setActiveLetterIdx] = useState(null);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Ishaan';
  const recipientName = content.recipientName || 'Neha';
  const heading = content.heading || 'Open When You Need Me';
  const message =
    content.message ||
    'I wrote these little letters for every mood—tap an envelope whenever the moment calls for it.';
  const letters =
    Array.isArray(content.letters) && content.letters.length > 0 ? content.letters : DEFAULT_LETTERS;
  const photos = resolveBirthdayPhotos(content.photos);

  const openEnvelope = (idx) => {
    setOpenedMap((prev) => ({ ...prev, [idx]: true }));
    setActiveLetterIdx(idx);
  };

  const activeLetter = activeLetterIdx !== null ? letters[activeLetterIdx] : null;

  return (
    <div
      className="min-h-full w-full text-[#1E1B4B] relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #F8F7FF 0%, #EEF2FF 100%)',
      }}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
        <header className="text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-white border border-indigo-200 text-[#6366F1] text-xs font-bold uppercase tracking-widest shadow-sm">
            <Sparkles size={12} /> Digital Letters · For {recipientName}
          </span>
          <EditableText fieldKey="heading" label="Headline" as="h1" className="font-serif text-3xl sm:text-5xl font-semibold">{heading}</EditableText>
          <EditableText fieldKey="message" label="Intro Message" as="p" multiline className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">{message}</EditableText>
        </header>

        {/* Interactive Envelope Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {letters.map((ltr, idx) => {
            const wasOpened = Boolean(openedMap[idx]);
            return (
              <motion.button
                key={idx}
                type="button"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openEnvelope(idx)}
                className={`text-left rounded-3xl p-6 border transition shadow-sm hover:shadow-lg flex flex-col justify-between gap-4 cursor-pointer ${
                  wasOpened
                    ? 'bg-white/90 border-indigo-200'
                    : 'bg-white border-indigo-300 ring-1 ring-indigo-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-2xl bg-[#E0E7FF] text-[#6366F1] flex items-center justify-center">
                    {wasOpened ? <MailOpen size={20} /> : <Mail size={20} />}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      wasOpened ? 'bg-emerald-50 text-emerald-700' : 'bg-indigo-50 text-[#6366F1]'
                    }`}
                  >
                    {wasOpened ? 'Opened' : 'Tap to Open'}
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="font-serif text-xl font-semibold text-[#1E1B4B]">
                    {ltr.category || `Letter #${idx + 1}`}
                  </p>
                  <p className="text-xs text-slate-500">
                    {ltr.title || 'A personal note waiting inside'}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </section>

        {/* Optional Shared Photos */}
        {photos.length > 0 && (
          <section className="space-y-4">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-[#6366F1]">
              Us Along The Way
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {photos.map((photo, idx) => (
                <EditableImage key={idx} index={idx} label={`Memory Photo #${idx + 1}`}>
                  <div
                    onClick={() => !isPreview && setLightboxIdx(idx)}
                    className={`bg-white p-2 rounded-2xl border border-indigo-100 shadow-sm ${
                      isPreview ? '' : 'cursor-pointer'
                    }`}
                  >
                    <div className="aspect-square rounded-xl overflow-hidden bg-slate-100">
                      <CroppedPhoto src={photo.src} alt={photo.caption || ''} crop={photo.crop} className="w-full h-full object-cover" />
                    </div>
                    {photo.caption && (
                      <p className="mt-1.5 text-[11px] text-slate-600 text-center">{photo.caption}</p>
                    )}
                  </div>
                </EditableImage>
              ))}
            </div>
          </section>
        )}

        <footer className="text-center text-xs text-slate-500 pt-2">
          Written with love by <EditableText fieldKey="senderName" label="Your Name" as="span" className="font-semibold text-[#1E1B4B]">{senderName}</EditableText>
        </footer>
      </div>

      {/* Animated Letter Opening Modal */}
      <AnimatePresence>
        {activeLetter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveLetterIdx(null)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg w-full bg-white rounded-3xl p-7 sm:p-9 border border-indigo-200 shadow-2xl space-y-4 relative"
            >
              <button
                type="button"
                onClick={() => setActiveLetterIdx(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
                aria-label="Close letter"
              >
                <X size={18} />
              </button>

              <span className="inline-block px-3 py-1 rounded-full bg-[#E0E7FF] text-[#6366F1] text-[11px] font-bold uppercase tracking-wider">
                {activeLetter.category}
              </span>

              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1E1B4B]">
                {activeLetter.title || activeLetter.category}
              </h2>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {activeLetter.message}
              </p>

              <p className="font-handwritten text-2xl text-[#6366F1] pt-2">
                — Always yours, {senderName}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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

export default OpenWhenTemplate;
