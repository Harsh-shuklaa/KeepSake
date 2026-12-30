import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  User,
  Image as ImageIcon,
  MessageSquareHeart,
  Music,
  Play,
  Eye,
  Rocket,
  Check,
  ChevronLeft,
  ChevronRight,
  Monitor,
  Smartphone,
  Upload,
  Crop,
  Trash2,
  RotateCcw,
  Loader2,
  Clock,
  HelpCircle,
} from 'lucide-react';
import SurpriseRenderer from '../SurpriseRenderer';
import MusicSelector from './MusicSelector';
import CroppedPhoto from './CroppedPhoto';
import MobilePreviewFrame from './MobilePreviewFrame';
import { KeepsakeLogoMark } from '../Navbar';
import { formatInr, getTemplateActualPricePaise } from '../../lib/pricing';
import { getSlotSpecForTemplate } from '../../lib/templatePhotoSlots';
import { ALLOWED_IMAGE_ACCEPT } from '../../lib/imageOptimizer';

const BG_PRESETS = [
  { id: 'original', label: 'Original Design', color: '', gradient: '' },
  { id: 'ivory', label: 'Warm Ivory', color: '#FAF8F5', gradient: '' },
  { id: 'blush', label: 'Soft Rose', color: '', gradient: 'linear-gradient(135deg, #FFF5F7 0%, #FADCE4 100%)' },
  { id: 'lavender', label: 'Dreamy Lilac', color: '', gradient: 'linear-gradient(135deg, #F5F2FF 0%, #E1D6FA 100%)' },
  { id: 'midnight', label: 'Midnight Velvet', color: '', gradient: 'linear-gradient(135deg, #1E1624 0%, #4A1C32 100%)' },
];

const ANIMATION_PRESETS = [
  {
    id: 'cinematic',
    label: 'Smooth Cinematic',
    desc: 'Slow, graceful fades and gentle reveals.',
    patch: { textPreset: 'fade', photoPreset: 'fade', duration: 0.9, delay: 0.1 },
  },
  {
    id: 'playful',
    label: 'Playful',
    desc: 'Crisp pops and lively staggered entrances.',
    patch: { textPreset: 'zoom', photoPreset: 'stagger', duration: 0.5, delay: 0.05 },
  },
  {
    id: 'elegant',
    label: 'Soft & Elegant',
    desc: 'Delicate slide-ups with warm timing.',
    patch: { textPreset: 'slide-up', photoPreset: 'fade', duration: 0.7, delay: 0 },
  },
  {
    id: 'dynamic',
    label: 'Dynamic',
    desc: 'Energetic flip & zoom motion across memories.',
    patch: { textPreset: 'typewriter', photoPreset: 'flip', duration: 0.6, delay: 0.05 },
  },
];

