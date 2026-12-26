import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, Infinity as InfinityIcon, MapPin, Moon, Sparkles, Star } from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';

const FONT_DISPLAY = { fontFamily: "'Cinzel', Georgia, serif" };
const FONT_SCRIPT = { fontFamily: "'Alex Brush', 'Great Vibes', cursive" };
const FONT_BODY = { fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" };

const getPhotoSlot = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return { url: raw, caption: '', crop: null };
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const computeMilestone = (dateStr) => {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  const diffMs = Math.abs(Date.now() - parsed.getTime());
  const days = Math.floor(diffMs / 86400_000);
  const years = Math.floor(days / 365);
  const remainingDays = days % 365;
  return { years, days, remainingDays };
};

const CelestialPlaceholder = ({ label, isEditable, compact = false }) => (
  <div
    className="w-full h-full flex flex-col items-center justify-center text-center p-4"
    style={{
      background:
        'radial-gradient(circle at 50% 35%, rgba(230,198,124,0.18) 0%, rgba(28,34,66,0.92) 70%, rgba(13,16,33,0.98) 100%)',
    }}
  >
    <div
      className={`${compact ? 'w-10 h-10' : 'w-12 h-12'} rounded-full flex items-center justify-center mb-2.5`}
      style={{
        backgroundColor: 'rgba(230,198,124,0.1)',
        border: '1px solid rgba(230,198,124,0.45)',
      }}
    >
      {isEditable ? (
        <ImagePlus size={compact ? 16 : 20} style={{ color: '#E6C67C' }} />
      ) : (
        <Star size={compact ? 16 : 20} style={{ color: '#E6C67C' }} />
      )}
    </div>
    <span
      className="text-[11px] uppercase tracking-[0.2em] font-medium"
      style={{ ...FONT_DISPLAY, color: '#F5E4B8' }}
    >
      {label}
    </span>
    {isEditable && (
      <span className="text-[10px] mt-1" style={{ ...FONT_BODY, color: '#C7C3CE' }}>
        Click to upload photo
      </span>
    )}
  </div>
);

const StarlitVowsTemplate = ({ content = {} }) => {
  const { isEditable } = useStudioEdit();
  const [letterOpen, setLetterOpen] = useState(true);

  const partner1 = content.partner1Name || content.senderName || 'Rohan';
  const partner2 = content.partner2Name || content.recipientName || 'Ananya';
  const anniversaryDate = content.anniversaryDate || '2024-11-18';
  const displayDate = content.displayDate || '18 November 2026';
  const eyebrow = content.eyebrow || 'Written in the Stars';
  const headline = content.heading || 'Starlit Vows';
  const introText =
    content.introText ||
    'Under a thousand shifting constellations, my compass has always pointed back to you.';

  const memories = [
    {
      index: 1,
      dateKey: 'mem1Date',
      cityKey: 'mem1City',
      captionKey: 'mem1Caption',
      date: content.mem1Date || 'Oct 2024',
      city: content.mem1City || 'Udaipur',
      caption: content.mem1Caption || 'Rooftop lights reflecting across quiet waters',
      label: 'Memory 01',
    },
    {
      index: 2,
      dateKey: 'mem2Date',
      cityKey: 'mem2City',
      captionKey: 'mem2Caption',
      date: content.mem2Date || 'Feb 2025',
      city: content.mem2City || 'Mussoorie',
      caption: content.mem2Caption || 'Two warm cups under a freezing starlit sky',
      label: 'Memory 02',
    },
    {
      index: 3,
      dateKey: 'mem3Date',
      cityKey: 'mem3City',
      captionKey: 'mem3Caption',
      date: content.mem3Date || 'Nov 2025',
      city: content.mem3City || 'Mumbai',
      caption: content.mem3Caption || 'Marine Drive breeze and our midnight promise',
      label: 'Memory 03',
    },
  ];

  const letterSalutation = content.letterSalutation || `Under every sky, ${partner2}`;
  const letterP1 =
    content.letterParagraph1 ||
    content.message ||
    'Even when the world grows loud, finding your hand feels like stepping into a quiet midnight observatory where everything makes sense again.';
  const letterP2 =
    content.letterParagraph2 ||
    'Here is to every city still unmarked on our map, every late-night laugh, and every anniversary waiting for us under the moon.';
  const foreverHeadline = content.foreverHeadline || 'To the Moon & Beyond';
  const foreverSub = content.foreverSub || 'Two orbits, one eternal constellation.';

  const photos = Array.isArray(content.photos) ? content.photos : [];
  const heroPhoto = getPhotoSlot(photos, 0);
  const milestone = useMemo(() => computeMilestone(anniversaryDate), [anniversaryDate]);

  const stars = [
    { top: '8%', left: '12%', s: 2, d: 0 },
    { top: '14%', left: '82%', s: 3, d: 1.2 },
    { top: '24%', left: '28%', s: 2, d: 0.7 },
    { top: '31%', left: '70%', s: 2.5, d: 2.0 },
    { top: '42%', left: '9%', s: 3, d: 1.5 },
    { top: '53%', left: '91%', s: 2, d: 0.4 },
    { top: '66%', left: '20%', s: 2.5, d: 1.9 },
    { top: '78%', left: '78%', s: 2, d: 0.9 },
    { top: '88%', left: '38%', s: 3, d: 2.4 },
    { top: '18%', left: '54%', s: 2, d: 1.1 },
  ];

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden antialiased"
      style={{
        backgroundColor: '#0D1021',
        color: '#F7F3EA',
        ...FONT_BODY,
      }}
    >
      {/* Twinkling starfield */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(28,34,66,0.95) 0%, #0D1021 62%)',
        }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 motion-reduce:hidden">
        {stars.map((st, i) => (
          <motion.span
            key={i}
            animate={{ opacity: [0.25, 0.95, 0.3], scale: [1, 1.35, 1] }}
            transition={{ repeat: Infinity, duration: 3.5 + (i % 3), delay: st.d }}
            className="absolute rounded-full"
            style={{
              top: st.top,
              left: st.left,
              width: st.s,
              height: st.s,
              backgroundColor: i % 3 === 0 ? '#E6C67C' : '#F7F3EA',
              boxShadow: '0 0 8px rgba(230,198,124,0.8)',
            }}
          />
        ))}
      </div>

      {/* Top Celestial Bar */}
      <header className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pt-8 pb-4 flex items-center justify-between border-b border-[#394066]/70">
        <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em]" style={{ ...FONT_DISPLAY, color: '#E6C67C' }}>
          <Moon size={13} />
          <EditableText fieldKey="eyebrow" label="Top Eyebrow" as="span">
            {eyebrow}
          </EditableText>
        </span>
        <EditableText
          fieldKey="displayDate"
          label="Anniversary Date Label"
          as="span"
          className="text-[11px] uppercase tracking-[0.2em]"
          style={{ ...FONT_DISPLAY, color: '#C7C3CE' }}
        >
          {displayDate}
        </EditableText>
      </header>

      {/* Hero: Crescent-Moon Circular Medallion + Live Milestone Counter */}
      <section className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-16 sm:pb-24 text-center">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="space-y-4">
          <p className="text-3xl sm:text-5xl" style={{ ...FONT_SCRIPT, color: '#E6C67C' }}>
            <EditableText fieldKey="partner1Name" label="Partner 1 Name" as="span">
              {partner1}
            </EditableText>
            <span className="mx-3 text-[#F5E4B8]">&amp;</span>
            <EditableText fieldKey="partner2Name" label="Partner 2 Name" as="span">
              {partner2}
            </EditableText>
          </p>

          <EditableText
            fieldKey="heading"
            label="Headline"
            as="h1"
            className="text-3xl sm:text-5xl md:text-6xl font-medium tracking-[0.12em] uppercase"
            style={{ ...FONT_DISPLAY, color: '#F7F3EA' }}
          >
            {headline}
          </EditableText>

          <EditableText
            fieldKey="introText"
            label="Hero Subtitle"
            as="p"
            multiline
            className="max-w-xl mx-auto text-sm sm:text-base leading-relaxed"
            style={{ color: '#C7C3CE' }}
          >
            {introText}
          </EditableText>
        </motion.div>

        {/* Crescent-Moon Circular Portrait Medallion */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.12 }}
          className="relative mt-10 sm:mt-14 mx-auto w-[270px] h-[270px] sm:w-[340px] sm:h-[340px] flex items-center justify-center"
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'conic-gradient(from 210deg, #E6C67C 0deg, rgba(230,198,124,0.12) 150deg, #F5E4B8 260deg, #E6C67C 360deg)',
              padding: '2px',
              boxShadow: '0 0 60px rgba(230,198,124,0.2)',
            }}
          >
            <div className="w-full h-full rounded-full bg-[#0D1021]" />
          </div>
          <div className="relative z-10 w-[240px] h-[240px] sm:w-[304px] sm:h-[304px] rounded-full overflow-hidden border border-[#E6C67C]/50">
            <EditableImage index={0} label="Couple Medallion Portrait">
              <div className="w-full h-full aspect-square rounded-full overflow-hidden">
                {heroPhoto ? (
                  <CroppedPhoto
                    src={heroPhoto.url}
                    alt={heroPhoto.caption || `${partner1} and ${partner2}`}
                    crop={heroPhoto.crop}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <CelestialPlaceholder label="Couple Portrait" isEditable={isEditable} />
                )}
              </div>
            </EditableImage>
          </div>
        </motion.div>

        {/* Live Milestone Counter */}
        {milestone && (
          <div className="mt-10 sm:mt-12 inline-flex flex-wrap items-center justify-center gap-6 sm:gap-10 px-6 sm:px-10 py-4 rounded-2xl bg-[#151A33]/90 border border-[#394066]">
            <div>
              <p className="text-2xl sm:text-3xl font-semibold tabular-nums" style={{ ...FONT_DISPLAY, color: '#E6C67C' }}>
                {milestone.years}
              </p>
              <p className="text-[10px] uppercase tracking-[0.22em]" style={{ color: '#C7C3CE' }}>
                Years
              </p>
            </div>
            <span className="w-px h-8 bg-[#394066]" />
            <div>
              <p className="text-2xl sm:text-3xl font-semibold tabular-nums" style={{ ...FONT_DISPLAY, color: '#F5E4B8' }}>
                {milestone.days.toLocaleString()}
              </p>
              <p className="text-[10px] uppercase tracking-[0.22em]" style={{ color: '#C7C3CE' }}>
                Days Together
              </p>
            </div>
            <span className="hidden sm:block w-px h-8 bg-[#394066]" />
            <div className="hidden sm:block">
              <p className="text-2xl sm:text-3xl font-semibold tabular-nums" style={{ ...FONT_DISPLAY, color: '#E6C67C' }}>
                ∞
              </p>
              <p className="text-[10px] uppercase tracking-[0.22em]" style={{ color: '#C7C3CE' }}>
                Still Counting
              </p>
            </div>
          </div>
        )}
      </section>

      {/* 3 Date-and-City Memory Cards */}
      <section className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-[#394066]/70">
        <div className="text-center space-y-2 mb-12">
          <p className="text-[11px] uppercase tracking-[0.28em]" style={{ ...FONT_DISPLAY, color: '#E6C67C' }}>
            Constellation of Moments
          </p>
          <h2 className="text-2xl sm:text-4xl tracking-[0.06em]" style={{ ...FONT_DISPLAY, color: '#F7F3EA' }}>
            Places Our Stars Aligned
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {memories.map((mem) => {
            const p = getPhotoSlot(photos, mem.index);
            return (
              <article
                key={mem.index}
                className="rounded-2xl bg-[#151A33]/90 border border-[#394066] overflow-hidden flex flex-col transition-colors hover:border-[#E6C67C]/60"
              >
                <EditableImage index={mem.index} label={mem.label}>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#1C2242]">
                    {p ? (
                      <CroppedPhoto
                        src={p.url}
                        alt={p.caption || mem.city}
                        crop={p.crop}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <CelestialPlaceholder label={mem.label} isEditable={isEditable} compact />
                    )}
                  </div>
                </EditableImage>
                <div className="p-5 flex-1 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em]" style={{ color: '#E6C67C' }}>
                    <EditableText fieldKey={mem.dateKey} label={`${mem.label} Date`} as="span">
                      {mem.date}
                    </EditableText>
                    <span className="inline-flex items-center gap-1" style={{ color: '#C7C3CE' }}>
                      <MapPin size={11} />
                      <EditableText fieldKey={mem.cityKey} label={`${mem.label} City`} as="span">
                        {mem.city}
                      </EditableText>
                    </span>
                  </div>
                  <EditableText
                    fieldKey={mem.captionKey}
                    label={`${mem.label} Caption`}
                    as="p"
                    className="text-sm leading-relaxed mt-1"
                    style={{ color: '#F7F3EA' }}
                  >
                    {p?.caption || mem.caption}
                  </EditableText>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Fold/Seal Love Letter */}
      <section className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="rounded-2xl bg-[#151A33] border border-[#E6C67C]/40 p-6 sm:p-12 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#394066]">
            <div className="flex items-center gap-2.5">
              <Sparkles size={16} style={{ color: '#E6C67C' }} />
              <span className="text-xs uppercase tracking-[0.24em]" style={{ ...FONT_DISPLAY, color: '#F5E4B8' }}>
                A Midnight Letter
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLetterOpen((v) => !v)}
              className="px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] border border-[#E6C67C]/50 text-[#E6C67C] hover:bg-[#E6C67C]/10 transition cursor-pointer"
            >
              {letterOpen ? 'Seal Letter' : 'Unfold Letter'}
            </button>
          </div>

          {letterOpen ? (
            <div className="pt-8 space-y-5">
              <EditableText
                fieldKey="letterSalutation"
                label="Letter Salutation"
                as="p"
                className="text-3xl sm:text-4xl"
                style={{ ...FONT_SCRIPT, color: '#E6C67C' }}
              >
                {letterSalutation}
              </EditableText>
              <EditableText
                fieldKey="letterParagraph1"
                label="Love Letter Paragraph 1"
                as="p"
                multiline
                className="text-sm sm:text-base leading-[1.9]"
                style={{ color: '#F7F3EA' }}
              >
                {letterP1}
              </EditableText>
              <EditableText
                fieldKey="letterParagraph2"
                label="Love Letter Paragraph 2"
                as="p"
                multiline
                className="text-sm sm:text-base leading-[1.9]"
                style={{ color: '#C7C3CE' }}
              >
                {letterP2}
              </EditableText>
              <p className="pt-4 text-right text-3xl sm:text-4xl" style={{ ...FONT_SCRIPT, color: '#F5E4B8' }}>
                — {partner1}
              </p>
            </div>
          ) : (
            <div className="py-12 text-center space-y-3">
              <Star size={28} className="mx-auto" style={{ color: '#E6C67C' }} />
              <p className="text-sm" style={{ color: '#C7C3CE' }}>
                Sealed beneath the stars. Click &ldquo;Unfold Letter&rdquo; to read.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Celestial Infinity Footer */}
      <footer className="relative z-10 py-16 px-5 text-center border-t border-[#394066]/70 bg-[#0A0D1B]">
        <div className="max-w-2xl mx-auto space-y-4">
          <InfinityIcon size={32} className="mx-auto" style={{ color: '#E6C67C' }} />
          <EditableText
            fieldKey="foreverHeadline"
            label="Closing Headline"
            as="h2"
            className="text-2xl sm:text-4xl tracking-[0.08em]"
            style={{ ...FONT_DISPLAY, color: '#F7F3EA' }}
          >
            {foreverHeadline}
          </EditableText>
          <EditableText
            fieldKey="foreverSub"
            label="Closing Subtitle"
            as="p"
            className="text-sm"
            style={{ color: '#C7C3CE' }}
          >
            {foreverSub}
          </EditableText>
          <p className="pt-3 text-[11px] uppercase tracking-[0.26em]" style={{ ...FONT_DISPLAY, color: '#E6C67C' }}>
            {partner1} &amp; {partner2} · {displayDate}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default StarlitVowsTemplate;
