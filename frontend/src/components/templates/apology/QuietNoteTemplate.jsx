import React from 'react';
import { motion } from 'framer-motion';
import { Feather } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';

export default function QuietNoteTemplate({ content = {} }) {
  const {
    senderName = 'Rohan',
    recipientName = 'Ananya',
    heading = 'I am truly sorry',
    apologyLetter = '',
    signature = `Always yours, ${senderName}`,
    photos = [],
  } = content;

  const { isEditable } = useStudioEdit();
  const visiblePhotos = (Array.isArray(photos) ? photos : []).slice(0, 6);

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#1E293B] py-12 px-4 sm:px-6 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-12 space-y-8"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-5">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-500 font-semibold">
            <Feather size={14} className="text-slate-600" />
            <span>A Quiet Note</span>
          </div>
          {recipientName && (
            <span className="text-xs font-medium text-slate-500">
              For {recipientName}
            </span>
          )}
        </div>

        <header className="space-y-3">
          <EditableText fieldKey="heading" label="Opening Heading" as="h1" className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
            {heading}
          </EditableText>
          <div className="w-12 h-0.5 bg-slate-300 rounded-full" />
        </header>

        <EditableText fieldKey="apologyLetter" label="Your Apology Letter" as="article" multiline className="text-slate-700 text-base sm:text-lg leading-relaxed whitespace-pre-line font-normal">
          {apologyLetter}
        </EditableText>

        {(visiblePhotos.length > 0 || isEditable) && (
          <section className="pt-2 space-y-3">
            <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
              Moments I Cherish
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {visiblePhotos.map((photo, idx) => {
                const src = typeof photo === 'string' ? photo : photo?.url;
                const caption = typeof photo === 'object' ? photo?.caption : '';
                if (!src) return null;
                return (
                  <EditableImage key={idx} index={idx} label="Keepsake Photo">
                    <figure className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                      <CroppedPhoto
                        src={src}
                        crop={photo?.crop}
                        alt={caption || `Memory ${idx + 1}`}
                        className="w-full h-52 object-cover"
                      />
                      {caption && (
                        <figcaption className="px-3 py-2 text-xs text-slate-600 italic">
                          {caption}
                        </figcaption>
                      )}
                    </figure>
                  </EditableImage>
                );
              })}
              {isEditable && visiblePhotos.length < 6 && (
                <EditableImage index={visiblePhotos.length} label="Keepsake Photo">
                  <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 h-52 flex flex-col items-center justify-center text-center gap-1">
                    <span className="text-xs font-semibold text-slate-600">+ Add Photo</span>
                    <span className="text-[11px] text-slate-400">{visiblePhotos.length}/6</span>
                  </div>
                </EditableImage>
              )}
            </div>
          </section>
        )}

        <footer className="pt-6 border-t border-slate-100 flex items-center justify-between text-sm text-slate-600">
          <EditableText fieldKey="signature" label="Closing Signature" as="span" className="font-serif italic text-base text-slate-800">
            {signature}
          </EditableText>
          {senderName && <span className="text-xs text-slate-400">From {senderName}</span>}
        </footer>
      </motion.div>
    </div>
  );
}
