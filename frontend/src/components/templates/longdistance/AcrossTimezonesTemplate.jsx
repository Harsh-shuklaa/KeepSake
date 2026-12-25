import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Sparkles, Heart, Send } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';

function StarlitCountdown({ targetDate }) {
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
          className="rounded-2xl p-3 border border-[#7DD3FC]/30 bg-[#1E293B] text-center"
        >
          <p className="text-2xl font-bold font-serif text-[#7DD3FC]">
            {String(val).padStart(2, '0')}
          </p>
          <p className="text-[10px] uppercase tracking-wider text-slate-400">{label}</p>
        </div>
      ))}
    </div>
  );
}

export default function AcrossTimezonesTemplate({ content = {} }) {
  const {
    senderName = 'Ayaan',
    recipientName = 'Zara',
    cityFrom = 'Delhi',
    cityTo = 'Singapore',
    nextMeetDate = '2027-03-01',
    heading = 'No distance can dim what we have',
    letterTitle = 'Across every mile and timezone,',
    letterContent = '',
    hugButtonText = 'Send a Virtual Hug',
    photos = [],
  } = content;

  const { isEditable } = useStudioEdit();
  const [hugSent, setHugSent] = useState(false);
  const safePhotos = (Array.isArray(photos) ? photos : []).slice(0, 40);

  return (
    <div className="min-h-screen bg-[#0F172A] text-[#F8FAFC] py-12 px-4 sm:px-6 font-sans">
      <div className="max-w-3xl mx-auto space-y-10">
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-[#1E293B] border border-[#7DD3FC]/25 p-8 sm:p-12 text-center space-y-5 shadow-xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#7DD3FC]/15 text-[#7DD3FC] text-xs font-semibold uppercase tracking-widest">
            <Globe size={14} />
            <span>{cityFrom} ↔ {cityTo}</span>
          </div>
          <EditableText fieldKey="heading" label="Hero Headline" as="h1" className="font-serif text-3xl sm:text-5xl font-semibold text-white leading-tight">
            {heading}
          </EditableText>
          {nextMeetDate && <StarlitCountdown targetDate={nextMeetDate} />}
        </motion.header>

        <section className="rounded-3xl bg-[#1E293B] border border-slate-700/80 p-8 sm:p-12 space-y-6">
          <div className="flex items-center justify-between text-xs text-[#7DD3FC] uppercase tracking-[0.2em] font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles size={13} />
              <span>For {recipientName}</span>
            </span>
            <span>From {senderName}</span>
          </div>
          <EditableText fieldKey="letterTitle" label="Letter Salutation" as="h2" className="font-serif text-2xl sm:text-3xl font-semibold text-white">
            {letterTitle}
          </EditableText>
          <EditableText fieldKey="letterContent" label="Heartfelt Letter" as="p" multiline className="text-base sm:text-lg text-slate-300 leading-relaxed whitespace-pre-line">
            {letterContent}
          </EditableText>
        </section>

        {(safePhotos.length > 0 || isEditable) && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-white">
              Memories Across The Miles
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {safePhotos.map((photo, idx) => {
                const src = typeof photo === 'string' ? photo : photo?.url;
                const caption = typeof photo === 'object' ? photo?.caption : '';
                if (!src) return null;
                return (
                  <EditableImage key={idx} index={idx} label="Memory Photo">
                    <figure className="rounded-2xl overflow-hidden bg-[#1E293B] border border-slate-700">
                      <CroppedPhoto
                        src={src}
                        crop={photo?.crop}
                        alt={caption || `Memory ${idx + 1}`}
                        className="w-full h-44 object-cover"
                      />
                      {caption && (
                        <figcaption className="p-2.5 text-xs text-slate-300 italic">
                          {caption}
                        </figcaption>
                      )}
                    </figure>
                  </EditableImage>
                );
              })}
              {isEditable && safePhotos.length < 40 && (
                <EditableImage index={safePhotos.length} label="Memory Photo">
                  <div className="rounded-2xl border-2 border-dashed border-slate-600 bg-[#1E293B] h-44 flex flex-col items-center justify-center text-center gap-1">
                    <span className="text-xs font-semibold text-[#7DD3FC]">+ Add Photo</span>
                    <span className="text-[11px] text-slate-400">{safePhotos.length}/40</span>
                  </div>
                </EditableImage>
              )}
            </div>
          </section>
        )}

        <section className="rounded-3xl bg-gradient-to-b from-[#1E293B] to-[#0F172A] border border-[#7DD3FC]/35 p-8 text-center space-y-4">
          <Heart size={24} className="mx-auto text-[#7DD3FC]" />
          <p className="font-serif text-2xl font-semibold text-white">
            Thinking of you right now
          </p>
          <button
            type="button"
            onClick={() => setHugSent(true)}
            className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold transition ${
              hugSent
                ? 'bg-[#7DD3FC]/20 border border-[#7DD3FC] text-[#7DD3FC]'
                : 'bg-[#7DD3FC] text-[#0F172A] hover:bg-[#BAE6FD]'
            }`}
          >
            <Send size={15} />
            <span>{hugSent ? `Virtual Hug Sent to ${senderName}!` : hugButtonText}</span>
          </button>
        </section>
      </div>
    </div>
  );
}
