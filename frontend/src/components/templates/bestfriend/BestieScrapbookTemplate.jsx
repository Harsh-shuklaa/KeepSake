import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Camera, Sparkles } from 'lucide-react';
import { resolveBirthdayPhotos, PhotoLightbox, WashiTape, DoodleStar } from '../birthday/birthdayShared';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';

const ROTATIONS = ['-rotate-2', 'rotate-2', '-rotate-1', 'rotate-1', '-rotate-3', 'rotate-2'];
const WASHI = ['bg-blue-200/80', 'bg-amber-200/85', 'bg-rose-200/80', 'bg-emerald-200/75'];

const BestieScrapbookTemplate = ({ content = {}, isPreview = false }) => {
  const [activePage, setActivePage] = useState('all'); // all | polaroids | timeline | notes
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const senderName = content.senderName || 'Naina';
  const recipientName = content.recipientName || 'Rhea';
  const heading = content.heading || 'The Bestie Scrapbook';
  const memories = Array.isArray(content.memories) && content.memories.length > 0
    ? content.memories.filter(Boolean)
    : [
        'The time we missed our train and turned it into a mini-vacation',
        'Laughing in the back row until we got kicked out',
        'Sharing one umbrella in a monsoon and still getting soaked',
      ];
  const timeline = Array.isArray(content.timeline) && content.timeline.length > 0
    ? content.timeline
    : [
        { date: '2019', text: 'Met by pure coincidence and instantly clicked.' },
        { date: '2022', text: 'Survived exams, heartbreaks, and late-night calls.' },
        { date: 'Today', text: 'Still my #1 human on the planet.' },
      ];
  const notes =
    content.notes ||
    'Thank you for never letting me do stupid things... alone. Love you forever, bestie!';
  const photos = resolveBirthdayPhotos(content.photos);

  const pages = [
    { id: 'all', label: 'Full Scrapbook', icon: BookOpen },
    { id: 'polaroids', label: 'Polaroids', icon: Camera },
    { id: 'timeline', label: 'Timeline', icon: Clock },
    { id: 'notes', label: 'Notes', icon: Sparkles },
  ];

  return (
    <div className="min-h-full w-full scrapbook-paper-bg bg-[#FBF5E9] text-[#24201C] relative overflow-hidden">
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-8">
        {/* Scrapbook Cover */}
        <header className="relative bg-white/95 rounded-2xl p-6 sm:p-9 border border-[#E5DAC7] shadow-sm text-center space-y-3">
          <WashiTape colorClass="bg-blue-200/85" className="absolute -top-2 left-8 -rotate-6" />
          <WashiTape colorClass="bg-amber-200/85" className="absolute -top-2 right-8 rotate-6" />
          <DoodleStar className="absolute top-4 left-5 text-[#2563EB]/50" />

          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#2563EB]">
            {recipientName} &amp; {senderName} · Friendship Archive
          </p>
          <EditableText fieldKey="heading" label="Scrapbook Title" as="h1" className="font-handwritten text-4xl sm:text-6xl text-[#24201C]">{heading}</EditableText>

          {/* Interactive Page Tabs */}
          <div className="flex flex-wrap justify-center gap-2 pt-3">
            {pages.map((pg) => {
              const Icon = pg.icon;
              const active = activePage === pg.id;
              return (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => setActivePage(pg.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                    active
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-[#FBF5E9] text-[#24201C] border-[#E5DAC7] hover:border-[#2563EB]'
                  }`}
                >
                  <Icon size={13} /> {pg.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Polaroids Page */}
        {(activePage === 'all' || activePage === 'polaroids') && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {photos.map((photo, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: Math.min(idx * 0.05, 0.3) }}
                onClick={() => !isPreview && setLightboxIdx(idx)}
                className={`relative bg-white p-3 pb-7 shadow-md border border-stone-200 transition hover:scale-[1.03] hover:z-20 ${
                  ROTATIONS[idx % ROTATIONS.length]
                } ${isPreview ? '' : 'cursor-pointer'}`}
              >
                <WashiTape
                  colorClass={WASHI[idx % WASHI.length]}
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 -rotate-3 z-10"
                />
                <EditableImage index={idx} label={`Polaroid #${idx + 1}`}>
                  <div className="aspect-square overflow-hidden bg-stone-100">
                    <CroppedPhoto
                      src={photo.src}
                      alt={photo.caption || `Scrapbook photo ${idx + 1}`}
                      crop={photo.crop}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </EditableImage>
                <p className="font-handwritten text-xl text-stone-700 text-center mt-3 leading-tight">
                  {photo.caption || `Snapshot #${idx + 1}`}
                </p>
              </motion.div>
            ))}
          </section>
        )}

        {/* Timeline Page */}
        {(activePage === 'all' || activePage === 'timeline') && timeline.length > 0 && (
          <section className="bg-white/95 rounded-2xl p-6 sm:p-8 border border-[#E5DAC7] shadow-sm space-y-5">
            <h2 className="font-handwritten text-3xl text-center text-[#2563EB]">
              Our Friendship Timeline
            </h2>
            <EditableSection fieldKey="timeline" label="Friendship Timeline">
              <div className="space-y-4 max-w-xl mx-auto">
                {timeline.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-4">
                    <span className="shrink-0 px-3 py-1 rounded-full bg-[#FDE68A] text-[#24201C] text-xs font-bold">
                      {item.date || `Chapter ${idx + 1}`}
                    </span>
                    <p className="text-sm text-stone-700 pt-0.5">{item.text}</p>
                  </div>
                ))}
              </div>
            </EditableSection>
          </section>
        )}

        {/* Funny Memories & Handwritten Note Page */}
        {(activePage === 'all' || activePage === 'notes') && (
          <section className="space-y-6">
            {memories.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {memories.map((mem, idx) => (
                  <div
                    key={idx}
                    className={`relative p-5 rounded-xl border shadow-sm ${
                      idx % 3 === 0
                        ? 'bg-[#FFF9DC] border-amber-200 -rotate-1'
                        : idx % 3 === 1
                        ? 'bg-[#EFF6FF] border-blue-200 rotate-1'
                        : 'bg-[#FCEEF0] border-rose-200 -rotate-1'
                    }`}
                  >
                    <WashiTape colorClass={WASHI[idx % WASHI.length]} className="mx-auto -mt-7 mb-3" />
                    <p className="font-handwritten text-2xl text-stone-800 text-center leading-snug">
                      “{mem}”
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="relative bg-white rounded-2xl p-7 sm:p-9 border border-[#E5DAC7] shadow-sm text-center space-y-3">
              <WashiTape colorClass="bg-amber-200/80" className="mx-auto -mt-10 mb-2" />
              <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
                Handwritten Note
              </p>
              <EditableText fieldKey="notes" label="Handwritten Note" as="p" multiline className="font-handwritten text-2xl sm:text-3xl text-stone-800 leading-relaxed whitespace-pre-line">
                {notes}
              </EditableText>
              <p className="font-handwritten text-2xl text-[#2563EB] pt-1">— <EditableText fieldKey="senderName" label="Your Name" as="span">{senderName}</EditableText></p>
            </div>
          </section>
        )}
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

export default BestieScrapbookTemplate;
