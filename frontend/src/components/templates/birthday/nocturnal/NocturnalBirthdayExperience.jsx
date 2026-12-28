import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowDown,
  ArrowRight,
  CakeSlice,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  Menu,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Star,
  Utensils,
  Wind,
  X,
} from 'lucide-react';
import { hydrateKeepsakeConfig, toRomanNumeral } from './keepsakeConfig';
import { GoldenParticlesCanvas, FireworksCanvas } from './AtmosphericCanvases';
import ThreeDTierCakeCanvas from './ThreeDTierCakeCanvas';
import CroppedPhoto from '../../../studio/CroppedPhoto';
import { EditableText, EditableImage, useStudioEdit } from '../../../studio/StudioEditContext';

const CHAPTERS = [
  { id: 'intro', label: '01 · Invite' },
  { id: 'hero', label: '02 · Tribute' },
  { id: 'gallery', label: '03 · Gallery' },
  { id: 'celebration', label: '04 · Wish' },
  { id: 'memories', label: '05 · Story' },
  { id: 'finale', label: '06 · Finale' },
];

const FONT_DISPLAY = { fontFamily: "'Playfair', 'Playfair Display', Georgia, serif" };
const FONT_BODY = { fontFamily: "'Poppins', system-ui, sans-serif" };
const FONT_MONO = { fontFamily: "'Spline Sans Mono', ui-monospace, monospace" };

const NocturnalPhotoArt = ({ title, subtitle, index = 0 }) => {
  const palettes = [
    'radial-gradient(circle at 30% 25%, rgba(242,202,80,0.28) 0%, #241F2B 55%, #120F16 100%)',
    'radial-gradient(circle at 70% 30%, rgba(249,180,191,0.26) 0%, #1B1721 55%, #0D0A10 100%)',
    'radial-gradient(circle at 50% 20%, rgba(251,244,233,0.18) 0%, #241F2B 55%, #120F16 100%)',
    'radial-gradient(circle at 25% 70%, rgba(242,202,80,0.22) 0%, #1B1721 60%, #0D0A10 100%)',
    'radial-gradient(circle at 75% 65%, rgba(249,180,191,0.22) 0%, #241F2B 60%, #0D0A10 100%)',
  ];
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center text-center p-6"
      style={{ background: palettes[index % palettes.length] }}
    >
      <div className="w-12 h-12 rounded-full border border-[#F2CA50]/45 bg-[#120F16]/60 flex items-center justify-center mb-3">
        <Star size={18} className="text-[#F2CA50]" />
      </div>
      <p className="text-base sm:text-lg italic text-[#FBF4E9]" style={FONT_DISPLAY}>
        {title}
      </p>
      {subtitle && (
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#D5C8B4]/80 mt-1" style={FONT_MONO}>
          {subtitle}
        </p>
      )}
    </div>
  );
};

const computeLifeCounters = (birthDateStr, ageMilestone) => {
  const now = Date.now();
  const parsed = birthDateStr ? new Date(birthDateStr) : null;
  if (parsed && !Number.isNaN(parsed.getTime())) {
    const diffSec = Math.max(0, Math.floor((now - parsed.getTime()) / 1000));
    const years = Math.floor(diffSec / (365.25 * 86400));
    const months = Math.floor(diffSec / (30.4375 * 86400));
    const sunrises = Math.floor(diffSec / 86400);
    return { years, months, sunrises, pulseSeconds: diffSec };
  }
  const years = Math.max(1, Number(ageMilestone) || 25);
  const sunrises = Math.floor(years * 365.25);
  return {
    years,
    months: years * 12,
    sunrises,
    pulseSeconds: sunrises * 86400 + Math.floor((now / 1000) % 86400),
  };
};

