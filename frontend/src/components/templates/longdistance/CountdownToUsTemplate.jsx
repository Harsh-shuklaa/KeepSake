import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Clock, Heart, Calendar } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection, useStudioEdit } from '../../studio/StudioEditContext';

function ReunionCountdown({ targetDate, dark = false }) {
  const [diff, setDiff] = useState(null);

  useEffect(() => {
    if (!targetDate) return;
    const calc = () => {
      const ms = new Date(targetDate).getTime() - Date.now();
      if (Number.isNaN(ms)) return setDiff(null);
      const abs = Math.max(0, ms);
      setDiff({
        days: Math.floor(abs / 86400000),
        hours: Math.floor((abs / 3600000) % 24),
        mins: Math.floor((abs / 60000) % 60),
        secs: Math.floor((abs / 1000) % 60),
      });
    };
    calc();
    const timer = setInterval(calc, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (!targetDate || !diff) return null;

  return (
    <div className="grid grid-cols-4 gap-2.5 max-w-md mx-auto">
      {[
        ['Days', diff.days],
        ['Hours', diff.hours],
        ['Mins', diff.mins],
        ['Secs', diff.secs],
      ].map(([label, val]) => (
        <div
          key={label}
          className={`rounded-2xl p-3 border text-center ${
            dark
              ? 'bg-[#1E293B] border-[#7DD3FC]/30 text-[#F8FAFC]'
              : 'bg-[#EEF1F9] border-[#DCE3F5] text-[#1C243B]'
          }`}
        >
          <p className={`text-2xl font-bold font-serif ${dark ? 'text-[#7DD3FC]' : 'text-[#4A5D9E]'}`}>
            {String(val).padStart(2, '0')}
          </p>
          <p className="text-[10px] uppercase tracking-wider opacity-70">{label}</p>
        </div>
      ))}
    </div>
  );
}

export default function CountdownToUsTemplate({ content = {} }) {
  const {
    senderName = 'Riya',
    recipientName = 'Dev',
    cityFrom = 'Mumbai',
    cityTo = 'Toronto',
    nextMeetDate = '2027-02-14',
    heading = 'Counting down the days until I see you',
    introMessage = '',
    missList = [],
    timeline = [],
    photos = [],
  } = content;

  const { isEditable } = useStudioEdit();
  const safeMiss = Array.isArray(missList) ? missList : [];
  const safeTimeline = Array.isArray(timeline) ? timeline : [];
  const safePhotos = (Array.isArray(photos) ? photos : []).slice(0, 18);

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-[#1C243B] py-12 px-4 sm:px-6 font-sans">
      <div className="max-w-3xl mx-auto space-y-10">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-[#DCE3F5] p-8 sm:p-12 shadow-sm text-center space-y-5"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EEF1F9] text-[#4A5D9E] text-xs font-semibold uppercase tracking-widest">
            <Globe size={14} />
            <span>{cityFrom} ↔ {cityTo}</span>
          </div>
          <EditableText fieldKey="heading" label="Headline" as="h1" className="font-serif text-3xl sm:text-5xl font-semibold text-[#1C243B] leading-tight">
            {heading}
          </EditableText>
          <EditableText fieldKey="introMessage" label="Opening Note" as="p" multiline className="text-base sm:text-lg text-[#4B587C] leading-relaxed max-w-xl mx-auto whitespace-pre-line">
            {introMessage}
          </EditableText>
          {nextMeetDate && (
            <div className="pt-2 space-y-2">
              <p className="text-xs uppercase tracking-widest text-[#4A5D9E] font-semibold inline-flex items-center gap-1.5">
                <Calendar size={13} />
                <span>Next Reunion Countdown</span>
              </p>
              <ReunionCountdown targetDate={nextMeetDate} />
            </div>
          )}
        </motion.header>

        {safeMiss.length > 0 && (
          <EditableSection fieldKey="missList" label="Things I Miss Most">
            <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1C243B] flex items-center gap-2">
              <Heart size={18} className="text-[#4A5D9E]" />
              <span>Things I Miss Most</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {safeMiss.map((item, idx) => {
                const text = typeof item === 'string' ? item : item?.title || item?.text || '';
                return (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white border border-[#DCE3F5] shadow-sm space-y-1.5"
                  >
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-[#4A5D9E]">
                      #{idx + 1}
                    </p>
                    <p className="text-sm sm:text-base text-[#1C243B] font-medium leading-snug">
                      {text}
                    </p>
                  </div>
                );
              })}
            </div>
            </section>
          </EditableSection>
        )}

        {safeTimeline.length > 0 && (
          <EditableSection fieldKey="timeline" label="Visits & Milestones">
            <section className="bg-white rounded-3xl border border-[#DCE3F5] p-7 sm:p-9 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#1C243B] flex items-center gap-2">
              <Clock size={18} className="text-[#4A5D9E]" />
              <span>Visits &amp; Milestones</span>
            </h2>
            <div className="space-y-4 border-l-2 border-[#DCE3F5] pl-5">
              {safeTimeline.map((entry, idx) => (
                <div key={idx} className="relative space-y-1">
                  <span className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-[#4A5D9E] ring-4 ring-white" />
                  {entry?.date && (
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#4A5D9E]">
                      {entry.date}
                    </p>
                  )}
                  <h3 className="font-serif text-lg font-semibold text-[#1C243B]">
                    {entry?.title}
                  </h3>
                  {entry?.description && (
                    <p className="text-sm text-[#4B587C] leading-relaxed">
                      {entry.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
            </section>
          </EditableSection>
        )}

        {(safePhotos.length > 0 || isEditable) && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1C243B]">
              Our Memories Together
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {safePhotos.map((photo, idx) => {
                const src = typeof photo === 'string' ? photo : photo?.url;
                const caption = typeof photo === 'object' ? photo?.caption : '';
                if (!src) return null;
                return (
                  <EditableImage key={idx} index={idx} label="Shared Photo">
                    <figure className="rounded-2xl overflow-hidden bg-white border border-[#DCE3F5] shadow-sm">
                      <CroppedPhoto
                        src={src}
                        crop={photo?.crop}
                        alt={caption || `Memory ${idx + 1}`}
                        className="w-full h-44 object-cover"
                      />
                      {caption && (
                        <figcaption className="p-2.5 text-xs text-[#4B587C] italic">
                          {caption}
                        </figcaption>
                      )}
                    </figure>
                  </EditableImage>
                );
              })}
              {isEditable && safePhotos.length < 18 && (
                <EditableImage index={safePhotos.length} label="Shared Photo">
                  <div className="rounded-2xl border-2 border-dashed border-[#DCE3F5] bg-white h-44 flex flex-col items-center justify-center text-center gap-1">
                    <span className="text-xs font-semibold text-[#4A5D9E]">+ Add Photo</span>
                    <span className="text-[11px] text-[#4B587C]">{safePhotos.length}/18</span>
                  </div>
                </EditableImage>
              )}
            </div>
          </section>
        )}

        <footer className="text-center text-sm text-[#4B587C] pt-2">
          Counting every mile for {recipientName} — <span className="font-semibold text-[#1C243B]">{senderName}</span>
        </footer>
      </div>
    </div>
  );
}
