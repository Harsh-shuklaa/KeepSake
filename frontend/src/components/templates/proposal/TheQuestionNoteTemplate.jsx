import React from 'react';
import { motion } from 'framer-motion';
import { Gem, Heart } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';

export default function TheQuestionNoteTemplate({ content = {} }) {
  const {
    senderName = 'Arjun',
    recipientName = 'Diya',
    heading = 'Every road led me to you',
    proposalLetter = '',
    questionText = 'Will you marry me?',
    signature = `Forever yours, ${senderName}`,
    photos = [],
  } = content;

  const { isEditable } = useStudioEdit();
  const visiblePhotos = (Array.isArray(photos) ? photos : []).slice(0, 6);

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#261E18] py-12 px-4 sm:px-6 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#EFE4CE] shadow-sm p-8 sm:p-12 space-y-8"
      >
        <div className="flex items-center justify-between border-b border-[#F4ECD8] pb-5">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#B58E3E] font-semibold">
            <Gem size={14} />
            <span>A Forever Question</span>
          </div>
          {recipientName && (
            <span className="text-xs font-medium text-[#7C6A58]">For {recipientName}</span>
          )}
        </div>

        <header className="space-y-3">
          <EditableText fieldKey="heading" label="Opening Headline" as="h1" className="font-serif text-3xl sm:text-4xl font-semibold text-[#261E18] leading-tight">
            {heading}
          </EditableText>
          <div className="w-12 h-0.5 bg-[#B58E3E]/60 rounded-full" />
        </header>

        <EditableText fieldKey="proposalLetter" label="Your Proposal Letter" as="article" multiline className="text-[#463A30] text-base sm:text-lg leading-relaxed whitespace-pre-line">
          {proposalLetter}
        </EditableText>

        {(visiblePhotos.length > 0 || isEditable) && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {visiblePhotos.map((photo, idx) => {
              const src = typeof photo === 'string' ? photo : photo?.url;
              const caption = typeof photo === 'object' ? photo?.caption : '';
              if (!src) return null;
              return (
                <EditableImage key={idx} index={idx} label="Cherished Photo">
                  <figure className="rounded-2xl overflow-hidden border border-[#EFE4CE] bg-[#FAF6EE]">
                    <CroppedPhoto
                      src={src}
                      crop={photo?.crop}
                      alt={caption || `Memory ${idx + 1}`}
                      className="w-full h-52 object-cover"
                    />
                    {caption && (
                      <figcaption className="px-3 py-2 text-xs text-[#6B5A48] italic">
                        {caption}
                      </figcaption>
                    )}
                  </figure>
                </EditableImage>
              );
            })}
            {isEditable && visiblePhotos.length < 6 && (
              <EditableImage index={visiblePhotos.length} label="Cherished Photo">
                <div className="rounded-2xl border-2 border-dashed border-[#E6D4B2] bg-[#FAF6EE] h-52 flex flex-col items-center justify-center text-center gap-1">
                  <span className="text-xs font-semibold text-[#B58E3E]">+ Add Photo</span>
                  <span className="text-[11px] text-[#7C6A58]">{visiblePhotos.length}/6</span>
                </div>
              </EditableImage>
            )}
          </section>
        )}

        <div className="rounded-2xl bg-[#FAF6EE] border border-[#E6D4B2] p-6 text-center space-y-2">
          <Heart size={20} className="mx-auto text-[#B58E3E]" />
          <EditableText fieldKey="questionText" label="The Big Question" as="p" className="font-serif text-2xl sm:text-3xl font-semibold text-[#261E18]">
            {questionText}
          </EditableText>
        </div>

        <footer className="pt-4 border-t border-[#F4ECD8] flex items-center justify-between text-sm text-[#7C6A58]">
          <EditableText fieldKey="signature" label="Signature" as="span" className="font-serif italic text-base text-[#261E18]">
            {signature}
          </EditableText>
          {senderName && <span className="text-xs">From {senderName}</span>}
        </footer>
      </motion.div>
    </div>
  );
}