export function NocturnalBirthdayExperience({ content = {} }) {
  const { isEditable, animationsMap } = useStudioEdit();
  const config = useMemo(() => hydrateKeepsakeConfig(content), [content]);
  const romanMilestone = toRomanNumeral(config.ageMilestone);
  const theme = config.theme;
  const sealInitial = (config.recipientName || 'A').charAt(0).toUpperCase();
  const activeAnim = animationsMap || content?._animations || {};
  const animDuration = Number(activeAnim.duration) > 0 ? Number(activeAnim.duration) : 0.7;
  const animDelay = Number(activeAnim.delay) >= 0 ? Number(activeAnim.delay) : 0;
  const photoAnimVariants = {
    fade: { initial: { opacity: 0 }, whileInView: { opacity: 1 } },
    zoom: { initial: { opacity: 0, scale: 0.92 }, whileInView: { opacity: 1, scale: 1 } },
    flip: { initial: { opacity: 0, rotateY: 18 }, whileInView: { opacity: 1, rotateY: 0 } },
    stagger: { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 } },
  };
  const activePhotoAnim = photoAnimVariants[activeAnim.photoPreset] || photoAnimVariants.fade;

  const [activeChapter, setActiveChapter] = useState('intro');
  const [envelopeOpen, setEnvelopeOpen] = useState(false);

  // Cake interactive state
  const [candlesLit, setCandlesLit] = useState(true);
  const [isCut, setIsCut] = useState(false);
  const [showCakeBanner, setShowCakeBanner] = useState(false);
  const [spotlightPulse, setSpotlightPulse] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micStatus, setMicStatus] = useState('');

  // Live pulse countdown (59 -> 00) matching Stitch
  const [pulseVal, setPulseVal] = useState(59);
  const baseCounters = useMemo(
    () => computeLifeCounters(config.birthDate, config.ageMilestone),
    [config.birthDate, config.ageMilestone]
  );

  // Lightbox / Drawer / Wish modal refs
  const drawerRef = useRef(null);
  const lightboxRef = useRef(null);
  const wishDialogRef = useRef(null);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  // Mic stream refs
  const micStreamRef = useRef(null);
  const micCtxRef = useRef(null);
  const micRafRef = useRef(0);

  useEffect(() => {
    const t = setInterval(() => setPulseVal((p) => (p > 0 ? p - 1 : 59)), 1000);
    return () => clearInterval(t);
  }, []);

  // Track active chapter while scrolling
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) {
          setActiveChapter(visible.target.id);
        }
      },
      { threshold: [0.35, 0.6] }
    );
    CHAPTERS.forEach((ch) => {
      const el = document.getElementById(ch.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const stopMic = () => {
    if (micRafRef.current) cancelAnimationFrame(micRafRef.current);
    micStreamRef.current?.getTracks().forEach((track) => track.stop());
    micCtxRef.current?.close?.().catch(() => {});
    micStreamRef.current = null;
    micCtxRef.current = null;
    setMicActive(false);
  };

  useEffect(() => () => stopMic(), []);

  const fireGoldConfetti = (intensity = 'medium') => {
    const count = intensity === 'grand' ? 110 : 65;
    confetti({
      particleCount: count,
      spread: intensity === 'grand' ? 95 : 70,
      origin: { y: 0.62 },
      colors: [theme.primary, theme.secondary, theme.cream, theme.primaryContainer],
    });
  };

  const scrollToChapter = (id) => {
    drawerRef.current?.close?.();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenEnvelope = () => {
    if (envelopeOpen) {
      scrollToChapter('hero');
      return;
    }
    setEnvelopeOpen(true);
    fireGoldConfetti('medium');
  };

  const handleBlowOutCandles = () => {
    stopMic();
    if (!candlesLit) return;
    setCandlesLit(false);
    setMicStatus('Candles blown out! Now cut the cake or make a wish.');
  };

  const handleMicBlow = async () => {
    if (micActive) {
      stopMic();
      setMicStatus('');
      return;
    }
    if (!candlesLit) {
      setMicStatus('Candles are already blown out!');
      return;
    }
    if (!navigator?.mediaDevices?.getUserMedia) {
      setMicStatus('Microphone unavailable on this browser. Tap "Blow Out Candles" instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      micStreamRef.current = stream;
      micCtxRef.current = audioCtx;
      setMicActive(true);
      setMicStatus('Listening… blow gently toward your mic!');

      const data = new Uint8Array(analyser.frequencyBinCount);
      let sustained = 0;

      const listen = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        if (avg > 44) {
          sustained += 1;
          if (sustained >= 8) {
            handleBlowOutCandles();
            return;
          }
        } else {
          sustained = Math.max(0, sustained - 1);
        }
        micRafRef.current = requestAnimationFrame(listen);
      };
      micRafRef.current = requestAnimationFrame(listen);
    } catch {
      setMicStatus('Microphone access denied. Use the "Blow Out Candles" button instead.');
      setMicActive(false);
    }
  };

  const handleCutCake = () => {
    if (isCut) return;
    setIsCut(true);
    setShowCakeBanner(true);
    fireGoldConfetti('grand');
  };

  const handleMakeWish = () => {
    if (candlesLit) handleBlowOutCandles();
    setSpotlightPulse(true);
    fireGoldConfetti('grand');
    setTimeout(() => setSpotlightPulse(false), 2600);
    wishDialogRef.current?.showModal?.();
  };

  const handleReplay = () => {
    stopMic();
    setEnvelopeOpen(false);
    setCandlesLit(true);
    setIsCut(false);
    setShowCakeBanner(false);
    setSpotlightPulse(false);
    setMicStatus('');
    scrollToChapter('intro');
  };

  const openLightbox = (index) => {
    setLightboxIdx(index);
    lightboxRef.current?.showModal?.();
  };

  const stepLightbox = (delta) => {
    const len = config.galleryPhotos.length;
    setLightboxIdx((prev) => (prev + delta + len) % len);
  };

  const handleLightboxKey = (e) => {
    if (e.key === 'ArrowRight') stepLightbox(1);
    else if (e.key === 'ArrowLeft') stepLightbox(-1);
  };

  const currentPhoto = config.galleryPhotos[lightboxIdx] || config.galleryPhotos[0];
  const g = config.galleryPhotos;

  const cssVars = {
    '--ks-primary': theme.primary,
    '--ks-primary-container': theme.primaryContainer,
    '--ks-secondary': theme.secondary,
    '--ks-surface': theme.surface,
    '--ks-surface-dim': theme.surfaceDim,
    '--ks-card': theme.card,
    '--ks-elevated': theme.elevated,
    '--ks-cream': theme.cream,
    '--ks-muted-cream': theme.mutedCream,
    backgroundColor: 'var(--ks-surface)',
    color: 'var(--ks-cream)',
    ...FONT_BODY,
  };

  const renderGalleryCard = (photo, idx, aspectClass = 'aspect-[3/4]', extraClass = '') => {
    if (!photo) return null;
    const slotId = photo.id || `gallery-${idx + 1}`;
    const slotIndex = Number.isFinite(photo.slotIndex) ? photo.slotIndex : idx;
    const cardInner = (
      <div className="group text-left rounded-xl bg-[#1B1721] border border-[#4D4635]/50 p-3 sm:p-4 flex flex-col gap-2.5 sm:gap-3 transition-all duration-300 hover:-translate-y-1 hover:border-[#F2CA50]/60 cursor-pointer h-full w-full">
        <EditableImage
          index={slotIndex}
          slotId={slotId}
          label={`Gallery Photo ${idx + 1} · ${photo.title}`}
          className={`w-full ${aspectClass} rounded-lg overflow-hidden bg-[#2E2836] relative`}
        >
          {photo.src ? (
            <CroppedPhoto
              src={photo.src}
              alt={photo.title}
              crop={photo.crop}
              loading="eager"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <NocturnalPhotoArt
              title={photo.title}
              subtitle={`Frame ${String(idx + 1).padStart(2, '0')}`}
              index={idx}
            />
          )}
        </EditableImage>
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-base sm:text-xl text-[#FBF4E9]" style={FONT_DISPLAY}>
            {photo.title}
          </span>
          <Maximize2 size={16} className="text-[#F2CA50] shrink-0 transition-transform group-hover:scale-110" />
        </div>
      </div>
    );

    if (isEditable) {
      return (
        <div key={slotId} className={`w-full ${extraClass}`}>
          {cardInner}
        </div>
      );
    }

    return (
      <button
        key={slotId}
        type="button"
        onClick={() => openLightbox(idx)}
        className={`text-left w-full block ${extraClass}`}
      >
        {cardInner}
      </button>
    );
  };

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden antialiased selection:bg-[#F2CA50]/30 selection:text-[#FBF4E9]"
      style={cssVars}
    >
      {/* Floating Ambient Chapter Pill (Desktop) */}
      <nav
        aria-label="Celebration Chapters"
        className="hidden lg:flex fixed top-6 right-8 z-40 items-center gap-4 px-5 py-2.5 rounded-full bg-[#1B1721]/90 border border-[#4D4635]/60 backdrop-blur-md shadow-2xl"
      >
        {CHAPTERS.map((ch) => {
          const active = activeChapter === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollToChapter(ch.id)}
              className={`text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                active ? 'text-[#F2CA50]' : 'text-[#D5C8B4] hover:text-[#F2CA50]'
              }`}
              style={FONT_MONO}
            >
              {ch.label}
            </button>
          );
        })}
      </nav>

      {/* Mobile Floating Menu Trigger */}
      <button
        type="button"
        onClick={() => drawerRef.current?.showModal?.()}
        aria-label="Open chapters menu"
        className="lg:hidden fixed top-4 right-4 z-40 w-11 h-11 rounded-full flex items-center justify-center border border-[#F2CA50]/40 backdrop-blur-md shadow-lg bg-[#0D0A10]/85 text-[#F2CA50]"
      >
        <Menu size={18} />
      </button>

      {/* Mobile Slide-In Chapter Drawer (<dialog>) */}
      <dialog
        ref={drawerRef}
        className="backdrop:bg-black/75 backdrop:backdrop-blur-sm bg-[#1B1721] text-[#FBF4E9] border border-[#F2CA50]/30 rounded-2xl p-6 w-[86vw] max-w-xs ml-auto mr-3 my-auto shadow-2xl"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#F2CA50]/20">
          <span className="text-xs uppercase tracking-[0.22em] text-[#F2CA50]" style={FONT_MONO}>
            Chapters
          </span>
          <button
            type="button"
            onClick={() => drawerRef.current?.close?.()}
            aria-label="Close chapters menu"
            className="p-1.5 rounded-full hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex flex-col gap-2 pt-4">
          {CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollToChapter(ch.id)}
              className="w-full text-left px-4 py-3 rounded-xl text-xs uppercase tracking-[0.16em] transition"
              style={{
                ...FONT_MONO,
                backgroundColor: activeChapter === ch.id ? 'var(--ks-primary)' : '#241F2B',
                color: activeChapter === ch.id ? '#120F16' : 'var(--ks-cream)',
              }}
            >
              {ch.label}
            </button>
          ))}
        </div>
      </dialog>

      <main>
        {/* =========================================================
            SECTION 1: CINEMATIC INTRODUCTION
            ========================================================= */}
        <section
          id="intro"
          className="relative min-h-screen flex flex-col items-center justify-center px-6 sm:px-8 py-20 overflow-hidden"
          style={{ backgroundColor: '#0D0A10' }}
        >
          <GoldenParticlesCanvas color={theme.primary} accent={theme.secondary} />

          {/* Subtle Radial Champagne Glow */}
          <div
            className="absolute w-96 h-96 rounded-full bg-[#F2CA50]/10 blur-3xl pointer-events-none animate-pulse"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto gap-8">
            {/* Keepsake Editorial Mark */}
            <div className="flex items-center gap-3">
              <span className="w-8 h-px bg-[#F2CA50]/50" aria-hidden="true" />
              <span
                data-editable="sectionHeadings.introEyebrow"
                className="text-[11px] uppercase tracking-[0.22em] text-[#F2CA50]"
                style={FONT_MONO}
              >
                {config.sectionHeadings.introEyebrow}
              </span>
              <span className="w-8 h-px bg-[#F2CA50]/50" aria-hidden="true" />
            </div>

            {/* Animated Intro Headline */}
            <h1
              data-editable="sectionHeadings.introTitle"
              className="text-3xl sm:text-5xl font-semibold leading-tight text-[#FBF4E9] text-balance"
              style={FONT_DISPLAY}
            >
              {config.sectionHeadings.introTitle}
            </h1>

            {/* 3D-Inspired Golden Envelope */}
            <div className={`transition-all duration-700 ${envelopeOpen ? 'pt-32 sm:pt-40 pb-6' : 'pt-8 pb-2'}`}>
              <div
                role="button"
                tabIndex={0}
                onClick={handleOpenEnvelope}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenEnvelope();
                  }
                }}
                aria-label="Open golden birthday envelope"
                className="relative mx-auto w-[min(300px,86vw)] sm:w-[360px] h-[195px] sm:h-[225px] cursor-pointer select-none isolate"
              >
                {/* Back of envelope */}
                <div
                  className="absolute inset-0 rounded-xl bg-[#2E2836] border border-[#F2CA50]/50 shadow-2xl"
                  style={{ zIndex: 1 }}
                />

                {/* 3D Top Flap — stays BEHIND the letter once opened */}
                <div
                  className="absolute inset-x-0 top-0 h-[112px] sm:h-[128px] pointer-events-none"
                  style={{ perspective: '1000px', zIndex: envelopeOpen ? 2 : 30 }}
                >
                  <motion.div
                    animate={{ rotateX: envelopeOpen ? 180 : 0, opacity: envelopeOpen ? 0.45 : 1 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full h-full rounded-t-xl bg-[#F2CA50] border-b border-[#241A00]/30"
                    style={{
                      transformOrigin: 'top center',
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    }}
                  />
                </div>

                {/* Front Pocket — below the open letter */}
                <div
                  className="absolute inset-0 rounded-b-xl bg-[#D4AF37] border-t border-[#F2CA50] pointer-events-none"
                  style={{
                    clipPath: 'polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)',
                    zIndex: 20,
                  }}
                />

                {/* Emerging Personalized Invitation Card — ALWAYS in front when open (DOM last + z-50) */}
                <motion.div
                  animate={
                    envelopeOpen
                      ? { y: -135, scale: 1.05, opacity: 1 }
                      : { y: 0, scale: 0.94, opacity: 0 }
                  }
                  transition={{
                    duration: 0.75,
                    ease: [0.16, 1, 0.3, 1],
                    delay: envelopeOpen ? 0.2 : 0,
                  }}
                  className="absolute inset-x-3 sm:inset-x-5 bottom-3 h-[195px] sm:h-[215px] rounded-xl bg-[#FBF4E9] text-[#3C2F00] p-5 sm:p-6 flex flex-col items-center justify-center text-center border-2 border-[#D4AF37] shadow-[0_28px_70px_rgba(0,0,0,0.75)]"
                  style={{
                    zIndex: 50,
                    pointerEvents: envelopeOpen ? 'auto' : 'none',
                  }}
                >
                  <Sparkles size={16} className="text-[#D4AF37] mb-1.5" />
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#6B4E16] mb-1.5" style={FONT_MONO}>
                    You Are Invited
                  </span>
                  <p
                    data-editable="recipientName"
                    className="text-2xl sm:text-3xl font-semibold text-[#3C2F00] mb-2"
                    style={FONT_DISPLAY}
                  >
                    {config.recipientName}
                  </p>
                  <p className="text-xs sm:text-sm text-[#241A00]/85 leading-relaxed max-w-[235px]">
                    A midnight celebration curated with love by{' '}
                    <span className="font-semibold" data-editable="senderName">{config.senderName}</span>.
                  </p>
                  {envelopeOpen && (
                    <span className="mt-2.5 text-[10px] uppercase tracking-[0.18em] text-[#8C681F]" style={FONT_MONO}>
                      Tap to enter ↓
                    </span>
                  )}
                </motion.div>

                {/* Wax Seal */}
                <motion.div
                  animate={{ scale: envelopeOpen ? 0.4 : 1, opacity: envelopeOpen ? 0 : 1 }}
                  transition={{ duration: 0.25 }}
                  className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#6C3A44] border-2 border-[#FBF4E9]/80 flex items-center justify-center shadow-lg pointer-events-none"
                  style={{ zIndex: 60 }}
                >
                  <span className="text-xl text-[#FBF4E9]" style={FONT_DISPLAY}>
                    {sealInitial}
                  </span>
                </motion.div>
              </div>
            </div>

            <p className="text-sm sm:text-[15px] text-[#D5C8B4] max-w-md leading-relaxed">
              Tap the wax-sealed envelope or step straight inside to begin your twenty-fifth chapter.
            </p>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#F2CA50] text-[#3C2F00] text-sm font-medium tracking-wide transition-all hover:scale-105 hover:bg-[#D4AF37] active:scale-95 cursor-pointer shadow-[0_12px_36px_rgba(242,202,80,0.28)]"
            >
              <span>{envelopeOpen ? 'Enter Celebration' : 'Open Your Surprise'}</span>
              <ArrowDown size={16} />
            </button>
          </div>
        </section>

        {/* =========================================================
            SECTION 2: HERO BIRTHDAY EXPERIENCE
            ========================================================= */}
        <section
          id="hero"
          className="relative min-h-screen flex items-center py-20 px-6 sm:px-8 bg-[#120F16] overflow-hidden"
        >
          {/* Layered Cinematic Background */}
          {config.heroBackdropUrl && (
            <img
              src={config.heroBackdropUrl}
              alt="Warm champagne bokeh lights and blush petals in midnight atmosphere"
              className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#0D0A10] via-[#120F16]/75 to-[#120F16] pointer-events-none"
            aria-hidden="true"
          />

          {/* Floating Decorative SVG Stars */}
          <svg
            className="absolute top-20 left-16 w-9 h-9 text-[#F2CA50]/60 pointer-events-none hidden sm:block"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
          </svg>
          <svg
            className="absolute bottom-28 right-20 w-11 h-11 text-[#F9B4BF]/50 pointer-events-none hidden sm:block"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2C13.5 6.5 17.5 10.5 22 12C17.5 13.5 13.5 17.5 12 22C10.5 17.5 6.5 13.5 2 12C6.5 10.5 10.5 6.5 12 2Z" />
          </svg>

          <div className="relative z-10 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Typography */}
            <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6 text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start gap-2">
                <Sparkles size={16} className="text-[#F9B4BF]" />
                <span
                  className="text-xs uppercase tracking-[0.18em] text-[#F9B4BF]"
                  style={FONT_MONO}
                >
                  {config.heroEyebrow || `Chapter ${romanMilestone}`}
                </span>
              </div>

              <h2
                className="text-4xl sm:text-6xl font-bold leading-[1.08] tracking-tight text-[#FBF4E9] text-balance"
                style={FONT_DISPLAY}
              >
                Happy{' '}
                <EditableText fieldKey="ageMilestone" label="Age Milestone" as="span">
                  {config.ageMilestone}th
                </EditableText>{' '}
                Birthday,{' '}
                <EditableText
                  fieldKey="recipientName"
                  label="Recipient Name"
                  as="span"
                  className="text-[#F2CA50] italic"
                >
                  {config.recipientName}
                </EditableText>
              </h2>

              <EditableText
                fieldKey="heroMessage"
                label="Hero Birthday Message"
                as="p"
                multiline={true}
                className="text-base sm:text-lg font-light leading-[1.7] text-[#D5C8B4] max-w-xl mx-auto lg:mx-0"
              >
                {config.heroMessage}
              </EditableText>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-2">
                <div className="flex flex-col text-left">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#99907C]" style={FONT_MONO}>
                    Curated With Love By
                  </span>
                  <EditableText
                    fieldKey="senderName"
                    label="Sender Name"
                    as="span"
                    className="text-2xl text-[#FBF4E9]"
                    style={FONT_DISPLAY}
                  >
                    {config.senderName}
                  </EditableText>
                </div>
                <span className="w-px h-10 bg-[#4D4635] hidden sm:block" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => scrollToChapter('gallery')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F2CA50] hover:text-[#FBF4E9] transition-colors cursor-pointer"
                >
                  <span>Explore Moments</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Right Recipient Portrait inside Animated Champagne Frame */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative p-4 rounded-full border border-[#F2CA50]/50 bg-[#1B1721]/70 shadow-2xl">
                <div
                  className="absolute -inset-3 rounded-full border border-[#F9B4BF]/30 pointer-events-none"
                  aria-hidden="true"
                />
                <EditableImage
                  index={8}
                  slotId="hero-portrait"
                  label="Hero Portrait Photo"
                  className="w-[230px] h-[280px] sm:w-[320px] sm:h-[384px] rounded-full overflow-hidden border-2 border-[#F2CA50]/70 relative bg-[#1B1721]"
                >
                  {config.heroPortraitUrl ? (
                    <CroppedPhoto
                      src={config.heroPortraitUrl}
                      alt={`Portrait of ${config.recipientName}`}
                      crop={config.heroPortraitCrop}
                      loading="eager"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <NocturnalPhotoArt
                      title={config.recipientName}
                      subtitle={`Chapter ${romanMilestone}`}
                      index={0}
                    />
                  )}
                </EditableImage>
                {/* Floating Badge */}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full bg-[#241F2B] border border-[#F2CA50]/60 flex items-center gap-1.5 shadow-lg">
                  <Sparkles size={13} className="text-[#F2CA50]" />
                  <span
                    className="text-[11px] uppercase tracking-[0.18em] text-[#FBF4E9] whitespace-nowrap"
                    style={FONT_MONO}
                  >
                    Chapter {romanMilestone}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION 3: INTERACTIVE PHOTO GALLERY
            ========================================================= */}
        <section id="gallery" className="py-20 sm:py-24 px-6 sm:px-8 bg-[#0D0A10]">
          <div className="max-w-6xl mx-auto flex flex-col gap-10">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <span
                  data-editable="sectionHeadings.galleryEyebrow"
                  className="text-xs uppercase tracking-[0.2em] text-[#F2CA50]"
                  style={FONT_MONO}
                >
                  {config.sectionHeadings.galleryEyebrow}
                </span>
                <h2
                  data-editable="sectionHeadings.galleryTitle"
                  className="text-3xl sm:text-5xl font-semibold text-[#FBF4E9]"
                  style={FONT_DISPLAY}
                >
                  {config.sectionHeadings.galleryTitle}
                </h2>
              </div>
              <p className="text-sm sm:text-[15px] text-[#D5C8B4] max-w-md">
                Click any photograph to step inside the full-screen gallery.
              </p>
            </header>

            {/* Exact Stitch Asymmetric Editorial Photo Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              {/* Photo 1 (3:4) */}
              {renderGalleryCard(g[0], 0, 'aspect-[3/4]', 'md:col-span-4')}

              {/* Middle Column: Photo 2 (1:1) + Photo 3 (4:3) */}
              <div className="md:col-span-4 flex flex-col gap-6">
                {renderGalleryCard(g[1], 1, 'aspect-square')}
                {renderGalleryCard(g[2], 2, 'aspect-[4/3]')}
              </div>

              {/* Photo 4 (3:4) */}
              {renderGalleryCard(g[3], 3, 'aspect-[3/4]', 'md:col-span-4')}

              {/* Wide Cinematic Photo 5 (16:9 desktop, 4:3 mobile) */}
              {renderGalleryCard(g[4], 4, 'aspect-[4/3] md:aspect-[16/9] md:max-h-96', 'md:col-span-12')}

              {/* Any extra user-uploaded photos (6+) */}
              {g.slice(5).map((extra, i) =>
                renderGalleryCard(extra, 5 + i, 'aspect-[4/3]', 'md:col-span-4')
              )}
            </div>
          </div>
        </section>

        {/* Full-Screen Gallery Lightbox (<dialog>) */}
        <dialog
          ref={lightboxRef}
          onKeyDown={handleLightboxKey}
          className="rounded-xl bg-[#241F2B] border border-[#F2CA50]/40 text-[#F7F1E8] p-5 sm:p-8 max-w-4xl w-[94vw] m-auto backdrop:bg-[#0D0A10]/95 shadow-2xl"
        >
          {currentPhoto && (
            <div>
              <header className="flex items-center justify-between gap-4 mb-4">
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-[0.2em] text-[#F2CA50] tabular-nums" style={FONT_MONO}>
                    {String(lightboxIdx + 1).padStart(2, '0')} / {String(config.galleryPhotos.length).padStart(2, '0')}
                  </span>
                  <h2 className="text-xl sm:text-2xl text-[#FBF4E9]" style={FONT_DISPLAY}>
                    {currentPhoto.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => lightboxRef.current?.close?.()}
                  aria-label="Close gallery"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#2E2836] text-[#F7F1E8] hover:text-[#F2CA50] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </header>
              <div className="w-full max-h-[65vh] rounded-lg overflow-hidden bg-[#0D0A10] flex items-center justify-center mb-4">
                {currentPhoto.src ? (
                  <img
                    src={currentPhoto.src}
                    alt={currentPhoto.title}
                    className="max-h-[65vh] w-auto object-contain"
                  />
                ) : (
                  <NocturnalPhotoArt
                    title={currentPhoto.title}
                    subtitle={currentPhoto.caption}
                    index={lightboxIdx}
                  />
                )}
              </div>
              <footer className="flex items-center justify-between gap-4">
                <p className="text-sm text-[#D5C8B4]">{currentPhoto.caption}</p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous photo"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#2E2836] border border-[#4D4635] text-[#F7F1E8] hover:border-[#F2CA50] cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next photo"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#2E2836] border border-[#4D4635] text-[#F7F1E8] hover:border-[#F2CA50] cursor-pointer"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </footer>
            </div>
          )}
        </dialog>

        {/* =========================================================
            SECTION 4: BIRTHDAY COUNTDOWN / CELEBRATION & 3D CAKE
            ========================================================= */}
        <section id="celebration" className="relative py-20 sm:py-24 px-6 sm:px-8 bg-[#120F16] overflow-hidden">
          <div className="max-w-5xl mx-auto flex flex-col items-center text-center gap-10">
            <div className="flex flex-col gap-1.5 items-center">
              <span
                data-editable="sectionHeadings.celebrationEyebrow"
                className="text-xs uppercase tracking-[0.2em] text-[#F9B4BF]"
                style={FONT_MONO}
              >
                {config.sectionHeadings.celebrationEyebrow}
              </span>
              <h2
                data-editable="sectionHeadings.celebrationTitle"
                className="text-3xl sm:text-5xl font-semibold text-[#FBF4E9]"
                style={FONT_DISPLAY}
              >
                {config.sectionHeadings.celebrationTitle}
              </h2>
            </div>

            {/* Animated Celebration Counter */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
              {[
                { label: 'Golden Years', val: baseCounters.years.toLocaleString(), color: '#F2CA50' },
                { label: 'Months', val: baseCounters.months.toLocaleString(), color: '#FBF4E9' },
                { label: 'Sunrises', val: baseCounters.sunrises.toLocaleString(), color: '#FBF4E9' },
                { label: 'Live Pulse', val: String(pulseVal).padStart(2, '0'), color: '#F9B4BF' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-[#1B1721] border border-[#4D4635]/60 p-6 flex flex-col items-center gap-1.5"
                >
                  <span
                    className="text-3xl sm:text-4xl font-medium tabular-nums"
                    style={{ ...FONT_MONO, color: item.color }}
                  >
                    {item.val}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#D5C8B4]" style={FONT_MONO}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Photorealistic 3D Two-Tier Birthday Cake Stage */}
            <article className="w-full max-w-4xl rounded-xl bg-[#1B1721] border border-[#F2CA50]/40 p-6 sm:p-8 flex flex-col items-center gap-5 relative overflow-hidden">
              {/* Overhead Spotlight Beam */}
              <div
                className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-[#F2CA50]/15 blur-3xl pointer-events-none"
                aria-hidden="true"
              />

              {showCakeBanner && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative z-10 flex flex-col items-center gap-1 pt-2"
                >
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#F9B4BF]" style={FONT_MONO}>
                    A Slice of Celebration
                  </span>
                  <h3
                    data-editable="cakeCelebrationHeadline"
                    className="text-3xl sm:text-4xl font-semibold text-[#F2CA50]"
                    style={FONT_DISPLAY}
                  >
                    {config.cakeCelebrationHeadline}
                  </h3>
                </motion.div>
              )}

              <div className="relative z-10 w-full flex flex-col items-center">
                <ThreeDTierCakeCanvas
                  candlesLit={candlesLit}
                  isCut={isCut}
                  topperText={config.cakeTopperText}
                  spotlightPulse={spotlightPulse}
                />
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#99907C] mt-1" style={FONT_MONO}>
                  Drag to rotate · Two-Tier Belgian Chocolate &amp; Berry Cream
                </span>
              </div>

              <div className="relative z-10 flex flex-col gap-1 items-center">
                <h3 className="text-2xl text-[#FBF4E9]" style={FONT_DISPLAY}>
                  Your Signature Celebration Cake
                </h3>
                <p className="text-sm sm:text-[15px] text-[#D5C8B4] max-w-lg">
                  Blow out the candles with your microphone or tap below, then cut a slice to reveal the layers inside.
                </p>
              </div>

              {/* Interactive Cake Controls */}
              <footer className="relative z-10 w-full flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleMicBlow}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border text-sm font-medium transition-colors cursor-pointer"
                  style={{
                    borderColor: micActive ? '#F9B4BF' : 'rgba(242,202,80,0.4)',
                    backgroundColor: micActive ? '#F9B4BF' : '#2E2836',
                    color: micActive ? '#120F16' : '#FBF4E9',
                  }}
                >
                  {micActive ? <MicOff size={16} /> : <Mic size={16} />}
                  <span>{micActive ? 'Stop Mic' : 'Blow Candles (Mic)'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleBlowOutCandles}
                  disabled={!candlesLit}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#2E2836] border border-[#4D4635] text-[#FBF4E9] hover:border-[#F2CA50] disabled:opacity-45 text-sm font-medium transition-colors cursor-pointer"
                >
                  <Wind size={16} />
                  <span>{candlesLit ? 'Blow Out Candles' : 'Candles Out'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCutCake}
                  disabled={isCut}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F2CA50] text-[#3C2F00] hover:bg-[#D4AF37] disabled:opacity-55 text-sm font-medium transition-transform hover:scale-105 cursor-pointer"
                >
                  {isCut ? <CakeSlice size={16} /> : <Utensils size={16} />}
                  <span>{isCut ? 'Cake Cut!' : 'Cut the Cake'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleMakeWish}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F9B4BF] text-[#4F222C] text-sm font-medium transition-transform hover:scale-105 cursor-pointer"
                >
                  <Sparkles size={16} />
                  <span>Make a Wish</span>
                </button>
              </footer>

              {micStatus && (
                <p className="relative z-10 text-xs text-[#F2CA50]" style={FONT_MONO}>
                  {micStatus}
                </p>
              )}
            </article>
          </div>
        </section>

        {/* Personalized Birthday Wish Modal (<dialog>) */}
        <dialog
          ref={wishDialogRef}
          className="rounded-xl bg-[#241F2B] border border-[#F2CA50]/50 text-[#F7F1E8] p-7 sm:p-8 max-w-lg w-[92vw] m-auto backdrop:bg-[#0D0A10]/90 shadow-2xl"
        >
          <header className="flex items-start justify-between gap-4 mb-4">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#F9B4BF]" style={FONT_MONO}>
                Wish Sealed in Starlight
              </span>
              <h2 data-editable="wishTitle" className="text-2xl sm:text-3xl text-[#F2CA50]" style={FONT_DISPLAY}>
                {config.wishTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => wishDialogRef.current?.close?.()}
              aria-label="Close wish dialog"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#2E2836] text-[#F7F1E8] hover:text-[#F2CA50] cursor-pointer"
            >
              <X size={18} />
            </button>
          </header>
          <p data-editable="wishMessage" className="text-base sm:text-lg text-[#FBF4E9] leading-relaxed mb-6">
            “{config.wishMessage}”
          </p>
          <footer className="flex justify-end">
            <button
              type="button"
              onClick={() => wishDialogRef.current?.close?.()}
              className="px-6 py-2.5 rounded-full bg-[#F2CA50] text-[#3C2F00] font-medium text-sm hover:bg-[#D4AF37] cursor-pointer"
            >
              Keep This Wish
            </button>
          </footer>
        </dialog>

        {/* =========================================================
            SECTION 5: LOVE & MEMORIES STORY TIMELINE
            ========================================================= */}
        <section id="memories" className="py-20 sm:py-24 px-6 sm:px-8 bg-[#0D0A10]">
          <div className="max-w-5xl mx-auto flex flex-col gap-12">
            <header className="text-center flex flex-col items-center gap-1.5">
              <span
                data-editable="sectionHeadings.memoriesEyebrow"
                className="text-xs uppercase tracking-[0.2em] text-[#F2CA50]"
                style={FONT_MONO}
              >
                {config.sectionHeadings.memoriesEyebrow}
              </span>
              <h2
                data-editable="sectionHeadings.memoriesTitle"
                className="text-3xl sm:text-5xl font-semibold text-[#FBF4E9]"
                style={FONT_DISPLAY}
              >
                {config.sectionHeadings.memoriesTitle}
              </h2>
            </header>

            {/* Centered Vertical Timeline Spine */}
            <div className="relative flex flex-col gap-10">
              <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-[#F2CA50]/30" />

              {config.memories.map((mem, idx) => {
                const isLeft = idx % 2 === 0;
                const dotColor = isLeft ? '#F2CA50' : '#F9B4BF';
                const card = (
                  <article className="rounded-xl bg-[#1B1721] border border-[#4D4635]/60 p-6 flex flex-col gap-4">
                    <header className="flex flex-col gap-1">
                      <span
                        className="text-xs uppercase tracking-[0.18em]"
                        style={{ ...FONT_MONO, color: dotColor }}
                      >
                        {mem.date}
                      </span>
                      <h3 className="text-2xl text-[#FBF4E9]" style={FONT_DISPLAY}>
                        {mem.title}
                      </h3>
                    </header>
                    <EditableImage
                      index={Number.isFinite(mem.slotIndex) ? mem.slotIndex : 5 + idx}
                      slotId={mem.id || `memory-${idx + 1}`}
                      label={`Timeline Photo ${idx + 1} · ${mem.title}`}
                      className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-[#2E2836]"
                    >
                      {mem.imageSrc ? (
                        <CroppedPhoto
                          src={mem.imageSrc}
                          alt={mem.title}
                          crop={mem.crop}
                          loading="eager"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <NocturnalPhotoArt title={mem.title} subtitle={mem.date} index={idx + 1} />
                      )}
                    </EditableImage>
                    <p className="text-sm sm:text-[15px] text-[#D5C8B4] leading-relaxed">
                      {mem.description}
                    </p>
                  </article>
                );

                return (
                  <div
                    key={mem.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-center"
                  >
                    <div className={isLeft ? 'md:col-span-5' : 'hidden md:block md:col-span-5'}>
                      {isLeft ? card : null}
                    </div>
                    <div className="hidden md:flex md:col-span-2 justify-center">
                      <span
                        className="w-4 h-4 rounded-full ring-4 ring-[#0D0A10]"
                        style={{ backgroundColor: dotColor }}
                      />
                    </div>
                    <div className={!isLeft ? 'md:col-span-5' : 'hidden md:block md:col-span-5'}>
                      {!isLeft ? card : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION 6: FINAL SURPRISE & GOLDEN FIREWORKS
            ========================================================= */}
        <section
          id="finale"
          className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 sm:px-8 py-24 bg-[#0D0A10] overflow-hidden"
        >
          {config.finaleBackdropUrl && (
            <img
              src={config.finaleBackdropUrl}
              alt="Golden and blush champagne fireworks over midnight sky"
              className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0D0A10] via-[#120F16]/70 to-[#0D0A10] pointer-events-none"
            aria-hidden="true"
          />
          <FireworksCanvas active={true} palette={[theme.primary, theme.secondary, theme.cream]} />

          {/* Floating Hearts & Sparkles */}
          <Heart
            size={24}
            className="absolute top-24 left-12 sm:left-24 text-[#F9B4BF]/70 fill-[#F9B4BF]/60 pointer-events-none hidden sm:block"
          />
          <Sparkles
            size={26}
            className="absolute bottom-28 right-12 sm:right-24 text-[#F2CA50]/70 pointer-events-none hidden sm:block"
          />

          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center gap-6">
            <span
              data-editable="sectionHeadings.finaleEyebrow"
              className="text-xs uppercase tracking-[0.22em] text-[#F2CA50]"
              style={FONT_MONO}
            >
              {config.sectionHeadings.finaleEyebrow}
            </span>
            <h2
              data-editable="sectionHeadings.finaleTitle"
              className="text-4xl sm:text-6xl font-bold leading-tight text-[#FBF4E9] text-balance"
              style={FONT_DISPLAY}
            >
              {config.sectionHeadings.finaleTitle}
            </h2>
            <EditableText
              fieldKey="closingMessage"
              label="Closing Message"
              as="p"
              multiline={true}
              className="text-base sm:text-lg font-light leading-relaxed text-[#D5C8B4] max-w-xl"
            >
              {config.closingMessage}
            </EditableText>
            <p className="text-2xl sm:text-3xl italic text-[#F9B4BF]" style={FONT_DISPLAY}>
              — Always,{' '}
              <EditableText fieldKey="senderName" label="Sender Name" as="span">
                {config.senderName}
              </EditableText>
            </p>

            <div className="pt-4">
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#2E2836] border border-[#F2CA50]/50 text-[#FBF4E9] text-sm font-medium hover:bg-[#383240] hover:border-[#F2CA50] transition-colors cursor-pointer"
              >
                <RotateCcw size={16} />
                <span>Replay Your Birthday Surprise</span>
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default NocturnalBirthdayExperience;
