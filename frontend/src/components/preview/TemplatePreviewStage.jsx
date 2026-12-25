import { useState, useRef, useEffect, useCallback } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  Monitor,
  Smartphone,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Music,
  VolumeX,
  Sparkles,
  X,
} from 'lucide-react';

const ZOOM_STEPS = [0.75, 0.9, 1, 1.15, 1.25, 1.5];

const formatSectionLabel = (raw) =>
  String(raw || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

const PreviewToolbar = ({
  device,
  setDevice,
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomReset,
  isFullscreen,
  onToggleFullscreen,
  supportsAnimation,
  animationsPaused,
  onToggleAnimations,
  supportsMusic,
  musicAvailable,
  isMusicPlaying,
  onToggleMusic,
  musicTitle,
  slug,
}) => {
  const canZoomOut = zoom > ZOOM_STEPS[0];
  const canZoomIn = zoom < ZOOM_STEPS[ZOOM_STEPS.length - 1];
  const zoomPercent = Math.round(zoom * 100);

  return (
    <div className="px-3 sm:px-4 py-2.5 bg-white/95 backdrop-blur-md border-b border-borderWarm flex items-center justify-between gap-2 flex-wrap">
      {/* Left: Device switcher */}
      <div className="flex items-center gap-1 bg-canvas p-1 rounded-xl border border-borderWarm/70">
        <button
          type="button"
          onClick={() => setDevice('desktop')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
            device === 'desktop'
              ? 'bg-white text-charcoal shadow-sm border border-borderWarm/60'
              : 'text-mutedInk hover:text-charcoal'
          }`}
          aria-label="Desktop preview"
          aria-pressed={device === 'desktop'}
        >
          <Monitor size={14} />
          <span className="hidden sm:inline">Desktop</span>
        </button>
        <button
          type="button"
          onClick={() => setDevice('mobile')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
            device === 'mobile'
              ? 'bg-white text-charcoal shadow-sm border border-borderWarm/60'
              : 'text-mutedInk hover:text-charcoal'
          }`}
          aria-label="Mobile preview"
          aria-pressed={device === 'mobile'}
        >
          <Smartphone size={14} />
          <span className="hidden sm:inline">Mobile</span>
        </button>
      </div>

      {/* Center: Subtle live badge (desktop only) */}
      <div className="hidden xl:flex items-center gap-2 text-[11px] text-mutedInk">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
        <span className="font-mono truncate max-w-[260px]">keepsake.app/templates/{slug}</span>
      </div>

      {/* Right: Media, Zoom & Fullscreen controls */}
      <div className="flex items-center gap-1.5">
        {/* Animation Play / Pause */}
        {supportsAnimation && (
          <button
            type="button"
            onClick={onToggleAnimations}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition ${
              animationsPaused
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-white border-borderWarm text-charcoal hover:border-charcoal'
            }`}
            title={animationsPaused ? 'Resume preview animations' : 'Pause preview animations'}
            aria-label={animationsPaused ? 'Resume preview animations' : 'Pause preview animations'}
            aria-pressed={!animationsPaused}
          >
            {animationsPaused ? <Play size={13} /> : <Pause size={13} />}
            <span className="hidden md:inline">{animationsPaused ? 'Motion Off' : 'Motion'}</span>
          </button>
        )}

        {/* Music Play / Pause — only shown when template supports music */}
        {supportsMusic && (
          <button
            type="button"
            onClick={onToggleMusic}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition ${
              !musicAvailable
                ? 'bg-canvas border-borderWarm text-mutedInk cursor-help'
                : isMusicPlaying
                ? 'bg-roseSoft border-roseAccent/40 text-roseAccent'
                : 'bg-white border-borderWarm text-charcoal hover:border-charcoal'
            }`}
            title={
              musicAvailable
                ? isMusicPlaying
                  ? `Pause ${musicTitle || 'music'}`
                  : `Play ${musicTitle || 'music'}`
                : 'Music preview audio is not uploaded yet — music selection is included when customizing.'
            }
            aria-label={
              musicAvailable
                ? isMusicPlaying
                  ? 'Pause template music'
                  : 'Play template music'
                : 'Music supported (preview audio pending)'
            }
            aria-pressed={isMusicPlaying}
          >
            {isMusicPlaying ? (
              <Music size={13} className="animate-pulse" />
            ) : musicAvailable ? (
              <VolumeX size={13} />
            ) : (
              <Music size={13} />
            )}
            <span className="hidden md:inline">
              {!musicAvailable ? 'Music' : isMusicPlaying ? 'Playing' : 'Music'}
            </span>
          </button>
        )}

        {/* Zoom Controls */}
        <div className="hidden sm:flex items-center gap-0.5 bg-canvas p-0.5 rounded-lg border border-borderWarm/70">
          <button
            type="button"
            onClick={onZoomOut}
            disabled={!canZoomOut}
            className="p-1.5 rounded-md text-charcoal hover:bg-white disabled:opacity-35 disabled:hover:bg-transparent transition"
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut size={14} />
          </button>
          <button
            type="button"
            onClick={onZoomReset}
            className="px-1.5 py-1 text-[11px] font-semibold text-charcoal tabular-nums hover:bg-white rounded-md transition min-w-[44px]"
            aria-label={`Reset zoom (currently ${zoomPercent}%)`}
            title="Reset zoom to 100%"
          >
            {zoomPercent}%
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            disabled={!canZoomIn}
            className="p-1.5 rounded-md text-charcoal hover:bg-white disabled:opacity-35 disabled:hover:bg-transparent transition"
            aria-label="Zoom in"
            title="Zoom in"
          >
            <ZoomIn size={14} />
          </button>
        </div>

        {/* Fullscreen Toggle */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="inline-flex items-center justify-center p-1.5 rounded-lg bg-white border border-borderWarm text-charcoal hover:border-charcoal transition"
          aria-label={isFullscreen ? 'Exit fullscreen preview' : 'Open fullscreen preview'}
          title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen preview'}
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>

        {isFullscreen && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex items-center justify-center p-1.5 rounded-lg bg-charcoal text-white hover:bg-roseAccent transition"
            aria-label="Close fullscreen preview"
          >
            <X size={15} />
          </button>
        )}
      </div>
    </div>
  );
};

