import React, { useState } from 'react';
import { Sparkles, Gift, Star } from 'lucide-react';
import { EditableText, EditableImage, useStudioEdit } from '../../studio/StudioEditContext';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { VoiceMessageCard, VideoMessageCard } from '../birthday/SignatureMediaBlock';

const DEFAULT_STARS = [
  { id: 0, x: 14, y: 58, label: 'Star I · First Spark', story: 'The very first evening our orbits crossed and the sky felt a little brighter.' },
  { id: 1, x: 32, y: 28, label: 'Star II · Midnight Talk', story: 'Hours slipped away like shooting stars while we laughed past midnight.' },
  { id: 2, x: 52, y: 52, label: 'Star III · First Escape', story: 'An unplanned trip under open skies where every wrong turn felt right.' },
  { id: 3, x: 72, y: 24, label: 'Star IV · Quiet Magic', story: 'Finding calm together inside the smallest everyday rituals.' },
  { id: 4, x: 88, y: 60, label: 'Star V · Forever North', story: 'No matter how far we wander, you are the star I always navigate by.' },
];

const DEFAULT_UNIVERSE_PHOTOS = [
  { url: '/valentine-stitch/midnight_hero.jpg', caption: 'Under our midnight constellation' },
  { url: '/valentine-stitch/world_5.jpg', caption: 'Blush skies beside the water' },
  { url: '/valentine-stitch/midnight_6.jpg', caption: 'City lights turned into stars' },
  { url: '/valentine-stitch/world_4.jpg', caption: 'Warm fairy lights at home' },
  { url: '/valentine-stitch/midnight_1.jpg', caption: 'Toasting to our universe' },
  { url: '/valentine-stitch/midnight_2.jpg', caption: 'Orbiting in slow motion' },
  { url: '/valentine-stitch/love_letter_2.jpg', caption: 'Soft dusk & golden light' },
  { url: '/valentine-stitch/world_1.jpg', caption: 'Our favourite daytime pause' },
  { url: '/valentine-stitch/world_3.jpg', caption: 'Afternoon grass & laughter' },
  { url: '/valentine-stitch/love_letter_4.jpg', caption: 'Pure joy caught in frame' },
  { url: '/valentine-stitch/world_6.jpg', caption: 'Wildflowers under soft light' },
  { url: '/valentine-stitch/love_letter_6.jpg', caption: 'Glowing candlelight for two' },
];

const DEFAULT_WHISPERS = [
  'You feel like peace after a long storm.',
  'My favourite notification is still your name.',
  'I save every tiny memory of us in my head.',
  'You make ordinary weeks feel enchanted.',
  'I would still find you in every lifetime.',
];

const DEFAULT_SURPRISES = [
  { title: 'Surprise I · Stargazing Date', body: 'Blanket, hot cocoa, and a quiet rooftop picked out for us.' },
  { title: 'Surprise II · Polaroid Album', body: 'Every favourite snapshot printed into a keepsake book.' },
  { title: 'Surprise III · Midnight Wish', body: 'One special wish saved just for Valentine’s night at 12:00.' },
];

