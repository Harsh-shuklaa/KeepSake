import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Disc3,
  Eye,
  Film,
  ImagePlus,
  Infinity as InfinityIcon,
  Pause,
  PencilLine,
  Play,
  RotateCcw,
  Upload,
} from 'lucide-react';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { useStudioEdit } from '../../studio/StudioEditContext';

const FONT_DISPLAY = { fontFamily: "'Bodoni Moda', Georgia, serif" };
const FONT_SCRIPT = { fontFamily: "'Caveat', cursive" };
const FONT_MONO = { fontFamily: "'Space Mono', ui-monospace, monospace" };

const STORAGE_KEY = 'keepsake_our_love_film_v1';

const DEFAULT_COPY = {
  productionTag: 'A Keepsake 35mm Original · ₹49 Edition',
  heading: 'Our Love Film',
  partner1Name: 'Dev',
  partner2Name: 'Tara',
  anniversaryDate: '14 November 2026',
  tagline: 'Starring two ordinary hearts in one extraordinary story.',
  songTitle: 'Our Midnight Waltz (Side A)',
  frame1Time: '00:14:22',
  frame1Title: 'The First Glance',
  frame1Caption: 'Act I · A crowded cafe, two coffees, and time standing still.',
  frame2Time: '01:08:47',
  frame2Title: 'Midnight Drives',
  frame2Caption: 'Act II · Rain on the windshield and every song turned up loud.',
  frame3Time: '02:01:09',
  frame3Title: 'Home With You',
  frame3Caption: 'Act III · Quiet Sunday mornings that still feel like cinema.',
  scriptScene: "INT. OUR STORY — NIGHT / DIRECTOR'S NOTE",
  letterRecipient: 'My Dearest Tara,',
  letterParagraph1:
    'If I could re-watch every reel of our years together, I would pause on the quiet frames — the ones where you laughed mid-sentence and the whole room warmed up.',
  letterParagraph2:
    'Thank you for being my co-star, my safest harbour, and the finest plot twist I ever stumbled into. Every scene ahead is brighter with you beside me.',
  letterSignature: 'Directed with all my love, Dev',
  finTitle: 'Fin.',
  finSub: 'To Be Continued Forever.',
  finDate: '14 November 2026',
};

const safeLoadStorage = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const safeSaveStorage = (data) => {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
};

const safeClearStorage = () => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
};

const getExternalPhoto = (photos, index) => {
  const raw = Array.isArray(photos) ? photos[index] : null;
  if (!raw) return null;
  if (typeof raw === 'string') return { url: raw, caption: '', crop: null };
  const url = raw.url || raw.src || '';
  return url ? { url, caption: raw.caption || '', crop: raw.crop || null } : null;
};

const SprocketRow = () => (
  <div
    className="flex items-center justify-between gap-1.5 sm:gap-2 px-3 py-2 bg-[#0F0B0A]"
    aria-hidden="true"
  >
    {Array.from({ length: 12 }).map((_, i) => (
      <span
        key={i}
        className="w-3 sm:w-4 h-2 rounded-[2px] bg-[#2A1F1B] border border-[#46352E]"
      />
    ))}
  </div>
);

const InlineField = ({
  value,
  onChange,
  editable,
  as: Tag = 'span',
  className = '',
  style = {},
  multiline = false,
  ariaLabel = 'Editable text',
}) => {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && ref.current.innerText !== String(value ?? '')) {
      ref.current.innerText = String(value ?? '');
    }
  }, [value]);

  const handleBlur = (e) => {
    const next = e.currentTarget.innerText.replace(/\r/g, '');
    if (next !== value) {
      onChange(next);
    }
  };

  const handleKeyDown = (e) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  return (
    <Tag
      ref={ref}
      contentEditable={editable}
      suppressContentEditableWarning
      role={editable ? 'textbox' : undefined}
      aria-label={editable ? ariaLabel : undefined}
      aria-multiline={editable && multiline ? true : undefined}
      onBlur={editable ? handleBlur : undefined}
      onKeyDown={editable ? handleKeyDown : undefined}
      className={`${className} ${
        editable
          ? 'cursor-text rounded px-1 -mx-1 transition-colors outline-none hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#D9A05B]/75 focus:outline focus:outline-1 focus:outline-dashed focus:outline-[#F0C78E] focus:bg-[#D9A05B]/10'
          : ''
      }`.trim()}
      style={style}
    >
      {value}
    </Tag>
  );
};

