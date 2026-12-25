import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HeartHandshake, Sparkles, Clock, Check } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection, useStudioEdit } from '../../studio/StudioEditContext';

export default function PeaceOfferingTemplate({ content = {} }) {
  const {
    senderName = 'Kabir',
    recipientName = 'Meera',
    heading = 'Let me make this right',
    apologyMessage = '',
    promises = [],
    timeline = [],
    photos = [],
  } = content;

  const { isEditable } = useStudioEdit();
  const [revealedPromises, setRevealedPromises] = useState({});
  const safePromises = Array.isArray(promises) ? promises : [];
  const safeTimeline = Array.isArray(timeline) ? timeline : [];
  const safePhotos = (Array.isArray(photos) ? photos : []).slice(0, 18);

  const togglePromise = (idx) => {
    setRevealedPromises((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="min-h-screen bg-[#F7F5F2] text-[#1F2924] py-12 px-4 sm:px-6 font-sans">
      <div className="max-w-3xl mx-auto space-y-10">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-[#E5E0D8] p-8 sm:p-12 shadow-sm text-center space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8EFEA] text-[#3F6251] text-xs font-semibold uppercase tracking-widest">
            <HeartHandshake size={14} />
            <span>A Peace Offering for {recipientName}</span>
          </div>
          <EditableText fieldKey="heading" label="Apology Headline" as="h1" className="font-serif text-3xl sm:text-5xl font-semibold text-[#1F2924] leading-tight">
            {heading}
          </EditableText>
          <EditableText fieldKey="apologyMessage" label="Sincere Message" as="p" multiline className="text-base sm:text-lg text-[#4B5951] leading-relaxed max-w-xl mx-auto whitespace-pre-line">
            {apologyMessage}
          </EditableText>
        </motion.header>

        {/* Interactive Promises */}
        {safePromises.length > 0 && (
          <EditableSection fieldKey="promises" label="Promises To Keep">
            <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#1F2924] flex items-center gap-2">
                <Sparkles size={18} className="text-[#3F6251]" />
                <span>My Promises To You</span>
              </h2>
              <span className="text-xs text-[#6B7A72]">Tap each card</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {safePromises.map((item, idx) => {
                const text = typeof item === 'string' ? item : item?.title || item?.text || '';
                const isOpen = revealedPromises[idx] !== false;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => togglePromise(idx)}
                    className={`text-left p-5 rounded-2xl border transition ${
                      isOpen
                        ? 'bg-white border-[#3F6251]/30 shadow-sm'
                        : 'bg-[#EEF2EF] border-[#D9E2DC]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#3F6251] text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        <Check size={13} />
                      </span>
                      <div className="space-y-1">
                        <p className="text-[11px] uppercase tracking-wider font-semibold text-[#3F6251]">
                          Promise {idx + 1}
                        </p>
                        <p className="text-sm sm:text-base text-[#1F2924] font-medium leading-snug">
                          {text}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            </section>
          </EditableSection>
        )}

        {/* Timeline */}
        {safeTimeline.length > 0 && (
          <EditableSection fieldKey="timeline" label="Moments Worth Protecting">
            <section className="bg-white rounded-3xl border border-[#E5E0D8] p-7 sm:p-9 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#1F2924] flex items-center gap-2">
              <Clock size={18} className="text-[#3F6251]" />
              <span>Moments Worth Protecting</span>
            </h2>
            <div className="space-y-4 border-l-2 border-[#D9E2DC] pl-5">
              {safeTimeline.map((entry, idx) => (
                <div key={idx} className="relative space-y-1">
                  <span className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#3F6251] ring-4 ring-white" />
                  {entry?.date && (
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#3F6251]">
                      {entry.date}
                    </p>
                  )}
                  <h3 className="font-serif text-lg font-semibold text-[#1F2924]">
                    {entry?.title}
                  </h3>
                  {entry?.description && (
                    <p className="text-sm text-[#4B5951] leading-relaxed">
                      {entry.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
            </section>
          </EditableSection>
        )}

        {/* Photos */}
        {(safePhotos.length > 0 || isEditable) && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1F2924]">
              Our Memories Together
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {safePhotos.map((photo, idx) => {
                const src = typeof photo === 'string' ? photo : photo?.url;
                const caption = typeof photo === 'object' ? photo?.caption : '';
                if (!src) return null;
                return (
                  <EditableImage key={idx} index={idx} label="Shared Photo">
                    <figure className="rounded-2xl overflow-hidden bg-white border border-[#E5E0D8] shadow-sm">
                      <CroppedPhoto
                        src={src}
                        crop={photo?.crop}
                        alt={caption || `Memory ${idx + 1}`}
                        className="w-full h-44 object-cover"
                      />
                      {caption && (
                        <figcaption className="p-2.5 text-xs text-[#4B5951] italic">
                          {caption}
                        </figcaption>
                      )}
                    </figure>
                  </EditableImage>
                );
              })}
              {isEditable && safePhotos.length < 18 && (
                <EditableImage index={safePhotos.length} label="Shared Photo">
                  <div className="rounded-2xl border-2 border-dashed border-[#D9E2DC] bg-white h-44 flex flex-col items-center justify-center text-center gap-1">
                    <span className="text-xs font-semibold text-[#3F6251]">+ Add Photo</span>
                    <span className="text-[11px] text-[#6B7A72]">{safePhotos.length}/18</span>
                  </div>
                </EditableImage>
              )}
            </div>
          </section>
        )}

        <footer className="text-center text-sm text-[#6B7A72] pt-2">
          Written with sincerity by <span className="font-semibold text-[#1F2924]">{senderName}</span>
        </footer>
      </div>
    </div>
  );
}