export default function GuidedCustomizationWizard({
  template,
  liveSurpriseObj,
  senderName,
  receiverName,
  templateContent = {},
  photos = [],
  maxPhotos = 12,
  uploadingPhoto = false,
  musicSelection,
  onChangeMusicSelection,
  surpriseId,
  autosaveStatus = '',
  draftStatus = 'idle',
  onChangeField,
  onChangeTextStyle,
  onUploadToSlot,
  onCropPhoto,
  onDeletePhoto,
  onUpdateBackground,
  onUpdateAnimations,
  onOpenTutorial,
  onSwitchToCanvas,
  onProceedToPublish,
}) {
  const fields = useMemo(
    () => template?.editableFields || template?.customization_options?.fields || [],
    [template]
  );

  const allowMusic = Boolean(template?.customization_options?.allowMusic);
  const pricePaise =
    (typeof getTemplateActualPricePaise === 'function'
      ? getTemplateActualPricePaise(template)
      : 0) ||
    Number(template?.starting_price_paise || template?.price_paise) ||
    4900;
  const templateSlug = template?.slug || '';

  const steps = useMemo(() => {
    const base = [
      { id: 'welcome', label: 'Welcome', icon: Sparkles },
      { id: 'details', label: 'Details', icon: User },
      { id: 'photos', label: 'Photos', icon: ImageIcon },
      { id: 'messages', label: 'Messages', icon: MessageSquareHeart },
    ];
    base.push({ id: 'music', label: allowMusic ? 'Music & Style' : 'Style', icon: Music });
    base.push({ id: 'animations', label: 'Animations', icon: Play });
    base.push({ id: 'preview', label: 'Preview', icon: Eye });
    base.push({ id: 'publish', label: 'Publish', icon: Rocket });
    return base;
  }, [allowMusic]);

  const [stepIdx, setStepIdx] = useState(0);
  const [maxVisited, setMaxVisited] = useState(0);
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [mobileTab, setMobileTab] = useState('edit'); // 'edit' | 'preview'
  const [previewKey, setPreviewKey] = useState(0);
  const [activeMsgGroup, setActiveMsgGroup] = useState(0);
  const [activeSlotIdx, setActiveSlotIdx] = useState(null);
  const [focusedSectionLabel, setFocusedSectionLabel] = useState('Opening');
  const [localError, setLocalError] = useState('');

  const previewScrollRef = useRef(null);
  const mobileIframeRef = useRef(null);

  const activeStep = steps[stepIdx] || steps[0];
  // Always keep live preview mounted side-by-side on EVERY customization step;
  // only the dedicated full-width Final Preview step hides the left panel.
  const isSplitStage = activeStep.id !== 'preview';

  // Categorize template fields cleanly
  const detailFields = useMemo(
    () =>
      fields.filter((f) =>
        ['text', 'date'].includes(f.type) &&
        /(name|date|milestone|nickname|age|pin)/i.test(f.key)
      ),
    [fields]
  );

  const messageFields = useMemo(
    () =>
      fields.filter(
        (f) =>
          f.type !== 'photos' &&
          f.type !== 'music' &&
          !detailFields.some((d) => d.key === f.key)
      ),
    [fields, detailFields]
  );

  // Build grouped message tabs (max 3 fields per group so never overwhelming)
  const messageGroups = useMemo(() => {
    const groups = [];
    const list = messageFields.length > 0 ? messageFields : [];
    for (let i = 0; i < list.length; i += 3) {
      const slice = list.slice(i, i + 3);
      groups.push({
        id: `grp-${i}`,
        label: slice[0]?.label?.split(' ').slice(0, 2).join(' ') || `Part ${groups.length + 1}`,
        fields: slice,
      });
    }
    return groups;
  }, [messageFields]);

  // Structured independent photo slots list
  const photoSlotList = useMemo(() => {
    const count = Math.min(Math.max(1, maxPhotos || 6), 17);
    const items = [];
    for (let i = 0; i < count; i++) {
      const spec = getSlotSpecForTemplate(templateSlug, i);
      const photo = photos[i] || null;
      const uploadedUrl = typeof photo === 'string' ? photo : photo?.url || photo?.src || '';
      items.push({
        index: i,
        id: spec.id || `slot-${i + 1}`,
        label: spec.label || `Photo Slot ${i + 1}`,
        aspect: spec.aspect || '4:3',
        url: uploadedUrl,
        crop: typeof photo === 'object' ? photo?.crop || null : null,
      });
    }
    return items;
  }, [templateSlug, maxPhotos, photos]);

  const uploadedCount = photoSlotList.filter((s) => Boolean(s.url)).length;

  /**
   * Smoothly scroll the active live preview (desktop container or mobile iframe)
   * to the section corresponding to a field/slot/step hint.
   * Called ONLY on step switch, focus, tab change, or slot click — never per keystroke.
   */
  const scrollPreviewToSection = useCallback(
    (hintText = '', displayLabel = '') => {
      if (displayLabel) setFocusedSectionLabel(displayLabel);

      const hint = String(hintText || '').toLowerCase();
      const scrollDesktop = () => {
        const scroller = previewScrollRef.current;
        if (!scroller) return;
        const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        if (maxScroll <= 0) return;

        // Top / opening / details / music / animations
        if (!hint || /(^|\s)(hero|opening|intro|top|welcome|name|date|music|style|animation)/.test(hint)) {
          scroller.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        // Build candidate selectors & keywords
        const sectionMatchers = [
          { re: /(final|closing|ending|forever|outro|last)/, ids: ['finale', 'final', 'closing', 'forever'], kw: ['forever', 'final', 'closing'], fallback: 1 },
          { re: /(future|bucket|plan|trip|kyoto)/, ids: ['future', 'plans', 'bucket-list'], kw: ['future', 'next trip', 'bucket list'], fallback: 0.85 },
          { re: /(open\s*when|envelope|letter|note|wish)/, ids: ['open-when', 'envelopes', 'letter'], kw: ['open when', 'envelope', 'letter'], fallback: 0.72 },
          { re: /(vault|pin|secret|unlock|hidden)/, ids: ['vault', 'secret', 'unlock'], kw: ['unlock', 'secret', 'pin'], fallback: 0.65 },
          { re: /(scrapbook|polaroid)/, ids: ['scrapbook', 'polaroids'], kw: ['scrapbook', 'polaroid'], fallback: 0.55 },
          { re: /(movie|cinema|chapter|scene|poster)/, ids: ['movie', 'cinema', 'chapters'], kw: ['movie', 'cinema', 'chapter', 'scene'], fallback: 0.45 },
          { re: /(chat|message|text|conversation|voice)/, ids: ['chat', 'messages', 'first-chat'], kw: ['first chat', 'message'], fallback: 0.35 },
          { re: /(wrapped|stat|duration|nickname|milestone|day)/, ids: ['wrapped', 'stats', 'timeline'], kw: ['wrapped', 'days'], fallback: 0.2 },
          { re: /(cake|candle)/, ids: ['cake', 'birthday-cake'], kw: ['cake', 'wish'], fallback: 0.55 },
          { re: /(gallery|memory|memories|photo)/, ids: ['gallery', 'memories', 'photos', 'scrapbook'], kw: ['memory', 'memories', 'gallery'], fallback: 0.28 },
        ];

        const matched = sectionMatchers.find((m) => m.re.test(hint));
        let targetEl = null;

        if (matched) {
          for (const id of matched.ids) {
            targetEl =
              scroller.querySelector(`#${CSS.escape(id)}`) ||
              scroller.querySelector(`[data-section-id*="${id}"]`) ||
              scroller.querySelector(`section[id*="${id}"]`);
            if (targetEl) break;
          }
          if (!targetEl) {
            const headings = scroller.querySelectorAll('h1, h2, h3, h4, section');
            for (const el of headings) {
              const txt = (el.textContent || '').slice(0, 120).toLowerCase();
              if (matched.kw.some((k) => txt.includes(k))) {
                targetEl = el;
                break;
              }
            }
          }
        }

        if (targetEl) {
          const scrollerRect = scroller.getBoundingClientRect();
          const elRect = targetEl.getBoundingClientRect();
          const targetTop = Math.max(0, scroller.scrollTop + (elRect.top - scrollerRect.top) - 24);
          scroller.scrollTo({ top: targetTop, behavior: 'smooth' });
        } else if (matched) {
          scroller.scrollTo({ top: Math.round(maxScroll * matched.fallback), behavior: 'smooth' });
        }
      };

      const scrollMobile = () => {
        const doc = mobileIframeRef.current?.contentDocument;
        const win = mobileIframeRef.current?.contentWindow;
        if (!doc || !win) return;
        const maxScroll = Math.max(0, doc.documentElement.scrollHeight - win.innerHeight);
        if (!hint || /(^|\s)(hero|opening|intro|top|welcome|name|date|music|style|animation)/.test(hint)) {
          win.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        if (/(final|closing|ending|forever|outro)/.test(hint)) {
          win.scrollTo({ top: maxScroll, behavior: 'smooth' });
          return;
        }
        const candidates = doc.querySelectorAll('section[id], [data-section-id], h2, h3');
        const token = hint.split(/\s+/).find((w) => w.length > 3);
        if (token) {
          for (const el of candidates) {
            const hay = `${el.id || ''} ${el.getAttribute?.('data-section-id') || ''} ${(el.textContent || '').slice(0, 100)}`.toLowerCase();
            if (hay.includes(token)) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              return;
            }
          }
        }
      };

      if (previewDevice === 'mobile') {
        scrollMobile();
      } else {
        scrollDesktop();
      }
    },
    [previewDevice]
  );

  // Scroll preview to relevant section whenever the user switches customization step
  useEffect(() => {
    if (activeStep.id === 'preview') return;
    const stepScrollMap = {
      welcome: { hint: 'hero', label: 'Opening' },
      details: { hint: 'hero', label: 'Names & Details' },
      photos: { hint: 'gallery photo', label: 'Photos & Memories' },
      messages: { hint: messageGroups[activeMsgGroup]?.label || 'message', label: messageGroups[activeMsgGroup]?.label || 'Messages' },
      music: { hint: 'hero', label: allowMusic ? 'Music & Style' : 'Background Style' },
      animations: { hint: 'hero', label: 'Animation Preview' },
      publish: { hint: 'final', label: 'Final Gift View' },
    };
    const cfg = stepScrollMap[activeStep.id] || { hint: 'hero', label: 'Opening' };
    const t = setTimeout(() => scrollPreviewToSection(cfg.hint, cfg.label), 120);
    return () => clearTimeout(t);
  }, [activeStep.id, activeMsgGroup, allowMusic, messageGroups, scrollPreviewToSection]);

  const goTo = (nextIdx) => {
    setLocalError('');
    const clamped = Math.max(0, Math.min(steps.length - 1, nextIdx));
    setStepIdx(clamped);
    setMaxVisited((m) => Math.max(m, clamped));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinue = () => {
    if (activeStep.id === 'details') {
      const missing = detailFields.filter(
        (f) => f.required && !String(getFieldValue(f.key) || '').trim()
      );
      if (missing.length > 0) {
        setLocalError(`Please fill in: ${missing.map((m) => m.label).join(', ')}`);
        return;
      }
    }
    if (activeStep.id === 'publish') {
      onProceedToPublish?.();
      return;
    }
    goTo(stepIdx + 1);
  };

  const getFieldValue = (key) => {
    if (key === 'senderName' || key === 'partner1Name') return templateContent[key] ?? senderName ?? '';
    if (key === 'recipientName' || key === 'partner2Name') return templateContent[key] ?? receiverName ?? '';
    return templateContent[key] ?? '';
  };

  const currentBg = templateContent?._background || {};
  const currentAnim = templateContent?._animations || {};
  const progressPct = Math.round(((stepIdx + 1) / steps.length) * 100);

  return (
    <div className="flex-1 w-full min-h-[calc(100vh-4rem)] flex flex-col bg-canvas text-charcoal">
      {/* Persistent Compact Top Progress Stepper (Keepsake Homepage theme) */}
      <div className="sticky top-16 z-30 bg-canvas/95 backdrop-blur-md border-b border-borderWarm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-3">
            {/* Desktop horizontal stepper */}
            <nav aria-label="Customization steps" className="hidden md:flex items-center gap-1 flex-1 overflow-x-auto">
              {steps.map((s, idx) => {
                const isCurrent = idx === stepIdx;
                const isDone = idx < stepIdx || (idx <= maxVisited && idx !== stepIdx);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                      isCurrent
                        ? 'bg-charcoal text-white shadow-sm'
                        : isDone
                        ? 'bg-stitchSecondary text-charcoal hover:bg-stitchAccent/40'
                        : 'text-mutedInk hover:bg-stitchSecondary/50 hover:text-charcoal'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px]">
                      {idx < stepIdx ? <Check size={12} /> : idx + 1}
                    </span>
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Mobile compact step label */}
            <div className="md:hidden flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-charcoal text-white text-[11px] font-bold flex items-center justify-center">
                {stepIdx + 1}
              </span>
              <div>
                <p className="text-xs font-semibold text-charcoal">{activeStep.label}</p>
                <p className="text-[10px] text-mutedInk">
                  Step {stepIdx + 1} of {steps.length} · {progressPct}%
                </p>
              </div>
            </div>

            {/* Right utilities: Save indicator + Guide */}
            <div className="flex items-center gap-2 shrink-0">
              {draftStatus === 'saving' ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-mutedInk">
                  <Loader2 size={12} className="animate-spin text-charcoal" /> Saving...
                </span>
              ) : autosaveStatus ? (
                <span className="hidden sm:inline text-[11px] font-medium text-emerald-700">
                  {autosaveStatus}
                </span>
              ) : null}
              <button
                type="button"
                onClick={onOpenTutorial}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-borderWarm bg-white text-[11px] font-medium text-charcoal hover:bg-stitchSecondary transition"
                title="Replay quick guide"
              >
                <HelpCircle size={13} />
                <span className="hidden sm:inline">Guide</span>
              </button>
            </div>
          </div>

          {/* Thin Keepsake terracotta/blush progress line */}
          <div className="mt-2.5 h-1 w-full rounded-full bg-borderWarm overflow-hidden">
            <div
              className="h-full rounded-full bg-stitchAccent transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Active Stage Content */}
      <div className={`flex-1 w-full mx-auto px-4 sm:px-6 py-4 pb-24 lg:pb-20 ${isSplitStage ? 'max-w-[1480px]' : 'max-w-6xl'}`}>
        {/* Mobile EDIT | LIVE PREVIEW toggle for split editing stages */}
        {isSplitStage && (
          <div className="lg:hidden mb-4 flex justify-center">
            <div className="inline-flex w-full max-w-sm rounded-full bg-white border border-borderWarm p-1 shadow-sm" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mobileTab === 'edit'}
                onClick={() => setMobileTab('edit')}
                className={`flex-1 py-2 rounded-full text-xs font-semibold transition ${
                  mobileTab === 'edit' ? 'bg-charcoal text-white shadow-sm' : 'text-mutedInk'
                }`}
              >
                EDIT
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileTab === 'preview'}
                onClick={() => setMobileTab('preview')}
                className={`flex-1 py-2 rounded-full text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 ${
                  mobileTab === 'preview' ? 'bg-charcoal text-white shadow-sm' : 'text-mutedInk'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${mobileTab === 'preview' ? 'bg-emerald-400' : 'bg-emerald-500'} animate-pulse`} />
                LIVE PREVIEW
              </button>
            </div>
          </div>
        )}

        {isSplitStage ? (
          <div className="flex flex-col lg:flex-row gap-5 items-stretch lg:h-[calc(100vh-204px)] lg:min-h-[540px]">
            {/* LEFT 40%: Independently Scrollable Customization Controls */}
            <div className={`w-full lg:w-[40%] shrink-0 lg:h-full lg:overflow-y-auto lg:pr-1 ${mobileTab === 'preview' ? 'hidden lg:block' : 'block'}`}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* STAGE 1: WELCOME (Live template already visible on right!) */}
                  {activeStep.id === 'welcome' && (
                    <div className="rounded-3xl bg-white border border-borderWarm shadow-sm p-6 sm:p-7 space-y-5">
                      <span className="inline-flex w-fit items-center gap-2 px-3.5 py-1.5 rounded-full bg-stitchSecondary text-charcoal text-[11px] font-medium">
                        <KeepsakeLogoMark size={16} /> Keepsake Guided Studio
                      </span>
                      <div className="space-y-2">
                        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal leading-tight">
                          LET&apos;S MAKE SOMETHING SPECIAL.
                        </h1>
                        <p className="text-sm text-mutedInk leading-relaxed">
                          Your real gift is already live on the right. Every change you make updates it immediately — no guessing required.
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2.5 pt-1">
                        <div className="rounded-2xl bg-canvas border border-borderWarm p-3">
                          <p className="text-[10px] uppercase tracking-wider text-mutedInk font-semibold">Template</p>
                          <p className="text-xs font-semibold text-charcoal truncate mt-0.5">{template?.name || 'Custom Gift'}</p>
                        </div>
                        <div className="rounded-2xl bg-canvas border border-borderWarm p-3">
                          <p className="text-[10px] uppercase tracking-wider text-mutedInk font-semibold">Price</p>
                          <p className="text-xs font-semibold text-charcoal mt-0.5">{formatInr(pricePaise)}</p>
                        </div>
                        <div className="rounded-2xl bg-canvas border border-borderWarm p-3">
                          <p className="text-[10px] uppercase tracking-wider text-mutedInk font-semibold">Est. Time</p>
                          <p className="text-xs font-semibold text-charcoal mt-0.5 inline-flex items-center gap-1">
                            <Clock size={11} /> ~3 min
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => goTo(1)}
                          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-stitchAccent text-charcoal text-sm font-semibold hover:opacity-90 transition shadow-md"
                        >
                          <span>Start Customizing</span>
                          <ChevronRight size={16} />
                        </button>
                        {onSwitchToCanvas && (
                          <button
                            type="button"
                            onClick={onSwitchToCanvas}
                            className="text-xs font-semibold text-mutedInk hover:text-charcoal underline underline-offset-4"
                          >
                            Or edit directly on canvas
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* STAGE 2: YOUR DETAILS */}
                  {activeStep.id === 'details' && (
                    <div className="rounded-3xl bg-white border border-borderWarm shadow-sm p-5 sm:p-6 space-y-5">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mutedInk">Step 2 · Your Details</p>
                        <h2 className="font-serif text-2xl font-medium text-charcoal mt-1">
                          Tell us who this gift is for
                        </h2>
                        <p className="text-xs text-mutedInk mt-1">Updates appear live on the right as you type.</p>
                      </div>

                      {localError && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                          {localError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4">
                        {(detailFields.length > 0
                          ? detailFields
                          : [
                              { key: 'senderName', label: 'Your Name', type: 'text', required: true },
                              { key: 'recipientName', label: "Recipient's Name", type: 'text', required: true },
                            ]
                        ).map((f) => (
                          <label key={f.key} className="space-y-1.5 block">
                            <span className="text-xs font-semibold text-charcoal">
                              {f.label} {f.required && <span className="text-stitchAccent">*</span>}
                            </span>
                            <input
                              type={f.type === 'date' ? 'date' : 'text'}
                              value={getFieldValue(f.key)}
                              maxLength={f.maxLength || 80}
                              onFocus={() => scrollPreviewToSection(`${f.key} ${f.label}`, f.label)}
                              onChange={(e) => {
                                setLocalError('');
                                onChangeField?.(f.key, e.target.value);
                              }}
                              placeholder={f.placeholder || `Enter ${f.label.toLowerCase()}...`}
                              className="w-full px-4 py-2.5 rounded-xl border border-borderWarm bg-canvas text-sm text-charcoal focus:outline-none focus:border-charcoal focus:bg-white transition"
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* STAGE 3: YOUR PHOTOS */}
                  {activeStep.id === 'photos' && (
                    <div className="rounded-3xl bg-white border border-borderWarm shadow-sm p-5 sm:p-6 space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mutedInk">Step 3 · Your Photos</p>
                          <h2 className="font-serif text-2xl font-medium text-charcoal mt-1">
                            Replace photos slot by slot
                          </h2>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-stitchSecondary text-charcoal text-[11px] font-semibold shrink-0">
                          {uploadedCount}/{photoSlotList.length}
                        </span>
                      </div>
                      <p className="text-xs text-mutedInk">Click a slot to jump straight to it in the live preview.</p>

                      <div className="space-y-2.5 pr-1">
                        {photoSlotList.map((slot) => {
                          const isSelected = activeSlotIdx === slot.index;
                          return (
                            <div
                              key={slot.id}
                              onClick={() => {
                                setActiveSlotIdx(slot.index);
                                scrollPreviewToSection(`${slot.id} ${slot.label} photo`, slot.label);
                              }}
                              className={`rounded-2xl p-2.5 flex items-center gap-3 cursor-pointer border transition ${
                                isSelected
                                  ? 'bg-stitchSecondary/40 border-stitchAccent ring-1 ring-stitchAccent/30'
                                  : 'bg-canvas/70 border-borderWarm hover:border-stitchAccent'
                              }`}
                            >
                              <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-borderWarm shrink-0">
                                {slot.url ? (
                                  <CroppedPhoto src={slot.url} alt={slot.label} crop={slot.crop} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-mutedInk">
                                    <ImageIcon size={18} className="opacity-60" />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-charcoal truncate">{slot.label}</p>
                                <p className="text-[10px] text-mutedInk mt-0.5">
                                  {slot.url ? 'Custom photo uploaded' : `Default sample · ${slot.aspect}`}
                                </p>
                                <div className="flex items-center gap-1.5 mt-1.5" onClick={(e) => e.stopPropagation()}>
                                  <label
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stitchAccent text-charcoal text-[10px] font-semibold cursor-pointer hover:opacity-90 ${
                                      uploadingPhoto ? 'opacity-60 pointer-events-none' : ''
                                    }`}
                                  >
                                    <Upload size={11} /> {slot.url ? 'Replace' : 'Upload'}
                                    <input
                                      type="file"
                                      accept={ALLOWED_IMAGE_ACCEPT}
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        e.target.value = '';
                                        if (file) {
                                          setActiveSlotIdx(slot.index);
                                          scrollPreviewToSection(`${slot.id} ${slot.label} photo`, slot.label);
                                          onUploadToSlot?.(file, slot.index);
                                        }
                                      }}
                                    />
                                  </label>
                                  {slot.url && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => onCropPhoto?.(slot.index)}
                                        className="p-1 rounded-full border border-borderWarm bg-white text-charcoal hover:border-charcoal"
                                        title="Crop & reposition"
                                      >
                                        <Crop size={11} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onDeletePhoto?.(slot.index)}
                                        className="p-1 rounded-full border border-borderWarm bg-white text-rose-600 hover:bg-rose-50"
                                        title="Reset to default sample"
                                      >
                                        <Trash2 size={11} />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STAGE 4: YOUR MESSAGES */}
                  {activeStep.id === 'messages' && (
                    <div className="rounded-3xl bg-white border border-borderWarm shadow-sm p-5 sm:p-6 space-y-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mutedInk">Step 4 · Your Messages</p>
                        <h2 className="font-serif text-2xl font-medium text-charcoal mt-1">
                          Write your story
                        </h2>
                      </div>

                      {messageGroups.length > 1 && (
                        <div className="flex flex-wrap gap-1.5 pb-2 border-b border-borderWarm">
                          {messageGroups.map((g, idx) => (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => {
                                setActiveMsgGroup(idx);
                                scrollPreviewToSection(g.fields.map((x) => `${x.key} ${x.label}`).join(' '), g.label);
                              }}
                              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition ${
                                idx === activeMsgGroup
                                  ? 'bg-charcoal text-white'
                                  : 'bg-canvas border border-borderWarm text-mutedInk hover:text-charcoal'
                              }`}
                            >
                              {g.label}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="space-y-4">
                        {(messageGroups[activeMsgGroup]?.fields || messageFields).map((f) => {
                          const st = templateContent?._styles?.[f.key] || {};
                          return (
                            <div key={f.key} className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-charcoal">{f.label}</span>
                                {onChangeTextStyle && (
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => onChangeTextStyle(f.key, { bold: !st.bold })}
                                      className={`w-6 h-6 rounded text-[10px] font-bold border ${
                                        st.bold ? 'bg-charcoal text-white border-charcoal' : 'bg-white border-borderWarm text-charcoal'
                                      }`}
                                      title="Bold"
                                    >
                                      B
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onChangeTextStyle(f.key, { italic: !st.italic })}
                                      className={`w-6 h-6 rounded text-[10px] italic border ${
                                        st.italic ? 'bg-charcoal text-white border-charcoal' : 'bg-white border-borderWarm text-charcoal'
                                      }`}
                                      title="Italic"
                                    >
                                      I
                                    </button>
                                    <input
                                      type="color"
                                      value={st.color || '#25221F'}
                                      onChange={(e) => onChangeTextStyle(f.key, { color: e.target.value })}
                                      className="w-6 h-6 rounded border border-borderWarm p-0 bg-transparent cursor-pointer"
                                      title="Text color"
                                    />
                                  </div>
                                )}
                              </div>
                              {f.type === 'textarea' ? (
                                <textarea
                                  rows={3}
                                  value={getFieldValue(f.key)}
                                  maxLength={f.maxLength || 1000}
                                  onFocus={() => scrollPreviewToSection(`${f.key} ${f.label}`, f.label)}
                                  onChange={(e) => onChangeField?.(f.key, e.target.value)}
                                  placeholder={f.placeholder || `Write ${f.label.toLowerCase()}...`}
                                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderWarm bg-canvas text-sm text-charcoal leading-relaxed focus:outline-none focus:border-charcoal focus:bg-white transition"
                                />
                              ) : (
                                <input
                                  type="text"
                                  value={getFieldValue(f.key)}
                                  maxLength={f.maxLength || 180}
                                  onFocus={() => scrollPreviewToSection(`${f.key} ${f.label}`, f.label)}
                                  onChange={(e) => onChangeField?.(f.key, e.target.value)}
                                  placeholder={f.placeholder || `Enter ${f.label.toLowerCase()}...`}
                                  className="w-full px-3.5 py-2 rounded-xl border border-borderWarm bg-canvas text-sm text-charcoal focus:outline-none focus:border-charcoal focus:bg-white transition"
                                />
                              )}
                            </div>
                          );
                        })}
                        {messageFields.length === 0 && (
                          <p className="text-sm text-mutedInk">All core messages are ready! You can also edit directly on the canvas.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* STAGE 5: MUSIC & STYLE */}
                  {activeStep.id === 'music' && (
                    <div className="rounded-3xl bg-white border border-borderWarm shadow-sm p-5 sm:p-6 space-y-6">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mutedInk">Step 5 · Music &amp; Style</p>
                        <h2 className="font-serif text-2xl font-medium text-charcoal mt-1">
                          Set the mood of your gift
                        </h2>
                      </div>

                      {allowMusic && onChangeMusicSelection && (
                        <div className="space-y-2.5">
                          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">Background Soundtrack</h3>
                          <MusicSelector value={musicSelection} onChange={onChangeMusicSelection} surpriseId={surpriseId} />
                        </div>
                      )}

                      <div className="space-y-2.5">
                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">Safe Background Style</h3>
                        <div className="grid grid-cols-2 gap-2.5">
                          {BG_PRESETS.map((preset) => {
                            const active =
                              (currentBg.color || '') === preset.color &&
                              (currentBg.gradient || '') === preset.gradient;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => onUpdateBackground?.({ color: preset.color, gradient: preset.gradient, imageUrl: '' })}
                                className={`rounded-2xl p-2 border text-left transition ${
                                  active ? 'border-stitchAccent ring-2 ring-stitchAccent/35' : 'border-borderWarm hover:border-charcoal'
                                }`}
                              >
                                <div
                                  className="h-10 w-full rounded-xl border border-borderWarm mb-1.5"
                                  style={{ background: preset.gradient || preset.color || 'linear-gradient(135deg,#FAF8F5,#EAE6E1)' }}
                                />
                                <p className="text-[11px] font-semibold text-charcoal truncate">{preset.label}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STAGE 6: ANIMATIONS */}
                  {activeStep.id === 'animations' && (
                    <div className="rounded-3xl bg-white border border-borderWarm shadow-sm p-5 sm:p-6 space-y-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mutedInk">Step 6 · Animations</p>
                          <h2 className="font-serif text-2xl font-medium text-charcoal mt-1">
                            Choose how your story unfolds
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateAnimations?.({});
                            setPreviewKey((k) => k + 1);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-borderWarm text-[11px] font-semibold text-mutedInk hover:text-charcoal"
                        >
                          <RotateCcw size={11} /> Reset
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {ANIMATION_PRESETS.map((preset) => {
                          const active =
                            currentAnim.textPreset === preset.patch.textPreset &&
                            currentAnim.photoPreset === preset.patch.photoPreset;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => {
                                onUpdateAnimations?.(preset.patch);
                                setPreviewKey((k) => k + 1);
                                scrollPreviewToSection('hero', `${preset.label} Preview`);
                              }}
                              className={`w-full p-4 rounded-2xl border text-left transition space-y-1 ${
                                active
                                  ? 'bg-stitchSecondary/60 border-stitchAccent ring-2 ring-stitchAccent/30'
                                  : 'bg-canvas border-borderWarm hover:border-charcoal'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-charcoal">{preset.label}</span>
                                {active && <Check size={15} className="text-charcoal" />}
                              </div>
                              <p className="text-xs text-mutedInk">{preset.desc}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STAGE 8: PUBLISH YOUR GIFT (Live template stays visible on right!) */}
                  {activeStep.id === 'publish' && (
                    <div className="rounded-3xl bg-white border border-borderWarm shadow-sm p-6 sm:p-7 text-center space-y-5">
                      <div className="w-14 h-14 mx-auto rounded-full bg-stitchSecondary/70 text-charcoal flex items-center justify-center">
                        <Rocket size={24} />
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal">Ready to Launch</p>
                        <h2 className="font-serif text-3xl font-semibold text-charcoal">Publish Your Gift</h2>
                        <p className="text-xs text-mutedInk">
                          Your exact customized gift is live on the right. Continue to checkout to share it.
                        </p>
                      </div>

                      <div className="rounded-2xl bg-canvas border border-borderWarm p-4 text-left space-y-2 text-xs sm:text-sm">
                        <div className="flex justify-between gap-2">
                          <span className="text-mutedInk">Template</span>
                          <span className="font-semibold text-charcoal truncate">{template?.name || 'Keepsake Gift'}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-mutedInk">For</span>
                          <span className="font-semibold text-charcoal truncate">{receiverName || templateContent.recipientName || 'Someone Special'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-mutedInk">Custom Photos</span>
                          <span className="font-semibold text-charcoal">{uploadedCount} / {photoSlotList.length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-mutedInk">Status</span>
                          <span className="font-semibold text-emerald-700">{autosaveStatus || 'Ready'}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-borderWarm">
                          <span className="font-semibold text-charcoal">Price</span>
                          <span className="font-serif text-lg font-semibold text-charcoal">{formatInr(pricePaise)}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={onProceedToPublish}
                        className="w-full py-3.5 rounded-full bg-stitchAccent text-charcoal text-sm font-semibold hover:opacity-90 transition shadow-md inline-flex items-center justify-center gap-2"
                      >
                        <Check size={16} />
                        <span>Continue to Checkout &amp; Publish</span>
                      </button>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* RIGHT 60%: Always-Visible Independently Scrollable Live Template Preview */}
            <div className={`w-full lg:w-[60%] min-w-0 lg:h-full flex flex-col ${mobileTab === 'edit' ? 'hidden lg:flex' : 'flex'}`}>
              <div className="flex-1 min-h-0 flex flex-col rounded-3xl bg-white border border-borderWarm shadow-sm overflow-hidden">
                <div className="shrink-0 px-4 py-2.5 border-b border-borderWarm bg-canvas/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoal shrink-0">
                      Live Preview
                    </span>
                    <span className="hidden sm:inline-block truncate text-[10px] font-medium px-2 py-0.5 rounded-full bg-stitchSecondary text-charcoal">
                      {focusedSectionLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="hidden sm:inline-flex rounded-full border border-borderWarm bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDevice('desktop')}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition ${
                          previewDevice === 'desktop' ? 'bg-charcoal text-white' : 'text-mutedInk'
                        }`}
                      >
                        <Monitor size={12} /> Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewDevice('mobile')}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition ${
                          previewDevice === 'mobile' ? 'bg-charcoal text-white' : 'text-mutedInk'
                        }`}
                      >
                        <Smartphone size={12} /> Mobile
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewKey((k) => k + 1)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-borderWarm bg-white text-[11px] font-semibold text-charcoal hover:border-charcoal"
                      title="Replay animations"
                    >
                      <RotateCcw size={11} />
                    </button>
                  </div>
                </div>

                <div
                  ref={previewScrollRef}
                  className="flex-1 min-h-[500px] overflow-y-auto overflow-x-hidden bg-canvas p-2 flex justify-center"
                >
                  {previewDevice === 'mobile' ? (
                    <div className="py-1">
                      <MobilePreviewFrame ref={mobileIframeRef} width={390} height={680}>
                        <SurpriseRenderer key={previewKey} surprise={liveSurpriseObj} isPreview={true} />
                      </MobilePreviewFrame>
                    </div>
                  ) : (
                    <div className="w-full h-fit rounded-2xl overflow-hidden bg-white shadow-sm">
                      <SurpriseRenderer key={previewKey} surprise={liveSurpriseObj} isPreview={true} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
            >
              {/* STAGE 7: FULL-WIDTH FINAL PREVIEW (Clean full template, zero editing controls) */}
            {activeStep.id === 'preview' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white border border-borderWarm shadow-sm px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-charcoal">Final Gift Preview</p>
                    <p className="text-[11px] text-mutedInk">Exact view your recipient will experience — zero editing chrome.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="inline-flex rounded-full border border-borderWarm bg-canvas p-0.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDevice('desktop')}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition ${
                          previewDevice === 'desktop' ? 'bg-charcoal text-white' : 'text-mutedInk'
                        }`}
                      >
                        <Monitor size={13} /> Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewDevice('mobile')}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition ${
                          previewDevice === 'mobile' ? 'bg-charcoal text-white' : 'text-mutedInk'
                        }`}
                      >
                        <Smartphone size={13} /> Mobile
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewKey((k) => k + 1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-borderWarm text-xs font-semibold text-charcoal hover:border-charcoal"
                    >
                      <RotateCcw size={12} /> Replay
                    </button>
                  </div>
                </div>

                {previewDevice === 'mobile' ? (
                  <div className="py-2 flex justify-center">
                    <MobilePreviewFrame width={390} height={740}>
                      <SurpriseRenderer key={previewKey} surprise={liveSurpriseObj} isPreview={true} />
                    </MobilePreviewFrame>
                  </div>
                ) : (
                  <div className="rounded-3xl overflow-hidden border border-borderWarm shadow-md bg-white">
                    <SurpriseRenderer key={previewKey} surprise={liveSurpriseObj} isPreview={true} />
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        )}
      </div>

      {/* Persistent Bottom Navigation Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-borderWarm px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => goTo(stepIdx - 1)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-borderWarm bg-white text-xs sm:text-sm font-semibold text-charcoal hover:border-charcoal disabled:opacity-40 transition"
          >
            <ChevronLeft size={15} />
            <span>Back</span>
          </button>

          <span className="hidden sm:inline text-xs text-mutedInk font-medium">
            {activeStep.label} · {stepIdx + 1} / {steps.length}
          </span>

          <button
            type="button"
            onClick={handleContinue}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-stitchAccent text-charcoal text-xs sm:text-sm font-semibold hover:opacity-90 transition shadow-sm"
          >
            <span>
              {activeStep.id === 'welcome'
                ? 'Start Customizing'
                : activeStep.id === 'publish'
                ? 'Publish Gift'
                : 'Continue'}
            </span>
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
