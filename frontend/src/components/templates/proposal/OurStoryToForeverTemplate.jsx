import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Clock, Heart, Gem } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection, useStudioEdit } from '../../studio/StudioEditContext';

export default function OurStoryToForeverTemplate({ content = {} }) {
  const {
    senderName = 'Vikram',
    recipientName = 'Naina',
    heading = 'From Our First Hello To Forever',
    introMessage = '',
    timeline = [],
    reasons = [],
    questionText = 'Will you spend forever with me?',
    photos = [],
  } = content;

  const { isEditable } = useStudioEdit();
  const safeTimeline = Array.isArray(timeline) ? timeline : [];
  const safeReasons = Array.isArray(reasons) ? reasons : [];
  const safePhotos = (Array.isArray(photos) ? photos : []).slice(0, 18);

  return (
    <div className="min-h-screen bg-[#FDF8F6] text-[#2A181D] py-12 px-4 sm:px-6 font-sans">
      <div className="max-w-3xl mx-auto space-y-10">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-[#F4DCE2] p-8 sm:p-12 shadow-sm text-center space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F9EDF0] text-[#9D4E63] text-xs font-semibold uppercase tracking-widest">
            <Sparkles size={14} />
            <span>For {recipientName}</span>
          </div>
          <EditableText fieldKey="heading" label="Story Headline" as="h1" className="font-serif text-3xl sm:text-5xl font-semibold text-[#2A181D] leading-tight">
            {heading}
          </EditableText>
          <EditableText fieldKey="introMessage" label="Opening Note" as="p" multiline className="text-base sm:text-lg text-[#664850] leading-relaxed max-w-xl mx-auto whitespace-pre-line">
            {introMessage}
          </EditableText>
        </motion.header>

        {safeTimeline.length > 0 && (
          <EditableSection fieldKey="timeline" label="Our Journey Timeline">
            <section className="bg-white rounded-3xl border border-[#F4DCE2] p-7 sm:p-9 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#2A181D] flex items-center gap-2">
              <Clock size={18} className="text-[#9D4E63]" />
              <span>How We Got Here</span>
            </h2>
            <div className="space-y-4 border-l-2 border-[#F4DCE2] pl-5">
              {safeTimeline.map((entry, idx) => (
                <div key={idx} className="relative space-y-1">
                  <span className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#9D4E63] ring-4 ring-white" />
                  {entry?.date && (
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9D4E63]">
                      {entry.date}
                    </p>
                  )}
                  <h3 className="font-serif text-lg font-semibold text-[#2A181D]">
                    {entry?.title}
                  </h3>
                  {entry?.description && (
                    <p className="text-sm text-[#664850] leading-relaxed">
                      {entry.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
            </section>
          </EditableSection>
        )}

        {safeReasons.length > 0 && (
          <EditableSection fieldKey="reasons" label="Reasons I Choose Forever">
            <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#2A181D] flex items-center gap-2">
              <Heart size={18} className="text-[#9D4E63]" />
              <span>Why Forever With You</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {safeReasons.map((item, idx) => {
                const text = typeof item === 'string' ? item : item?.title || item?.text || '';
                return (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white border border-[#F4DCE2] shadow-sm space-y-1.5"
                  >
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-[#9D4E63]">
                      Reason {idx + 1}
                    </p>
                    <p className="text-sm sm:text-base text-[#2A181D] font-medium leading-snug">
                      {text}
                    </p>
                  </div>
                );
              })}
            </div>
            </section>
          </EditableSection>
        )}

        {(safePhotos.length > 0 || isEditable) && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#2A181D]">
              Our Favorite Chapters
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {safePhotos.map((photo, idx) => {
                const src = typeof photo === 'string' ? photo : photo?.url;
                const caption = typeof photo === 'object' ? photo?.caption : '';
                if (!src) return null;
                return (
                  <EditableImage key={idx} index={idx} label="Couple Photo">
                    <figure className="rounded-2xl overflow-hidden bg-white border border-[#F4DCE2] shadow-sm">
                      <CroppedPhoto
                        src={src}
                        crop={photo?.crop}
                        alt={caption || `Memory ${idx + 1}`}
                        className="w-full h-44 object-cover"
                      />
                      {caption && (
                        <figcaption className="p-2.5 text-xs text-[#664850] italic">
                          {caption}
                        </figcaption>
                      )}
                    </figure>
                  </EditableImage>
                );
              })}
              {isEditable && safePhotos.length < 18 && (
                <EditableImage index={safePhotos.length} label="Couple Photo">
                  <div className="rounded-2xl border-2 border-dashed border-[#F4DCE2] bg-white h-44 flex flex-col items-center justify-center text-center gap-1">
                    <span className="text-xs font-semibold text-[#9D4E63]">+ Add Photo</span>
                    <span className="text-[11px] text-[#664850]">{safePhotos.length}/18</span>
                  </div>
                </EditableImage>
              )}
            </div>
          </section>
        )}

        <section className="rounded-3xl bg-[#9D4E63] text-white p-8 sm:p-10 text-center space-y-3 shadow-md">
          <Gem size={26} className="mx-auto text-[#F9DCE3]" />
          <EditableText fieldKey="questionText" label="Proposal Question" as="h2" className="font-serif text-2xl sm:text-4xl font-semibold">
            {questionText}
          </EditableText>
          <p className="text-xs uppercase tracking-[0.2em] text-[#F9DCE3]">
            Forever yours, {senderName}
          </p>
        </section>
      </div>
    </div>
  );
}
