import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CroppedPhoto from '../../studio/CroppedPhoto';
import { EditableText, EditableImage, EditableSection } from '../../studio/StudioEditContext';
import {
  Heart,
  Sparkles,
  MailOpen,
  Calendar,
  Music,
  Play,
  Pause,
  Star,
  ChevronRight,
  ChevronLeft,
  Check,
  Gift,
  Camera,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { VALENTINE_TEMPLATE_MAP } from '../../../lib/valentineTemplates';
import TheLoveLetterTemplate from './TheLoveLetterTemplate';
import OurLittleWorldTemplate from './OurLittleWorldTemplate';
import MidnightRomanceTemplate from './MidnightRomanceTemplate';
import TheRoyalRomanceTemplate from './TheRoyalRomanceTemplate';
import TheParisianLoveStoryTemplate from './TheParisianLoveStoryTemplate';
import TheGoldenHourTemplate from './TheGoldenHourTemplate';
import TheLoveVaultTemplate from './TheLoveVaultTemplate';
import TheCinematicUsTemplate from './TheCinematicUsTemplate';
import TheEnchantedUniverseTemplate from './TheEnchantedUniverseTemplate';

const svgUri = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const VALENTINE_SAMPLE_PHOTOS = [
  {
    id: 'val-art-1',
    url: svgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 760">
        <defs>
          <linearGradient id="v1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#5A0F24"/>
            <stop offset="55%" stop-color="#9E2A47"/>
            <stop offset="100%" stop-color="#F5DCE2"/>
          </linearGradient>
        </defs>
        <rect width="640" height="760" fill="url(#v1)"/>
        <circle cx="320" cy="280" r="140" fill="#FDF8F5" opacity="0.16"/>
        <circle cx="320" cy="280" r="85" fill="#FADCE4" opacity="0.28"/>
        <path d="M320 430 C230 350 185 280 215 225 C240 180 295 190 320 235 C345 190 400 180 425 225 C455 280 410 350 320 430 Z" fill="#FDF8F5" opacity="0.9"/>
        <path d="M120 610 Q320 530 520 610" stroke="#FDF8F5" stroke-width="3" fill="none" opacity="0.45"/>
      </svg>
    `),
    caption: 'Our favorite evening together',
  },
  {
    id: 'val-art-2',
    url: svgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
        <rect width="640" height="640" fill="#FAF0F2"/>
        <rect x="80" y="70" width="480" height="500" rx="240" fill="#F2D1DA"/>
        <circle cx="320" cy="270" r="95" fill="#B81D43" opacity="0.22"/>
        <path d="M230 430 Q320 310 410 430" stroke="#7A1631" stroke-width="4" fill="none"/>
        <circle cx="270" cy="255" r="24" fill="#B81D43" opacity="0.72"/>
        <circle cx="365" cy="235" r="18" fill="#E06D85" opacity="0.78"/>
      </svg>
    `),
    caption: 'Rose-tinted afternoon',
  },
  {
    id: 'val-art-3',
    url: svgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 520">
        <defs>
          <linearGradient id="v3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1E0710"/>
            <stop offset="65%" stop-color="#5A0F24"/>
            <stop offset="100%" stop-color="#D97A92"/>
          </linearGradient>
        </defs>
        <rect width="720" height="520" fill="url(#v3)"/>
        <circle cx="530" cy="140" r="46" fill="#FDF8F5" opacity="0.88"/>
        <circle cx="150" cy="110" r="3" fill="#FDF8F5" opacity="0.8"/>
        <circle cx="240" cy="80" r="2.5" fill="#FDF8F5" opacity="0.65"/>
        <circle cx="390" cy="120" r="3.5" fill="#FADCE4" opacity="0.8"/>
        <path d="M0 370 Q190 325 380 370 T720 355 L720 520 L0 520 Z" fill="#14040A" opacity="0.7"/>
      </svg>
    `),
    caption: 'Under the same night sky',
  },
  {
    id: 'val-art-4',
    url: svgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720">
        <rect width="600" height="720" fill="#F9EFEA"/>
        <rect x="65" y="75" width="470" height="570" fill="#FFFFFF" opacity="0.8"/>
        <path d="M300 520 C300 380 260 300 220 220" stroke="#6E473B" stroke-width="4" fill="none"/>
        <path d="M300 520 C300 390 345 310 385 235" stroke="#6E473B" stroke-width="4" fill="none"/>
        <circle cx="220" cy="215" r="32" fill="#C81E4A" opacity="0.75"/>
        <circle cx="385" cy="230" r="28" fill="#E2738D" opacity="0.8"/>
        <circle cx="305" cy="175" r="36" fill="#7A1631" opacity="0.75"/>
      </svg>
    `),
    caption: 'Pressed blooms & keepsakes',
  },
];

const normalizePhotos = (photos) =>
  Array.isArray(photos) && photos.length > 0
    ? photos.map((p) => ({ ...p, url: p.url || p.src, src: p.src || p.url })).filter((p) => p.url)
    : [];

