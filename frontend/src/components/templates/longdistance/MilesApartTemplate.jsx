import React from 'react';
import { motion } from 'framer-motion';
import { Globe, MapPin } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';

export default function MilesApartTemplate({ content = {} }) {
  const {
    senderName = 'Karan',
    recipientName = 'Sana',
    cityFrom = 'Bengaluru',
    cityTo = 'London',
    heading = 'Same sky, different timezones',
    letterContent = '',
    signature = `Missing you always, ${senderName}`,
    photos = [],
  } = content;

  const { isEditable } = useStudioEdit();
  const visiblePhotos = (Array.isArray(photos) ? photos : []).slice(0, 6);

  return (
    <div className="min-h-screen bg-[#EEF1F9] text-[#1E293B] py-12 px-4 sm:px-6 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#D9E1F4] shadow-sm p-8 sm:p-12 space-y-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-5">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#5C6FA8] font-semibold">
            <Globe size={14} />
            <span>Miles Apart</span>
          </div>
          {(cityFrom || cityTo) && (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6FA8] bg-[#EEF1F9] px-3 py-1 rounded-full">
              <MapPin size={12} />
              <span>{cityFrom || 'Here'}</span>
              <span>→</span>
              <span>{cityTo || 'There'}</span>
            </div>
          )}
        </div>

        <header className="space-y-3">
          {recipientName && (
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              For {recipientName}
            </p>
          )}
          <EditableText fieldKey="heading" label="Headline" as="h1" className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
            {heading}
          </EditableText>
        </header>

        <EditableText fieldKey="letterContent" label="Long-Distance Letter" as="article" multiline className="text-slate-700 text-base sm:text-lg leading-relaxed whitespace-pre-line">
          {letterContent}
        </EditableText>

        {(visiblePhotos.length > 0 || isEditable) && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {visiblePhotos.map((photo, idx) => {
              const src = typeof photo === 'string' ? photo : photo?.url;
              const caption = typeof photo === 'object' ? photo?.caption : '';
              if (!src) return null;
              return (
                <EditableImage key={idx} index={idx} label="Keepsake Photo">
                  <figure className="rounded-2xl overflow-hidden border border-[#D9E1F4] bg-[#F8FAFC]">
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
                <div className="rounded-2xl border-2 border-dashed border-[#D9E1F4] bg-[#F8FAFC] h-52 flex flex-col items-center justify-center text-center gap-1">
                  <span className="text-xs font-semibold text-[#5C6FA8]">+ Add Photo</span>
                  <span className="text-[11px] text-slate-400">{visiblePhotos.length}/6</span>
                </div>
              </EditableImage>
            )}
          </section>
        )}

        <footer className="pt-6 border-t border-slate-100 flex items-center justify-between text-sm text-slate-600">
          <EditableText fieldKey="signature" label="Signature" as="span" className="font-serif italic text-base text-slate-800">
            {signature}
          </EditableText>
          {senderName && <span className="text-xs text-slate-400">From {senderName}</span>}
        </footer>
      </motion.div>
    </div>
  );
}