const FilmPlaceholder = ({ label, canEdit }) => (
  <div
    className="w-full h-full flex flex-col items-center justify-center text-center p-4"
    style={{
      background:
        'radial-gradient(circle at 50% 40%, rgba(217,160,91,0.18) 0%, #261C19 65%, #1A1311 100%)',
    }}
  >
    <div
      className="w-11 h-11 rounded-full flex items-center justify-center mb-2.5"
      style={{
        backgroundColor: 'rgba(217,160,91,0.12)',
        border: '1px solid rgba(217,160,91,0.5)',
      }}
    >
      {canEdit ? (
        <ImagePlus size={18} style={{ color: '#D9A05B' }} />
      ) : (
        <Film size={18} style={{ color: '#D9A05B' }} />
      )}
    </div>
    <span className="text-[11px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#F0C78E' }}>
      {label}
    </span>
    {canEdit && (
      <span className="text-[10px] mt-1" style={{ ...FONT_MONO, color: '#C8B9AA' }}>
        Select image from device
      </span>
    )}
  </div>
);

const OurLoveFilmTemplate = ({ content = {}, isPreview = false }) => {
  const { isEditable: studioEditable } = useStudioEdit();
  const isPublishedView = !isPreview && !studioEditable;

  const initialDefaults = {
    ...DEFAULT_COPY,
    ...(content.productionTag ? { productionTag: content.productionTag } : {}),
    ...(content.heading ? { heading: content.heading } : {}),
    ...(content.partner1Name || content.senderName
      ? { partner1Name: content.partner1Name || content.senderName }
      : {}),
    ...(content.partner2Name || content.recipientName
      ? { partner2Name: content.partner2Name || content.recipientName }
      : {}),
    ...(content.anniversaryDate ? { anniversaryDate: content.anniversaryDate } : {}),
    ...(content.introText ? { tagline: content.introText } : {}),
    ...(content.songTitle ? { songTitle: content.songTitle } : {}),
    ...(content.letterParagraph1 || content.message
      ? { letterParagraph1: content.letterParagraph1 || content.message }
      : {}),
    ...(content.letterParagraph2 ? { letterParagraph2: content.letterParagraph2 } : {}),
  };

  const [copy, setCopy] = useState(() => {
    if (isPublishedView) return initialDefaults;
    const saved = safeLoadStorage();
    return saved?.copy ? { ...initialDefaults, ...saved.copy } : initialDefaults;
  });

  const [localPhotos, setLocalPhotos] = useState(() => {
    if (isPublishedView) return [null, null, null, null];
    const saved = safeLoadStorage();
    return Array.isArray(saved?.photos) && saved.photos.length === 4
      ? saved.photos
      : [null, null, null, null];
  });

  const [mode, setMode] = useState(isPublishedView ? 'preview' : 'customize');
  const [savedNotice, setSavedNotice] = useState('Edit any scene, song, or letter');
  const [spinning, setSpinning] = useState(false);

  const fileInputRefs = useRef([null, null, null, null]);
  const saveTimerRef = useRef(null);

  const canEdit = !isPublishedView && mode === 'customize';

  const persistState = (nextCopy, nextPhotos) => {
    if (isPublishedView) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    const ok = safeSaveStorage({ copy: nextCopy, photos: nextPhotos });
    setSavedNotice(ok ? 'Personalization saved' : 'Could not save locally (storage full)');
    saveTimerRef.current = setTimeout(() => {
      setSavedNotice('Edit any scene, song, or letter');
    }, 2600);
  };

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const updateCopy = (key, value) => {
    setCopy((prev) => {
      const next = { ...prev, [key]: value };
      persistState(next, localPhotos);
      return next;
    });
  };

  const handlePhotoUpload = (slotIndex, event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setLocalPhotos((prev) => {
        const next = [...prev];
        next[slotIndex] = { url: dataUrl, caption: '' };
        persistState(copy, next);
        return next;
      });
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleReset = () => {
    safeClearStorage();
    setCopy(initialDefaults);
    setLocalPhotos([null, null, null, null]);
    setSpinning(false);
    setSavedNotice('Restored default template');
    setTimeout(() => setSavedNotice('Edit any scene, song, or letter'), 2400);
  };

  const resolvePhoto = (index) => {
    if (localPhotos[index]?.url) return localPhotos[index];
    return getExternalPhoto(content.photos, index);
  };

  const frames = [
    {
      index: 1,
      code: 'FRAME 01A',
      timeKey: 'frame1Time',
      titleKey: 'frame1Title',
      captionKey: 'frame1Caption',
    },
    {
      index: 2,
      code: 'FRAME 02A',
      timeKey: 'frame2Time',
      titleKey: 'frame2Title',
      captionKey: 'frame2Caption',
    },
    {
      index: 3,
      code: 'FRAME 03A',
      timeKey: 'frame3Time',
      titleKey: 'frame3Title',
      captionKey: 'frame3Caption',
    },
  ];

  const heroPhoto = resolvePhoto(0);

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden antialiased"
      style={{
        backgroundColor: '#0F0B0A',
        color: '#F5EDE2',
        ...FONT_DISPLAY,
      }}
    >
      {/* Hidden independent file inputs (Poster + 3 Filmstrip frames) */}
      {[0, 1, 2, 3].map((slotIdx) => (
        <input
          key={slotIdx}
          ref={(el) => {
            fileInputRefs.current[slotIdx] = el;
          }}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handlePhotoUpload(slotIdx, e)}
          aria-label={`Upload image for slot ${slotIdx}`}
        />
      ))}

      {/* Sticky Customizer Header (hidden on published recipient links) */}
      {!isPublishedView && (
        <div
          className="sticky top-0 z-50 w-full border-b border-[#46352E] backdrop-blur-md"
          style={{ backgroundColor: 'rgba(15, 11, 10, 0.92)' }}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="inline-flex items-center justify-center w-7 h-7 rounded-full shrink-0"
                style={{ backgroundColor: '#8C2332', color: '#F0C78E' }}
              >
                <Film size={14} />
              </span>
              <div className="min-w-0">
                <p
                  className="text-xs sm:text-sm font-semibold truncate"
                  style={{ ...FONT_DISPLAY, color: '#F5EDE2' }}
                >
                  Keepsake — Our Love Film <span style={{ color: '#D9A05B' }}>(₹49 Edition)</span>
                </p>
                <p
                  className="text-[10px] truncate"
                  style={{
                    ...FONT_MONO,
                    color: savedNotice === 'Personalization saved' ? '#F0C78E' : '#C8B9AA',
                  }}
                >
                  {mode === 'preview' ? 'Viewing uninterrupted recipient gift' : savedNotice}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] uppercase tracking-[0.12em] border border-[#46352E] text-[#C8B9AA] hover:text-[#F5EDE2] hover:border-[#D9A05B] transition cursor-pointer"
                style={FONT_MONO}
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => setMode((m) => (m === 'customize' ? 'preview' : 'customize'))}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.12em] font-bold transition cursor-pointer"
                style={{
                  ...FONT_MONO,
                  backgroundColor: mode === 'customize' ? '#D9A05B' : '#8C2332',
                  color: mode === 'customize' ? '#0F0B0A' : '#F5EDE2',
                }}
              >
                {mode === 'customize' ? <Eye size={13} /> : <PencilLine size={13} />}
                <span>{mode === 'customize' ? 'Preview Gift' : 'Customize'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Marquee Sub-Header */}
      <header className="max-w-5xl mx-auto px-5 sm:px-8 pt-8 pb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#46352E]">
        <InlineField
          value={copy.productionTag}
          onChange={(v) => updateCopy('productionTag', v)}
          editable={canEdit}
          ariaLabel="Hero eyebrow"
          className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em]"
          style={{ ...FONT_MONO, color: '#D9A05B' }}
        />
        <InlineField
          value={copy.anniversaryDate}
          onChange={(v) => updateCopy('anniversaryDate', v)}
          editable={canEdit}
          ariaLabel="Premiere anniversary date"
          className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em]"
          style={{ ...FONT_MONO, color: '#C8B9AA' }}
        />
      </header>

      {/* Cinema Poster Hero + Interactive Spinning Vinyl Soundtrack Player */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-16 sm:pb-24 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
        <div className="md:col-span-7">
          <div className="rounded-xl border border-[#46352E] bg-[#1A1311] p-3 sm:p-4 shadow-[0_24px_60px_rgba(0,0,0,0.68)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#261C19]">
              {heroPhoto ? (
                <CroppedPhoto
                  src={heroPhoto.url}
                  alt={copy.heading}
                  crop={heroPhoto.crop}
                  className="w-full h-full object-cover"
                />
              ) : (
                <FilmPlaceholder label="Poster Still (16:10)" canEdit={canEdit} />
              )}

              {canEdit && (
                <button
                  type="button"
                  onClick={() => fileInputRefs.current[0]?.click()}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-bold uppercase tracking-[0.12em] shadow-lg transition hover:scale-105 cursor-pointer"
                  style={{
                    ...FONT_MONO,
                    backgroundColor: 'rgba(15,11,10,0.88)',
                    color: '#F0C78E',
                    border: '1px solid #D9A05B',
                  }}
                >
                  <Upload size={12} />
                  <span>Change Poster Photo</span>
                </button>
              )}
            </div>

            <div className="pt-4 pb-2 px-1 space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <InlineField
                  value={copy.heading}
                  onChange={(v) => updateCopy('heading', v)}
                  editable={canEdit}
                  as="h1"
                  ariaLabel="Main film headline"
                  className="text-3xl sm:text-5xl font-semibold tracking-tight"
                  style={{ ...FONT_DISPLAY, color: '#F5EDE2' }}
                />
                <span
                  className="text-[11px] uppercase tracking-[0.2em]"
                  style={{ ...FONT_MONO, color: '#D9A05B' }}
                >
                  35mm
                </span>
              </div>

              <p className="text-[11px] uppercase tracking-[0.18em]" style={{ ...FONT_MONO, color: '#C8B9AA' }}>
                Starring{' '}
                <InlineField
                  value={copy.partner1Name}
                  onChange={(v) => updateCopy('partner1Name', v)}
                  editable={canEdit}
                  ariaLabel="Partner 1 name"
                  style={{ color: '#F5EDE2' }}
                />{' '}
                &amp;{' '}
                <InlineField
                  value={copy.partner2Name}
                  onChange={(v) => updateCopy('partner2Name', v)}
                  editable={canEdit}
                  ariaLabel="Partner 2 name"
                  style={{ color: '#F5EDE2' }}
                />
              </p>

              <InlineField
                value={copy.tagline}
                onChange={(v) => updateCopy('tagline', v)}
                editable={canEdit}
                as="p"
                ariaLabel="Poster tagline"
                className="text-xl sm:text-2xl pt-1"
                style={{ ...FONT_SCRIPT, color: '#F0C78E' }}
              />
            </div>
          </div>
        </div>

        {/* Spinning Vinyl Soundtrack Dedication Card */}
        <div className="md:col-span-5 flex flex-col items-center text-center rounded-2xl bg-[#1A1311] border border-[#46352E] p-7 space-y-5 shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
          <p className="text-[10px] uppercase tracking-[0.26em]" style={{ ...FONT_MONO, color: '#D9A05B' }}>
            Our Soundtrack · Side A
          </p>

          <motion.div
            animate={spinning ? { rotate: 360 } : { rotate: 0 }}
            transition={
              spinning
                ? { repeat: Infinity, duration: 5.2, ease: 'linear' }
                : { duration: 0.45 }
            }
            className="w-40 h-40 rounded-full flex items-center justify-center relative motion-reduce:transform-none motion-reduce:animate-none"
            style={{
              background:
                'repeating-radial-gradient(circle at center, #2A1F1B 0px, #2A1F1B 5px, #0F0B0A 6px, #0F0B0A 8px)',
              border: '3px solid #46352E',
              boxShadow: spinning
                ? '0 0 36px rgba(217,160,91,0.28), 0 14px 36px rgba(0,0,0,0.65)'
                : '0 14px 36px rgba(0,0,0,0.65)',
            }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center border border-[#D9A05B]/75"
              style={{ backgroundColor: '#8C2332' }}
            >
              <Disc3 size={22} style={{ color: '#F0C78E' }} />
            </div>
          </motion.div>

          <div className="space-y-1 w-full">
            <p className="text-[10px] uppercase tracking-[0.2em]" style={{ ...FONT_MONO, color: '#C8B9AA' }}>
              Now Playing
            </p>
            <InlineField
              value={copy.songTitle}
              onChange={(v) => updateCopy('songTitle', v)}
              editable={canEdit}
              as="p"
              ariaLabel="Soundtrack song title"
              className="text-2xl sm:text-3xl leading-snug"
              style={{ ...FONT_SCRIPT, color: '#F5EDE2' }}
            />
          </div>

          <button
            type="button"
            onClick={() => setSpinning((s) => !s)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-bold transition hover:scale-105 cursor-pointer"
            style={{
              ...FONT_MONO,
              backgroundColor: spinning ? '#8C2332' : '#D9A05B',
              color: spinning ? '#F5EDE2' : '#0F0B0A',
            }}
            aria-label={spinning ? 'Pause vinyl disc' : 'Play vinyl disc'}
          >
            {spinning ? <Pause size={13} /> : <Play size={13} />}
            <span>{spinning ? 'Pause' : 'Play'}</span>
          </button>
        </div>
      </section>

      {/* Horizontal 35mm Filmstrip Gallery (stacks vertically on mobile) */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-[#46352E]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
          <h2 className="text-2xl sm:text-4xl italic" style={{ ...FONT_DISPLAY, color: '#F5EDE2' }}>
            Selected Reels
          </h2>
          <span className="text-[11px] uppercase tracking-[0.22em]" style={{ ...FONT_MONO, color: '#D9A05B' }}>
            35mm Contact Sheet · 3 Frames
          </span>
        </div>

        <div className="rounded-xl border border-[#46352E] bg-[#1A1311] overflow-hidden shadow-2xl">
          <SprocketRow />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 sm:p-5 bg-[#261C19]">
            {frames.map((fr) => {
              const p = resolvePhoto(fr.index);
              return (
                <figure
                  key={fr.code}
                  className="bg-[#1A1311] p-3 border border-[#46352E] flex flex-col gap-2.5"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0F0B0A]">
                    {p ? (
                      <CroppedPhoto
                        src={p.url}
                        alt={copy[fr.titleKey]}
                        crop={p.crop}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FilmPlaceholder label={fr.code} canEdit={canEdit} />
                    )}

                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => fileInputRefs.current[fr.index]?.click()}
                        className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] shadow-md transition hover:scale-105 cursor-pointer"
                        style={{
                          ...FONT_MONO,
                          backgroundColor: 'rgba(15,11,10,0.88)',
                          color: '#F0C78E',
                          border: '1px solid #D9A05B',
                        }}
                      >
                        <Upload size={11} />
                        <span>Upload</span>
                      </button>
                    )}
                  </div>

                  <div
                    className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em]"
                    style={{ ...FONT_MONO, color: '#D9A05B' }}
                  >
                    <span>{fr.code}</span>
                    <InlineField
                      value={copy[fr.timeKey]}
                      onChange={(v) => updateCopy(fr.timeKey, v)}
                      editable={canEdit}
                      ariaLabel={`${fr.code} timestamp`}
                    />
                  </div>

                  <InlineField
                    value={copy[fr.titleKey]}
                    onChange={(v) => updateCopy(fr.titleKey, v)}
                    editable={canEdit}
                    as="h3"
                    ariaLabel={`${fr.code} scene title`}
                    className="text-lg font-medium leading-tight"
                    style={{ ...FONT_DISPLAY, color: '#F5EDE2' }}
                  />

                  <InlineField
                    value={copy[fr.captionKey]}
                    onChange={(v) => updateCopy(fr.captionKey, v)}
                    editable={canEdit}
                    as="figcaption"
                    multiline
                    ariaLabel={`${fr.code} scene caption`}
                    className="text-lg leading-snug"
                    style={{ ...FONT_SCRIPT, color: '#C8B9AA' }}
                  />
                </figure>
              );
            })}
          </div>
          <SprocketRow />
        </div>
      </section>

      {/* Cream Screenplay / Script Love Letter Sheet */}
      <section className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-22">
        <div
          className="rounded-xl p-7 sm:p-12 border border-[#D9A05B]/45 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
          style={{ backgroundColor: '#FFFDF9', color: '#261C19' }}
        >
          <InlineField
            value={copy.scriptScene}
            onChange={(v) => updateCopy('scriptScene', v)}
            editable={canEdit}
            as="p"
            ariaLabel="Screenplay scene heading"
            className="text-[11px] sm:text-xs uppercase tracking-[0.18em] font-bold pb-3 mb-7 border-b border-[#C8B9AA]"
            style={{ ...FONT_MONO, color: '#8C2332' }}
          />

          <div className="space-y-5">
            <InlineField
              value={copy.letterRecipient}
              onChange={(v) => updateCopy('letterRecipient', v)}
              editable={canEdit}
              as="p"
              ariaLabel="Love letter recipient"
              className="text-3xl sm:text-4xl"
              style={{ ...FONT_SCRIPT, color: '#8C2332' }}
            />

            <InlineField
              value={copy.letterParagraph1}
              onChange={(v) => updateCopy('letterParagraph1', v)}
              editable={canEdit}
              as="p"
              multiline
              ariaLabel="Love letter paragraph 1"
              className="text-sm sm:text-base leading-[1.95]"
              style={{ ...FONT_MONO, color: '#261C19' }}
            />

            <InlineField
              value={copy.letterParagraph2}
              onChange={(v) => updateCopy('letterParagraph2', v)}
              editable={canEdit}
              as="p"
              multiline
              ariaLabel="Love letter paragraph 2"
              className="text-sm sm:text-base leading-[1.95]"
              style={{ ...FONT_MONO, color: '#46352E' }}
            />

            <div className="pt-5 text-right">
              <InlineField
                value={copy.letterSignature}
                onChange={(v) => updateCopy('letterSignature', v)}
                editable={canEdit}
                as="p"
                ariaLabel="Love letter signature"
                className="text-2xl sm:text-3xl"
                style={{ ...FONT_SCRIPT, color: '#8C2332' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Velvet Crimson Forever Section */}
      <footer
        className="w-full py-20 sm:py-28 px-5 sm:px-8 text-center mt-10"
        style={{ backgroundColor: '#8C2332', color: '#F5EDE2' }}
      >
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="mx-auto w-16 h-16 rounded-full border border-[#F0C78E]/70 flex items-center justify-center">
            <InfinityIcon size={32} style={{ color: '#F0C78E' }} />
          </div>

          <InlineField
            value={copy.finTitle}
            onChange={(v) => updateCopy('finTitle', v)}
            editable={canEdit}
            as="h2"
            ariaLabel="Closing headline"
            className="text-5xl sm:text-7xl italic font-semibold"
            style={{ ...FONT_DISPLAY, color: '#F0C78E' }}
          />

          <InlineField
            value={copy.finSub}
            onChange={(v) => updateCopy('finSub', v)}
            editable={canEdit}
            as="p"
            ariaLabel="Closing Forever tagline"
            className="text-xs sm:text-sm uppercase tracking-[0.28em]"
            style={{ ...FONT_MONO, color: '#F5EDE2' }}
          />

          <div className="pt-3">
            <span className="inline-block w-14 h-px bg-[#F0C78E]/60 mb-3" />
            <p className="text-[11px] uppercase tracking-[0.22em]" style={{ ...FONT_MONO, color: 'rgba(245,237,226,0.85)' }}>
              {copy.partner1Name} &amp; {copy.partner2Name} ·{' '}
              <InlineField
                value={copy.finDate}
                onChange={(v) => updateCopy('finDate', v)}
                editable={canEdit}
                ariaLabel="Closing anniversary date"
              />
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default OurLoveFilmTemplate;