const getPhotoEntry = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return raw ? { url: raw, caption: '', crop: null } : null;
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const FONT_DISPLAY = { fontFamily: '"Playfair Display", Georgia, serif' };
const FONT_SCRIPT = { fontFamily: '"Dancing Script", cursive' };
const FONT_BODY = { fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif' };

const ButterflySvg = ({ className = '', color = '#D1BCFF' }) => (
  <svg viewBox="0 0 64 48" fill="none" aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
    <path d="M32 24 C22 8, 4 6, 8 22 C10 32, 24 30, 32 24 Z" fill={color} fillOpacity="0.65" />
    <path d="M32 24 C42 8, 60 6, 56 22 C54 32, 40 30, 32 24 Z" fill={color} fillOpacity="0.65" />
    <path d="M32 24 C22 30, 10 42, 22 44 C28 45, 32 34, 32 24 Z" fill="#F3B5D1" fillOpacity="0.55" />
    <path d="M32 24 C42 30, 54 42, 42 44 C36 45, 32 34, 32 24 Z" fill="#F3B5D1" fillOpacity="0.55" />
    <line x1="32" y1="14" x2="32" y2="36" stroke="#DCE1FC" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const TheEnchantedUniverseTemplate = ({ surprise = {}, isPreview = false }) => {
  const studio = useStudioEdit();
  const isEditable = Boolean(studio?.isEditable);
  const showDemoFallback = isPreview && !isEditable;

  const [activeStar, setActiveStar] = useState(0);
  const [openWhispers, setOpenWhispers] = useState({});
  const [openSurprises, setOpenSurprises] = useState({});
  const [starlightIgnited, setStarlightIgnited] = useState(false);

  const cfg = surprise?.config || {};
  const tc = cfg.templateContent || {};
  const photos = Array.isArray(surprise?.photos) ? surprise.photos : [];

  const coupleNames =
    tc.coupleNames ||
    (tc.senderName && tc.recipientName
      ? `${tc.senderName} & ${tc.recipientName}`
      : surprise?.senderName && surprise?.receiverName
      ? `${surprise.senderName} & ${surprise.receiverName}`
      : showDemoFallback
      ? 'Tara & Kabir'
      : 'Your Names');
  const senderName = tc.senderName || surprise?.senderName || (showDemoFallback ? 'Kabir' : 'Your Name');
  const heading = tc.heading || surprise?.title || 'The Enchanted Universe';
  const letterContent =
    tc.letterContent ||
    'Out of infinite galaxies and billions of wandering hearts, somehow our paths crossed beneath this exact sky.\n\nThank you for filling my night with lavender light, gentle laughter, and a magic that never fades.';
  const finalLine = tc.finalSurprise || '“Under every constellation, in every lifetime — it is always you.”';

  const currentStar = DEFAULT_STARS[activeStar];

  return (
    <div
      className="min-h-screen w-full flex flex-col overflow-x-hidden antialiased enchanted-celestial-bg relative"
      style={{ color: '#DCE1FC', ...FONT_BODY }}
    >
      {/* Twinkling Background Stars */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {[
          { left: '8%', top: '14%', delay: '0s' },
          { left: '24%', top: '38%', delay: '0.8s' },
          { left: '46%', top: '12%', delay: '1.4s' },
          { left: '68%', top: '26%', delay: '0.4s' },
          { left: '84%', top: '18%', delay: '1.8s' },
          { left: '16%', top: '76%', delay: '1.1s' },
          { left: '76%', top: '72%', delay: '0.6s' },
        ].map((st, i) => (
          <span
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full bg-[#DCE1FC] enchanted-star-twinkle"
            style={{ left: st.left, top: st.top, animationDelay: st.delay, boxShadow: '0 0 10px rgba(209,188,255,0.9)' }}
          />
        ))}
      </div>

      <header
        className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between border-b"
        style={{ borderColor: 'rgba(209, 188, 255, 0.25)' }}
      >
        <span className="text-[11px] uppercase tracking-[0.22em]" style={{ color: '#D1BCFF' }}>
          Keepsake · Celestial Edition
        </span>
        <span
          className="px-3 py-1 rounded-full border text-[11px] uppercase tracking-[0.14em]"
          style={{ borderColor: 'rgba(243, 181, 209, 0.45)', color: '#F3B5D1', backgroundColor: 'rgba(7,13,32,0.7)' }}
        >
          {isEditable ? 'Editing Live' : 'Signature · ₹99'}
        </span>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-16 flex flex-col gap-16 sm:gap-24">
        {/* 1. Magical Opening with Animated SVG Butterflies & Stars */}
        <section className="text-center flex flex-col items-center gap-5 py-6 relative">
          <ButterflySvg className="w-14 h-11 absolute -top-2 left-4 sm:left-16 enchanted-butterfly" color="#D1BCFF" />
          <ButterflySvg className="w-12 h-9 absolute top-6 right-4 sm:right-20 enchanted-butterfly" color="#A2C9FE" />

          <span className="text-[12px] uppercase tracking-[0.24em]" style={{ color: '#A2C9FE' }}>
            Written In The Stars
          </span>
          <EditableText
            fieldKey="coupleNames"
            label="Couple Names"
            as="p"
            className="text-[30px] sm:text-[38px]"
            style={{ ...FONT_SCRIPT, color: '#F3B5D1' }}
          >
            {coupleNames}
          </EditableText>
          <EditableText
            fieldKey="heading"
            label="Main Heading"
            as="h1"
            className="text-[40px] sm:text-[72px] leading-[46px] sm:leading-[78px] font-semibold text-balance"
            style={{ ...FONT_DISPLAY, color: '#DCE1FC' }}
          >
            {heading}
          </EditableText>
        </section>

        {/* 2. Interactive 5-Star SVG Constellation Map */}
        <section
          className="rounded-[16px] border p-6 sm:p-10 flex flex-col gap-6"
          style={{ backgroundColor: 'rgba(7, 13, 32, 0.78)', borderColor: 'rgba(209, 188, 255, 0.35)' }}
        >
          <div className="text-center">
            <span className="text-[11px] uppercase tracking-[0.22em]" style={{ color: '#A2C9FE' }}>
              Tap Any Star To Read
            </span>
            <h2 className="text-[28px] sm:text-[40px] font-semibold" style={FONT_DISPLAY}>
              Our Constellation Map
            </h2>
          </div>

          <div className="relative w-full h-56 sm:h-64 rounded-xl overflow-hidden border" style={{ backgroundColor: '#070D20', borderColor: 'rgba(162, 201, 254, 0.25)' }}>
            <svg viewBox="0 0 100 80" preserveAspectRatio="none" className="w-full h-full absolute inset-0" aria-hidden="true">
              <polyline
                points={DEFAULT_STARS.map((s) => `${s.x},${s.y}`).join(' ')}
                fill="none"
                stroke="#D1BCFF"
                strokeWidth="0.5"
                strokeOpacity="0.6"
                strokeDasharray="1.5 1.5"
              />
            </svg>
            {DEFAULT_STARS.map((st) => {
              const active = activeStar === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStar(st.id)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 transition-transform hover:scale-110"
                  style={{ left: `${st.x}%`, top: `${st.y}%` }}
                  aria-label={st.label}
                >
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center border ${active ? 'scale-110' : ''}`}
                    style={{
                      backgroundColor: active ? '#F3B5D1' : '#0C1225',
                      borderColor: active ? '#DCE1FC' : '#D1BCFF',
                      color: active ? '#0C1225' : '#D1BCFF',
                      boxShadow: active ? '0 0 22px rgba(243,181,209,0.8)' : '0 0 12px rgba(209,188,255,0.4)',
                    }}
                  >
                    <Star size={14} className={active ? 'fill-[#0C1225]' : ''} />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="text-center max-w-xl mx-auto space-y-1.5">
            <EditableText
              fieldKey={`star${activeStar + 1}Label`}
              label={`Star ${activeStar + 1} Label`}
              as="p"
              className="text-[12px] uppercase tracking-[0.2em]"
              style={{ color: '#F3B5D1' }}
            >
              {tc[`star${activeStar + 1}Label`] || currentStar.label}
            </EditableText>
            <EditableText
              fieldKey={`star${activeStar + 1}Story`}
              label={`Star ${activeStar + 1} Memory Story`}
              as="p"
              multiline
              className="text-[16px] leading-[26px]"
              style={{ color: '#DCE1FC' }}
            >
              {tc[`star${activeStar + 1}Story`] || currentStar.story}
            </EditableText>
          </div>
        </section>

        {/* 3. 12-Slot Memory Gallery (STAR 01–STAR 12) */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b pb-3 gap-2" style={{ borderColor: 'rgba(209, 188, 255, 0.25)' }}>
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em]" style={{ color: '#A2C9FE' }}>
                Memory Nebula
              </span>
              <h2 className="text-[30px] sm:text-[42px] font-semibold" style={FONT_DISPLAY}>
                Twelve Starlit Memories
              </h2>
            </div>
            <span className="text-[11px] uppercase tracking-[0.16em]" style={{ color: '#F3B5D1' }}>
              STAR 01 — STAR 12
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {DEFAULT_UNIVERSE_PHOTOS.map((fallback, idx) => {
              const userPhoto = getPhotoEntry(photos, idx);
              const label = `STAR ${String(idx + 1).padStart(2, '0')}`;
              const captionKey = `caption${idx + 1}`;
              const displayUrl = userPhoto?.url || (showDemoFallback ? fallback.url : '');
              if (!isEditable && !isPreview && !displayUrl) return null;
              const rawCaption = tc[captionKey] || userPhoto?.caption || (showDemoFallback ? fallback.caption : '');
              const captionText = rawCaption || (isEditable ? `Caption for ${label}` : '');

              return (
                <article
                  key={`star-slot-${idx}`}
                  className="rounded-xl border p-2.5 flex flex-col gap-2"
                  style={{ backgroundColor: 'rgba(7,13,32,0.72)', borderColor: 'rgba(209,188,255,0.28)' }}
                >
                  <EditableImage
                    index={idx}
                    label={label}
                    className="aspect-square w-full overflow-hidden rounded-lg"
                  >
                    {displayUrl ? (
                      <CroppedPhoto src={displayUrl} crop={userPhoto?.crop} alt={captionText || label} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1 border border-dashed p-2 text-center" style={{ backgroundColor: '#101833', borderColor: 'rgba(209,188,255,0.4)' }}>
                        <span className="material-symbols-outlined text-[22px]" style={{ color: '#D1BCFF' }}>add_photo_alternate</span>
                        <span className="text-[10px] uppercase" style={{ color: '#D1BCFF' }}>{label}</span>
                      </div>
                    )}
                  </EditableImage>
                  {(captionText || isEditable) && (
                    <EditableText
                      fieldKey={captionKey}
                      label={`${label} Caption`}
                      as="p"
                      className="text-[12.5px] leading-[18px]"
                      style={{ color: '#DCE1FC' }}
                    >
                      {captionText}
                    </EditableText>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. Five Unsealable Hidden Whispers */}
        <section className="flex flex-col gap-5">
          <div className="text-center">
            <span className="text-[11px] uppercase tracking-[0.22em]" style={{ color: '#F3B5D1' }}>
              Tap To Unseal
            </span>
            <h2 className="text-[30px] sm:text-[42px] font-semibold" style={FONT_DISPLAY}>
              Five Hidden Whispers
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {DEFAULT_WHISPERS.map((w, idx) => {
              const n = idx + 1;
              const open = Boolean(openWhispers[idx]) || isEditable;
              return (
                <button
                  key={`whisper-${n}`}
                  type="button"
                  onClick={() => setOpenWhispers((p) => ({ ...p, [idx]: !p[idx] }))}
                  className="p-4 rounded-xl border text-left flex flex-col gap-2 transition hover:border-[#F3B5D1]"
                  style={{
                    backgroundColor: open ? 'rgba(209,188,255,0.14)' : 'rgba(7,13,32,0.75)',
                    borderColor: open ? '#F3B5D1' : 'rgba(162,201,254,0.3)',
                  }}
                >
                  <span className="text-[10px] uppercase tracking-[0.18em]" style={{ color: '#A2C9FE' }}>
                    Whisper 0{n}
                  </span>
                  {open ? (
                    <EditableText
                      fieldKey={`whisper${n}`}
                      label={`Hidden Whisper ${n}`}
                      as="p"
                      className="text-[13px] leading-[20px]"
                      style={{ color: '#DCE1FC' }}
                    >
                      {tc[`whisper${n}`] || w}
                    </EditableText>
                  ) : (
                    <p className="text-[12px] italic opacity-70" style={{ color: '#D1BCFF' }}>
                      Tap to reveal ✨
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. Three Secret Surprise Gift Reveals */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {DEFAULT_SURPRISES.map((s, idx) => {
            const n = idx + 1;
            const open = Boolean(openSurprises[idx]) || isEditable;
            return (
              <div
                key={`uni-surprise-${n}`}
                className="p-6 rounded-2xl border flex flex-col gap-3"
                style={{ backgroundColor: 'rgba(7,13,32,0.8)', borderColor: 'rgba(243,181,209,0.35)' }}
              >
                <div className="flex items-center justify-between">
                  <Gift size={18} style={{ color: '#F3B5D1' }} />
                  <button
                    type="button"
                    onClick={() => setOpenSurprises((p) => ({ ...p, [idx]: !p[idx] }))}
                    className="text-[11px] uppercase tracking-[0.14em] px-3 py-1 rounded-full border"
                    style={{ borderColor: '#D1BCFF', color: '#D1BCFF' }}
                  >
                    {open ? 'Hide' : 'Unwrap'}
                  </button>
                </div>
                <EditableText
                  fieldKey={`surprise${n}Title`}
                  label={`Surprise ${n} Title`}
                  as="h3"
                  className="text-[22px] font-semibold"
                  style={{ ...FONT_DISPLAY, color: '#F3B5D1' }}
                >
                  {tc[`surprise${n}Title`] || s.title}
                </EditableText>
                {open && (
                  <EditableText
                    fieldKey={`surprise${n}Body`}
                    label={`Surprise ${n} Message`}
                    as="p"
                    multiline
                    className="text-[13.5px] leading-[21px]"
                    style={{ color: '#DCE1FC' }}
                  >
                    {tc[`surprise${n}Body`] || s.body}
                  </EditableText>
                )}
              </div>
            );
          })}
        </section>

        {/* 6 & 7. Voice & Video Players */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <VoiceMessageCard
            url={tc.voiceUrl || ''}
            fieldKey="voiceUrl"
            title="Celestial Voice Note"
            subtitle="Record or upload a personal voice message (up to 10 MB)."
            accentColor="#7C5CC4"
            surfaceColor="rgba(7,13,32,0.85)"
            borderColor="rgba(209, 188, 255, 0.35)"
            textColor="#DCE1FC"
            isPreview={isPreview}
          />
          <VideoMessageCard
            url={tc.videoUrl || ''}
            fieldKey="videoUrl"
            title="Starlight Video Message"
            subtitle="Upload a private video dedication (up to 30 MB)."
            accentColor="#7C5CC4"
            surfaceColor="rgba(7,13,32,0.85)"
            borderColor="rgba(209, 188, 255, 0.35)"
            textColor="#DCE1FC"
            isPreview={isPreview}
          />
        </section>

        {/* 8. Editable Love Letter */}
        <section
          className="rounded-2xl border p-6 sm:p-12 max-w-3xl mx-auto w-full flex flex-col gap-5"
          style={{ backgroundColor: 'rgba(18, 25, 52, 0.85)', borderColor: 'rgba(209, 188, 255, 0.4)' }}
        >
          <span className="text-[11px] uppercase tracking-[0.22em]" style={{ color: '#F3B5D1' }}>
            From My Galaxy To Yours
          </span>
          <EditableText
            fieldKey="letterContent"
            label="Love Letter"
            as="p"
            multiline
            className="text-[15.5px] leading-[28px] whitespace-pre-line"
            style={{ color: '#DCE1FC' }}
          >
            {letterContent}
          </EditableText>
          <EditableText
            fieldKey="senderName"
            label="Signature"
            as="span"
            className="text-[32px] self-end"
            style={{ ...FONT_SCRIPT, color: '#F3B5D1' }}
          >
            — Forever, {senderName}
          </EditableText>
        </section>

        {/* 9. Ignite Final Starlight Transformation Reveal */}
        <section
          className="rounded-2xl border p-8 sm:p-14 text-center flex flex-col items-center gap-5 transition-all duration-700"
          style={{
            background: starlightIgnited
              ? 'radial-gradient(circle, rgba(243,181,209,0.28) 0%, rgba(209,188,255,0.2) 45%, #070D20 100%)'
              : 'rgba(7, 13, 32, 0.88)',
            borderColor: starlightIgnited ? '#F3B5D1' : 'rgba(209,188,255,0.35)',
            boxShadow: starlightIgnited ? '0 0 60px rgba(243,181,209,0.35)' : 'none',
          }}
        >
          <Sparkles size={28} style={{ color: '#F3B5D1' }} />
          <h2 className="text-[32px] sm:text-[48px] font-semibold" style={FONT_DISPLAY}>
            Ignite Final Starlight
          </h2>
          <button
            type="button"
            onClick={() => setStarlightIgnited((s) => !s)}
            className="px-7 py-3 rounded-full text-[12px] uppercase tracking-[0.18em] font-semibold shadow-lg transition hover:scale-105"
            style={{ backgroundColor: '#F3B5D1', color: '#0C1225' }}
          >
            {starlightIgnited ? 'Starlight Lit ✨' : 'Ignite Final Starlight'}
          </button>
          {(starlightIgnited || isEditable) && (
            <EditableText
              fieldKey="finalSurprise"
              label="Final Starlight Message"
              as="p"
              multiline
              className="text-[24px] sm:text-[32px] max-w-2xl pt-2"
              style={{ ...FONT_SCRIPT, color: '#DCE1FC' }}
            >
              {finalLine}
            </EditableText>
          )}
        </section>
      </main>

      <footer className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 py-5 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-center" style={{ borderColor: 'rgba(209, 188, 255, 0.25)' }}>
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ color: '#D1BCFF' }}>
          Keepsake · The Enchanted Universe
        </span>
        <span className="text-[11px] uppercase tracking-[0.18em]" style={{ color: '#F3B5D1' }}>
          Signature · ₹99
        </span>
      </footer>
    </div>
  );
};

export default TheEnchantedUniverseTemplate;
