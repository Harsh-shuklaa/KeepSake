import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  Gift,
  Sparkles,
  Music,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Clock,
  Flame,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AestheticGalleryRenderer } from './templates/TemplateLayouts';
import { LAYOUT_CATEGORY_MAP } from '../lib/aestheticTemplates';
import UniversalTemplateRenderer from '../engine/UniversalTemplateRenderer';
import { resolveTemplate, DEDICATED_COMPONENT_KEYS } from '../engine/templateRegistry';
import { resolveMusicSelection } from '../lib/musicLibrary';
import RecipientResponseSection from './recipient/RecipientResponseSection';
const KeepsakeDownloadBar = lazy(() => import('./recipient/KeepsakeDownloadBar'));
import RecipientGiftExperience from './recipient/RecipientGiftExperience';
import CroppedPhoto from './studio/CroppedPhoto';

export const RENDER_THEMES = {
  romantic: { bg: '#FAF5F6', surface: '#FFFFFF', text: '#1C1917', muted: '#78716C', accent: '#C85A72', border: '#EAD8DC' },
  minimal: { bg: '#FAF8F6', surface: '#FFFFFF', text: '#1C1917', muted: '#78716C', accent: '#1C1917', border: '#E7E5E4' },
  elegant: { bg: '#1C1917', surface: '#292524', text: '#FAF8F6', muted: '#D6D3D1', accent: '#D4AF37', border: '#44403C' },
  dreamy: { bg: '#F3F0FA', surface: '#FFFFFF', text: '#1E1B4B', muted: '#6D688A', accent: '#7C6FB0', border: '#DDD6FE' },
  playful: { bg: '#FFF8EB', surface: '#FFFFFF', text: '#292524', muted: '#78716C', accent: '#FF6B35', border: '#FDE68A' },
  celebration: { bg: '#FDF4F5', surface: '#FFFFFF', text: '#1C1917', muted: '#78716C', accent: '#BE185D', border: '#FBCFE8' },
};

const CountdownTicker = ({ targetDate, accent }) => {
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
        passed: ms <= 0,
      });
    };
    calc();
    const t = setInterval(calc, 1000);

  return () => clearInterval(t);
  }, [targetDate]);

  if (!targetDate || !diff) {
    return <p className="text-xs opacity-60">Special date not set yet</p>;
  }

  return (
    <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto">
      {[
        ['Days', diff.days],
        ['Hours', diff.hours],
        ['Mins', diff.mins],
        ['Secs', diff.secs],
      ].map(([label, val]) => (
        <div
          key={label}
          className="rounded-xl p-3 border text-center"
          style={{ borderColor: `${accent}33`, backgroundColor: `${accent}10` }}
        >
          <p className="text-2xl font-bold font-serif" style={{ color: accent }}>{String(val).padStart(2, '0')}</p>
          <p className="text-[10px] uppercase tracking-wider opacity-70">{label}</p>
        </div>
      ))}
    </div>
  );
};

