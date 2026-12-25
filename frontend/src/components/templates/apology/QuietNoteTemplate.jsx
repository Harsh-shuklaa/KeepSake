import React from 'react';
import { motion } from 'framer-motion';
import { Feather } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';

export default function QuietNoteTemplate({ content = {} }) {
  const {
    senderName = 'Rohan',
    recipientName = 'Ananya',
    heading = 'I am truly sorry',
    apologyLetter = '',
    signature = `Always yours, ${senderName}`,
    photos = [],
  } = content;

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
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900 leading-tight">
            {heading}
          </h1>
          <div className="w-12 h-0.5 bg-slate-300 rounded-full" />
        </header>

        <article className="text-slate-700 text-base sm:text-lg leading-relaxed whitespace-pre-line font-normal">
          {apologyLetter}
        </article>

        {visiblePhotos.length > 0 && (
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
                  <figure
                    key={idx}
                    className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50"
                  >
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
                );
              })}
            </div>
          </section>
        )}

        <footer className="pt-6 border-t border-slate-100 flex items-center justify-between text-sm text-slate-600">
          <span className="font-serif italic text-base text-slate-800">{signature}</span>
          {senderName && <span className="text-xs text-slate-400">From {senderName}</span>}
        </footer>
      </motion.div>
    </div>
  );
}