// ============================================================================
// TEMPLATE 1: A LETTER FOR YOU
// ============================================================================
const LetterForYouTemplate = ({ data, photos, isPreview = false }) => {
  const [envelopeOpen, setEnvelopeOpen] = useState(isPreview);
  const [closingPulse, setClosingPulse] = useState(false);
  const list = normalizePhotos(photos);

  const handleOpenEnvelope = () => {
    setEnvelopeOpen(true);
    confetti({
      particleCount: 45,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#7A1631', '#E06D85', '#FADCE4', '#FDF8F5'],
    });
  };

  return (
    <div className="min-h-full bg-gradient-to-b from-[#3D0817] via-[#5A0F24] to-[#2B0611] text-[#FDF8F5] py-10 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
      {/* Subtle romantic glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[480px] h-[480px] rounded-full bg-[#E06D85]/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-[320px] h-[320px] rounded-full bg-[#B81D43]/20 blur-3xl" />

      <div className="max-w-2xl mx-auto relative z-10 space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FADCE4]/15 border border-[#FADCE4]/30 text-[#FADCE4] text-xs font-semibold tracking-widest uppercase">
            <Heart size={12} className="fill-[#FADCE4]" /> For {data.recipientName || 'My Valentine'}
          </span>
          <EditableText fieldKey="heading" label="Headline" as="h1" className="font-serif text-3xl sm:text-5xl font-semibold text-[#FDF8F5] leading-tight">
            {data.heading || 'A Letter For You'}
          </EditableText>
          {data.specialDate && (
            <p className="inline-flex items-center gap-1.5 text-xs text-[#FADCE4]/80">
              <Calendar size={12} /> {data.specialDate}
            </p>
          )}
        </div>

        <AnimatePresence mode="wait">
          {!envelopeOpen ? (
            <motion.div
              key="closed-envelope"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              className="max-w-md mx-auto pt-4"
            >
              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="w-full group relative rounded-3xl bg-[#FDF8F5] text-[#2D0A14] p-8 sm:p-10 shadow-2xl border border-[#E8C5CE] text-center space-y-6 transition hover:-translate-y-1"
              >
                <div className="w-20 h-20 mx-auto rounded-full bg-[#7A1631] text-[#FDF8F5] flex items-center justify-center shadow-lg ring-4 ring-[#FADCE4] group-hover:scale-105 transition">
                  <Heart size={30} className="fill-[#FDF8F5]" />
                </div>
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#7A1631] font-semibold">
                    Sealed With Love
                  </p>
                  <p className="font-serif text-2xl font-semibold">
                    A Personal Letter from {data.senderName || 'Someone Special'}
                  </p>
                  <p className="text-xs text-[#6B4A53]">Tap the wax seal to open your letter</p>
                </div>
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#7A1631] text-white text-xs font-semibold">
                  <MailOpen size={14} /> Open Letter
                </span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="open-letter"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="space-y-8"
            >
              {/* Letter Paper */}
              <div className="bg-[#FDF8F5] text-[#2D0A14] rounded-3xl p-7 sm:p-12 shadow-[0_24px_60px_rgba(0,0,0,0.45)] border border-[#EBD5DC] relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#7A1631] via-[#C85A72] to-[#7A1631]" />
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-[#EAD6DC] pb-4">
                    <EditableText fieldKey="letterTitle" label="Letter Greeting" as="span" className="font-handwritten text-2xl sm:text-3xl text-[#7A1631]">
                      {data.letterTitle || `Dearest ${data.recipientName || 'Love'},`}
                    </EditableText>
                    <Heart size={18} className="text-[#B81D43] fill-[#B81D43]/20 shrink-0" />
                  </div>

                  <EditableText fieldKey="letterContent" label="Love Letter" as="p" multiline className="font-serif text-base sm:text-lg leading-relaxed whitespace-pre-line text-[#3A1620]">
                    {data.letterContent ||
                      'Every moment with you feels like a quiet miracle I never take for granted.'}
                  </EditableText>

                  {/* Optional Keepsake Photograph */}
                  {list.length > 0 && (
                    <div className={`grid gap-4 pt-3 ${list.length === 1 ? 'grid-cols-1 max-w-sm mx-auto' : 'grid-cols-1 sm:grid-cols-2'}`}>
                      {list.map((p, idx) => (
                        <EditableImage key={p.id || idx} index={idx} label={`Photo #${idx + 1}`}>
                          <div className="bg-white p-2.5 pb-4 rounded-xl border border-[#EAD6DC] shadow-sm">
                            <div className="aspect-[4/3] overflow-hidden rounded-lg">
                              <CroppedPhoto src={p.url} alt={p.caption || 'Memory'} crop={p.crop} className="w-full h-full object-cover" />
                            </div>
                            {p.caption && (
                              <p className="font-handwritten text-lg text-center text-[#5A0F24] mt-2">{p.caption}</p>
                            )}
                          </div>
                        </EditableImage>
                      ))}
                    </div>
                  )}

                  {/* Signature */}
                  <div className="pt-6 border-t border-[#EAD6DC] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-widest text-[#8C6570]">Always &amp; Forever</p>
                      <EditableText fieldKey="signature" label="Signature" as="p" className="font-handwritten text-3xl text-[#7A1631] mt-1">
                        {data.signature || `With love, ${data.senderName || 'Yours'}`}
                      </EditableText>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setClosingPulse(true);
                        confetti({
                          particleCount: 70,
                          spread: 75,
                          origin: { y: 0.65 },
                          colors: ['#7A1631', '#E06D85', '#FADCE4'],
                        });
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FADCE4] text-[#7A1631] text-xs font-semibold hover:bg-[#F5C5D2] transition self-start sm:self-auto"
                    >
                      <Heart size={14} className={closingPulse ? 'fill-[#7A1631] animate-ping' : 'fill-[#7A1631]'} />
                      {closingPulse ? 'Love Sent Back!' : 'Send a Heart Back'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ============================================================================
// TEMPLATE 2: REASONS I LOVE YOU
// ============================================================================
const ReasonsILoveYouTemplate = ({ data, photos }) => {
  const reasons = Array.isArray(data.reasons) && data.reasons.length > 0
    ? data.reasons.filter((r) => String(r || '').trim())
    : ['The way you make every ordinary day feel extraordinary.'];
  const [revealedCount, setRevealedCount] = useState(1);
  const [surpriseUnlocked, setSurpriseUnlocked] = useState(false);
  const list = normalizePhotos(photos);

  const revealNext = () => {
    if (revealedCount < reasons.length) {
      setRevealedCount((c) => c + 1);
    }
  };

  return (
    <div className="min-h-full bg-gradient-to-b from-[#FFF7F8] via-[#FCEEF2] to-[#FADCE4]/60 text-[#2B0913] py-10 sm:py-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-10">
        <div className="text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#7A1631] text-white text-xs font-semibold uppercase tracking-widest">
            <Heart size={12} className="fill-white" /> For {data.recipientName || 'You'}
          </span>
          <EditableText fieldKey="heading" label="Headline" as="h1" className="font-serif text-3xl sm:text-5xl font-semibold text-[#2B0913]">
            {data.heading || 'Reasons I Love You'}
          </EditableText>
          {data.message && (
            <EditableText fieldKey="message" label="Intro Message" as="p" multiline className="text-sm sm:text-base text-[#6B4A53] max-w-xl mx-auto">{data.message}</EditableText>
          )}
        </div>

        {/* Numbered Interactive Cards (Reveal One Reason At A Time) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#7A1631]">
            <span>Revealed {Math.min(revealedCount, reasons.length)} of {reasons.length}</span>
            {revealedCount < reasons.length && (
              <button
                type="button"
                onClick={revealNext}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#7A1631] text-white hover:bg-[#B81D43] transition"
              >
                Reveal Reason #{revealedCount + 1} <ChevronRight size={14} />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {reasons.map((reason, idx) => {
              const isRevealed = idx < revealedCount;
              return (
                <motion.button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (!isRevealed) setRevealedCount(idx + 1);
                  }}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.05, 0.25) }}
                  className={`text-left rounded-2xl p-6 border transition min-h-[130px] flex flex-col justify-between ${
                    isRevealed
                      ? 'bg-white border-[#E8C5CE] shadow-sm'
                      : 'bg-[#7A1631] text-white border-[#7A1631] hover:bg-[#9E2A47]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-xs font-bold ${isRevealed ? 'text-[#B81D43]' : 'text-[#FADCE4]'}`}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <Heart size={15} className={isRevealed ? 'text-[#B81D43] fill-[#B81D43]/20' : 'text-[#FADCE4]'} />
                  </div>
                  <p className={`text-sm sm:text-base mt-3 leading-relaxed ${isRevealed ? 'text-[#2B0913] font-medium' : 'text-[#FADCE4] italic'}`}>
                    {isRevealed ? reason : 'Tap to reveal this reason...'}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Optional Photographs */}
        {list.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {list.map((p, idx) => (
              <EditableImage key={p.id || idx} index={idx} label={`Photo #${idx + 1}`}>
                <div className="rounded-2xl overflow-hidden bg-white p-2 border border-[#E8C5CE] shadow-sm">
                  <CroppedPhoto src={p.url} crop={p.crop} alt={p.caption || 'Memory'} className="w-full aspect-square object-cover rounded-xl" />
                  {p.caption && <p className="text-xs text-center text-[#5A0F24] mt-2 font-medium">{p.caption}</p>}
                </div>
              </EditableImage>
            ))}
          </div>
        )}

        {/* Final Surprise Reveal */}
        <div className="rounded-3xl bg-[#2D0A14] text-[#FDF8F5] p-8 text-center space-y-4 shadow-xl">
          <Sparkles className="mx-auto text-[#FADCE4]" size={22} />
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold">One Final Surprise</h2>
          {!surpriseUnlocked ? (
            <button
              type="button"
              onClick={() => {
                setSurpriseUnlocked(true);
                confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 }, colors: ['#7A1631', '#E06D85', '#FADCE4'] });
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#B81D43] text-white text-xs font-semibold hover:bg-[#D9385E] transition"
            >
              <Gift size={15} /> Tap to Reveal Surprise
            </button>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-2">
              <p className="text-base sm:text-lg text-[#FADCE4] font-medium">
                {data.finalSurprise || `I am so lucky to call you mine, ${data.recipientName || 'love'}.`}
              </p>
              <p className="text-xs text-[#FADCE4]/70">— {data.senderName || 'Always yours'}</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// TEMPLATE 3: OUR ROMANTIC UNIVERSE
// ============================================================================
const OurRomanticUniverseTemplate = ({ data, photos, musicUrl }) => {
  const list = normalizePhotos(photos);
  const gallery = list.length > 0 ? list : VALENTINE_SAMPLE_PHOTOS.slice(0, 3);
  const [playing, setPlaying] = useState(false);
  const audioRef = React.useRef(null);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  return (
    <div className="min-h-full bg-[#16070D] text-[#FDF8F5] py-12 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
      {/* Starry cosmos & glowing nebulae */}
      <div className="pointer-events-none absolute top-0 left-1/4 w-96 h-96 rounded-full bg-[#7A1631]/35 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-1/4 w-80 h-80 rounded-full bg-[#B81D43]/25 blur-3xl" />
      {musicUrl && <audio ref={audioRef} src={musicUrl} loop />}

      <div className="max-w-4xl mx-auto relative z-10 space-y-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-[#FADCE4]/25 text-[#FADCE4] text-xs font-semibold uppercase tracking-widest">
            <Star size={12} className="fill-[#FADCE4]" /> {data.senderName || 'Me'} &amp; {data.recipientName || 'You'}
          </span>
          <EditableText fieldKey="heading" label="Headline" as="h1" className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight">
            {data.heading || 'Our Romantic Universe'}
          </EditableText>
          {data.specialDate && (
            <p className="text-xs text-[#FADCE4]/70 font-mono">{data.specialDate}</p>
          )}
          {musicUrl && (
            <button
              type="button"
              onClick={toggleMusic}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#7A1631] border border-[#FADCE4]/30 text-xs font-semibold text-[#FDF8F5] hover:bg-[#9E2A47] transition"
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
              {playing ? 'Pause Soundtrack' : 'Play Soundtrack'}
            </button>
          )}
        </motion.div>

        {/* Story */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 p-7 sm:p-10 text-center space-y-3"
        >
          <Sparkles className="mx-auto text-[#FADCE4]" size={20} />
          <EditableText fieldKey="storyContent" label="Your Story" as="p" multiline className="font-serif text-lg sm:text-xl leading-relaxed text-[#FDF8F5]/90 whitespace-pre-line">
            {data.storyContent || 'Every star in this sky reminds me of a moment we shared together.'}
          </EditableText>
        </motion.div>

        {/* Luminous Photo Gallery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {gallery.map((p, idx) => (
            <EditableImage key={p.id || idx} index={idx} label={`Gallery Photo #${idx + 1}`}>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className={`rounded-2xl overflow-hidden bg-white/5 border border-white/15 shadow-2xl ${
                  idx === 0 && gallery.length % 2 === 1 ? 'sm:col-span-2' : ''
                }`}
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <CroppedPhoto src={p.url} alt={p.caption || 'Constellation memory'} crop={p.crop} className="w-full h-full object-cover hover:scale-105 transition duration-700" />
                </div>
                {p.caption && (
                  <p className="p-4 font-serif italic text-sm text-[#FADCE4] text-center">{p.caption}</p>
                )}
              </motion.div>
            </EditableImage>
          ))}
        </div>

        {/* Closing Screen */}
        <div className="text-center space-y-3 py-8 border-t border-white/10">
          <Heart className="mx-auto text-[#E8A4B8] fill-[#E8A4B8]" size={24} />
          <EditableText fieldKey="message" label="Closing Message" as="p" multiline className="font-serif text-2xl sm:text-3xl text-[#FDF8F5]">
            {data.message || 'In every universe, my heart finds yours.'}
          </EditableText>
          <p className="text-xs uppercase tracking-widest text-[#FADCE4]/70">
            Forever, {data.senderName || 'Yours'}
          </p>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// TEMPLATE 4: BE MY VALENTINE?
// ============================================================================
const BeMyValentineTemplate = ({ data, photos }) => {
  const [accepted, setAccepted] = useState(false);
  const [noClicks, setNoClicks] = useState(0);
  const list = normalizePhotos(photos);

  const gentlePrompts = [
    'Are you sure? Take another look!',
    'My heart is crossing its fingers for a Yes.',
    'Pretty please with a rose on top?',
  ];

  const handleYes = () => {
    setAccepted(true);
    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#B81D43', '#7A1631', '#FADCE4', '#FDF8F5'],
    });
  };

  return (
    <div className="min-h-full bg-gradient-to-br from-[#FFF5F7] via-[#FCE8EE] to-[#FADCE4] text-[#3B0A18] py-12 sm:py-20 px-4 sm:px-6 flex items-center justify-center">
      <div className="max-w-xl w-full">
        <AnimatePresence mode="wait">
          {!accepted ? (
            <motion.div
              key="question-stage"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-3xl bg-white/95 p-8 sm:p-12 shadow-2xl border border-[#E8C5CE] text-center space-y-6"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-[#FADCE4] text-[#B81D43] flex items-center justify-center">
                <Heart size={30} className="fill-[#B81D43] animate-pulse" />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#B81D43]">
                  From {data.senderName || 'Someone Who Adores You'} to {data.recipientName || 'You'}
                </p>
                <EditableText fieldKey="mainQuestion" label="Main Question" as="h1" className="font-serif text-3xl sm:text-5xl font-semibold leading-tight text-[#3B0A18]">
                  {data.mainQuestion || 'Will you be my Valentine?'}
                </EditableText>
              </div>

              {list[0] && (
                <EditableImage index={0} label="Lead Photo">
                  <div className="max-w-xs mx-auto rounded-2xl overflow-hidden border border-[#E8C5CE] shadow-sm">
                    <CroppedPhoto src={list[0].url} crop={list[0].crop} alt={list[0].caption || ''} className="w-full aspect-[4/3] object-cover" />
                  </div>
                </EditableImage>
              )}

              {noClicks > 0 && (
                <p className="text-xs font-medium text-[#7A1631] bg-[#FAF0F2] px-4 py-2 rounded-full inline-block">
                  {gentlePrompts[(noClicks - 1) % gentlePrompts.length]}
                </p>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleYes}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#B81D43] text-white text-sm font-semibold shadow-lg hover:bg-[#7A1631] transition focus:outline-none focus:ring-2 focus:ring-[#B81D43]/40"
                >
                  {data.yesButtonText || 'Yes, always!'}
                </button>
                <button
                  type="button"
                  onClick={() => setNoClicks((c) => c + 1)}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-white text-[#5A0F24] border border-[#E8C5CE] text-sm font-semibold hover:border-[#7A1631] transition focus:outline-none focus:ring-2 focus:ring-[#7A1631]/30"
                >
                  {data.noButtonText || 'Let me think...'}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="accepted-stage"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-[#5A0F24] text-[#FDF8F5] p-8 sm:p-12 shadow-2xl border border-[#FADCE4]/30 text-center space-y-6"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-[#FADCE4] text-[#5A0F24] flex items-center justify-center">
                <Check size={28} />
              </div>
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-widest text-[#FADCE4] font-semibold">
                  Valentine Confirmed
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
                  {data.confirmationMessage || 'You just made my whole year brighter!'}
                </h2>
                {data.finalContent && (
                  <p className="text-sm sm:text-base text-[#FADCE4]/90 leading-relaxed max-w-md mx-auto whitespace-pre-line">
                    {data.finalContent}
                  </p>
                )}
              </div>
              {list.length > 0 && (
                <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto pt-2">
                  {list.slice(0, 2).map((p, i) => (
                    <CroppedPhoto key={i} src={p.url} crop={p.crop} alt={p.caption || ''} className="w-full aspect-square object-cover rounded-xl border border-white/20" />
                  ))}
                </div>
              )}
              <p className="font-handwritten text-2xl text-[#FADCE4]">
                With all my love, {data.senderName || 'Yours'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ============================================================================
// TEMPLATE 5: LOVE THROUGH POLAROIDS
// ============================================================================
const POLAROID_TILTS = ['-rotate-3', 'rotate-2', '-rotate-2', 'rotate-3', '-rotate-1', 'rotate-1'];

const LoveThroughPolaroidsTemplate = ({ data, photos }) => {
  const list = normalizePhotos(photos);
  const gallery = list.length > 0 ? list : VALENTINE_SAMPLE_PHOTOS;
  const arrangement = data.photoArrangement || 'scattered';
  const [selectedIdx, setSelectedIdx] = useState(null);

  return (
    <div className="min-h-full bg-[#FAF4F0] text-[#2D0A14] py-10 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
      <div className="max-w-4xl mx-auto space-y-10 relative z-10">
        <div className="text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FADCE4] text-[#7A1631] text-xs font-semibold uppercase tracking-widest">
            <Camera size={12} /> {data.senderName || 'Us'} &amp; {data.recipientName || 'Memories'}
          </span>
          <EditableText fieldKey="heading" label="Headline" as="h1" className="font-serif text-3xl sm:text-5xl font-semibold text-[#2D0A14]">
            {data.heading || 'Love Through Polaroids'}
          </EditableText>
          {data.message && (
            <EditableText fieldKey="message" label="Intro Message" as="p" multiline className="text-sm sm:text-base text-[#6B4A53] max-w-xl mx-auto">{data.message}</EditableText>
          )}
        </div>

        {/* Polaroid Collage Grid */}
        <div
          className={
            arrangement === 'moodboard'
              ? 'columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6'
              : arrangement === 'editorial'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 py-2'
          }
        >
          {gallery.map((p, idx) => (
            <button
              key={p.id || idx}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`w-full text-left break-inside-avoid bg-white p-3 pb-7 rounded-sm shadow-[0_12px_30px_rgba(90,15,36,0.12)] border border-[#EED7DE] transition duration-300 hover:rotate-0 hover:scale-[1.03] relative ${
                arrangement === 'scattered' ? POLAROID_TILTS[idx % POLAROID_TILTS.length] : ''
              }`}
            >
              {idx % 2 === 0 && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-4 bg-[#FADCE4]/85 rotate-[-2deg] shadow-sm pointer-events-none" />
              )}
              <EditableImage key={p.id || idx} index={idx} label={`Polaroid #${idx + 1}`}>
                <div className="aspect-square overflow-hidden bg-[#F5ECEE]">
                  <CroppedPhoto src={p.url} alt={p.caption || 'Polaroid memory'} crop={p.crop} className="w-full h-full object-cover" />
                </div>
              </EditableImage>
              <p className="font-handwritten text-xl text-[#5A0F24] text-center mt-3 min-h-[26px]">
                {p.caption || `Moment #${idx + 1}`}
              </p>
            </button>
          ))}
        </div>

        {/* Interactive Polaroid Reveal Modal */}
        <AnimatePresence>
          {selectedIdx !== null && gallery[selectedIdx] && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedIdx(null)}
              className="fixed inset-0 z-50 bg-[#2D0A14]/85 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white p-4 pb-8 rounded-sm max-w-md w-full shadow-2xl space-y-4"
              >
                <CroppedPhoto
                  src={gallery[selectedIdx].url}
                  crop={gallery[selectedIdx].crop}
                  alt={gallery[selectedIdx].caption || ''}
                  className="w-full max-h-[60vh] object-cover"
                />
                <p className="font-handwritten text-2xl text-center text-[#7A1631]">
                  {gallery[selectedIdx].caption || `Memory #${selectedIdx + 1}`}
                </p>
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedIdx((selectedIdx - 1 + gallery.length) % gallery.length)}
                    className="p-2 rounded-full bg-[#FAF0F2] text-[#7A1631]"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIdx(null)}
                    className="px-4 py-1.5 rounded-full bg-[#7A1631] text-white text-xs font-semibold"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIdx((selectedIdx + 1) % gallery.length)}
                    className="p-2 rounded-full bg-[#FAF0F2] text-[#7A1631]"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ============================================================================
// TEMPLATE THUMBNAILS (FOR LANDING PAGE & MARKETPLACE)
// ============================================================================
export const ValentineTemplateThumbnail = ({ templateSlug }) => {
  if (templateSlug === 'valentine-letter-for-you') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#4D0B1D] to-[#7A1631] p-4 flex items-center justify-center">
        <div className="w-48 bg-[#FDF8F5] rounded-xl p-4 shadow-xl border border-[#FADCE4]/40 text-center space-y-2">
          <div className="w-9 h-9 mx-auto rounded-full bg-[#7A1631] text-white flex items-center justify-center shadow">
            <Heart size={15} className="fill-white" />
          </div>
          <p className="font-handwritten text-base text-[#7A1631]">A Letter For You</p>
          <div className="space-y-1">
            <div className="h-1.5 w-4/5 mx-auto bg-[#EBD5DC] rounded" />
            <div className="h-1.5 w-3/5 mx-auto bg-[#EBD5DC] rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (templateSlug === 'valentine-reasons-i-love-you') {
    return (
      <div className="w-full h-full bg-[#FFF4F6] p-4 flex items-center justify-center gap-2.5">
        {['01', '02', '03'].map((num, i) => (
          <div
            key={num}
            className={`w-20 h-28 rounded-xl p-2.5 flex flex-col justify-between shadow-sm border ${
              i === 1 ? 'bg-[#7A1631] text-white border-[#7A1631] -translate-y-1.5' : 'bg-white text-[#2D0A14] border-[#F2D5DD]'
            }`}
          >
            <span className="text-[10px] font-mono font-bold opacity-75">{num}</span>
            <Heart size={14} className={i === 1 ? 'fill-[#FADCE4] text-[#FADCE4]' : 'text-[#B81D43]'} />
            <div className={`h-1.5 w-full rounded ${i === 1 ? 'bg-white/30' : 'bg-[#F5DCE2]'}`} />
          </div>
        ))}
      </div>
    );
  }

  if (templateSlug === 'valentine-romantic-universe') {
    return (
      <div className="w-full h-full bg-[#16070D] p-4 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute w-32 h-32 rounded-full bg-[#B81D43]/30 blur-2xl" />
        <Sparkles size={22} className="text-[#FADCE4] mb-2 relative z-10" />
        <p className="font-serif text-sm text-[#FDF8F5] relative z-10">Our Romantic Universe</p>
        <div className="flex gap-1.5 mt-2 relative z-10">
          {[0, 1, 2].map((i) => (
            <img key={i} src={VALENTINE_SAMPLE_PHOTOS[i].url} alt="" className="w-12 h-12 rounded-lg object-cover border border-white/20" />
          ))}
        </div>
      </div>
    );
  }

  if (templateSlug === 'valentine-be-my-valentine') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#FFF0F3] to-[#FADCE4] p-4 flex flex-col items-center justify-center text-center space-y-3">
        <Heart size={20} className="text-[#B81D43] fill-[#B81D43]" />
        <p className="font-serif text-base font-semibold text-[#3B0A18]">Will you be my Valentine?</p>
        <div className="flex gap-2">
          <span className="px-3 py-1 rounded-full bg-[#B81D43] text-white text-[10px] font-semibold">Yes, always!</span>
          <span className="px-3 py-1 rounded-full bg-white text-[#5A0F24] text-[10px] font-semibold border border-[#E8C5CE]">Maybe</span>
        </div>
      </div>
    );
  }

  if (templateSlug === 'valentine-the-love-letter') {
    return (
      <div className="w-full h-full bg-[#FDF9F3] p-4 flex flex-col justify-between relative overflow-hidden">
        <div className="flex items-center justify-between text-[9px] font-semibold uppercase tracking-widest text-[#7C242C]">
          <span>No. 01</span>
          <span>14 Feb</span>
        </div>
        <div className="flex items-center justify-center gap-2 my-auto">
          <img
            src="/valentine-stitch/love_letter_1.jpg"
            alt="The Love Letter preview"
            className="w-20 h-28 object-cover rounded-[2px] border border-[#DCC0C0] shadow-sm -rotate-3"
          />
          <div className="bg-white border border-[#DCC0C0] p-2.5 rounded-[2px] shadow-sm flex flex-col items-center gap-1 rotate-2">
            <div className="w-6 h-6 rounded-full bg-[#7C242C] flex items-center justify-center">
              <Heart size={10} className="text-white fill-white" />
            </div>
            <span className="font-serif italic text-[11px] text-[#1C1C18]">A Letter For You</span>
          </div>
          <img
            src="/valentine-stitch/love_letter_2.jpg"
            alt="The Love Letter preview 2"
            className="w-20 h-28 object-cover rounded-[2px] border border-[#DCC0C0] shadow-sm rotate-3"
          />
        </div>
        <div className="text-center text-[10px] font-serif italic text-[#564242]">
          Wax-seal stationery · 6 photos
        </div>
      </div>
    );
  }

  if (templateSlug === 'valentine-our-little-world') {
    return (
      <div className="w-full h-full bg-[#FDF9F4] our-world-scrapbook-grid p-4 flex items-center justify-center -space-x-2 relative overflow-hidden">
        {[
          { src: '/valentine-stitch/world_1.jpg', cls: '-rotate-6', tape: '#F8DCE0' },
          { src: '/valentine-stitch/world_2.jpg', cls: 'rotate-2 z-10 scale-105', tape: '#FFDAD7' },
          { src: '/valentine-stitch/world_3.jpg', cls: 'rotate-6', tape: '#F8DCE0' },
        ].map((item, i) => (
          <div
            key={i}
            className={`bg-white p-1.5 pb-4 rounded-[2px] shadow-md border border-[#D4C3BD] w-24 ${item.cls}`}
          >
            <div className="w-10 h-2 mx-auto -mt-2.5 mb-1 rounded-[1px]" style={{ backgroundColor: item.tape }} />
            <img src={item.src} alt="Our Little World preview" className="w-full h-20 object-cover" />
          </div>
        ))}
      </div>
    );
  }

  if (templateSlug === 'valentine-midnight-romance') {
    return (
      <div className="w-full h-full bg-[#181214] p-3 flex flex-col justify-between relative overflow-hidden">
        <div className="text-[9px] font-mono uppercase tracking-widest text-[#DDC399] flex items-center justify-between">
          <span>Issue 03</span>
          <span>Midnight</span>
        </div>
        <div className="relative rounded-[2px] overflow-hidden border border-[#514345] h-28 my-1">
          <img
            src="/valentine-stitch/midnight_hero.jpg"
            alt="Midnight Romance preview"
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#181214] via-transparent to-transparent" />
          <p className="absolute bottom-1.5 inset-x-2 text-center font-serif italic text-xs text-[#EDDFE2]">
            You Are My Favourite Story
          </p>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {['/valentine-stitch/midnight_1.jpg', '/valentine-stitch/midnight_2.jpg', '/valentine-stitch/midnight_3.jpg'].map((src, i) => (
            <img key={i} src={src} alt="" className="w-full h-10 object-cover border border-[#514345] rounded-[1px]" />
          ))}
        </div>
      </div>
    );
  }

  if (templateSlug === 'valentine-the-royal-romance') {
    return (
      <div className="w-full h-full bg-[#FBF7F2] royal-paper-grain p-3 flex flex-col justify-between relative overflow-hidden border border-[#E6D5B8]">
        <div className="flex items-center justify-between text-[9px] font-medium uppercase tracking-widest text-[#7A2234]">
          <span>Royal Edition</span>
          <span>₹79</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 my-1.5">
          {['/valentine-stitch/love_letter_6.jpg', '/valentine-stitch/love_letter_1.jpg', '/valentine-stitch/love_letter_4.jpg'].map((src, i) => (
            <img key={i} src={src} alt="" className="w-full h-24 object-cover rounded-[2px] border border-[#C5A46D]/60" />
          ))}
        </div>
        <div className="text-center text-[10px] font-serif italic text-[#6E1E2E]">
          The Royal Romance · 12 Photos
        </div>
      </div>
    );
  }

  if (templateSlug === 'valentine-the-parisian-love-story') {
    return (
      <div className="w-full h-full bg-[#FBF5EE] parisian-paper-texture flex flex-col justify-between relative overflow-hidden">
        <div className="w-full h-1.5 parisian-airmail-stripe" />
        <div className="p-3 flex items-center justify-center gap-2 my-auto">
          <img src="/valentine-stitch/love_letter_2.jpg" alt="" className="w-24 h-20 object-cover rounded-[2px] border border-[#D6BCB5] -rotate-2" />
          <div className="w-14 h-16 border border-dashed border-[#7A2332] bg-[#FBE8EC] rounded-[2px] flex flex-col items-center justify-center rotate-3">
            <span className="text-[7px] font-semibold uppercase tracking-widest text-[#7A2332]">Paris</span>
            <Heart size={12} className="text-[#7A2332] fill-[#7A2332] my-0.5" />
            <span className="text-[7px] text-[#6E4B45]">₹79</span>
          </div>
        </div>
        <div className="pb-2 text-center text-[10px] font-serif italic text-[#7A2332]">
          Bonjour, Mon Amour · 12 Cartes
        </div>
      </div>
    );
  }

  if (templateSlug === 'valentine-the-golden-hour') {
    return (
      <div className="w-full h-full bg-[#FBF4EA] golden-hour-glow flex flex-col justify-between relative overflow-hidden">
        <div className="w-full h-2 bg-[#2B1D16] golden-film-perforations" />
        <div className="p-3 flex flex-col gap-1.5">
          <div className="relative h-20 rounded-[2px] overflow-hidden border border-[#D6B99F]">
            <img src="/valentine-stitch/world_5.jpg" alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1F140E]/80 to-transparent flex items-end p-1.5">
              <span className="font-serif text-[11px] font-semibold text-[#FBF4EA]">The Golden Hour</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {['/valentine-stitch/world_1.jpg', '/valentine-stitch/world_2.jpg', '/valentine-stitch/world_6.jpg'].map((src, i) => (
              <img key={i} src={src} alt="" className="w-full h-9 object-cover rounded-[1px] border border-[#DEC6B0]" />
            ))}
          </div>
        </div>
        <div className="w-full h-2 bg-[#2B1D16] golden-film-perforations" />
      </div>
    );
  }

  if (templateSlug === 'valentine-the-love-vault') {
    return (
      <div className="w-full h-full bg-[#151214] p-3 flex flex-col justify-between relative overflow-hidden border border-[#E7C185]/35">
        <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-widest text-[#E7C185]">
          <span>Vault 099</span>
          <span>₹99</span>
        </div>
        <div className="flex items-center justify-center my-auto">
          <div className="w-20 h-20 rounded-full border-2 border-[#E7C185] bg-[#5E1224]/70 flex flex-col items-center justify-center shadow-[0_0_24px_rgba(231,193,133,0.3)]">
            <span className="font-serif text-xs text-[#E8E0E3]">Love Vault</span>
            <span className="text-[8px] font-mono text-[#E7C185] uppercase">Signature</span>
          </div>
        </div>
        <div className="text-center text-[9px] font-mono text-[#FFB2BB] uppercase tracking-wider">
          15 Photos · Quiz · Voice · Video
        </div>
      </div>
    );
  }

  if (templateSlug === 'valentine-the-cinematic-us') {
    return (
      <div className="w-full h-full bg-[#161214] flex flex-col justify-between relative overflow-hidden">
        <div className="w-full h-2 cinema-slate-stripe" />
        <div className="p-3 flex flex-col gap-1.5">
          <div className="relative h-20 rounded-[2px] overflow-hidden border border-[#E1C293]/40">
            <img src="/valentine-stitch/midnight_hero.jpg" alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#110D0F]/85 to-transparent flex items-end p-2">
              <span className="font-serif text-[11px] tracking-widest uppercase text-[#E1C293]">The Cinematic Us</span>
            </div>
          </div>
          <div className="text-center text-[9px] font-mono text-[#FFB3B5] uppercase">
            15 Frames · Trivia · Video
          </div>
        </div>
        <div className="w-full h-2 cinema-slate-stripe" />
      </div>
    );
  }

  if (templateSlug === 'valentine-the-enchanted-universe') {
    return (
      <div className="w-full h-full enchanted-celestial-bg p-3 flex flex-col justify-between relative overflow-hidden border border-[#D1BCFF]/30">
        <div className="flex items-center justify-between text-[9px] uppercase tracking-widest text-[#A2C9FE]">
          <span>Celestial</span>
          <span>₹99</span>
        </div>
        <div className="text-center my-auto space-y-1">
          <Sparkles size={20} className="mx-auto text-[#F3B5D1]" />
          <p className="font-serif text-sm text-[#DCE1FC]">The Enchanted Universe</p>
          <p className="text-[9px] text-[#D1BCFF]">Constellation · 12 Stars</p>
        </div>
        <div className="text-center text-[9px] text-[#F3B5D1] uppercase tracking-wider">
          Voice · Video · Starlight
        </div>
      </div>
    );
  }

  // valentine-love-polaroids
  return (
    <div className="w-full h-full bg-[#FAF4F0] p-4 flex items-center justify-center -space-x-2">
      {[0, 1, 3].map((pIdx, i) => (
        <div
          key={pIdx}
          className={`bg-white p-1.5 pb-4 rounded-sm shadow-md border border-[#EAD6DC] w-20 ${
            i === 0 ? '-rotate-6' : i === 1 ? 'rotate-2 z-10 scale-105' : 'rotate-6'
          }`}
        >
          <img src={VALENTINE_SAMPLE_PHOTOS[pIdx].url} alt="" className="w-full h-20 object-cover" />
        </div>
      ))}
    </div>
  );
};

// ============================================================================
// MAIN ROUTER FOR VALENTINE TEMPLATES
// ============================================================================
export const ValentineTemplateRenderer = ({
  templateSlug,
  surprise = null,
  isPreview = false,
}) => {
  const meta = VALENTINE_TEMPLATE_MAP[templateSlug] || VALENTINE_TEMPLATE_MAP['valentine-letter-for-you'];
  const demo = meta?.layout_configuration?.demo || {};
  const cfg = surprise?.config || {};
  const tc = cfg.templateContent || {};
  const mergedData = {
    ...demo,
    ...tc,
    senderName: tc.senderName || surprise?.senderName || cfg.senderName || demo.senderName,
    recipientName: tc.recipientName || surprise?.receiverName || cfg.receiverName || demo.recipientName,
    heading: tc.heading || surprise?.title || demo.heading,
  };
  const photos = surprise?.photos?.length ? surprise.photos : [];
  const musicUrl = cfg.musicUrl || '';

  switch (templateSlug) {
    case 'valentine-the-love-vault':
      return <TheLoveVaultTemplate surprise={surprise} isPreview={isPreview} />;
    case 'valentine-the-cinematic-us':
      return <TheCinematicUsTemplate surprise={surprise} isPreview={isPreview} />;
    case 'valentine-the-enchanted-universe':
      return <TheEnchantedUniverseTemplate surprise={surprise} isPreview={isPreview} />;
    case 'valentine-the-royal-romance':
      return <TheRoyalRomanceTemplate surprise={surprise} isPreview={isPreview} />;
    case 'valentine-the-parisian-love-story':
      return <TheParisianLoveStoryTemplate surprise={surprise} isPreview={isPreview} />;
    case 'valentine-the-golden-hour':
      return <TheGoldenHourTemplate surprise={surprise} isPreview={isPreview} />;
    case 'valentine-the-love-letter':
      return <TheLoveLetterTemplate surprise={surprise} isPreview={isPreview} />;
    case 'valentine-our-little-world':
      return <OurLittleWorldTemplate surprise={surprise} isPreview={isPreview} />;
    case 'valentine-midnight-romance':
      return <MidnightRomanceTemplate surprise={surprise} isPreview={isPreview} />;
    case 'valentine-reasons-i-love-you':
      return <ReasonsILoveYouTemplate data={mergedData} photos={photos} />;
    case 'valentine-romantic-universe':
      return <OurRomanticUniverseTemplate data={mergedData} photos={photos} musicUrl={musicUrl} />;
    case 'valentine-be-my-valentine':
      return <BeMyValentineTemplate data={mergedData} photos={photos} />;
    case 'valentine-love-polaroids':
      return <LoveThroughPolaroidsTemplate data={mergedData} photos={photos} />;
    case 'valentine-letter-for-you':
    default:
      return <LetterForYouTemplate data={mergedData} photos={photos} isPreview={isPreview} />;
  }
};