const SurpriseRenderer = ({
  surprise = null,
  isPreview = false,
  isDemo = false,
  showIntroGate = false,
  // Direct props supported by CreateSurprise & SharedSurprise
  senderName: propSenderName,
  receiverName: propReceiverName,
  theme: propTheme,
  typography: propTypography,
  sections: propSections,
  photos: propPhotos,
  musicUrl: propMusicUrl,
  layout: propLayout,
  templateSlug: propTemplateSlug,
  content: propContent,
  previewMode = false,
  disableAudio = false,
  selectedSectionId = null,
  onSelectSection = null,
  unlockToken = '',
  studioEdit = null,
}) => {
  void selectedSectionId;
  const cfg = surprise?.config || {};
  const layoutType = propLayout || cfg.layout || cfg.templateLayout || '';
  const resolvedUniversal =
    [propTemplateSlug, cfg.templateSlug, surprise?.templateId, layoutType]
      .map((key) => (key ? resolveTemplate(key) : null))
      .find((entry) => entry && DEDICATED_COMPONENT_KEYS.has(entry.componentKey)) || null;
  const layoutMeta = LAYOUT_CATEGORY_MAP[layoutType] || null;
  const resolvedThemeKey = propTheme || cfg.theme || layoutMeta?.theme || 'romantic';
  const baseTheme = RENDER_THEMES[resolvedThemeKey] || RENDER_THEMES.romantic;
  const theme = layoutMeta
    ? {
        ...baseTheme,
        bg: layoutMeta.palette.bg,
        text: layoutMeta.palette.text,
        accent: layoutMeta.palette.accent,
        surface: layoutMeta.palette.bg === '#141211' || layoutMeta.palette.bg === '#1C1815' ? '#231E1B' : '#FFFFFF',
        border: layoutMeta.palette.bg === '#141211' || layoutMeta.palette.bg === '#1C1815' ? '#36302B' : baseTheme.border,
      }
    : baseTheme;
  const effectivePreview = Boolean(isPreview || previewMode);
  const resolvedSender = propSenderName ?? surprise?.senderName ?? cfg.senderName ?? '';
  const resolvedReceiver = propReceiverName ?? surprise?.receiverName ?? cfg.receiverName ?? '';
  const sections = Array.isArray(propSections)
    ? propSections
    : Array.isArray(cfg.sections)
    ? cfg.sections
    : [];
  const rawPhotos = Array.isArray(propPhotos)
    ? propPhotos
    : Array.isArray(surprise?.photos)
    ? surprise.photos
    : [];
  const photos = rawPhotos
    .map((p) => ({
      ...p,
      src: p?.src || p?.url || '',
      url: p?.url || p?.src || '',
    }))
    .filter((p) => p.src);

  const [opened, setOpened] = useState(!showIntroGate);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(null);
  const [giftOpened, setGiftOpened] = useState(false);
  const [questionReply, setQuestionReply] = useState(null);
  const [candlesLit, setCandlesLit] = useState([true, true, true]);
  const [hugSent, setHugSent] = useState(false);
  const [flippedIdx, setFlippedIdx] = useState(null);

  // Music state (handles browser autoplay restrictions & missing audio gracefully)
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const musicSection = sections.find((s) => s.type === 'music');
  const resolvedMusic = resolveMusicSelection({
    ...cfg,
    musicUrl: propMusicUrl || cfg.musicUrl || musicSection?.audioUrl || '',
    musicSource: cfg.musicSource,
    musicTrackId: cfg.musicTrackId,
    musicStoragePath: cfg.musicStoragePath,
    musicFileName: cfg.musicFileName || musicSection?.trackTitle || '',
    musicEnabled: cfg.musicEnabled,
  });
  const musicSrc = !disableAudio && resolvedMusic.enabled && resolvedMusic.url ? resolvedMusic.url : null;

  useEffect(() => {
    setAudioError(false);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      if (musicSrc) {
        audioRef.current.src = musicSrc;
        audioRef.current.load();
      } else {
        audioRef.current.removeAttribute('src');
      }
    }
  }, [musicSrc]);

  // Clean up audio element on unmount to prevent orphaned playback
  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (audioEl) {
        audioEl.pause();
        audioEl.removeAttribute('src');
        audioEl.load();
      }
    };
  }, []);

  const toggleAudio = () => {
    if (!audioRef.current || !musicSrc || audioError) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          setAudioError(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setAudioError(true);
        });
    }
  };

  const handleOpenSurprise = () => {
    setOpened(true);
    confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
    // Do not auto-play audio without explicit user interaction on the music control
  };

  const blowCandle = (idx) => {
    const next = [...candlesLit];
    next[idx] = false;
    setCandlesLit(next);
    if (next.every((c) => !c)) {
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    }
  };

  const activeTypography = propTypography || cfg.typography || 'serif';
  const fontClass =
    activeTypography === 'sans'
      ? 'font-sans'
      : activeTypography === 'editorial'
      ? 'font-serif tracking-tight'
      : 'font-serif';

  if (!opened) {

  return (
      <div
        className="min-h-screen flex items-center justify-center p-6 text-center"
        style={{ backgroundColor: theme.bg, color: theme.text }}
      >
        {musicSrc && <audio ref={audioRef} src={musicSrc} loop muted={isMuted} />}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full rounded-3xl p-8 sm:p-10 shadow-xl border space-y-6"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <div
            className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center"
            style={{ backgroundColor: `${theme.accent}1A`, color: theme.accent }}
          >
            <Sparkles size={28} />
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: theme.accent }}>
              A Personal Surprise For You
            </p>
            <h1 className={`text-3xl sm:text-4xl font-semibold ${fontClass}`}>
              Hey {resolvedReceiver || 'Friend'}, Someone Has a Surprise for You!
            </h1>
            <p className="text-sm opacity-75">
              Crafted with care by {resolvedSender || 'someone special'}
            </p>
          </div>
          <button
            onClick={handleOpenSurprise}
            className="w-full py-3.5 rounded-xl font-semibold text-sm text-white shadow-md transition hover:opacity-90"
            style={{ backgroundColor: theme.accent }}
          >
            Open Your Surprise
          </button>
        </motion.div>
      </div>
    );
  }

  if (resolvedUniversal) {
    const mergedContent = {
      ...(cfg.templateContent || {}),
      ...(cfg.content || {}),
      ...(propContent || {}),
      senderName: (propContent?.senderName ?? cfg.content?.senderName ?? resolvedSender) || undefined,
      recipientName: (propContent?.recipientName ?? cfg.content?.recipientName ?? resolvedReceiver) || undefined,
      partner1Name: (propContent?.partner1Name ?? cfg.content?.partner1Name ?? resolvedSender) || undefined,
      partner2Name: (propContent?.partner2Name ?? cfg.content?.partner2Name ?? resolvedReceiver) || undefined,
      photos:
        Array.isArray(propContent?.photos) && propContent.photos.length > 0
          ? propContent.photos
          : rawPhotos.length > 0
          ? rawPhotos
          : cfg.content?.photos || [],
      musicUrl: disableAudio ? '' : propContent?.musicUrl ?? cfg.content?.musicUrl ?? musicSrc ?? '',
    };
    const showRecipientExtras = !effectivePreview && !isDemo && Boolean(surprise?.slug || surprise?.id);
    return (
      <>
        <UniversalTemplateRenderer
          templateId={resolvedUniversal.slug}
          templateConfig={resolvedUniversal.raw}
          userData={{
            id: surprise?.id,
            senderName: resolvedSender,
            receiverName: resolvedReceiver,
            title: surprise?.title,
            photos: mergedContent.photos,
            layoutArrangement: cfg.layoutArrangement,
            content: mergedContent,
            musicUrl: mergedContent.musicUrl,
            config: cfg,
          }}
          mode={effectivePreview ? 'live-preview' : 'published'}
          studioEdit={studioEdit}
        />
        {showRecipientExtras && (
          <div style={{ backgroundColor: theme.bg, color: theme.text }}>
            <RecipientResponseSection
              slug={surprise?.slug || surprise?.id}
              senderName={resolvedSender || 'the sender'}
              theme={theme}
              unlockToken={unlockToken}
            />
            <Suspense fallback={null}>
              <KeepsakeDownloadBar
                surprise={surprise}
                theme={theme}
                unlockToken={unlockToken}
              />
            </Suspense>
          </div>
        )}
      </>
    );
  }

  // If this is a standard (non-dedicated-template) surprise being viewed by a recipient,
  // render the Stitch Recipient Gift Experience layout.
  const hasCustomAestheticLayout = Boolean(
    layoutMeta || layoutType === 'polaroid-grid' || layoutType === 'cinematic-editorial' || layoutType === 'interactive-cake' || layoutType === 'virtual-hug'
  );
  if (showIntroGate && !effectivePreview && !hasCustomAestheticLayout) {
    return (
      <RecipientGiftExperience
        surprise={surprise}
        senderName={resolvedSender}
        receiverName={resolvedReceiver}
        sections={sections}
        photos={photos}
        musicUrl={musicSrc || ''}
        isPreview={effectivePreview}
        isDemo={isDemo}
        disableAudio={disableAudio}
        unlockToken={unlockToken}
      />
    );
  }

  return (
    <div
      className={`min-h-full transition-colors ${effectivePreview ? 'rounded-xl' : 'min-h-screen'}`}
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {musicSrc && (
        <audio
          ref={audioRef}
          src={musicSrc}
          loop
          preload="none"
          muted={isMuted}
          onEnded={() => setIsPlaying(false)}
          onError={() => {
            setIsPlaying(false);
            setAudioError(true);
          }}
        />
      )}

      {/* Floating Music Bar when music is enabled */}
      {musicSrc && !effectivePreview && (
        <div
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-full shadow-lg border backdrop-blur-md"
          style={{ backgroundColor: `${theme.surface}EE`, borderColor: theme.border }}
        >
          {audioError ? (
            <span className="text-[11px] font-medium opacity-75 flex items-center gap-1.5 px-1">
              <Music size={13} /> Audio unavailable
            </span>
          ) : (
            <>
              <button
                onClick={toggleAudio}
                className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                style={{ backgroundColor: theme.accent }}
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <span className="text-xs font-medium max-w-[140px] truncate">
                {resolvedMusic.title || musicSection?.trackTitle || cfg.musicPreference || 'Background Music'}
              </span>
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-1 opacity-70 hover:opacity-100"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </>
          )}
        </div>
      )}

      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 space-y-12">
        {isDemo && (
          <div className="text-center">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider"
              style={{ backgroundColor: `${theme.accent}20`, color: theme.accent }}
            >
              DEMO PREVIEW · Sample Content
            </span>
          </div>
        )}

        {/* Template-specific interactive widget if applicable */}
        {layoutType === 'interactive-cake' && (
          <div
            className="rounded-3xl p-8 text-center border space-y-4"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
          >
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: theme.accent }}>
              Make a Birthday Wish
            </p>
            <div className="flex justify-center gap-6 py-2">
              {candlesLit.map((lit, i) => (
                <button key={i} onClick={() => blowCandle(i)} className="flex flex-col items-center gap-1">
                  <Flame size={28} className={lit ? 'text-amber-500 fill-amber-400 animate-pulse' : 'text-stone-300'} />
                  <div className="w-3 h-10 rounded" style={{ backgroundColor: theme.accent }} />
                </button>
              ))}
            </div>
            <p className="text-xs opacity-75">
              {candlesLit.every((c) => !c) ? 'Wish made! Scroll down for your surprise.' : 'Tap each candle flame to blow it out'}
            </p>
          </div>
        )}

        {layoutType === 'virtual-hug' && (
          <div
            className="rounded-3xl p-8 text-center border space-y-4"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
          >
            <button
              onClick={() => {
                setHugSent(true);
                confetti({ particleCount: 50, spread: 55, origin: { y: 0.65 } });
              }}
              className="px-6 py-3.5 rounded-full text-sm font-semibold text-white shadow-md inline-flex items-center gap-2"
              style={{ backgroundColor: theme.accent }}
            >
              <Heart size={16} className={hugSent ? 'fill-white animate-ping' : ''} />
              {hugSent ? 'Warm Virtual Hug Received!' : 'Tap for a Virtual Hug'}
            </button>
          </div>
        )}

        {/* Render configured sections */}
        {sections.map((sec, idx) => {
          if (sec.type === 'hero') {

  return (
              <motion.section
                key={sec.id || idx}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-4 py-6"
              >
                <span
                  className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: `${theme.accent}1A`, color: theme.accent }}
                >
                  <Sparkles size={13} /> For {resolvedReceiver || 'You'}
                </span>
                <h1 className={`text-3xl sm:text-5xl font-semibold leading-tight ${fontClass}`}>
                  {sec.title || surprise?.title}
                </h1>
                {sec.subtitle && <p className="text-sm sm:text-base opacity-80 max-w-xl mx-auto">{sec.subtitle}</p>}
                {cfg.occasionDate && (
                  <p className="inline-flex items-center gap-1.5 text-xs opacity-70">
                    <Calendar size={13} /> {cfg.occasionDate}
                  </p>
                )}
              </motion.section>
            );
          }

          if (sec.type === 'personal_message' || sec.type === 'letter') {

  return (
              <section
                key={sec.id || idx}
                className="rounded-2xl p-6 sm:p-8 border space-y-3 shadow-sm"
                style={{ backgroundColor: theme.surface, borderColor: theme.border }}
              >
                <h2 className={`text-2xl font-semibold ${fontClass}`}>{sec.heading || 'From My Heart'}</h2>
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line opacity-85">{sec.content}</p>
              </section>
            );
          }

          if (sec.type === 'gallery') {
            const hasCustomAestheticLayout = Boolean(
              layoutMeta || layoutType === 'polaroid-grid' || layoutType === 'cinematic-editorial'
            );
            if (photos.length === 0 && !hasCustomAestheticLayout) return null;

  return (
              <section
                key={sec.id || idx}
                onClick={effectivePreview && onSelectSection ? () => onSelectSection(sec.id) : undefined}
                className="space-y-4"
              >
                {(!layoutMeta?.imageFirst || sec.heading) && (
                  <h2 className={`text-2xl font-semibold text-center ${fontClass}`}>
                    {sec.heading || 'Captured Moments'}
                  </h2>
                )}
                {hasCustomAestheticLayout ? (
                  <>
                    <AestheticGalleryRenderer
                      layout={layoutType}
                      arrangement={cfg.layoutArrangement || cfg.arrangement || 'default'}
                      photos={photos}
                      onPhotoClick={(pIdx) => {
                        if (photos.length > 0) setSelectedPhotoIdx(pIdx);
                      }}
                      previewMode={effectivePreview}
                    />
                    {effectivePreview && photos.length === 0 && (
                      <p className="text-[11px] text-center opacity-60">
                        Sample aesthetic frames shown — upload your photos in the Photos tab to replace them.
                      </p>
                    )}
                  </>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {photos.map((p, pIdx) => (
                      <button
                        key={p.id || pIdx}
                        onClick={() => setSelectedPhotoIdx(pIdx)}
                        className="group relative rounded-2xl overflow-hidden border text-left"
                        style={{ borderColor: theme.border }}
                      >
                        <div className="aspect-[4/3] overflow-hidden">
                          <CroppedPhoto src={p.src} alt={p.caption || 'Memory'} crop={p.crop} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                        </div>
                        {p.caption && (
                          <div className="p-3 text-xs font-medium" style={{ backgroundColor: theme.surface }}>
                            {p.caption}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          if (sec.type === 'timeline' && Array.isArray(sec.items)) {

  return (
              <section key={sec.id || idx} className="space-y-4">
                <h2 className={`text-2xl font-semibold text-center ${fontClass}`}>{sec.heading || 'Our Journey'}</h2>
                <div className="space-y-3">
                  {sec.items.map((item, tIdx) => (
                    <div
                      key={tIdx}
                      className="rounded-2xl p-4 border flex gap-4 items-start"
                      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
                    >
                      <span
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0"
                        style={{ backgroundColor: `${theme.accent}1A`, color: theme.accent }}
                      >
                        {item.date || `Chapter ${tIdx + 1}`}
                      </span>
                      <p className="text-sm opacity-85">{item.text}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec.type === 'reasons' && Array.isArray(sec.items)) {

  return (
              <section key={sec.id || idx} className="space-y-4">
                <h2 className={`text-2xl font-semibold text-center ${fontClass}`}>{sec.heading || 'Why You Matter'}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {sec.items.map((reason, rIdx) => (
                    <button
                      key={rIdx}
                      onClick={() => setFlippedIdx(flippedIdx === rIdx ? null : rIdx)}
                      className="rounded-2xl p-5 border text-center transition hover:-translate-y-0.5"
                      style={{
                        backgroundColor: flippedIdx === rIdx ? theme.accent : theme.surface,
                        color: flippedIdx === rIdx ? '#FFFFFF' : theme.text,
                        borderColor: theme.border,
                      }}
                    >
                      <Heart size={16} className="mx-auto mb-2" style={{ color: flippedIdx === rIdx ? '#FFFFFF' : theme.accent }} />
                      <p className="text-sm font-medium">{reason}</p>
                    </button>
                  ))}
                </div>
              </section>
            );
          }

          if (sec.type === 'countdown') {

  return (
              <section
                key={sec.id || idx}
                className="rounded-2xl p-6 sm:p-8 border text-center space-y-4"
                style={{ backgroundColor: theme.surface, borderColor: theme.border }}
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: theme.accent }}>
                  <Clock size={14} /> Countdown
                </div>
                <h2 className={`text-2xl font-semibold ${fontClass}`}>{sec.heading || 'Counting Down'}</h2>
                <CountdownTicker targetDate={sec.targetDate || cfg.occasionDate} accent={theme.accent} />
              </section>
            );
          }

          if (sec.type === 'question') {

  return (
              <section
                key={sec.id || idx}
                className="rounded-2xl p-6 sm:p-8 border text-center space-y-4"
                style={{ backgroundColor: theme.surface, borderColor: theme.border }}
              >
                <h2 className={`text-2xl font-semibold ${fontClass}`}>{sec.question}</h2>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      setQuestionReply(sec.yesText || 'Yes!');
                      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
                    }}
                    className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold"
                    style={{ backgroundColor: theme.accent }}
                  >
                    {sec.yesText || 'Yes!'}
                  </button>
                  <button
                    onClick={() => setQuestionReply(sec.noText || 'Thinking...')}
                    className="px-6 py-2.5 rounded-xl border text-sm font-semibold"
                    style={{ borderColor: theme.border }}
                  >
                    {sec.noText || 'Maybe'}
                  </button>
                </div>
                {questionReply && (
                  <p className="text-sm font-medium" style={{ color: theme.accent }}>
                    You chose: “{questionReply}”
                  </p>
                )}
              </section>
            );
          }

          if (sec.type === 'gift_reveal') {

  return (
              <section
                key={sec.id || idx}
                className="rounded-2xl p-6 sm:p-8 border text-center space-y-4"
                style={{ backgroundColor: theme.surface, borderColor: theme.border }}
              >
                <h2 className={`text-2xl font-semibold ${fontClass}`}>{sec.heading || 'A Special Surprise'}</h2>
                {!giftOpened ? (
                  <button
                    onClick={() => {
                      setGiftOpened(true);
                      confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-white font-semibold text-sm shadow-md"
                    style={{ backgroundColor: theme.accent }}
                  >
                    <Gift size={18} /> Tap to Open Your Gift
                  </button>
                ) : (
                  <motion.div
                    initial={{ scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-5 rounded-xl border"
                    style={{ backgroundColor: `${theme.accent}12`, borderColor: `${theme.accent}44` }}
                  >
                    <p className="text-base font-medium">{sec.giftText}</p>
                  </motion.div>
                )}
              </section>
            );
          }

          if (sec.type === 'music') {

  return (
              <section
                key={sec.id || idx}
                className="rounded-2xl p-5 border flex items-center justify-between gap-4"
                style={{ backgroundColor: theme.surface, borderColor: theme.border }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: theme.accent }}>
                    <Music size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{sec.trackTitle || cfg.musicPreference || 'Our Soundtrack'}</p>
                    <p className="text-xs opacity-70">{sec.note || 'Tap play to listen while you read'}</p>
                  </div>
                </div>
                {musicSrc && (
                  <button
                    onClick={toggleAudio}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
                    style={{ backgroundColor: theme.accent }}
                  >
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                )}
              </section>
            );
          }

          if (sec.type === 'final_message') {

  return (
              <section key={sec.id || idx} className="text-center space-y-3 pt-6 border-t" style={{ borderColor: theme.border }}>
                <h2 className={`text-3xl font-semibold ${fontClass}`}>{sec.heading || 'Always Yours'}</h2>
                <p className="text-sm sm:text-base opacity-80 max-w-lg mx-auto">{sec.content}</p>
                <p className="text-xs opacity-60 pt-4">
                  With love, <strong className="opacity-100">{resolvedSender || 'Someone Special'}</strong>
                </p>
              </section>
            );
          }

          return null;
        })}
      </div>

      {/* Recipient Reactions, Replies & Downloadable Keepsakes (Published pages only) */}
      {!effectivePreview && !isDemo && Boolean(surprise?.slug || surprise?.id) && (
        <>
          <RecipientResponseSection
            slug={surprise?.slug || surprise?.id}
            senderName={resolvedSender || 'the sender'}
            theme={theme}
            unlockToken={unlockToken}
          />
          <Suspense fallback={null}>
            <KeepsakeDownloadBar
              surprise={surprise}
              theme={theme}
              unlockToken={unlockToken}
            />
          </Suspense>
        </>
      )}

      {/* Photo Lightbox */}
      <AnimatePresence>
        {selectedPhotoIdx !== null && photos[selectedPhotoIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setSelectedPhotoIdx(null)}
          >
            <button
              onClick={() => setSelectedPhotoIdx(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white"
              aria-label="Close"
            >
              <X size={20} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPhotoIdx((selectedPhotoIdx - 1 + photos.length) % photos.length);
              }}
              className="absolute left-4 p-2 rounded-full bg-white/10 text-white"
              aria-label="Previous"
            >
              <ChevronLeft size={22} />
            </button>
            <div className="max-w-2xl w-full text-center space-y-3" onClick={(e) => e.stopPropagation()}>
              <img
                src={photos[selectedPhotoIdx].src}
                alt={photos[selectedPhotoIdx].caption || 'Photo'}
                className="max-h-[75vh] mx-auto rounded-xl object-contain"
              />
              {photos[selectedPhotoIdx].caption && (
                <p className="text-sm text-white/90">{photos[selectedPhotoIdx].caption}</p>
              )}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedPhotoIdx((selectedPhotoIdx + 1) % photos.length);
              }}
              className="absolute right-4 p-2 rounded-full bg-white/10 text-white"
              aria-label="Next"
            >
              <ChevronRight size={22} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SurpriseRenderer;
