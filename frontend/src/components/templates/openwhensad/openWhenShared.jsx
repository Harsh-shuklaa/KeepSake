import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MailOpen, Heart, Sparkles } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection, useStudioEdit } from '../../studio/StudioEditContext';

const ENVELOPE_ACCENTS = [
  'bg-[#FDF5F7] border-[#F4D8DC] text-[#7A3E4E]',
  'bg-[#F4F1FA] border-[#DDD6FE] text-[#4E427A]',
  'bg-[#FAF6EE] border-[#EAD9B7] text-[#6B5432]',
  'bg-[#F2F7F5] border-[#CBE0D6] text-[#35594A]',
];

export function ScrapbookIntroStage({
  recipientName,
  introHeading,
  introSubtext,
  onUnseal,
  accentColor = '#8478B8',
}) {
  const [step, setStep] = useState('intro'); // 'intro' | 'envelope'

  return (
    <div className="min-h-[78vh] flex items-center justify-center px-4 py-12">
      <AnimatePresence mode="wait">
        {step === 'intro' ? (
          <motion.div
            key="intro"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="max-w-lg w-full bg-[#FFFDF9] rounded-[2rem] border border-[#EAE2D6] shadow-lg p-8 sm:p-12 text-center space-y-6"
          >
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F4D8DC]/45 text-[#8478B8] flex items-center justify-center shadow-inner">
              <Mail size={30} />
            </div>
            {recipientName && (
              <p className="text-xs uppercase tracking-[0.22em] font-semibold text-[#8478B8]">
                For {recipientName}
              </p>
            )}
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2A2128] leading-snug">
              {introHeading}
            </h1>
            <p className="text-sm sm:text-base text-[#665963] leading-relaxed">
              {introSubtext}
            </p>
            <button
              type="button"
              onClick={() => setStep('envelope')}
              className="px-7 py-3.5 rounded-full text-white text-sm font-semibold shadow-md hover:opacity-95 transition"
              style={{ backgroundColor: accentColor }}
            >
              Open Your Little Happiness ♡
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="envelope"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            className="max-w-md w-full bg-[#FFFDF9] rounded-[2rem] border border-[#EAE2D6] shadow-xl p-8 sm:p-11 text-center space-y-5 relative overflow-hidden"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-[#F4D8DC]/60 border-2 border-[#E7B8C0] flex items-center justify-center text-[#7A3E4E]">
              <MailOpen size={32} />
            </div>
            <p className="font-serif italic text-2xl text-[#2A2128]">Hey You!</p>
            <p className="text-sm text-[#665963] leading-relaxed">
              There&apos;s something here for the days when you need it most.
            </p>
            <button
              type="button"
              onClick={onUnseal}
              className="px-7 py-3 rounded-full text-white text-sm font-semibold shadow-md hover:opacity-95 transition"
              style={{ backgroundColor: accentColor }}
            >
              Unseal Your Letter
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function HandwrittenLetterCard({ heading, content, senderName, recipientName }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#FFFDF9] rounded-[2rem] border border-[#E7DFD3] shadow-sm p-8 sm:p-12 space-y-6 relative"
    >
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#8478B8] font-semibold border-b border-[#F1EAE0] pb-4">
        <EditableText fieldKey="recipientName" label="Recipient's Name" as="span">
          Handwritten For {recipientName || 'You'}
        </EditableText>
        <span>♡</span>
      </div>
      <EditableText fieldKey="letterHeading" label="Letter Heading" as="h2" className="font-serif text-3xl sm:text-4xl font-semibold text-[#2A2128]">
        {heading}
      </EditableText>
      <EditableText fieldKey="letterContent" label="Handwritten Letter" as="p" multiline className="text-base sm:text-lg text-[#433940] leading-relaxed whitespace-pre-line">
        {content}
      </EditableText>
      <EditableText fieldKey="senderName" label="Your Name" as="p" className="font-serif italic text-lg text-[#2A2128] pt-2">
        With all my warmth, {senderName}
      </EditableText>
    </motion.section>
  );
}

export function OpenWhenCollection({ letters = [], maxItems = 3 }) {
  const [openIdx, setOpenIdx] = useState(0);
  const items = (Array.isArray(letters) ? letters : []).slice(0, maxItems);
  if (items.length === 0) return null;

  return (
    <EditableSection fieldKey="openWhenLetters" label="Open When Envelopes">
      <section className="space-y-5">
        <div className="text-center space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8478B8] font-semibold">
            Open When Collection
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A2128]">
            For Every Kind of Day ♡
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            const styleClass = ENVELOPE_ACCENTS[idx % ENVELOPE_ACCENTS.length];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className={`text-left rounded-3xl border p-5 transition shadow-sm hover:shadow-md ${styleClass} ${
                  isOpen ? 'ring-2 ring-[#8478B8]/40' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">
                    Envelope #{idx + 1}
                  </span>
                  {isOpen ? <MailOpen size={16} /> : <Mail size={16} />}
                </div>
                <h3 className="font-serif text-lg font-semibold leading-snug">
                  {item?.title || `Open When #${idx + 1}`}
                </h3>
                {isOpen ? (
                  <p className="mt-3 pt-3 border-t border-current/15 text-sm leading-relaxed opacity-90">
                    {item?.message || item?.content || ''}
                  </p>
                ) : (
                  <p className="mt-2 text-xs opacity-70">Tap to unseal this envelope</p>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </EditableSection>
  );
}

export function PolaroidScrapbookGrid({ photos = [], maxPhotos = 2, title = 'Brighter Days' }) {
  const { isEditable } = useStudioEdit();
  const safePhotos = (Array.isArray(photos) ? photos : []).slice(0, maxPhotos);
  if (safePhotos.length === 0 && !isEditable) return null;

  return (
    <section className="space-y-4">
      <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A2128] text-center">
        {title}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {safePhotos.map((photo, idx) => {
          const src = typeof photo === 'string' ? photo : photo?.url;
          const caption = typeof photo === 'object' ? photo?.caption : '';
          if (!src) return null;
          const tilt = idx % 2 === 0 ? '-rotate-1' : 'rotate-1';
          return (
            <EditableImage key={idx} index={idx} label="Polaroid Photo">
              <figure
                className={`bg-white p-3 pb-5 rounded-xl border border-[#EAE2D6] shadow-md transition hover:rotate-0 ${tilt}`}
              >
                <div className="w-16 h-3 bg-[#F4D8DC]/75 mx-auto -mt-4 mb-2 rounded-sm" />
                <CroppedPhoto
                  src={src}
                  crop={photo?.crop}
                  alt={caption || `Memory ${idx + 1}`}
                  className="w-full h-48 object-cover rounded-md"
                />
                {caption && (
                  <figcaption className="mt-3 text-center font-serif italic text-sm text-[#433940]">
                    {caption}
                  </figcaption>
                )}
              </figure>
            </EditableImage>
          );
        })}
        {isEditable && safePhotos.length < maxPhotos && (
          <EditableImage index={safePhotos.length} label="Polaroid Photo">
            <div className="bg-white/70 p-4 rounded-xl border-2 border-dashed border-[#D6CEC2] h-56 flex flex-col items-center justify-center text-center gap-1.5">
              <span className="text-xs font-semibold text-[#8478B8]">+ Add Polaroid Photo</span>
              <span className="text-[11px] text-[#665963]">
                {safePhotos.length}/{maxPhotos} uploaded
              </span>
            </div>
          </EditableImage>
        )}
      </div>
    </section>
  );
}

export function HiddenSurpriseCard({ prompt, message }) {
  const [revealed, setRevealed] = useState(false);
  if (!prompt && !message) return null;

  return (
    <section className="bg-[#F4F1FA] rounded-[2rem] border border-[#DDD6FE] p-7 sm:p-9 text-center space-y-4">
      <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#6B5B95]">
        <Sparkles size={14} />
        <span>Hidden Surprise</span>
      </div>
      <EditableText fieldKey="surprisePrompt" label="Hidden Surprise Prompt" as="h3" className="font-serif text-2xl font-semibold text-[#2A2128]">
        {prompt || "Psst... There's One More Thing For You."}
      </EditableText>
      {!revealed ? (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="px-6 py-2.5 rounded-full bg-[#8478B8] text-white text-xs font-semibold shadow-sm hover:opacity-95 transition"
        >
          Tap to Reveal
        </button>
      ) : (
        <EditableText
          fieldKey="surpriseMessage"
          label="Hidden Surprise Message"
          as="p"
          multiline
          className="max-w-xl mx-auto text-base text-[#3D3354] bg-white rounded-2xl p-5 border border-[#E6E0F5] shadow-sm"
        >
          {message}
        </EditableText>
      )}
    </section>
  );
}

export function ScrapbookClosingCard({ heading, message, senderName }) {
  return (
    <footer className="bg-[#FFFDF9] rounded-[2rem] border border-[#EAE2D6] p-8 sm:p-10 text-center space-y-3 shadow-sm">
      <motion.div
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ repeat: Infinity, duration: 2.4 }}
        className="w-11 h-11 mx-auto rounded-full bg-[#F4D8DC]/60 text-[#B85A70] flex items-center justify-center"
      >
        <Heart size={20} className="fill-current" />
      </motion.div>
      <EditableText fieldKey="closingHeading" label="Closing Heading" as="h2" className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A2128]">
        {heading || "Remember, You're Never Alone."}
      </EditableText>
      <EditableText fieldKey="closingMessage" label="Closing Message" as="p" multiline className="text-sm sm:text-base text-[#665963] max-w-lg mx-auto">
        {message}
      </EditableText>
      {senderName && (
        <p className="text-xs uppercase tracking-widest text-[#8478B8] font-semibold pt-2">
          Always here — {senderName}
        </p>
      )}
    </footer>
  );
}