const TemplatePreviewStage = ({
  template,
  sections = [],
  supportsAnimation = true,
  supportsMusic = false,
  musicState = null,
  children,
  onSectionChange = null,
  activeSectionIndex = 0,
  setActiveSectionIndex = null,
  customizeSlot = null,
}) => {
  const [device, setDevice] = useState('desktop');
  const [zoomIdx, setZoomIdx] = useState(2); // 100%
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [animationsPaused, setAnimationsPaused] = useState(false);
  const [internalPage, setInternalPage] = useState(0);
  const [musicToast, setMusicToast] = useState('');

  const viewportRef = useRef(null);
  const touchStartX = useRef(null);
  const toastTimerRef = useRef(null);

  const zoom = ZOOM_STEPS[zoomIdx];
  const currentPage = setActiveSectionIndex ? activeSectionIndex : internalPage;
  const setPage = useCallback(
    (idx) => {
      if (setActiveSectionIndex) setActiveSectionIndex(idx);
      else setInternalPage(idx);
      if (onSectionChange) onSectionChange(idx);
    },
    [setActiveSectionIndex, onSectionChange]
  );

  // Reset stage state when switching templates
  useEffect(() => {
    setZoomIdx(2);
    setInternalPage(0);
    setAnimationsPaused(false);
    if (viewportRef.current) viewportRef.current.scrollTop = 0;
  }, [template?.slug]);

  // Escape key exits fullscreen & arrow keys navigate pages
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      } else if (sections.length > 1 && e.key === 'ArrowRight') {
        handleNavigateSection(Math.min(sections.length - 1, currentPage + 1));
      } else if (sections.length > 1 && e.key === 'ArrowLeft') {
        handleNavigateSection(Math.max(0, currentPage - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  });

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showMusicNotice = (msg) => {
    setMusicToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setMusicToast(''), 3200);
  };

  const handleMusicClick = () => {
    if (!musicState?.isAvailable) {
      showMusicNotice('Audio preview pending upload — you can pick music while customizing.');
      return;
    }
    musicState.togglePlay();
  };

  const handleNavigateSection = (nextIndex) => {
    if (sections.length <= 1) return;
    const clamped = Math.max(0, Math.min(sections.length - 1, nextIndex));
    setPage(clamped);

    const el = viewportRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    if (maxScroll > 0) {
      const target = (clamped / (sections.length - 1)) * maxScroll;
      el.scrollTo({ top: target, behavior: 'smooth' });
    }
  };

  const handleViewportScroll = () => {
    if (sections.length <= 1) return;
    const el = viewportRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 10) return;
    const ratio = el.scrollTop / maxScroll;
    const approxIdx = Math.round(ratio * (sections.length - 1));
    if (approxIdx !== currentPage && approxIdx >= 0 && approxIdx < sections.length) {
      if (setActiveSectionIndex) setActiveSectionIndex(approxIdx);
      else setInternalPage(approxIdx);
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || sections.length <= 1) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 55) return;
    if (delta < 0 && currentPage < sections.length - 1) {
      handleNavigateSection(currentPage + 1);
    } else if (delta > 0 && currentPage > 0) {
      handleNavigateSection(currentPage - 1);
    }
  };

  const isMobileFrame = device === 'mobile';
  const stageBodyHeight = isFullscreen
    ? 'h-[calc(100vh-148px)]'
    : isMobileFrame
    ? 'h-[620px]'
    : 'h-[540px] sm:h-[640px]';

  const renderedContent = (
    <div
      className={`rounded-3xl border border-borderWarm bg-white shadow-[0_24px_70px_-32px_rgba(37,34,31,0.18)] overflow-hidden flex flex-col ${
        isFullscreen ? 'w-full h-full rounded-none border-0 shadow-none' : ''
      }`}
    >
      <PreviewToolbar
        device={device}
        setDevice={(d) => {
          setDevice(d);
          if (d === 'mobile' && zoomIdx > 2) setZoomIdx(2);
        }}
        zoom={zoom}
        onZoomIn={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))}
        onZoomOut={() => setZoomIdx((i) => Math.max(0, i - 1))}
        onZoomReset={() => setZoomIdx(2)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => setIsFullscreen((f) => !f)}
        supportsAnimation={supportsAnimation}
        animationsPaused={animationsPaused}
        onToggleAnimations={() => setAnimationsPaused((p) => !p)}
        supportsMusic={supportsMusic}
        musicAvailable={Boolean(musicState?.isAvailable)}
        isMusicPlaying={Boolean(musicState?.isPlaying)}
        onToggleMusic={handleMusicClick}
        musicTitle={musicState?.title || ''}
        slug={template?.slug || ''}
      />

      {/* Neutral Showcase Canvas */}
      <div
        className={`relative flex-1 bg-[#F3EFEA] overflow-auto flex justify-center items-start transition-all ${
          isFullscreen ? 'p-4 sm:p-8' : 'p-3 sm:p-7 lg:p-9'
        }`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Subtle Music Feedback Notice */}
        {musicToast && (
          <div
            role="status"
            className="absolute top-4 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-full bg-charcoal text-white text-xs font-medium shadow-lg whitespace-nowrap max-w-[90%] truncate"
          >
            {musicToast}
          </div>
        )}

        {/* Zoom Transform Wrapper */}
        <div
          className="flex justify-center w-full transition-transform duration-200 ease-out"
          style={{
            transform: zoom !== 1 ? `scale(${zoom})` : undefined,
            transformOrigin: 'top center',
            marginBottom: zoom > 1 ? `${(zoom - 1) * 320}px` : undefined,
          }}
        >
          {isMobileFrame ? (
            /* Realistic Mobile Device Frame */
            <div className="w-[340px] sm:w-[390px] max-w-full rounded-[2.6rem] p-2.5 bg-[#1E1C1A] shadow-[0_28px_70px_-18px_rgba(37,34,31,0.34)] ring-1 ring-black/15">
              {/* Top dynamic bar */}
              <div className="h-5 flex items-center justify-center mb-1">
                <div className="w-20 h-3.5 rounded-full bg-black/80" />
              </div>
              <div
                ref={viewportRef}
                onScroll={handleViewportScroll}
                className={`rounded-[2rem] bg-white overflow-y-auto overflow-x-hidden ${stageBodyHeight} ${
                  animationsPaused ? 'preview-animations-paused' : ''
                }`}
                style={{ WebkitOverflowScrolling: 'touch' }}
              >
                <MotionConfig reducedMotion={animationsPaused ? 'always' : 'user'}>
                  {children}
                </MotionConfig>
              </div>
              {/* Home indicator */}
              <div className="h-4 flex items-center justify-center mt-1">
                <div className="w-24 h-1 rounded-full bg-white/30" />
              </div>
            </div>
          ) : (
            /* Clean Desktop Browser Showcase Frame */
            <div className="w-full max-w-[940px] rounded-2xl bg-white shadow-[0_22px_60px_-24px_rgba(37,34,31,0.18)] border border-borderWarm/90 overflow-hidden">
              <div className="h-8 px-3.5 bg-[#FAF8F5] border-b border-borderWarm/80 flex items-center gap-2">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E6DED6]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E6DED6]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E6DED6]" />
                </div>
                <div className="flex-1 flex justify-center">
                  <span className="text-[10px] font-medium text-mutedInk/80 bg-white border border-borderWarm/70 rounded-md px-3 py-0.5 truncate max-w-[260px]">
                    {template?.name || 'Template Preview'}
                  </span>
                </div>
                <div className="w-9 flex justify-end">
                  {zoom !== 1 && (
                    <button
                      type="button"
                      onClick={() => setZoomIdx(2)}
                      className="text-mutedInk hover:text-charcoal"
                      title="Reset zoom"
                    >
                      <RotateCcw size={11} />
                    </button>
                  )}
                </div>
              </div>
              <div
                ref={viewportRef}
                onScroll={handleViewportScroll}
                className={`bg-white overflow-y-auto overflow-x-hidden ${stageBodyHeight} ${
                  animationsPaused ? 'preview-animations-paused' : ''
                }`}
              >
                <MotionConfig reducedMotion={animationsPaused ? 'always' : 'user'}>
                  {children}
                </MotionConfig>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Multi-Page / Section Navigation Bar */}
      {(sections.length > 1 || (isFullscreen && customizeSlot)) && (
        <div className="px-3 sm:px-5 py-2.5 bg-white border-t border-borderWarm flex items-center justify-between gap-3">
          {sections.length > 1 ? (
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => handleNavigateSection(currentPage - 1)}
                disabled={currentPage <= 0}
                className="p-1.5 rounded-lg border border-borderWarm text-charcoal hover:border-charcoal disabled:opacity-30 transition shrink-0"
                aria-label="Previous section"
              >
                <ChevronLeft size={15} />
              </button>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {sections.map((sec, idx) => (
                  <button
                    key={`${sec}-${idx}`}
                    type="button"
                    onClick={() => handleNavigateSection(idx)}
                    className={`rounded-full transition-all shrink-0 ${
                      idx === currentPage
                        ? 'w-5 h-1.5 bg-charcoal'
                        : 'w-1.5 h-1.5 bg-borderWarm hover:bg-mutedInk'
                    }`}
                    aria-label={`Go to ${formatSectionLabel(sec)}`}
                    title={formatSectionLabel(sec)}
                  />
                ))}
              </div>

              <span className="text-xs text-mutedInk truncate hidden sm:inline">
                <span className="font-semibold text-charcoal">{currentPage + 1}/{sections.length}</span>
                {' · '}
                {formatSectionLabel(sections[currentPage])}
              </span>

              <button
                type="button"
                onClick={() => handleNavigateSection(currentPage + 1)}
                disabled={currentPage >= sections.length - 1}
                className="p-1.5 rounded-lg border border-borderWarm text-charcoal hover:border-charcoal disabled:opacity-30 transition shrink-0"
                aria-label="Next section"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 text-xs text-mutedInk">
              <Sparkles size={13} className="text-roseAccent" />
              <span>Interactive Fullscreen Preview</span>
            </div>
          )}

          {isFullscreen && customizeSlot && <div className="shrink-0">{customizeSlot}</div>}
        </div>
      )}
    </div>
  );

  if (isFullscreen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${template?.name || 'Template'} fullscreen preview`}
        className="fixed inset-0 z-[100] bg-[#F3EFEA] flex flex-col"
      >
        {renderedContent}
      </div>
    );
  }

  return renderedContent;
};

export default TemplatePreviewStage;
