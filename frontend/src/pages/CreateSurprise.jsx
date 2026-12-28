import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  User,
  Image as ImageIcon,
  Music,
  MessageSquareHeart,
  Sparkles,
  CheckCircle2,
  Smartphone,
  Monitor,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  CreditCard,
  Copy,
  Check,
  ExternalLink,
  Upload,
  Lock,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Share2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Undo2,
  Redo2,
} from 'lucide-react';
import {
  GLOBAL_PLANS,
  mergeGlobalPlans,
  normalizePlanId,
  getPlanById,
  getPlanFeatureBreakdown,
  getTemplatePlanAvailability,
  formatInr,
} from '../lib/pricing';
import { GlobalPricingCards } from '../components/pricing/GlobalPricingSection';
import Navbar from '../components/Navbar';
import SurpriseRenderer from '../components/SurpriseRenderer';
import TemplateFieldEditor from '../components/studio/TemplateFieldEditor';
import CongratulationsStudioWizard from '../components/studio/CongratulationsStudioWizard';
import MusicSelector from '../components/studio/MusicSelector';
import StudioAuthModal from '../components/studio/StudioAuthModal';
import MiniLivePreview from '../components/studio/MiniLivePreview';
import PhotoCropModal from '../components/studio/PhotoCropModal';
import PhotoUploadManager from '../components/studio/PhotoUploadManager';
import ContextualEditPanel from '../components/studio/ContextualEditPanel';
import MobilePreviewFrame from '../components/studio/MobilePreviewFrame';
import EditorOnboardingTour from '../components/studio/EditorOnboardingTour';
import GuidedCustomizationWizard from '../components/studio/GuidedCustomizationWizard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/apiClient';
import { uploadSurprisePhoto } from '../lib/supabaseClient';
import { optimizeImageFile, validateImageFile } from '../lib/imageOptimizer';
import { getSlotSpecForTemplate } from '../lib/templatePhotoSlots';
import { AESTHETIC_LAYOUT_CATEGORIES, LAYOUT_CATEGORY_MAP, getArrangementsForLayout } from '../lib/aestheticTemplates';
import { resolveTemplate } from '../engine/templateRegistry';
import {
  EMPTY_MUSIC_SELECTION,
  normalizeMusicSelection,
  resolveMusicSelection,
} from '../lib/musicLibrary';

const STEPS = [
  { id: 1, title: 'Basic Info', icon: User },
  { id: 2, title: 'Photos', icon: ImageIcon },
  { id: 3, title: 'Music', icon: Music },
  { id: 4, title: 'Messages', icon: MessageSquareHeart },
  { id: 5, title: 'Interactive', icon: Sparkles },
  { id: 6, title: 'Preview & Pay', icon: CheckCircle2 },
];

const THEMES = [
  { id: 'romantic', name: 'Romantic' },
  { id: 'minimal', name: 'Minimal' },
  { id: 'elegant', name: 'Elegant' },
  { id: 'dreamy', name: 'Dreamy' },
  { id: 'playful', name: 'Playful' },
  { id: 'celebration', name: 'Celebration' },
];

const OCCASION_PROMPTS = {
  birthday: {
    headingLabel: 'Birthday Greeting Headline',
    messageLabel: 'Birthday Wish & Celebration Note',
    memoryLabel: 'Favorite Birthday Memory Together',
    specialLabel: 'Why They Deserve the Best Year Ahead',
  },
  apology: {
    headingLabel: 'Sincere Opening Headline',
    messageLabel: 'Heartfelt Apology Letter',
    memoryLabel: 'What I Value Most About Us',
    specialLabel: 'My Promise Moving Forward',
  },
  'marriage-proposal': {
    headingLabel: 'Proposal Story Headline',
    messageLabel: 'Our Love Story So Far',
    memoryLabel: 'The Moment I Knew It Was You',
    specialLabel: 'Why I Want Forever With You',
  },
  anniversary: {
    headingLabel: 'Anniversary Milestone Headline',
    messageLabel: 'Celebrating Another Year Together',
    memoryLabel: 'Favorite Chapter From This Year',
    specialLabel: 'What I Adore Most About You',
  },
  default: {
    headingLabel: 'Main Surprise Heading',
    messageLabel: 'Personal Message',
    memoryLabel: 'Favorite Shared Memory',
    specialLabel: 'Why This Person Is Special',
  },
};

const getFriendlyApiError = (err, fallback) => {
  const msg = String(err?.message || '').trim();
  const lower = msg.toLowerCase();
  if (!msg || lower.includes('stack') || lower.includes('syntaxerror') || lower.includes('unexpected token')) {
    return fallback;
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('network error')) {
    return 'Connection interrupted. Check your internet connection and try again.';
  }
  if (lower.includes('401') || lower.includes('unauthorized') || lower.includes('not authenticated')) {
    return 'Your session has expired. Please sign in again to continue.';
  }
  if (lower.includes('403') || lower.includes('forbidden')) {
    return "You don't have permission to perform this action. Please sign in and try again.";
  }
  // Keep concise user-safe server validation messages, avoid huge raw dumps
  return msg.length > 180 ? fallback : msg;
};

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

const POST_PAYMENT_STORAGE_KEY = 'keepsake_post_payment_state';

const CreateSurprise = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const draftParam = searchParams.get('draft');
  const stageParam = searchParams.get('stage');

  const [step, setStep] = useState(1);
  const [mobilePane, setMobilePane] = useState('editor'); // editor | preview
  const [previewDevice, setPreviewDevice] = useState('desktop'); // desktop | mobile
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);
  const [previewShowIntro, setPreviewShowIntro] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = (e) => setIsCompactViewport(e.matches);
    setIsCompactViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Scroll & focus restoration refs for seamless mobile Quick Preview round-trip
  const savedScrollYRef = useRef(0);
  const lastFocusedElRef = useRef(null);
  const previewCloseBtnRef = useRef(null);
  const quickPreviewBtnRef = useRef(null);

  const [occasions, setOccasions] = useState([]);
  const [plans, setPlans] = useState(GLOBAL_PLANS);

  // Core Surprise State
  const [surpriseId, setSurpriseId] = useState(editId || draftParam || null);
  const [publishedSlug, setPublishedSlug] = useState(null);
  const [isPaid, setIsPaid] = useState(false);
  const [verifiedPayment, setVerifiedPayment] = useState(null);
  const [publishingNow, setPublishingNow] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [editUsage, setEditUsage] = useState({ editCount: 0, maxEdits: null, remainingEdits: null });

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3000);
  }, []);

  const [senderName, setSenderName] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [occasionSlug, setOccasionSlug] = useState(searchParams.get('occasion') || 'birthday');
  const [occasionId, setOccasionId] = useState('');
  const [occasionDate, setOccasionDate] = useState('');
  const [mainHeading, setMainHeading] = useState('A Special Surprise For You');
  const [personalMessage, setPersonalMessage] = useState('Thank you for bringing so much warmth and joy into my life.');
  const [favoriteMemory, setFavoriteMemory] = useState('Every laugh and quiet moment we have shared together.');
  const [whySpecial, setWhySpecial] = useState('Your kindness, your smile, and the way you make every day brighter.');
  const [personalLetter, setPersonalLetter] = useState('No matter where life takes us, I hope you always remember how deeply appreciated you are.');

  const [templateId, setTemplateId] = useState(null);
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [templateContent, setTemplateContent] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [uploadProgress, setUploadProgress] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(normalizePlanId(searchParams.get('tier') || searchParams.get('plan') || 'basic'));
  const [themeId, setThemeId] = useState('romantic');
  const [layoutType, setLayoutType] = useState('');
  const [layoutArrangement, setLayoutArrangement] = useState('default');
  const [includeStoryText, setIncludeStoryText] = useState(true);
  const [draggedPhotoIdx, setDraggedPhotoIdx] = useState(null);
  const [typographyStyle, setTypographyStyle] = useState('serif');
  const [password, setPassword] = useState('');
  const [passwordHint, setPasswordHint] = useState('');
  const [hasExistingPassword, setHasExistingPassword] = useState(false);
  const [removeExistingPassword, setRemoveExistingPassword] = useState(false);
  const [customSlug, setCustomSlug] = useState('');

  // Media & Music (centralized stable storage reference)
  const [photos, setPhotos] = useState([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [failedPhotoFiles, setFailedPhotoFiles] = useState([]);
  const [uploadQueue, setUploadQueue] = useState([]);
  const [cropQueue, setCropQueue] = useState([]);
  const [framedPendingItems, setFramedPendingItems] = useState([]);
  const [editingPhotoIdx, setEditingPhotoIdx] = useState(null);
  const [studioMode, setStudioMode] = useState('guided'); // 'guided' | 'visual' | 'form'
  const [selectedElement, setSelectedElement] = useState(null);
  const [canvasZoom, setCanvasZoom] = useState(1);
  const [tourForceOpen, setTourForceOpen] = useState(false);
  const [canvasSections, setCanvasSections] = useState([]);
  const visualCanvasRef = useRef(null);
  const [musicSelection, setMusicSelection] = useState({ ...EMPTY_MUSIC_SELECTION });

  // Discover sections inside the live canvas dynamically (works for all templates)
  useEffect(() => {
    if (studioMode !== 'visual') return undefined;
    const scan = () => {
      const root = visualCanvasRef.current;
      if (!root) return;
      const found = Array.from(root.querySelectorAll('section[id]'))
        .map((el) => {
          const rawId = el.id || '';
          if (!rawId) return null;
          const heading = el.querySelector('h1, h2');
          const cleanLabel = (heading?.innerText || rawId.replace(/^(ols-|ks-)/, '').replace(/[-_]+/g, ' '))
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 34);
          return { id: rawId, label: cleanLabel || rawId };
        })
        .filter(Boolean);
      setCanvasSections(found);
    };
    const t = setTimeout(scan, 350);
    return () => clearTimeout(t);
  }, [studioMode, activeTemplate?.slug, previewDevice]);

  const handleJumpToSection = useCallback((sectionId) => {
    const root = visualCanvasRef.current;
    const el = root?.querySelector(`#${CSS.escape(sectionId)}`) || document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const giftCompletionPercent = useMemo(() => {
    let score = 0;
    if (senderName?.trim() || receiverName?.trim()) score += 25;
    const uploadedCount = photos.filter((p) => p && (typeof p === 'string' ? p : p.url || p.src)).length;
    if (uploadedCount > 0) score += 25;
    const customMsg = Object.keys(templateContent || {}).some((k) => !k.startsWith('_') && String(templateContent[k] || '').trim().length > 0);
    if (customMsg || (personalMessage && personalMessage.length > 10)) score += 25;
    if (musicSelection?.url || musicSelection?.trackId) score += 25;
    return Math.min(100, score);
  }, [senderName, receiverName, photos, templateContent, personalMessage, musicSelection]);

  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const pushHistorySnapshot = useCallback(() => {
    setUndoStack((prev) => [
      ...prev.slice(-29),
      { templateContent, photos, senderName, receiverName, mainHeading },
    ]);
    setRedoStack([]);
  }, [templateContent, photos, senderName, receiverName, mainHeading]);

  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((rPrev) => [
        ...rPrev.slice(-29),
        { templateContent, photos, senderName, receiverName, mainHeading },
      ]);
      setTemplateContent(last.templateContent || {});
      setPhotos(Array.isArray(last.photos) ? last.photos : []);
      setSenderName(last.senderName || '');
      setReceiverName(last.receiverName || '');
      setMainHeading(last.mainHeading || '');
      return prev.slice(0, -1);
    });
  }, [templateContent, photos, senderName, receiverName, mainHeading]);

  const handleRedo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[prev.length - 1];
      setUndoStack((uPrev) => [
        ...uPrev.slice(-29),
        { templateContent, photos, senderName, receiverName, mainHeading },
      ]);
      setTemplateContent(next.templateContent || {});
      setPhotos(Array.isArray(next.photos) ? next.photos : []);
      setSenderName(next.senderName || '');
      setReceiverName(next.receiverName || '');
      setMainHeading(next.mainHeading || '');
      return prev.slice(0, -1);
    });
  }, [templateContent, photos, senderName, receiverName, mainHeading]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (undoStack.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      } else if (
        (e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))
      ) {
        if (redoStack.length > 0) {
          e.preventDefault();
          handleRedo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undoStack.length, redoStack.length, handleUndo, handleRedo]);

  const handleChangeTextStyle = (fieldKey, stylePatch) => {
    pushHistorySnapshot();
    setTemplateContent((prev) => {
      const currentStyles = prev?._styles || {};
      return {
        ...prev,
        _styles: {
          ...currentStyles,
          [fieldKey]: {
            ...(currentStyles[fieldKey] || {}),
            ...stylePatch,
          },
        },
      };
    });
  };

  const handleResetTextStyle = (fieldKey) => {
    pushHistorySnapshot();
    setTemplateContent((prev) => {
      const currentStyles = { ...(prev?._styles || {}) };
      delete currentStyles[fieldKey];
      return { ...prev, _styles: currentStyles };
    });
  };

  const handleUpdatePhotoCrop = (idx, cropPatch) => {
    pushHistorySnapshot();
    setPhotos((prev) =>
      prev.map((p, i) =>
        i === idx
          ? {
              ...p,
              crop: {
                ...(p?.crop || {}),
                ...cropPatch,
              },
            }
          : p
      )
    );
  };

  const handleUpdateBackground = (bgPatch) => {
    pushHistorySnapshot();
    setTemplateContent((prev) => ({
      ...prev,
      _background: {
        ...(prev?._background || {}),
        ...bgPatch,
      },
    }));
  };

  const handleUploadBackgroundImage = async (file) => {
    if (!file || uploadingPhoto) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      setErrorMsg(check.error);
      return;
    }
    setUploadingPhoto(true);
    setErrorMsg('');
    try {
      const optimized = await optimizeImageFile(file);
      const uploaded = await uploadSurprisePhoto(optimized.file, file.name || 'background.jpg', {
        surpriseId: surpriseId || null,
        userId: user?.id || null,
      });
      const url = typeof uploaded === 'string' ? uploaded : uploaded?.url;
      if (!url) throw new Error('Could not upload background image.');
      handleUpdateBackground({ color: '', gradient: '', imageUrl: url });
      showToast('Background image updated.');
    } catch (err) {
      setErrorMsg(getFriendlyApiError(err, 'Could not upload background image. Please try again.'));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleUpdateDecorations = (decPatch) => {
    pushHistorySnapshot();
    setTemplateContent((prev) => ({
      ...prev,
      _decorations: decPatch,
    }));
  };

  const handleUpdateAnimations = (animPatch) => {
    pushHistorySnapshot();
    setTemplateContent((prev) => ({
      ...prev,
      _animations: animPatch,
    }));
  };

  const handleResetTemplate = () => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm('Reset this template back to its original default design and text?')
    ) {
      return;
    }
    pushHistorySnapshot();
    const demo =
      activeTemplate?.layout_configuration?.demo ||
      resolveTemplate(activeTemplate?.slug || layoutType, activeTemplate)?.defaultContent ||
      {};
    setTemplateContent({ ...demo, senderName: '', recipientName: '', partner1Name: '', partner2Name: '' });
    setSenderName('');
    setReceiverName('');
    setMainHeading(demo.heading || '');
    setPhotos([]);
    setSelectedElement(null);
    showToast('Template reset to original defaults.');
  };
  const musicEnabled = Boolean(musicSelection.enabled);
  const musicTrackId = musicSelection.trackId || '';

  // Interactive Elements
  const [enableGiftBox, setEnableGiftBox] = useState(true);
  const [giftText, setGiftText] = useState('A special dinner & unforgettable evening is waiting for you!');
  const [enableReasons, setEnableReasons] = useState(true);
  const [reasonsList, setReasonsList] = useState(['Your infectious smile', 'Your endless kindness', 'Every memory we share']);
  const [enableQuestion, setEnableQuestion] = useState(true);
  const [questionPrompt, setQuestionPrompt] = useState('Did this put a smile on your face?');
  const [enableCountdown, setEnableCountdown] = useState(false);
  const [enableTimeline, setEnableTimeline] = useState(false);
  const [timelineItems, setTimelineItems] = useState([
    { date: 'Chapter 1', text: 'The day everything started.' },
    { date: 'Today', text: 'Celebrating you in a special way.' },
  ]);

  // Checkout & Status
  const { user } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingAuthAction, setPendingAuthAction] = useState(null); // 'save' | 'publish' | null
  const localDraftKey = `keepsake_studio_draft_${searchParams.get('template') || searchParams.get('occasion') || 'custom'}`;

  // Monotonic sequence ID to prevent stale autosave responses from overwriting newer state
  const saveRequestSeqRef = useRef(0);

  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState('');
  const [draftStatus, setDraftStatus] = useState('idle'); // idle | saving | saved | error
  const [draftError, setDraftError] = useState('');

  // Warn before accidentally closing tab while a save is in progress
  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (draftStatus === 'saving') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [draftStatus]);
  const [paying, setPaying] = useState(false);
  const [publishStage, setPublishStage] = useState(''); // '' | saving | initiating | verifying | publishing
  const [publishError, setPublishError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // Load Catalog + Optional ?edit=<id>
  useEffect(() => {
    Promise.all([
      apiRequest('/api/occasions').catch(() => ({ occasions: [] })),
      apiRequest('/api/plans').catch(() => ({ plans: [] })),
    ]).then(([occRes, planRes]) => {
      const occList = occRes.occasions || [];
      setOccasions(occList);
      setPlans(mergeGlobalPlans(planRes.plans || []));
      const matched = occList.find((o) => o.slug === occasionSlug) || occList[0];
      if (matched && !editId) setOccasionId(matched.id);
    });

    // Restore universal local studio draft for guests / refreshes (when not editing an existing DB draft)
    if (!editId && !searchParams.get('template')) {
      try {
        const rawLocal = localStorage.getItem(localDraftKey);
        if (rawLocal) {
          const d = JSON.parse(rawLocal);
          if (d.senderName) setSenderName(d.senderName);
          if (d.receiverName) setReceiverName(d.receiverName);
          if (d.mainHeading) setMainHeading(d.mainHeading);
          if (d.personalMessage) setPersonalMessage(d.personalMessage);
          if (d.favoriteMemory) setFavoriteMemory(d.favoriteMemory);
          if (d.whySpecial) setWhySpecial(d.whySpecial);
          if (d.personalLetter) setPersonalLetter(d.personalLetter);
          if (Array.isArray(d.photos)) setPhotos(d.photos);
          if (d.themeId) setThemeId(d.themeId);
          if (d.layoutType) setLayoutType(d.layoutType);
          if (d.layoutArrangement) setLayoutArrangement(d.layoutArrangement);
          if (d.selectedPlan) setSelectedPlan(normalizePlanId(d.selectedPlan));
          if (d.musicSelection || d.musicEnabled !== undefined || d.musicTrackId || d.musicStoragePath) {
            setMusicSelection(normalizeMusicSelection(d.musicSelection || d));
          }
          if (d.occasionDate) setOccasionDate(d.occasionDate);
          if (d.templateContent) setTemplateContent(d.templateContent);
          setAutosaveStatus('Restored local draft');
        }
      } catch {
        // Ignore corrupt local draft
      }
    }

    const tplParam = searchParams.get('template');
    if (tplParam && !editId) {
      const applyTemplate = (tpl, occ = null) => {
        if (!tpl) return;
        const resolved = resolveTemplate(tpl.slug || tplParam, tpl);
        setActiveTemplate(tpl);
        setTemplateId(tpl.id || resolved?.id || null);
        if (tpl.theme) setThemeId(tpl.theme);
        const nextLayout = tpl.layout_configuration?.layout || resolved?.componentId || tpl.slug || tplParam;
        if (nextLayout) {
          setLayoutType(nextLayout);
          if (LAYOUT_CATEGORY_MAP[nextLayout]?.imageFirst || resolved?.layoutConfiguration?.imageFirst) {
            setIncludeStoryText(false);
          }
        }
        // Keep existing explicit plan choice or normalize template tier hint
        if (!searchParams.get('plan') && !searchParams.get('tier') && tpl.tier) {
          setSelectedPlan(normalizePlanId(tpl.tier));
        }
        if (occ) {
          setOccasionId(occ.id);
          setOccasionSlug(occ.slug);
        } else if (resolved?.occasionSlug && resolved.occasionSlug !== 'general') {
          setOccasionSlug(resolved.occasionSlug);
        }
        // Restore local draft if any, otherwise seed from demo defaults
        const draftKey = `keepsake_draft_${tpl.slug || tplParam}`;
        const savedRaw = localStorage.getItem(draftKey);
        if (savedRaw) {
          try {
            const parsed = JSON.parse(savedRaw);
            if (parsed.senderName) setSenderName(parsed.senderName);
            if (parsed.recipientName) setReceiverName(parsed.recipientName);
            if (parsed.heading) setMainHeading(parsed.heading);
            if (parsed.birthdayDate || parsed.anniversaryDate || parsed.specialDate) {
              setOccasionDate(parsed.birthdayDate || parsed.anniversaryDate || parsed.specialDate);
            }
            if (Array.isArray(parsed.photos)) setPhotos(parsed.photos);
            if (parsed.musicSelection || parsed.musicUrl || parsed.musicTrackId || parsed.musicStoragePath) {
              setMusicSelection(normalizeMusicSelection(parsed.musicSelection || parsed));
            }
            setTemplateContent(parsed);
            return;
          } catch {
            // Ignore corrupt local draft
          }
        }
        const demo = tpl.layout_configuration?.demo || resolved?.defaultContent;
        if (demo) {
          setTemplateContent({ ...demo, senderName: '', recipientName: '', partner1Name: '', partner2Name: '' });
          if (demo.heading) setMainHeading(demo.heading);
          if (demo.birthdayDate || demo.anniversaryDate || demo.specialDate) {
            setOccasionDate(demo.birthdayDate || demo.anniversaryDate || demo.specialDate);
          }
        }
      };

      // Immediately hydrate from local templateRegistry so the exact selected design
      // ALWAYS renders in the studio even before/without the backend response.
      const localResolved = resolveTemplate(tplParam);
      if (localResolved?.raw) {
        applyTemplate(localResolved.raw);
      }

      apiRequest(`/api/templates/${encodeURIComponent(tplParam)}`)
        .then((res) => {
          if (res.template) {
            const mergedTpl = localResolved?.raw
              ? {
                  ...localResolved.raw,
                  ...res.template,
                  layout_configuration: res.template.layout_configuration?.layout
                    ? res.template.layout_configuration
                    : localResolved.raw.layout_configuration,
                  customization_options:
                    Array.isArray(res.template.customization_options?.fields) &&
                    res.template.customization_options.fields.length > 0
                      ? res.template.customization_options
                      : localResolved.raw.customization_options,
                }
              : res.template;
            applyTemplate(mergedTpl, res.occasion || null);
          }
        })
        .catch(() => {
          // Local templateRegistry hydration already applied when available.
        });
    }

    if (editId) {
      apiRequest(`/api/surprises/${encodeURIComponent(editId)}`, { auth: true })
        .then((res) => {
          const s = res.surprise;
          if (!s) return;
          setSurpriseId(s.id);
          setPublishedSlug(s.status === 'published' ? s.slug : null);
          setIsPaid(Boolean(s.isPaid));
          setEditUsage({
            editCount: Number(s.editCount || 0),
            maxEdits: typeof s.maxEdits === 'number' ? s.maxEdits : null,
            remainingEdits: typeof s.remainingEdits === 'number' ? s.remainingEdits : null,
          });
          setSenderName(s.senderName || '');
          setReceiverName(s.receiverName || '');
          setMainHeading(s.title || '');
          setPhotos(Array.isArray(s.photos) ? s.photos : []);
          if (s.occasionId) setOccasionId(s.occasionId);
          if (s.templateId) setTemplateId(s.templateId);
          if (s.planId) setSelectedPlan(normalizePlanId(s.planId));
          setHasExistingPassword(Boolean(s.hasPassword));
          setRemoveExistingPassword(false);
          setPasswordHint(s.passwordHint || '');
          const cfg = s.config || {};
          if (cfg.theme) setThemeId(cfg.theme);
          if (cfg.templateLayout || cfg.layout) setLayoutType(cfg.templateLayout || cfg.layout);
          if (cfg.layoutArrangement) setLayoutArrangement(cfg.layoutArrangement);
          if (cfg.typography) setTypographyStyle(cfg.typography);
          if (cfg.occasionDate) setOccasionDate(cfg.occasionDate);
          if (cfg.musicEnabled !== undefined || cfg.musicSource || cfg.musicTrackId || cfg.musicStoragePath) {
            setMusicSelection(normalizeMusicSelection(cfg));
          }
          if (cfg.content && typeof cfg.content === 'object') {
            setTemplateContent(cfg.content);
          }
          const tplKey = cfg.templateSlug || cfg.templateLayout || cfg.layout;
          const resolvedEditTpl = tplKey ? resolveTemplate(tplKey) : null;
          if (resolvedEditTpl) {
            setActiveTemplate(resolvedEditTpl.raw);
          }
          const secs = Array.isArray(cfg.sections) ? cfg.sections : [];
          const pm = secs.find((x) => x.type === 'personal_message');
          if (pm?.content) setPersonalMessage(pm.content);
          const lt = secs.find((x) => x.type === 'letter');
          if (lt?.content) setPersonalLetter(lt.content);
          const gf = secs.find((x) => x.type === 'gift_reveal');
          if (gf?.giftText) { setEnableGiftBox(true); setGiftText(gf.giftText); }
          const rs = secs.find((x) => x.type === 'reasons');
          if (rs?.items) { setEnableReasons(true); setReasonsList(rs.items); }
          const qs = secs.find((x) => x.type === 'question');
          if (qs?.question) { setEnableQuestion(true); setQuestionPrompt(qs.question); }
          const tl = secs.find((x) => x.type === 'timeline');
          if (tl?.items) { setEnableTimeline(true); setTimelineItems(tl.items); }
        })
        .catch((err) => setErrorMsg(err.message || 'Could not load draft'));
    } else {
      // Only resume post-payment state when explicitly returning to that draft/stage via URL.
      // Never hijack a brand-new template customization flow (/create?template=...) with an old published gift.
      let storedPostPay = null;
      try {
        const raw = localStorage.getItem(POST_PAYMENT_STORAGE_KEY);
        if (raw) storedPostPay = JSON.parse(raw);
      } catch {
        storedPostPay = null;
      }
      const isExplicitResume = Boolean(
        draftParam || stageParam === 'payment_success' || stageParam === 'live'
      );
      if (!isExplicitResume && searchParams.get('template')) {
        try {
          localStorage.removeItem(POST_PAYMENT_STORAGE_KEY);
        } catch {
          // ignore storage errors
        }
      }
      const resumeId = isExplicitResume ? (draftParam || storedPostPay?.surpriseId) : null;
      const shouldResumePostPay = Boolean(resumeId && isExplicitResume);
      if (shouldResumePostPay) {
        Promise.all([
          apiRequest(`/api/surprises/${encodeURIComponent(resumeId)}/payment-status`, { auth: true }),
          apiRequest(`/api/surprises/${encodeURIComponent(resumeId)}`, { auth: true }).catch(() => null),
        ])
          .then(([payStatus, surpriseRes]) => {
            if (!payStatus?.isPaid) return;
            const s = surpriseRes?.surprise;
            if (s) {
              setSurpriseId(s.id);
              setSenderName(s.senderName || '');
              setReceiverName(s.receiverName || '');
              setMainHeading(s.title || '');
              setPhotos(Array.isArray(s.photos) ? s.photos : []);
              if (s.occasionId) setOccasionId(s.occasionId);
              if (s.templateId) setTemplateId(s.templateId);
              if (s.planId) setSelectedPlan(normalizePlanId(s.planId));
              const cfg = s.config || {};
              if (cfg.occasion) setOccasionSlug(cfg.occasion);
              if (cfg.theme) setThemeId(cfg.theme);
              if (cfg.templateLayout || cfg.layout) setLayoutType(cfg.templateLayout || cfg.layout);
              if (cfg.layoutArrangement) setLayoutArrangement(cfg.layoutArrangement);
              if (cfg.typography) setTypographyStyle(cfg.typography);
              if (cfg.occasionDate) setOccasionDate(cfg.occasionDate);
              if (cfg.musicEnabled !== undefined || cfg.musicSource || cfg.musicTrackId || cfg.musicStoragePath) {
                setMusicSelection(normalizeMusicSelection(cfg));
              }
              if (cfg.content && typeof cfg.content === 'object') {
                setTemplateContent(cfg.content);
              }
              const tplKey = cfg.templateSlug || cfg.templateLayout || cfg.layout;
              const resolvedEditTpl = tplKey ? resolveTemplate(tplKey) : null;
              if (resolvedEditTpl) {
                setActiveTemplate(resolvedEditTpl.raw);
              }
              const secs = Array.isArray(cfg.sections) ? cfg.sections : [];
              const pm = secs.find((x) => x.type === 'personal_message');
              if (pm?.content) setPersonalMessage(pm.content);
              const lt = secs.find((x) => x.type === 'letter');
              if (lt?.content) setPersonalLetter(lt.content);
            }
            setIsPaid(true);
            setSurpriseId(payStatus.surpriseId);
            setVerifiedPayment({
              surpriseId: payStatus.surpriseId,
              transactionId: payStatus.transactionId || storedPostPay?.transactionId || 'VERIFIED',
              orderId: payStatus.orderId || storedPostPay?.orderId || '',
              amountPaise: payStatus.amountPaise ?? storedPostPay?.amountPaise ?? 0,
              currency: payStatus.currency || 'INR',
              planId: payStatus.planId || storedPostPay?.planId || 'basic',
              planName: payStatus.planName || storedPostPay?.planName || 'Plan',
              occasion: payStatus.occasion || storedPostPay?.occasion || 'surprise',
              templateName: payStatus.templateName || storedPostPay?.templateName || 'Custom Template',
            });
            if (payStatus.status === 'published' && payStatus.slug) {
              setPublishedSlug(payStatus.slug);
            } else {
              setPublishedSlug(null);
            }
          })
          .catch(() => {
            // If session/draft no longer accessible, ignore silently
          });
      }
    }
  }, [editId]);

  const templateAvailability = getTemplatePlanAvailability(activeTemplate?.raw || activeTemplate, plans);
  const currentPlan = getPlanById(plans, selectedPlan);
  const specialPricePaise =
    templateAvailability?.startingPricePaise > 9900
      ? templateAvailability.startingPricePaise
      : 0;
  const effectiveGrossPaise = Math.max(
    Number(currentPlan.price_paise || 0),
    Number(specialPricePaise || 0)
  );
  const isSignaturePrice = specialPricePaise > Number(currentPlan.price_paise || 0);
  const planBreakdown = getPlanFeatureBreakdown(currentPlan, activeTemplate);

  useEffect(() => {
    if (activeTemplate && !templateAvailability.availablePlans.includes(selectedPlan)) {
      setSelectedPlan(templateAvailability.minPlanId);
    }
  }, [activeTemplate?.slug, templateAvailability.minPlanId, selectedPlan]);

  const handleSelectPlan = (planId) => {
    const next = normalizePlanId(planId);
    if (!templateAvailability.availablePlans.includes(next)) return;
    setSelectedPlan(next);
    setCouponDiscount(0);
    setCouponMessage('');
  };

  const prompts = OCCASION_PROMPTS[occasionSlug] || OCCASION_PROMPTS.default;

  const activeLayoutKey = layoutType || activeTemplate?.layout_configuration?.layout || '';
  const isImageFirst = Boolean(
    activeTemplate?.layout_configuration?.imageFirst ?? LAYOUT_CATEGORY_MAP[activeLayoutKey]?.imageFirst
  );
  const hasAestheticGallery = Boolean(
    LAYOUT_CATEGORY_MAP[activeLayoutKey] || activeLayoutKey === 'polaroid-grid' || activeLayoutKey === 'cinematic-editorial'
  );

  const buildSections = () => {
    const list = [
      { id: 'sec-hero', type: 'hero', title: mainHeading || `For ${receiverName || 'You'}`, subtitle: personalMessage },
    ];
    if (isImageFirst && (photos.length > 0 || hasAestheticGallery)) {
      list.push({ id: 'sec-gallery', type: 'gallery', heading: '' });
    }
    if (!isImageFirst || includeStoryText) {
      if (favoriteMemory.trim()) {
        list.push({ id: 'sec-msg', type: 'personal_message', heading: 'Favorite Memory', content: favoriteMemory });
      }
      if (personalLetter.trim()) {
        list.push({ id: 'sec-letter', type: 'letter', heading: 'From My Heart', content: personalLetter });
      }
    }
    if (!isImageFirst && (photos.length > 0 || hasAestheticGallery)) {
      list.push({ id: 'sec-gallery', type: 'gallery', heading: 'Captured Moments' });
    }
    if (musicSelection.enabled) {
      const resolved = resolveMusicSelection({
        musicSource: musicSelection.source,
        musicTrackId: musicSelection.trackId,
        musicStoragePath: musicSelection.storagePath,
        musicFileName: musicSelection.fileName,
        musicEnabled: true,
      });
      if (resolved.enabled) {
        list.push({
          id: 'sec-music',
          type: 'music',
          trackTitle: resolved.title || 'Background Music',
          audioUrl: resolved.url || '',
        });
      }
    }
    if (enableTimeline) {
      list.push({ id: 'sec-timeline', type: 'timeline', heading: 'Our Journey', items: timelineItems });
    }
    if (enableReasons) {
      list.push({ id: 'sec-reasons', type: 'reasons', heading: 'Why You Are Special', items: reasonsList.filter(Boolean) });
    }
    if (enableCountdown && occasionDate) {
      list.push({ id: 'sec-countdown', type: 'countdown', heading: 'Counting Down', targetDate: occasionDate });
    }
    if (enableQuestion) {
      list.push({ id: 'sec-question', type: 'question', question: questionPrompt, yesText: 'Yes, always!', noText: 'Ask me again' });
    }
    if (enableGiftBox) {
      list.push({ id: 'sec-gift', type: 'gift_reveal', heading: 'Open Your Gift', giftText });
    }
    if ((!isImageFirst || includeStoryText) && whySpecial.trim()) {
      list.push({ id: 'sec-final', type: 'final_message', heading: 'Always Yours', content: whySpecial });
    }
    return list;
  };

  const resolvedActiveTemplate = resolveTemplate(activeTemplate?.slug || layoutType, activeTemplate);
  const templateFields =
    activeTemplate?.customization_options?.fields ||
    resolvedActiveTemplate?.editableFields ||
    [];
  const hasTemplateFields = Array.isArray(templateFields) && templateFields.length > 0;
  const maxTemplatePhotos =
    activeTemplate?.customization_options?.maxPhotos || currentPlan.max_photos || 12;

  const handleTemplateFieldChange = (key, value) => {
    pushHistorySnapshot();
    setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    if (key === 'senderName' || key === 'partner1Name') setSenderName(value);
    if (key === 'recipientName' || key === 'partner2Name' || key === 'parentsNames') setReceiverName(value);
    if (key === 'heading' || key === 'letterTitle' || key === 'mainQuestion' || key === 'achievementTitle') setMainHeading(value);
    if (key === 'birthdayDate' || key === 'anniversaryDate' || key === 'specialDate' || key === 'achievementDate') setOccasionDate(value);
    setTemplateContent((prev) => {
      const next = { ...prev, [key]: value };
      if (activeTemplate?.slug) {
        try {
          localStorage.setItem(
            `keepsake_draft_${activeTemplate.slug}`,
            JSON.stringify({ ...next, photos })
          );
        } catch {
          // Ignore storage quota errors
        }
      }
      return next;
    });
  };

  const validateBasicFields = () => {
    const errs = {};
    if (!senderName.trim()) {
      errs.senderName = 'Please enter your name before continuing.';
    } else if (senderName.trim().length > 80) {
      errs.senderName = 'Sender name must be 80 characters or fewer.';
    }
    if (!receiverName.trim()) {
      errs.receiverName = "Please enter the recipient's name before continuing.";
    } else if (receiverName.trim().length > 80) {
      errs.receiverName = 'Recipient name must be 80 characters or fewer.';
    }
    if (mainHeading.length > 140) {
      errs.mainHeading = 'Heading must be 140 characters or fewer.';
    }
    if (personalMessage.length > 1000) {
      errs.personalMessage = 'Message must be 1000 characters or fewer.';
    }
    setFieldErrors((prev) => ({
      ...prev,
      senderName: errs.senderName || '',
      receiverName: errs.receiverName || '',
      mainHeading: errs.mainHeading || '',
      personalMessage: errs.personalMessage || '',
    }));
    const firstKey = Object.keys(errs)[0];
    if (firstKey) {
      const targetEl = document.getElementById(`basic-${firstKey}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetEl.focus({ preventScroll: true });
      }
      return false;
    }
    return true;
  };

  const validateTemplateFields = () => {
    const errs = {};
    for (const f of templateFields) {
      const val =
        f.key === 'senderName'
          ? senderName
          : f.key === 'recipientName'
          ? receiverName
          : templateContent[f.key];
      if (f.maxLength && typeof val === 'string' && val.length > f.maxLength) {
        errs[f.key] = `Please shorten ${f.label.toLowerCase()} to ${f.maxLength} characters or fewer.`;
        continue;
      }
      if (!f.required) continue;
      if (Array.isArray(val)) {
        if (val.filter((x) => String(x || '').trim()).length === 0) {
          errs[f.key] = `Please add at least one item for ${f.label.toLowerCase()} before continuing.`;
        }
      } else if (!val || (typeof val === 'string' && !val.trim())) {
        if (f.key === 'recipientName') {
          errs[f.key] = "Please enter the recipient's name before continuing.";
        } else if (f.key === 'senderName') {
          errs[f.key] = 'Please enter your name before continuing.';
        } else {
          errs[f.key] = `Please enter ${f.label.toLowerCase()} before continuing.`;
        }
      }
    }
    setFieldErrors(errs);
    const firstKey = Object.keys(errs)[0];
    if (firstKey) {
      if (studioMode === 'visual' && step !== 6) {
        const meta = templateFields.find((f) => f.key === firstKey);
        if (meta && ['timeline', 'open-when-letters', 'reasons', 'list', 'music'].includes(meta.type)) {
          setSelectedElement({ type: 'section', key: firstKey, label: meta.label });
        } else if (meta?.type === 'photos') {
          setSelectedElement({ type: 'photos-manager', label: 'All Photos' });
        } else {
          setSelectedElement({
            type: 'text',
            key: firstKey,
            label: meta?.label || firstKey,
            multiline: meta?.type === 'textarea',
          });
        }
        setErrorMsg(errs[firstKey]);
        return false;
      }
      const targetEl = document.getElementById(`field-${firstKey}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetEl.focus({ preventScroll: true });
      }
    }
    return Object.keys(errs).length === 0;
  };

  const liveSurpriseObj = useMemo(() => ({
    id: surpriseId || 'preview',
    planId: selectedPlan,
    senderName: senderName || 'You',
    receiverName: receiverName || 'Someone Special',
    title: mainHeading,
    photos,
    config: {
      theme: themeId,
      typography: typographyStyle,
      occasionDate,
      musicEnabled: Boolean(musicSelection.enabled),
      musicSource: musicSelection.source || 'none',
      musicTrackId: musicSelection.source === 'builtin' ? musicSelection.trackId : '',
      musicStoragePath: musicSelection.storagePath || '',
      musicFileName: musicSelection.fileName || '',
      musicDurationSec: Number(musicSelection.durationSec || 0),
      musicUrl: '',
      templateSlug: activeTemplate?.slug || activeLayoutKey,
      templateName: activeTemplate?.name || mainHeading || 'Custom Template',
      templateLayout: activeLayoutKey,
      layout: activeLayoutKey,
      planId: selectedPlan,
      layoutArrangement,
      content: {
        ...templateContent,
        senderName: senderName || templateContent.senderName || '',
        recipientName: receiverName || templateContent.recipientName || '',
        photos,
      },
      sections: buildSections(),
    },
  }), [
    surpriseId,
    senderName,
    receiverName,
    mainHeading,
    photos,
    themeId,
    typographyStyle,
    occasionDate,
    musicSelection,
    activeTemplate,
    activeLayoutKey,
    layoutArrangement,
    templateContent,
    personalMessage,
    favoriteMemory,
    whySpecial,
    personalLetter,
    includeStoryText,
    enableTimeline,
    timelineItems,
    selectedPlan,
    enableReasons,
    reasonsList,
    enableCountdown,
    enableQuestion,
    questionPrompt,
    enableGiftBox,
    giftText,
  ]);

  // Debounced snapshot for compact mobile Mini Live Preview so typing stays responsive
  const [debouncedSurpriseObj, setDebouncedSurpriseObj] = useState(liveSurpriseObj);
  const [isPreviewUpdating, setIsPreviewUpdating] = useState(false);

  useEffect(() => {
    setIsPreviewUpdating(true);
    const timer = setTimeout(() => {
      setDebouncedSurpriseObj(liveSurpriseObj);
      setIsPreviewUpdating(false);
    }, 180);
    return () => clearTimeout(timer);
  }, [liveSurpriseObj]);

  // Scroll & focus restoration for Quick Preview modal and mobile tab switch
  const openQuickPreview = useCallback((showIntro = false) => {
    savedScrollYRef.current = window.scrollY || window.pageYOffset || 0;
    const active = document.activeElement;
    if (active && active !== document.body && typeof active.focus === 'function') {
      lastFocusedElRef.current = active;
    } else {
      lastFocusedElRef.current = quickPreviewBtnRef.current;
    }
    setPreviewShowIntro(Boolean(showIntro));
    setFullPreviewOpen(true);
  }, []);

  const closeQuickPreview = useCallback(() => {
    setFullPreviewOpen(false);
    setMobilePane('editor');
    const restoreY = savedScrollYRef.current;
    const restoreEl = lastFocusedElRef.current;
    requestAnimationFrame(() => {
      window.scrollTo({ top: restoreY, behavior: 'auto' });
      if (restoreEl && document.body.contains(restoreEl) && typeof restoreEl.focus === 'function') {
        restoreEl.focus({ preventScroll: true });
      }
    });
  }, []);

  const handleMobilePaneChange = useCallback((nextPane) => {
    if (nextPane === mobilePane) return;
    if (nextPane === 'preview') {
      savedScrollYRef.current = window.scrollY || window.pageYOffset || 0;
      const active = document.activeElement;
      if (active && active !== document.body && typeof active.focus === 'function') {
        lastFocusedElRef.current = active;
      }
      setMobilePane('preview');
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'auto' }));
    } else {
      setMobilePane('editor');
      const restoreY = savedScrollYRef.current;
      const restoreEl = lastFocusedElRef.current;
      requestAnimationFrame(() => {
        window.scrollTo({ top: restoreY, behavior: 'auto' });
        if (restoreEl && document.body.contains(restoreEl) && typeof restoreEl.focus === 'function') {
          restoreEl.focus({ preventScroll: true });
        }
      });
    }
  }, [mobilePane]);

  // Body scroll lock, Escape-to-close, and initial focus inside Quick Preview modal
  useEffect(() => {
    if (!fullPreviewOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeQuickPreview();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    requestAnimationFrame(() => {
      previewCloseBtnRef.current?.focus({ preventScroll: true });
    });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [fullPreviewOpen, closeQuickPreview]);

  const saveDraft = async (silent = false, bypassAuthCheck = false) => {
    // NEVER allow silent/automatic server PATCH requests to consume a paid gift's edit limit
    if (silent && isPaid) return null;
    if (saving && !silent) return null;
    const effectiveSender = senderName.trim() || String(templateContent?.senderName || '').trim();
    const effectiveReceiver =
      receiverName.trim() ||
      String(templateContent?.recipientName || templateContent?.parentsNames || '').trim();
    if (!effectiveSender || !effectiveReceiver) {
      if (!silent) {
        if (hasTemplateFields) {
          validateTemplateFields();
        } else {
          validateBasicFields();
        }
        setDraftStatus('error');
        setDraftError("Please enter both your name and the recipient's name before saving.");
      }
      return null;
    }
    if (!user && bypassAuthCheck !== true) {
      if (!silent) {
        setPendingAuthAction('save');
        setAuthModalOpen(true);
      }
      return null;
    }
    if (!silent) {
      setSaving(true);
      setDraftStatus('saving');
      setDraftError('');
    }
    setErrorMsg('');
    const requestSeq = ++saveRequestSeqRef.current;
    const payload = {
      senderName: effectiveSender,
      receiverName: effectiveReceiver,
      title: mainHeading.trim() || `${effectiveReceiver}'s Surprise`,
      occasion: occasionSlug || 'surprise',
      occasionId: occasionId || null,
      templateId: templateId || null,
      planId: selectedPlan,
      customSlug: customSlug.trim() || null,
      ...(removeExistingPassword
        ? { clearPassword: true, passwordHint: '' }
        : {
            ...(password.trim() ? { password: password.trim() } : {}),
            passwordHint: password.trim() || hasExistingPassword ? passwordHint.trim() : '',
          }),
      letter: [personalMessage, personalLetter].filter(Boolean),
      photos,
      config: liveSurpriseObj.config,
    };

    try {
      let res;
      if (surpriseId) {
        res = await apiRequest(`/api/surprises/${encodeURIComponent(surpriseId)}`, {
          method: 'PATCH',
          auth: true,
          body: payload,
        });
      } else {
        res = await apiRequest('/api/surprises', {
          method: 'POST',
          auth: true,
          body: payload,
        });
      }
      if (res?.surprise?.id) {
        // Ignore stale responses if a newer save request was already dispatched
        if (requestSeq !== saveRequestSeqRef.current) {
          return res.surprise.id;
        }
        setSurpriseId(res.surprise.id);
        if (typeof res.surprise.editCount === 'number' || typeof res.surprise.maxEdits === 'number') {
          setEditUsage({
            editCount: Number(res.surprise.editCount ?? editUsage.editCount),
            maxEdits: typeof res.surprise.maxEdits === 'number' ? res.surprise.maxEdits : editUsage.maxEdits,
            remainingEdits:
              typeof res.surprise.remainingEdits === 'number'
                ? res.surprise.remainingEdits
                : editUsage.remainingEdits,
          });
        }
        setDraftStatus('saved');
        setDraftError('');
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setAutosaveStatus(res.noChanges ? `No changes (${timeStr})` : `Saved at ${timeStr}`);
        if (!silent) {
          setStatusMsg(
            res.noChanges
              ? 'No changes detected — your edit limit was not consumed.'
              : 'Draft saved! You can return to it anytime from My Surprises.'
          );
        }
        return res.surprise.id;
      }
      throw new Error('Server did not return a saved draft.');
    } catch (err) {
      if (requestSeq !== saveRequestSeqRef.current) {
        return null;
      }
      const friendly = getFriendlyApiError(
        err,
        "Your draft couldn't be saved. Check your internet connection and try again."
      );
      setDraftStatus('error');
      setDraftError(friendly);
      if (!silent) {
        setErrorMsg('');
      }
    } finally {
      if (!silent) setSaving(false);
    }
    return null;
  };

  // Universal local draft autosave (preserves guest progress across refreshes)
  useEffect(() => {
    if (isPaid) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          localDraftKey,
          JSON.stringify({
            senderName,
            receiverName,
            mainHeading,
            personalMessage,
            favoriteMemory,
            whySpecial,
            personalLetter,
            photos,
            themeId,
            layoutType,
            layoutArrangement,
            selectedPlan,
            musicSelection,
            musicEnabled,
            musicTrackId,
            musicStoragePath: musicSelection.storagePath || '',
            occasionDate,
            templateContent,
          })
        );
        if (!user) {
          setAutosaveStatus('Saved locally (Guest)');
        }
      } catch {
        // Ignore storage quota errors
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [
    localDraftKey,
    isPaid,
    user,
    senderName,
    receiverName,
    mainHeading,
    personalMessage,
    favoriteMemory,
    whySpecial,
    personalLetter,
    photos,
    themeId,
    layoutType,
    layoutArrangement,
    selectedPlan,
    musicSelection,
    musicEnabled,
    musicTrackId,
    occasionDate,
    templateContent,
  ]);

  // Debounced server autosave ONLY for unpaid drafts (never consumes paid edit slots)
  useEffect(() => {
    if (!user || !surpriseId || isPaid || !senderName.trim() || !receiverName.trim()) {
      if (isPaid && surpriseId) {
        setAutosaveStatus((prev) =>
          prev === 'Unsaved changes — click Save Changes' ? prev : 'Manual save enabled (preserves edit slots)'
        );
      }
      return;
    }
    const t = setTimeout(() => {
      saveDraft(true);
    }, 2500);
    return () => clearTimeout(t);
  }, [user, surpriseId, isPaid, senderName, receiverName, mainHeading, personalMessage, favoriteMemory, whySpecial, personalLetter, photos, themeId, musicSelection, enableGiftBox, giftText, templateContent]);

  const currentTemplateSlug = activeTemplate?.slug || activeLayoutKey || '';

  const runFramedUploads = async (itemsToUpload) => {
    if (!itemsToUpload?.length || uploadingPhoto) return;
    setUploadingPhoto(true);
    setPhotoError('');
    setFailedPhotoFiles([]);
    setErrorMsg('');

    const queueItems = itemsToUpload.map((item) => ({
      id: item.id || `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file: item.file,
      fileName: item.file?.name || 'photo.jpg',
      crop: item.crop,
      caption: item.caption || '',
      replaceIdx: item.replaceIdx ?? null,
      status: 'optimizing',
      progress: 0,
      error: '',
    }));

    setUploadQueue((prev) => [
      ...prev.filter((q) => q.status === 'error'),
      ...queueItems,
    ]);

    const updateQueueItem = (id, patch) => {
      setUploadQueue((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
    };

    const remainingFailed = [];
    try {
      for (let i = 0; i < queueItems.length; i++) {
        const qItem = queueItems[i];
        try {
          setUploadProgress(`Optimizing photo ${i + 1} of ${queueItems.length}...`);
          updateQueueItem(qItem.id, { status: 'optimizing', progress: 15, error: '' });

          const optimized = await optimizeImageFile(qItem.file);

          setUploadProgress(`Uploading photo ${i + 1} of ${queueItems.length}...`);
          updateQueueItem(qItem.id, { status: 'uploading', progress: 20 });

          const uploaded = await uploadSurprisePhoto(optimized.file, qItem.fileName, {
            surpriseId: surpriseId || null,
            userId: user?.id || null,
            onProgress: (pct) => updateQueueItem(qItem.id, { status: 'uploading', progress: pct }),
          });

          const uploadedUrl = typeof uploaded === 'string' ? uploaded : uploaded?.url;
          if (!uploadedUrl) {
            throw new Error("Your photo couldn't be uploaded right now. Please try again.");
          }

          updateQueueItem(qItem.id, { status: 'done', progress: 100 });

          const photoRecord = {
            id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            url: uploadedUrl,
            src: uploadedUrl,
            objectPath: uploaded?.objectPath || '',
            mimeType: uploaded?.mimeType || optimized.file.type,
            sizeBytes: uploaded?.sizeBytes || optimized.optimizedSize,
            caption: qItem.caption || '',
            crop: qItem.crop || null,
          };

          if (qItem.replaceIdx !== null && qItem.replaceIdx >= 0) {
            const targetIdx = qItem.replaceIdx;
            const slotId = `photo_${targetIdx + 1}`;
            setPhotos((prev) => {
              const next = Array.isArray(prev) ? [...prev] : [];
              while (next.length <= targetIdx) {
                next.push(null);
              }
              const existing = next[targetIdx];
              next[targetIdx] = {
                ...photoRecord,
                id: existing?.id || slotId,
                slotId,
                slotIndex: targetIdx,
              };
              return next;
            });
          } else {
            setPhotos((prev) => {
              const next = Array.isArray(prev) ? [...prev] : [];
              const targetIdx = next.findIndex((item) => !item);
              if (targetIdx >= 0) {
                const slotId = `photo_${targetIdx + 1}`;
                next[targetIdx] = { ...photoRecord, id: slotId, slotId, slotIndex: targetIdx };
                return next;
              }
              const newIdx = next.length;
              const slotId = `photo_${newIdx + 1}`;
              next.push({ ...photoRecord, id: slotId, slotId, slotIndex: newIdx });
              return next;
            });
          }
        } catch (err) {
          const msg = getFriendlyApiError(
            err,
            "Your photo couldn't be uploaded. Check your internet connection and try again."
          );
          updateQueueItem(qItem.id, { status: 'error', error: msg });
          remainingFailed.push(qItem);
          setPhotoError(msg);
        }
      }

      if (remainingFailed.length > 0) {
        setFailedPhotoFiles(remainingFailed);
      }

      // Clear completed queue items after a short delay so user sees completion
      setTimeout(() => {
        setUploadQueue((prev) => prev.filter((q) => q.status !== 'done'));
      }, 2000);
    } finally {
      setUploadingPhoto(false);
      setUploadProgress('');
    }
  };

  const handleFilesSelected = (files, replaceIdx = null) => {
    const fileList = Array.from(files || []);
    if (!fileList.length || uploadingPhoto) return;

    const photoLimit = hasTemplateFields ? maxTemplatePhotos : currentPlan.max_photos;
    const usedCount = photos.filter((p) => p && (typeof p === 'string' ? p : p.url || p.src)).length;
    if (replaceIdx === null && usedCount + fileList.length > photoLimit) {
      setPhotoError(`This design allows up to ${photoLimit} photos (${photoLimit - usedCount} remaining). Remove a photo to add more.`);
      return;
    }

    const validItems = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const check = validateImageFile(file);
      if (!check.valid) {
        setPhotoError(check.error);
        return;
      }
      const slotIndex = replaceIdx !== null ? replaceIdx : photos.length + i;
      const slotSpec = getSlotSpecForTemplate(currentTemplateSlug, slotIndex);
      validItems.push({
        id: `crop-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        objectUrl: URL.createObjectURL(file),
        slotIndex,
        slotSpec,
        replaceIdx,
        initialCrop: replaceIdx !== null ? photos[replaceIdx]?.crop || null : null,
        initialCaption: replaceIdx !== null ? photos[replaceIdx]?.caption || '' : '',
      });
    }

    setPhotoError('');
    setFramedPendingItems([]);
    setCropQueue(validItems);
  };

  const handleBulkUploadDirect = (files) => {
    const fileList = Array.from(files || []);
    if (!fileList.length || uploadingPhoto) return;

    const photoLimit = hasTemplateFields ? maxTemplatePhotos : currentPlan.max_photos;
    const usedCount = photos.filter((p) => p && (typeof p === 'string' ? p : p.url || p.src)).length;
    const availableSlots = Math.max(0, photoLimit - usedCount);
    if (availableSlots === 0) {
      setPhotoError(`All ${photoLimit} photo slots are already filled. Remove a photo to add more.`);
      return;
    }

    const toProcess = fileList.slice(0, availableSlots);
    const validItems = [];
    for (let i = 0; i < toProcess.length; i++) {
      const file = toProcess[i];
      const check = validateImageFile(file);
      if (!check.valid) {
        setPhotoError(check.error);
        return;
      }
      validItems.push({
        id: `bulk-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        file,
        crop: { x: 50, y: 50, zoom: 1, rotate: 0, shape: 'default' },
        caption: '',
        replaceIdx: null,
      });
    }

    if (fileList.length > availableSlots) {
      showToast(`Uploading first ${availableSlots} photos (limit is ${photoLimit}).`);
    }
    setPhotoError('');
    runFramedUploads(validItems);
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (e.target) e.target.value = '';
    if (!files.length) return;
    handleFilesSelected(files, null);
  };

  const handleRetryQueueItem = (queueId) => {
    const item = uploadQueue.find((q) => q.id === queueId);
    if (!item || uploadingPhoto) return;
    setUploadQueue((prev) => prev.filter((q) => q.id !== queueId));
    runFramedUploads([item]);
  };

  const handleDismissQueueItem = (queueId) => {
    setUploadQueue((prev) => prev.filter((q) => q.id !== queueId));
  };

  const handleRetryPhotoUpload = () => {
    if (failedPhotoFiles.length > 0 && !uploadingPhoto) {
      const toRetry = [...failedPhotoFiles];
      setUploadQueue((prev) => prev.filter((q) => q.status !== 'error'));
      runFramedUploads(toRetry);
    }
  };

  const movePhoto = (idx, dir) => {
    const next = [...photos];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setPhotos(next);
  };

  const handleReplacePhoto = (idx, file) => {
    if (!file || uploadingPhoto) return;
    handleFilesSelected([file], idx);
  };

  const handleSaveCropModal = (crop, caption) => {
    if (editingPhotoIdx !== null) {
      setPhotos((prev) =>
        prev.map((p, idx) => (idx === editingPhotoIdx ? { ...p, crop, caption } : p))
      );
      setEditingPhotoIdx(null);
      return;
    }

    if (cropQueue.length === 0) return;
    const [current, ...rest] = cropQueue;
    if (current.objectUrl) URL.revokeObjectURL(current.objectUrl);

    const nextFramed = [
      ...framedPendingItems,
      {
        id: current.id,
        file: current.file,
        crop,
        caption,
        replaceIdx: current.replaceIdx,
      },
    ];

    if (rest.length > 0) {
      setFramedPendingItems(nextFramed);
      setCropQueue(rest);
    } else {
      setCropQueue([]);
      setFramedPendingItems([]);
      runFramedUploads(nextFramed);
    }
  };

  const handleCancelCropModal = () => {
    if (editingPhotoIdx !== null) {
      setEditingPhotoIdx(null);
      return;
    }
    cropQueue.forEach((item) => {
      if (item.objectUrl) URL.revokeObjectURL(item.objectUrl);
    });
    setCropQueue([]);
    if (framedPendingItems.length > 0) {
      const ready = [...framedPendingItems];
      setFramedPendingItems([]);
      runFramedUploads(ready);
    }
  };

  const handleApplyCoupon = async () => {
    setCouponMessage('');
    setCouponDiscount(0);
    if (!couponCode.trim()) return;
    try {
      const res = await apiRequest('/api/coupons/validate', {
        method: 'POST',
        body: { code: couponCode.trim(), planId: selectedPlan },
      });
      setCouponDiscount(res.discountPaise || 0);
      setCouponMessage(`Coupon ${res.code} applied! Saved ₹${Math.round((res.discountPaise || 0) / 100)}.`);
    } catch (err) {
      setCouponMessage(err.message || 'Invalid coupon code');
    }
  };

  const persistPostPaymentState = (stateObj) => {
    try {
      localStorage.setItem(POST_PAYMENT_STORAGE_KEY, JSON.stringify(stateObj));
    } catch {
      // Ignore storage quota errors
    }
    if (stateObj?.surpriseId && stateObj?.stage) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('draft', stateObj.surpriseId);
          next.set('stage', stateObj.stage);
          return next;
        },
        { replace: true }
      );
    }
  };

  const handlePayAndPublish = async () => {
    if (paying) return;
    setErrorMsg('');
    setPublishError('');
    setStatusMsg('');

    // Validate required information before initiating payment
    const isValid = hasTemplateFields ? validateTemplateFields() : validateBasicFields();
    if (!isValid) {
      setPublishError('Please fill in all required details before publishing your surprise.');
      return;
    }

    setPaying(true);
    setPublishStage('saving');
    try {
      // Supports both authenticated users and guest sessions seamlessly
      const activeId = await saveDraft(false, true);
      if (!activeId) {
        setPublishError("Your draft couldn't be saved before checkout. Please check your connection and try again.");
        setPaying(false);
        setPublishStage('');
        return;
      }

      setPublishStage('initiating');
      let orderRes;
      try {
        orderRes = await apiRequest('/api/create-order', {
          method: 'POST',
          auth: true,
          body: { surpriseId: activeId, planId: selectedPlan, couponCode: couponCode.trim() || null },
        });
      } catch (err) {
        setPublishError(
          getFriendlyApiError(
            err,
            "We couldn't start checkout right now. Your draft is saved — please try again."
          )
        );
        setPaying(false);
        setPublishStage('');
        return;
      }

      if (orderRes.freeUnlocked) {
        const paymentDetails = {
          surpriseId: activeId,
          transactionId: orderRes.transactionId || orderRes.orderId,
          orderId: orderRes.orderId,
          amountPaise: orderRes.amountPaise ?? 0,
          currency: orderRes.currency || 'INR',
          planId: orderRes.planId || selectedPlan,
          planName: orderRes.planName || currentPlan.name,
          occasion: orderRes.occasion || occasionSlug,
          templateName: orderRes.templateName || activeTemplate?.name || 'Custom Template',
        };
        setIsPaid(true);
        setVerifiedPayment(paymentDetails);
        setPublishedSlug(null);
        persistPostPaymentState({ ...paymentDetails, stage: 'payment_success' });
        localStorage.removeItem(localDraftKey);
        setStatusMsg('Payment verified! Your surprise is ready to publish.');
        setPaying(false);
        setPublishStage('');
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded) {
        setPublishError("The payment window couldn't load. Check your internet connection or disable ad blockers, then try again.");
        setPaying(false);
        setPublishStage('');
        return;
      }

      const rzp = new window.Razorpay({
        key: orderRes.keyId,
        amount: orderRes.amount,
        currency: orderRes.currency,
        name: 'Keepsake',
        description: `${currentPlan.name} Plan · Personalized Surprise`,
        order_id: orderRes.orderId,
        handler: async (response) => {
          setPublishStage('verifying');
          try {
            const verifyRes = await apiRequest('/api/verify-payment', {
              method: 'POST',
              auth: true,
              body: {
                surpriseId: activeId,
                planId: selectedPlan,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
            });
            if (!verifyRes?.verified) {
              throw new Error('Payment verification failed.');
            }
            const paymentDetails = {
              surpriseId: activeId,
              transactionId: verifyRes.transactionId || response.razorpay_payment_id,
              orderId: verifyRes.orderId || response.razorpay_order_id,
              amountPaise: verifyRes.amountPaise ?? orderRes.amount ?? effectiveGrossPaise,
              currency: verifyRes.currency || 'INR',
              planId: verifyRes.planId || selectedPlan,
              planName: verifyRes.planName || currentPlan.name,
              occasion: verifyRes.occasion || occasionSlug,
              templateName: verifyRes.templateName || activeTemplate?.name || 'Custom Template',
            };
            setIsPaid(true);
            setVerifiedPayment(paymentDetails);
            setPublishedSlug(null);
            persistPostPaymentState({ ...paymentDetails, stage: 'payment_success' });
            localStorage.removeItem(localDraftKey);
            setStatusMsg('Payment verified! Your surprise is ready to publish.');
          } catch (err) {
            setPublishError(
              getFriendlyApiError(
                err,
                "We couldn't verify your payment yet. If money was deducted, please contact support or retry verification in a moment."
              )
            );
          } finally {
            setPaying(false);
            setPublishStage('');
          }
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
            setPublishStage('');
            setPublishError('Payment was cancelled. Your draft is safely saved — you can retry anytime.');
          },
        },
      });
      rzp.on('payment.failed', () => {
        setPaying(false);
        setPublishStage('');
        setPublishError('Your payment could not be completed. Please try a different payment method or retry.');
      });
      rzp.open();
    } catch (err) {
      setPublishError(
        getFriendlyApiError(
          err,
          "We couldn't publish your surprise right now. Your draft is saved — please try again."
        )
      );
      setPaying(false);
      setPublishStage('');
    }
  };

  const handlePublishWebsite = async () => {
    if (publishingNow || !surpriseId) return;
    setPublishingNow(true);
    setPublishError('');
    try {
      const res = await apiRequest(`/api/surprises/${encodeURIComponent(surpriseId)}/publish`, {
        method: 'POST',
        auth: true,
        body: {
          senderName: senderName.trim() || undefined,
          receiverName: receiverName.trim() || undefined,
          title: mainHeading.trim() || (receiverName ? `${receiverName}'s Surprise` : undefined),
          occasionId: occasionId || undefined,
          templateId: templateId || undefined,
          customSlug: customSlug.trim() || undefined,
          letter: [personalMessage, personalLetter].filter(Boolean),
          photos,
          config: liveSurpriseObj.config,
        },
      });
      const finalSlug = res?.publicSlug || res?.surprise?.slug || res?.surprise?.id;
      if (!finalSlug) {
        throw new Error('Could not generate public URL. Please try again.');
      }
      setPublishedSlug(finalSlug);
      persistPostPaymentState({
        ...(verifiedPayment || {}),
        surpriseId,
        publishedSlug: finalSlug,
        stage: 'live',
      });
      setStatusMsg('Your Keepsake is Live!');
    } catch (err) {
      setPublishError(
        getFriendlyApiError(
          err,
          'Your payment is verified and safe, but publishing hit a snag. Please click "Publish Your Website" again.'
        )
      );
    } finally {
      setPublishingNow(false);
    }
  };

  const finalPaise = Math.max(0, effectiveGrossPaise - couponDiscount);
  const shareUrl = publishedSlug ? `${window.location.origin}/s/${publishedSlug}` : '';
  const shareMessage = shareUrl
    ? `Someone made a surprise for you ❤️ Open it here: ${shareUrl}`
    : '';
  const whatsappUrl = shareMessage
    ? `https://wa.me/?text=${encodeURIComponent(shareMessage)}`
    : '';
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const handleNativeShare = async () => {
    if (!canNativeShare || !shareUrl) return;
    try {
      await navigator.share({
        title: receiverName ? `A surprise for ${receiverName}` : 'A special surprise for you',
        text: 'Someone made a surprise for you ❤️ Open it here:',
        url: shareUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const handleCopyPublishedUrl = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showToast('Public link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Could not copy link. Please copy it manually.');
    }
  };

  // 1. PAYMENT SUCCESS SCREEN (shown ONLY after server-side payment verification, before publishing)
  if (isPaid && verifiedPayment && !publishedSlug && !editId) {
    const occasionObj = occasions.find((o) => o.id === occasionId);
    const displayOccasion = (occasionObj?.name || verifiedPayment.occasion || occasionSlug || 'Special Occasion').replace(/-/g, ' ');
    const displayTemplate = activeTemplate?.name || verifiedPayment.templateName || 'Custom Studio Design';

    return (
      <div className="min-h-screen bg-canvas flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-2xl mx-auto px-4 py-12 sm:py-16 w-full">
          <div className="saas-card p-8 sm:p-10 space-y-7">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 size={34} />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Payment Successful
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal">
                Your surprise is ready!
              </h1>
              <p className="text-sm text-mutedInk max-w-md mx-auto">
                Your payment has been verified. Click below to publish your personalized website and get your shareable link.
              </p>
            </div>

            <div className="rounded-2xl bg-canvas border border-borderWarm p-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-mutedInk">Payment Status</span>
                <span className="font-semibold text-emerald-700 inline-flex items-center gap-1">
                  <CheckCircle2 size={14} /> Verified & Paid
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-mutedInk">Selected Occasion</span>
                <span className="font-medium text-charcoal capitalize">{displayOccasion}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-mutedInk">Selected Template</span>
                <span className="font-medium text-charcoal">{displayTemplate}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-mutedInk">Amount Paid</span>
                <span className="font-bold text-charcoal">{formatInr(verifiedPayment.amountPaise ?? 0)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 pt-2 border-t border-borderWarm/70">
                <span className="text-mutedInk">Transaction ID</span>
                <span className="font-mono text-xs text-charcoal break-all">{verifiedPayment.transactionId}</span>
              </div>
            </div>

            {publishError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2"
              >
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{publishError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handlePublishWebsite}
              disabled={publishingNow}
              className="w-full py-4 px-6 rounded-xl bg-charcoal text-white text-sm sm:text-base font-semibold hover:bg-roseAccent transition flex items-center justify-center gap-2 disabled:opacity-60 shadow-sm"
            >
              {publishingNow ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Publishing Your Website...</span>
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  <span>Publish Your Website</span>
                </>
              )}
            </button>
          </div>
        </main>
      </div>
    );
  }

  // 2. PUBLISHED WEBSITE SCREEN (shown after publishing)
  if (isPaid && publishedSlug && !editId) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-10 sm:py-14 w-full space-y-6">
          <div className="saas-card p-6 sm:p-10 space-y-7">
            <div className="text-center space-y-2.5">
              <div className="w-14 h-14 rounded-2xl bg-roseSoft text-roseAccent flex items-center justify-center mx-auto">
                <Sparkles size={28} />
              </div>
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-emerald-700">
                Published & Live
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal">
                Your Keepsake is Live!
              </h1>
              <p className="text-sm text-mutedInk">
                Share this link with {receiverName || 'your loved one'} so they can experience your surprise.
              </p>
            </div>

            {/* Public Website URL & Copy Link */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-canvas border border-borderWarm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <span className="text-xs sm:text-sm font-mono text-charcoal truncate select-all">{shareUrl}</span>
              <button
                type="button"
                onClick={handleCopyPublishedUrl}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-charcoal text-white text-xs font-semibold hover:bg-roseAccent transition"
              >
                {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Link</>}
              </button>
            </div>

            {/* Action Buttons */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${canNativeShare ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-3`}>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
              >
                <Share2 size={16} /> WhatsApp Share
              </a>
              <Link
                to={`/s/${publishedSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-charcoal bg-white text-charcoal text-sm font-semibold hover:bg-canvas transition"
              >
                <ExternalLink size={16} /> View Website
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-borderWarm bg-canvas text-charcoal text-sm font-semibold hover:border-charcoal transition"
              >
                Go to Dashboard
              </Link>
              {canNativeShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-charcoal text-white text-sm font-semibold hover:opacity-90 transition"
                >
                  <Share2 size={16} /> Share
                </button>
              )}
            </div>

            {/* Live Website Preview */}
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-mutedInk">
                  Live Website Preview
                </span>
                <Link
                  to={`/s/${publishedSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-roseAccent hover:underline inline-flex items-center gap-1"
                >
                  Open Fullscreen <ExternalLink size={12} />
                </Link>
              </div>
              <div className="rounded-2xl border border-borderWarm overflow-hidden bg-white shadow-sm">
                <div className="px-4 py-2.5 bg-stone-100 border-b border-borderWarm flex items-center gap-2 text-[11px] text-mutedInk font-mono">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 truncate">{shareUrl}</span>
                </div>
                <div className="h-[460px] overflow-y-auto bg-canvas">
                  <SurpriseRenderer surprise={liveSurpriseObj} isPreview={true} />
                </div>
              </div>
            </div>
          </div>
        </main>

        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-charcoal text-white text-xs font-semibold shadow-lg flex items-center gap-2"
          >
            <CheckCircle2 size={15} className="text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col overflow-x-hidden">
      <Navbar />

      {/* Top Studio Bar */}
      <div className="bg-white border-b border-borderWarm px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {hasTemplateFields ? (
            [
              { id: 1, title: `Customize ${activeTemplate?.name || 'Template'}`, icon: Sparkles },
              { id: 6, title: 'Final Preview & Pay', icon: CheckCircle2 },
            ].map((s, idx) => {
              const Icon = s.icon;
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    if (s.id === 6 && !validateTemplateFields()) {
                      setErrorMsg('Please fill in all required fields before proceeding.');
                      return;
                    }
                    setErrorMsg('');
                    setStep(s.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                    active ? 'bg-charcoal text-white' : 'text-mutedInk hover:bg-canvas hover:text-charcoal'
                  }`}
                >
                  <Icon size={13} />
                  <span>{idx + 1}. {s.title}</span>
                </button>
              );
            })
          ) : (
            STEPS.map((s) => {
              const Icon = s.icon;
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setStep(s.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                    active ? 'bg-charcoal text-white' : 'text-mutedInk hover:bg-canvas hover:text-charcoal'
                  }`}
                >
                  <Icon size={13} />
                  <span>{s.id}. {s.title}</span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center gap-2">
          {hasTemplateFields && step !== 6 && (
            <div className="inline-flex items-center rounded-full bg-canvas border border-borderWarm p-0.5">
              <button
                type="button"
                onClick={() => setStudioMode('guided')}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition ${
                  studioMode === 'guided' ? 'bg-charcoal text-white' : 'text-mutedInk hover:text-charcoal'
                }`}
              >
                Guided
              </button>
              <button
                type="button"
                onClick={() => setStudioMode('visual')}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition ${
                  studioMode === 'visual' ? 'bg-charcoal text-white' : 'text-mutedInk hover:text-charcoal'
                }`}
              >
                Canvas
              </button>
              <button
                type="button"
                onClick={() => setStudioMode('form')}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition ${
                  studioMode === 'form' ? 'bg-charcoal text-white' : 'text-mutedInk hover:text-charcoal'
                }`}
              >
                Form
              </button>
            </div>
          )}
          {!user && (
            <button
              type="button"
              onClick={() => {
                setPendingAuthAction(null);
                setAuthModalOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold hover:bg-amber-100 transition"
            >
              Guest · Sign in to sync
            </button>
          )}
          {autosaveStatus && draftStatus !== 'error' && (
            <span className="text-[11px] text-mutedInk hidden sm:inline">{autosaveStatus}</span>
          )}
          <button
            type="button"
            onClick={() => saveDraft(false)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderWarm text-xs font-semibold text-charcoal hover:border-charcoal disabled:opacity-60"
          >
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            <span>{saving ? 'Saving...' : 'Save Draft'}</span>
          </button>
          {!(hasTemplateFields && step !== 6 && studioMode === 'visual') && (
            <div className="lg:hidden flex rounded-lg border border-borderWarm overflow-hidden" role="tablist" aria-label="Studio view mode">
              <button
                type="button"
                role="tab"
                aria-selected={mobilePane === 'editor'}
                onClick={() => handleMobilePaneChange('editor')}
                className={`px-2.5 py-1.5 text-xs font-semibold ${mobilePane === 'editor' ? 'bg-charcoal text-white' : 'bg-white text-charcoal'}`}
              >
                Edit
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobilePane === 'preview'}
                onClick={() => handleMobilePaneChange('preview')}
                className={`px-2.5 py-1.5 text-xs font-semibold ${mobilePane === 'preview' ? 'bg-charcoal text-white' : 'bg-white text-charcoal'}`}
              >
                Preview
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Workspace: Guided Multi-Step Wizard OR Click-to-Edit Canvas OR Split Form/Checkout */}
      {hasTemplateFields && step !== 6 && studioMode === 'guided' ? (
        <>
          <GuidedCustomizationWizard
            template={resolvedActiveTemplate || activeTemplate}
            liveSurpriseObj={liveSurpriseObj}
            senderName={senderName}
            receiverName={receiverName}
            templateContent={{ ...templateContent, senderName, recipientName: receiverName }}
            photos={photos}
            maxPhotos={maxTemplatePhotos}
            uploadingPhoto={uploadingPhoto}
            musicSelection={musicSelection}
            onChangeMusicSelection={setMusicSelection}
            surpriseId={surpriseId}
            autosaveStatus={autosaveStatus}
            draftStatus={draftStatus}
            onChangeField={handleTemplateFieldChange}
            onChangeTextStyle={handleChangeTextStyle}
            onUploadToSlot={(file, slotIdx) => handleFilesSelected([file], slotIdx)}
            onCropPhoto={(idx) => setEditingPhotoIdx(idx)}
            onDeletePhoto={(idx) => {
              pushHistorySnapshot();
              setPhotos((prev) => {
                const next = Array.isArray(prev) ? [...prev] : [];
                if (idx >= 0 && idx < next.length) next[idx] = null;
                return next;
              });
            }}
            onUpdateBackground={handleUpdateBackground}
            onUpdateAnimations={handleUpdateAnimations}
            onOpenTutorial={() => setTourForceOpen(true)}
            onSwitchToCanvas={() => setStudioMode('visual')}
            onProceedToPublish={() => {
              if (!validateTemplateFields()) {
                setErrorMsg('Please fill in all required fields before proceeding.');
                return;
              }
              setErrorMsg('');
              setStep(6);
            }}
          />
          <EditorOnboardingTour
            forceOpen={tourForceOpen}
            onClose={() => setTourForceOpen(false)}
          />
        </>
      ) : hasTemplateFields && step !== 6 && studioMode === 'visual' ? (
        <div className="flex-1 max-w-[1480px] w-full mx-auto px-3 sm:px-6 py-5 pb-28 lg:py-6 lg:pb-10 flex flex-col lg:flex-row gap-4 lg:gap-5 items-start">
          {/* Desktop Canva-Style Left Tool Rail */}
          <aside className="hidden lg:flex flex-col items-center gap-1.5 sticky top-24 w-[76px] shrink-0 rounded-2xl bg-white border border-borderWarm shadow-sm py-3 px-1.5">
            {[
              { id: 'photos-manager', label: 'Photos', icon: ImageIcon, select: { type: 'photos-manager', label: 'All Photos' } },
              { id: 'text', label: 'Text', icon: MessageSquareHeart, select: { type: 'text', key: 'recipientName', label: 'Recipient Name' } },
              { id: 'music', label: 'Music', icon: Music, select: { type: 'music', label: 'Background Music' } },
              { id: 'background', label: 'BG', icon: Sparkles, select: { type: 'background', label: 'Background' } },
              { id: 'sections', label: 'Sections', icon: CheckCircle2, select: { type: 'sections', label: 'Sections' } },
              { id: 'animations', label: 'Motion', icon: Play, select: { type: 'animations', label: 'Animations' } },
            ].map((tool) => {
              const Icon = tool.icon;
              const isActive = selectedElement?.type === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setSelectedElement(isActive ? null : tool.select)}
                  className={`w-full py-2 px-1 rounded-xl flex flex-col items-center gap-1 text-[10px] font-semibold transition ${
                    isActive
                      ? 'bg-charcoal text-white shadow-sm'
                      : 'text-mutedInk hover:bg-canvas hover:text-charcoal'
                  }`}
                >
                  <Icon size={16} />
                  <span>{tool.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setTourForceOpen(true)}
              title="Open Quick Guide"
              className="mt-1 w-full py-1.5 rounded-xl border border-dashed border-borderWarm text-[10px] font-semibold text-mutedInk hover:text-charcoal hover:border-charcoal transition"
            >
              ? Guide
            </button>
          </aside>

          {/* Interactive Live Preview */}
          <div className="flex-1 w-full min-w-0 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <p className="text-xs text-mutedInk">
                  Click any text or photo below to edit directly.
                </p>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-borderWarm text-[10px] font-semibold text-charcoal">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  YOUR GIFT: {giftCompletionPercent}% COMPLETE
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-lg border border-borderWarm bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={undoStack.length === 0}
                    title="Undo (Ctrl+Z)"
                    aria-label="Undo"
                    className="px-2 py-1 text-charcoal hover:bg-canvas disabled:opacity-35 border-r border-borderWarm"
                  >
                    <Undo2 size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={handleRedo}
                    disabled={redoStack.length === 0}
                    title="Redo (Ctrl+Y)"
                    aria-label="Redo"
                    className="px-2 py-1 text-charcoal hover:bg-canvas disabled:opacity-35"
                  >
                    <Redo2 size={13} />
                  </button>
                </div>

                {draftStatus === 'saving' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-mutedInk">
                    <Loader2 size={12} className="animate-spin text-roseAccent" /> Saving...
                  </span>
                )}
                {draftStatus === 'error' && (
                  <button
                    type="button"
                    onClick={() => saveDraft(false)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 hover:underline"
                  >
                    <RefreshCw size={11} /> Save failed · Retry
                  </button>
                )}
                {draftStatus !== 'saving' && draftStatus !== 'error' && autosaveStatus && (
                  <span className="text-[11px] font-medium text-emerald-700">
                    {autosaveStatus}
                  </span>
                )}
              </div>
            </div>

            {errorMsg && (
              <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div
              ref={visualCanvasRef}
              onClick={() => setSelectedElement(null)}
              className="rounded-3xl border border-borderWarm bg-stone-100/70 shadow-sm overflow-x-auto p-2 sm:p-4 flex justify-center"
            >
              {previewDevice === 'mobile' ? (
                <div
                  style={{
                    transform: canvasZoom !== 1 ? `scale(${canvasZoom})` : undefined,
                    transformOrigin: 'top center',
                  }}
                >
                  <MobilePreviewFrame width={390} height={760}>
                    <SurpriseRenderer
                      surprise={liveSurpriseObj}
                      isPreview={true}
                      studioEdit={{
                        isEditable: true,
                        selectedElement,
                        onSelectElement: setSelectedElement,
                        onClearSelection: () => setSelectedElement(null),
                        updateField: handleTemplateFieldChange,
                        updateTextStyle: handleChangeTextStyle,
                      }}
                    />
                  </MobilePreviewFrame>
                </div>
              ) : (
                <div
                  style={{
                    transform: canvasZoom !== 1 ? `scale(${canvasZoom})` : undefined,
                    transformOrigin: 'top center',
                    width: '100%',
                  }}
                  className="rounded-2xl overflow-hidden bg-white shadow-md transition-all duration-200"
                >
                  <SurpriseRenderer
                    surprise={liveSurpriseObj}
                    isPreview={true}
                    studioEdit={{
                      isEditable: true,
                      selectedElement,
                      onSelectElement: setSelectedElement,
                      onClearSelection: () => setSelectedElement(null),
                      updateField: handleTemplateFieldChange,
                      updateTextStyle: handleChangeTextStyle,
                    }}
                  />
                </div>
              )}
            </div>

            {/* Bottom Canvas Bar: Zoom & Responsive Device Toggle */}
            <div className="hidden lg:flex items-center justify-between px-4 py-2 rounded-2xl bg-white border border-borderWarm shadow-sm text-xs">
              <div className="inline-flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-mutedInk mr-1">View:</span>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition ${
                    previewDevice === 'desktop' ? 'bg-charcoal text-white' : 'text-mutedInk hover:bg-canvas'
                  }`}
                >
                  <Monitor size={13} /> Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition ${
                    previewDevice === 'mobile' ? 'bg-charcoal text-white' : 'text-mutedInk hover:bg-canvas'
                  }`}
                >
                  <Smartphone size={13} /> Mobile
                </button>
              </div>
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCanvasZoom((z) => Math.max(0.75, Math.round((z - 0.1) * 100) / 100))}
                  className="px-2 py-0.5 rounded-md border border-borderWarm hover:border-charcoal font-semibold"
                  aria-label="Zoom out canvas"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => setCanvasZoom(1)}
                  className="text-[11px] font-mono text-charcoal min-w-[44px] text-center hover:underline"
                  title="Reset zoom to 100%"
                >
                  {Math.round(canvasZoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => setCanvasZoom((z) => Math.min(1.25, Math.round((z + 0.1) * 100) / 100))}
                  className="px-2 py-0.5 rounded-md border border-borderWarm hover:border-charcoal font-semibold"
                  aria-label="Zoom in canvas"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setCanvasZoom(1)}
                  className="px-2.5 py-0.5 rounded-md border border-borderWarm hover:border-charcoal text-[11px] font-semibold text-mutedInk hover:text-charcoal"
                  title="Fit to screen"
                >
                  Fit
                </button>
              </div>
            </div>
          </div>

          {/* Desktop Right Contextual Editing Panel */}
          <ContextualEditPanel
            selectedElement={selectedElement}
            onClearSelection={() => setSelectedElement(null)}
            onSelectElement={setSelectedElement}
            template={resolvedActiveTemplate || activeTemplate}
            templateContent={{ ...templateContent, senderName, recipientName: receiverName }}
            onChangeField={handleTemplateFieldChange}
            onChangeTextStyle={handleChangeTextStyle}
            onResetTextStyle={handleResetTextStyle}
            onUpdatePhotoCrop={handleUpdatePhotoCrop}
            onUpdateBackground={handleUpdateBackground}
            onUploadBackgroundImage={handleUploadBackgroundImage}
            onUpdateDecorations={handleUpdateDecorations}
            onUpdateAnimations={handleUpdateAnimations}
            canvasSections={canvasSections}
            onJumpToSection={handleJumpToSection}
            musicSelection={musicSelection}
            onChangeMusicSelection={setMusicSelection}
            surpriseId={surpriseId}
            onResetTemplate={handleResetTemplate}
            photos={photos}
            maxPhotos={maxTemplatePhotos}
            uploadingPhoto={uploadingPhoto}
            onUploadSinglePhoto={(files) => handleFilesSelected(files, null)}
            onBulkUploadDirect={handleBulkUploadDirect}
            onReplacePhoto={handleReplacePhoto}
            onCropPhoto={(idx) => setEditingPhotoIdx(idx)}
            onDeletePhoto={(idx) => {
              pushHistorySnapshot();
              setPhotos((prev) => {
                const next = Array.isArray(prev) ? [...prev] : [];
                if (idx >= 0 && idx < next.length) {
                  next[idx] = null;
                }
                return next;
              });
            }}
            onUpdatePhotoCaption={(idx, caption) =>
              setPhotos((prev) => prev.map((p, i) => (i === idx && p ? { ...p, caption } : p)))
            }
            onMovePhoto={movePhoto}
            onReorderPhotos={(fromIdx, toIdx) => {
              pushHistorySnapshot();
              setPhotos((prev) => {
                const next = [...prev];
                const [moved] = next.splice(fromIdx, 1);
                next.splice(toIdx, 0, moved);
                return next;
              });
            }}
            uploadQueue={uploadQueue}
            photoError={photoError}
            onRetryItem={handleRetryQueueItem}
            onDismissQueueItem={handleDismissQueueItem}
            onRetryPhotoUpload={failedPhotoFiles.length > 0 ? handleRetryPhotoUpload : null}
            plans={plans}
            selectedPlan={selectedPlan}
            availablePlans={templateAvailability.availablePlans}
            onSelectPlan={handleSelectPlan}
            onContinue={() => {
              if (!validateTemplateFields()) {
                setErrorMsg('Please fill in all required fields before proceeding.');
                return;
              }
              setErrorMsg('');
              setStep(6);
            }}
          />

          {/* Mobile Bottom Sheet Contextual Panel */}
          <ContextualEditPanel
            isMobileSheet
            selectedElement={selectedElement}
            onClearSelection={() => setSelectedElement(null)}
            onSelectElement={setSelectedElement}
            template={resolvedActiveTemplate || activeTemplate}
            templateContent={{ ...templateContent, senderName, recipientName: receiverName }}
            onChangeField={handleTemplateFieldChange}
            onChangeTextStyle={handleChangeTextStyle}
            onResetTextStyle={handleResetTextStyle}
            onUpdatePhotoCrop={handleUpdatePhotoCrop}
            onUpdateBackground={handleUpdateBackground}
            onUploadBackgroundImage={handleUploadBackgroundImage}
            onUpdateDecorations={handleUpdateDecorations}
            onUpdateAnimations={handleUpdateAnimations}
            canvasSections={canvasSections}
            onJumpToSection={handleJumpToSection}
            musicSelection={musicSelection}
            onChangeMusicSelection={setMusicSelection}
            surpriseId={surpriseId}
            onResetTemplate={handleResetTemplate}
            photos={photos}
            maxPhotos={maxTemplatePhotos}
            uploadingPhoto={uploadingPhoto}
            onUploadSinglePhoto={(files) => handleFilesSelected(files, null)}
            onBulkUploadDirect={handleBulkUploadDirect}
            onReplacePhoto={handleReplacePhoto}
            onCropPhoto={(idx) => setEditingPhotoIdx(idx)}
            onDeletePhoto={(idx) => {
              pushHistorySnapshot();
              setPhotos((prev) => {
                const next = Array.isArray(prev) ? [...prev] : [];
                if (idx >= 0 && idx < next.length) {
                  next[idx] = null;
                }
                return next;
              });
            }}
            onUpdatePhotoCaption={(idx, caption) =>
              setPhotos((prev) => prev.map((p, i) => (i === idx && p ? { ...p, caption } : p)))
            }
            onMovePhoto={movePhoto}
            onReorderPhotos={(fromIdx, toIdx) => {
              pushHistorySnapshot();
              setPhotos((prev) => {
                const next = [...prev];
                const [moved] = next.splice(fromIdx, 1);
                next.splice(toIdx, 0, moved);
                return next;
              });
            }}
            uploadQueue={uploadQueue}
            photoError={photoError}
            onRetryItem={handleRetryQueueItem}
            onDismissQueueItem={handleDismissQueueItem}
            onRetryPhotoUpload={failedPhotoFiles.length > 0 ? handleRetryPhotoUpload : null}
            plans={plans}
            selectedPlan={selectedPlan}
            availablePlans={templateAvailability.availablePlans}
            onSelectPlan={handleSelectPlan}
            onContinue={() => {
              if (!validateTemplateFields()) {
                setErrorMsg('Please fill in all required fields before proceeding.');
                return;
              }
              setErrorMsg('');
              setStep(6);
            }}
          />

          {/* First-time Onboarding Quick Guide */}
          <EditorOnboardingTour
            forceOpen={tourForceOpen}
            onClose={() => setTourForceOpen(false)}
          />

          {/* Mobile Bottom Toolbar (6 touch-friendly tools) when nothing is selected */}
          {!selectedElement && (
            <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-borderWarm px-2 py-2 grid grid-cols-6 gap-1 shadow-[0_-8px_24px_rgba(0,0,0,0.08)]">
              {[
                { id: 'photos-manager', label: 'Photos', icon: ImageIcon, action: () => setSelectedElement({ type: 'photos-manager', label: 'All Photos' }) },
                { id: 'text', label: 'Text', icon: MessageSquareHeart, action: () => setSelectedElement({ type: 'text', key: 'recipientName', label: 'Recipient Name' }) },
                { id: 'music', label: 'Music', icon: Music, action: () => setSelectedElement({ type: 'music', label: 'Background Music' }) },
                { id: 'background', label: 'BG', icon: Sparkles, action: () => setSelectedElement({ type: 'background', label: 'Background' }) },
                { id: 'sections', label: 'Jump', icon: CheckCircle2, action: () => setSelectedElement({ type: 'sections', label: 'Sections' }) },
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={tool.action}
                    className="py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-charcoal hover:bg-canvas active:scale-95 transition"
                  >
                    <Icon size={16} />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  if (!validateTemplateFields()) {
                    setErrorMsg('Please fill in all required fields before proceeding.');
                    return;
                  }
                  setErrorMsg('');
                  setStep(6);
                }}
                className="py-1.5 rounded-xl bg-stitchAccent text-charcoal flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold shadow-sm active:scale-95 transition"
              >
                <Check size={16} />
                <span>Next</span>
              </button>
            </div>
          )}
        </div>
      ) : (
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 pb-24 lg:py-6 lg:pb-6 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* LEFT PANEL: Editing Controls */}
        <div className={`lg:col-span-5 space-y-4 sm:space-y-5 min-w-0 ${mobilePane === 'preview' ? 'hidden lg:block' : ''}`}>
          {/* Mobile/Tablet Compact Mini Live Preview Strip */}
          <MiniLivePreview
            surprise={debouncedSurpriseObj}
            onExpand={() => openQuickPreview(false)}
            isUpdating={isPreviewUpdating}
            templateName={activeTemplate?.name || ''}
          />

          {/* Mobile & Desktop Inline Draft Status / Failure with Retry */}
          {draftStatus === 'saving' && (
            <div role="status" className="p-2.5 rounded-xl bg-white border border-borderWarm text-charcoal text-xs flex items-center gap-2">
              <Loader2 size={14} className="animate-spin text-roseAccent shrink-0" />
              <span>Saving your draft...</span>
            </div>
          )}
          {draftStatus === 'error' && draftError && (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between gap-2">
              <span className="flex items-start gap-1.5">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span>{draftError}</span>
              </span>
              <button
                type="button"
                onClick={() => saveDraft(false)}
                disabled={saving}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-rose-200 text-[11px] font-semibold hover:bg-rose-100 shrink-0 disabled:opacity-50"
              >
                <RefreshCw size={11} /> Retry
              </button>
            </div>
          )}
          {draftStatus === 'saved' && autosaveStatus && (
            <div role="status" className="lg:hidden px-3 py-1.5 rounded-lg bg-emerald-50/80 border border-emerald-200 text-emerald-800 text-[11px] flex items-center gap-1.5">
              <CheckCircle2 size={12} className="shrink-0" />
              <span>{autosaveStatus}</span>
            </div>
          )}

          {errorMsg && (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
          {statusMsg && (
            <div role="status" className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start gap-2">
              <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
              <span>{statusMsg}</span>
            </div>
          )}

          <div className="saas-card p-4 sm:p-6 space-y-5">
            {hasTemplateFields && step !== 6 && (
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-roseAccent">
                    Template Studio
                  </span>
                  <h2 className="font-serif text-xl font-semibold text-charcoal">
                    Personalize {activeTemplate?.name}
                  </h2>
                  <p className="text-xs text-mutedInk mt-0.5">
                    Only the fields supported by this design are shown—your layout stays pixel-perfect.
                  </p>
                </div>

                {resolvedActiveTemplate?.componentKey === 'congratulations' ? (
                  <CongratulationsStudioWizard
                    templateSlug={currentTemplateSlug}
                    selectedPlan={selectedPlan}
                    content={{ ...templateContent, senderName, recipientName: receiverName }}
                    senderName={senderName}
                    receiverName={receiverName}
                    onChangeField={handleTemplateFieldChange}
                    photos={photos}
                    onPhotoUpload={handlePhotoUpload}
                    onFilesSelected={(files) => handleFilesSelected(files, null)}
                    onMovePhoto={movePhoto}
                    onUpdatePhotoCaption={(idx, caption) =>
                      setPhotos((prev) => prev.map((p, i) => (i === idx ? { ...p, caption } : p)))
                    }
                    onDeletePhoto={(idx) => {
              pushHistorySnapshot();
              setPhotos((prev) => {
                const next = Array.isArray(prev) ? [...prev] : [];
                if (idx >= 0 && idx < next.length) {
                  next[idx] = null;
                }
                return next;
              });
            }}
                    onReplacePhoto={handleReplacePhoto}
                    onCropPhoto={(idx) => setEditingPhotoIdx(idx)}
                    onReorderPhotos={(fromIdx, toIdx) => {
                      setPhotos((prev) => {
                        const next = [...prev];
                        const [moved] = next.splice(fromIdx, 1);
                        next.splice(toIdx, 0, moved);
                        return next;
                      });
                    }}
                    uploadingPhoto={uploadingPhoto}
                    uploadProgress={uploadProgress}
                    uploadQueue={uploadQueue}
                    photoError={photoError}
                    onRetryPhotoUpload={failedPhotoFiles.length > 0 ? handleRetryPhotoUpload : null}
                    onRetryItem={handleRetryQueueItem}
                    onDismissQueueItem={handleDismissQueueItem}
                    fieldErrors={fieldErrors}
                    musicConfig={resolvedActiveTemplate?.musicConfig || null}
                    musicSelection={musicSelection}
                    onChangeMusic={(nextSel) => {
                      setMusicSelection(nextSel);
                      handleTemplateFieldChange('musicUrl', nextSel?.enabled ? nextSel.storagePath || '' : '');
                    }}
                    occasionSlug={occasionSlug}
                    surpriseId={surpriseId}
                    onOpenFullPreview={() => setFullPreviewOpen(true)}
                    onProceedToCheckout={() => {
                      if (!validateTemplateFields()) {
                        setErrorMsg('Please fill in all required fields before proceeding.');
                        return;
                      }
                      setErrorMsg('');
                      setStep(6);
                    }}
                  />
                ) : (
                  <>
                    <TemplateFieldEditor
                      fields={templateFields}
                      content={{ ...templateContent, senderName, recipientName: receiverName }}
                      onChangeField={handleTemplateFieldChange}
                      photos={photos}
                      templateSlug={currentTemplateSlug}
                      onPhotoUpload={handlePhotoUpload}
                      onFilesSelected={(files) => handleFilesSelected(files, null)}
                      onMovePhoto={movePhoto}
                      onUpdatePhotoCaption={(idx, caption) =>
                        setPhotos((prev) => prev.map((p, i) => (i === idx ? { ...p, caption } : p)))
                      }
                      onDeletePhoto={(idx) => {
              pushHistorySnapshot();
              setPhotos((prev) => {
                const next = Array.isArray(prev) ? [...prev] : [];
                if (idx >= 0 && idx < next.length) {
                  next[idx] = null;
                }
                return next;
              });
            }}
                      onReplacePhoto={handleReplacePhoto}
                      onCropPhoto={(idx) => setEditingPhotoIdx(idx)}
                      onReorderPhotos={(fromIdx, toIdx) => {
                        setPhotos((prev) => {
                          const next = [...prev];
                          const [moved] = next.splice(fromIdx, 1);
                          next.splice(toIdx, 0, moved);
                          return next;
                        });
                      }}
                      uploadingPhoto={uploadingPhoto}
                      uploadProgress={uploadProgress}
                      uploadQueue={uploadQueue}
                      photoError={photoError}
                      onRetryPhotoUpload={failedPhotoFiles.length > 0 ? handleRetryPhotoUpload : null}
                      onRetryItem={handleRetryQueueItem}
                      onDismissQueueItem={handleDismissQueueItem}
                      maxPhotos={maxTemplatePhotos}
                      fieldErrors={fieldErrors}
                      musicConfig={resolvedActiveTemplate?.musicConfig || null}
                      musicSelection={musicSelection}
                      onChangeMusic={(nextSel) => {
                        setMusicSelection(nextSel);
                        handleTemplateFieldChange('musicUrl', nextSel?.enabled ? nextSel.storagePath || '' : '');
                      }}
                      occasionSlug={occasionSlug}
                      surpriseId={surpriseId}
                    />

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!validateTemplateFields()) {
                            setErrorMsg('Please fill in all required fields before proceeding.');
                            return;
                          }
                          setErrorMsg('');
                          setStep(6);
                        }}
                        className="w-full py-3 rounded-xl bg-charcoal text-white text-xs font-semibold hover:bg-roseAccent transition flex items-center justify-center gap-1.5"
                      >
                        Continue to Final Preview &amp; Payment <ChevronRight size={14} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {!hasTemplateFields && step === 1 && (
              <div className="space-y-4">
                <h2 className="font-serif text-xl font-semibold text-charcoal">Step 1: Basic Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="basic-senderName" className="text-xs font-semibold text-mutedInk">Your Name (Sender)*</label>
                    <input
                      id="basic-senderName"
                      value={senderName}
                      maxLength={80}
                      aria-invalid={Boolean(fieldErrors.senderName)}
                      aria-describedby={fieldErrors.senderName ? 'basic-err-senderName' : undefined}
                      onChange={(e) => {
                        setSenderName(e.target.value);
                        if (fieldErrors.senderName) setFieldErrors((p) => ({ ...p, senderName: '' }));
                        if (draftError) { setDraftError(''); setDraftStatus('idle'); }
                      }}
                      placeholder="e.g. Aarav"
                      className={`mt-1 w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${
                        fieldErrors.senderName ? 'border-roseAccent bg-rose-50/40' : 'border-borderWarm focus:border-charcoal'
                      }`}
                    />
                    {fieldErrors.senderName && (
                      <p id="basic-err-senderName" role="alert" className="mt-1 text-[11px] text-roseAccent flex items-center gap-1">
                        <AlertCircle size={12} className="shrink-0" /> {fieldErrors.senderName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="basic-receiverName" className="text-xs font-semibold text-mutedInk">Recipient Name*</label>
                    <input
                      id="basic-receiverName"
                      value={receiverName}
                      maxLength={80}
                      aria-invalid={Boolean(fieldErrors.receiverName)}
                      aria-describedby={fieldErrors.receiverName ? 'basic-err-receiverName' : undefined}
                      onChange={(e) => {
                        setReceiverName(e.target.value);
                        if (fieldErrors.receiverName) setFieldErrors((p) => ({ ...p, receiverName: '' }));
                        if (draftError) { setDraftError(''); setDraftStatus('idle'); }
                      }}
                      placeholder="e.g. Priya"
                      className={`mt-1 w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${
                        fieldErrors.receiverName ? 'border-roseAccent bg-rose-50/40' : 'border-borderWarm focus:border-charcoal'
                      }`}
                    />
                    {fieldErrors.receiverName && (
                      <p id="basic-err-receiverName" role="alert" className="mt-1 text-[11px] text-roseAccent flex items-center gap-1">
                        <AlertCircle size={12} className="shrink-0" /> {fieldErrors.receiverName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-mutedInk">Occasion</label>
                    <select
                      value={occasionId}
                      onChange={(e) => {
                        setOccasionId(e.target.value);
                        const occ = occasions.find((o) => o.id === e.target.value);
                        if (occ) setOccasionSlug(occ.slug);
                      }}
                      className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm bg-white"
                    >
                      {occasions.map((o) => (
                        <option key={o.id} value={o.id}>{o.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-mutedInk">Occasion Date</label>
                    <input
                      type="date"
                      value={occasionDate}
                      onChange={(e) => setOccasionDate(e.target.value)}
                      className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="basic-mainHeading" className="flex items-center justify-between text-xs font-semibold text-mutedInk">
                    <span>{prompts.headingLabel}</span>
                    <span className={`text-[10px] font-normal ${mainHeading.length >= 140 ? 'text-amber-700 font-semibold' : ''}`}>
                      {mainHeading.length}/140
                    </span>
                  </label>
                  <input
                    id="basic-mainHeading"
                    value={mainHeading}
                    maxLength={140}
                    onChange={(e) => {
                      setMainHeading(e.target.value);
                      if (fieldErrors.mainHeading) setFieldErrors((p) => ({ ...p, mainHeading: '' }));
                    }}
                    className={`mt-1 w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${
                      fieldErrors.mainHeading ? 'border-roseAccent bg-rose-50/40' : 'border-borderWarm focus:border-charcoal'
                    }`}
                  />
                  {fieldErrors.mainHeading && (
                    <p role="alert" className="mt-1 text-[11px] text-roseAccent flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" /> {fieldErrors.mainHeading}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="basic-personalMessage" className="flex items-center justify-between text-xs font-semibold text-mutedInk">
                    <span>{prompts.messageLabel}</span>
                    <span className={`text-[10px] font-normal ${personalMessage.length >= 1000 ? 'text-amber-700 font-semibold' : ''}`}>
                      {personalMessage.length}/1000
                    </span>
                  </label>
                  <textarea
                    id="basic-personalMessage"
                    rows={3}
                    value={personalMessage}
                    maxLength={1000}
                    onChange={(e) => {
                      setPersonalMessage(e.target.value);
                      if (fieldErrors.personalMessage) setFieldErrors((p) => ({ ...p, personalMessage: '' }));
                    }}
                    className={`mt-1 w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${
                      fieldErrors.personalMessage ? 'border-roseAccent bg-rose-50/40' : 'border-borderWarm focus:border-charcoal'
                    }`}
                  />
                  {fieldErrors.personalMessage && (
                    <p role="alert" className="mt-1 text-[11px] text-roseAccent flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" /> {fieldErrors.personalMessage}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-mutedInk">Select Plan</label>
                    {templateAvailability.minPlanId !== 'basic' && (
                      <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                        {templateAvailability.availabilityLabel}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-1">
                    {plans.map((p) => {
                      const isAllowed = templateAvailability.availablePlans.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={!isAllowed}
                          onClick={() => handleSelectPlan(p.id)}
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold transition ${
                            !isAllowed
                              ? 'bg-stone-100 text-stone-400 border-stone-200 cursor-not-allowed opacity-70'
                              : selectedPlan === p.id
                              ? 'bg-charcoal text-white border-charcoal'
                              : 'bg-white border-borderWarm hover:border-charcoal'
                          }`}
                        >
                          <div>{p.name}</div>
                          <div className="text-[10px] opacity-80">
                            {isAllowed
                              ? formatInr(Math.max(Number(p.price_paise || 0), Number(specialPricePaise || 0)))
                              : 'Tier locked'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold text-charcoal">Step 2: Photos & Memories</h2>
                  <span className="text-xs text-mutedInk">{photos.length} / {currentPlan.max_photos} photos</span>
                </div>

                {hasAestheticGallery && (
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                      Photo Arrangement
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {getArrangementsForLayout(activeLayoutKey).map((arr) => (
                        <button
                          key={arr.id}
                          type="button"
                          onClick={() => setLayoutArrangement(arr.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            layoutArrangement === arr.id
                              ? 'bg-charcoal text-white border-charcoal'
                              : 'bg-white border-borderWarm text-charcoal hover:border-charcoal'
                          }`}
                        >
                          {arr.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <PhotoUploadManager
                  photos={photos}
                  maxPhotos={currentPlan.max_photos}
                  templateSlug={currentTemplateSlug}
                  uploadingPhoto={uploadingPhoto}
                  uploadQueue={uploadQueue}
                  photoError={photoError}
                  allowCaptions={true}
                  onFilesSelected={(files) => handleFilesSelected(files, null)}
                  onRetryItem={handleRetryQueueItem}
                  onDismissQueueItem={handleDismissQueueItem}
                  onRetryAll={failedPhotoFiles.length > 0 ? handleRetryPhotoUpload : null}
                  onCropPhoto={(idx) => setEditingPhotoIdx(idx)}
                  onReplacePhoto={handleReplacePhoto}
                  onMovePhoto={movePhoto}
                  onDeletePhoto={(idx) => {
              pushHistorySnapshot();
              setPhotos((prev) => {
                const next = Array.isArray(prev) ? [...prev] : [];
                if (idx >= 0 && idx < next.length) {
                  next[idx] = null;
                }
                return next;
              });
            }}
                  onUpdateCaption={(idx, val) =>
                    setPhotos((prev) => prev.map((item, i) => (i === idx ? { ...item, caption: val } : item)))
                  }
                  onReorderPhotos={(fromIdx, toIdx) => {
                    setPhotos((prev) => {
                      const next = [...prev];
                      const [moved] = next.splice(fromIdx, 1);
                      next.splice(toIdx, 0, moved);
                      return next;
                    });
                  }}
                />
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="font-serif text-xl font-semibold text-charcoal">Step 3: Background Music</h2>
                {!currentPlan.allow_music ? (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-2">
                    <p className="font-semibold">Music selection is available on Premium (₹79) and Ultimate (₹99).</p>
                    <button
                      type="button"
                      onClick={() => handleSelectPlan('premium')}
                      className="px-3 py-1.5 rounded-lg bg-charcoal text-white font-semibold"
                    >
                      Switch to Premium (₹79)
                    </button>
                  </div>
                ) : (
                  <MusicSelector
                    value={musicSelection}
                    onChange={(nextSel) => setMusicSelection(nextSel)}
                    occasionSlug={occasionSlug}
                    supportsBuiltInMusic={resolvedActiveTemplate?.musicConfig?.supportsBuiltInMusic !== false}
                    supportsCustomMusic={resolvedActiveTemplate?.musicConfig?.supportsCustomMusic !== false}
                    surpriseId={surpriseId}
                  />
                )}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2 className="font-serif text-xl font-semibold text-charcoal">Step 4: Personal Messages</h2>
                {isImageFirst && (
                  <label className="flex items-center justify-between p-3 rounded-xl border border-borderWarm bg-canvas cursor-pointer">
                    <div>
                      <p className="text-xs font-semibold text-charcoal">Include Story & Letter Blocks</p>
                      <p className="text-[11px] text-mutedInk">Keep off for a pure photo-first visual keepsake</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={includeStoryText}
                      onChange={(e) => setIncludeStoryText(e.target.checked)}
                      className="w-4 h-4 accent-roseAccent"
                    />
                  </label>
                )}
                <div>
                  <label className="text-xs font-semibold text-mutedInk">{prompts.memoryLabel}</label>
                  <textarea
                    rows={3}
                    value={favoriteMemory}
                    onChange={(e) => setFavoriteMemory(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-mutedInk">{prompts.specialLabel}</label>
                  <textarea
                    rows={3}
                    value={whySpecial}
                    onChange={(e) => setWhySpecial(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-mutedInk">Personal Letter</label>
                  <textarea
                    rows={4}
                    value={personalLetter}
                    onChange={(e) => setPersonalLetter(e.target.value)}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-borderWarm text-sm"
                  />
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <h2 className="font-serif text-xl font-semibold text-charcoal">Step 5: Layout, Interactive & Theme</h2>
                <div>
                  <label className="text-xs font-semibold text-mutedInk">Visual Layout Style</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-1 max-h-48 overflow-y-auto pr-1">
                    {AESTHETIC_LAYOUT_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setLayoutType(cat.id);
                          setThemeId(cat.theme);
                          setLayoutArrangement('default');
                          setIncludeStoryText(!cat.imageFirst);
                        }}
                        className={`p-2 rounded-xl border text-left transition ${
                          layoutType === cat.id ? 'bg-charcoal text-white border-charcoal' : 'bg-white border-borderWarm hover:border-charcoal'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: cat.palette.bg }}
                          />
                          <span className="text-[11px] font-semibold truncate">{cat.shortLabel}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-mutedInk">Color Theme</label>
                  <div className="grid grid-cols-3 gap-2 mt-1">
                    {THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setThemeId(t.id)}
                        className={`py-2 rounded-xl border text-xs font-semibold ${
                          themeId === t.id ? 'bg-charcoal text-white border-charcoal' : 'border-borderWarm'
                        }`}
                      >
                        {t.name}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between p-3 rounded-xl border border-borderWarm">
                  <span className="text-xs font-semibold">Open Your Gift Reveal</span>
                  <input type="checkbox" checked={enableGiftBox} onChange={(e) => setEnableGiftBox(e.target.checked)} />
                </label>
                {enableGiftBox && (
                  <input
                    value={giftText}
                    onChange={(e) => setGiftText(e.target.value)}
                    placeholder="Hidden gift message..."
                    className="w-full px-3.5 py-2 rounded-xl border border-borderWarm text-xs"
                  />
                )}

                <label className="flex items-center justify-between p-3 rounded-xl border border-borderWarm">
                  <span className="text-xs font-semibold">Interactive Question</span>
                  <input type="checkbox" checked={enableQuestion} onChange={(e) => setEnableQuestion(e.target.checked)} />
                </label>
                {enableQuestion && (
                  <input
                    value={questionPrompt}
                    onChange={(e) => setQuestionPrompt(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-borderWarm text-xs"
                  />
                )}

                <label className="flex items-center justify-between p-3 rounded-xl border border-borderWarm">
                  <span className="text-xs font-semibold">Memory Cards / Reasons</span>
                  <input type="checkbox" checked={enableReasons} onChange={(e) => setEnableReasons(e.target.checked)} />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl border border-borderWarm">
                  <span className="text-xs font-semibold">Countdown Timer</span>
                  <input type="checkbox" checked={enableCountdown} onChange={(e) => setEnableCountdown(e.target.checked)} />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl border border-borderWarm">
                  <span className="text-xs font-semibold">Memory Timeline (Premium+)</span>
                  <input
                    type="checkbox"
                    checked={enableTimeline}
                    disabled={!currentPlan.allow_timeline}
                    onChange={(e) => setEnableTimeline(e.target.checked)}
                  />
                </label>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-5">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-charcoal">Step 6: Choose Your Plan & Checkout</h2>
                  <p className="text-xs text-mutedInk mt-1">
                    Same fixed pricing across every occasion and template. Prices are validated server-side before Razorpay payment.
                  </p>
                </div>

                {/* Pricing Selection (All 3 Plans + Comparison) */}
                <GlobalPricingCards
                  plans={plans}
                  selectedPlanId={selectedPlan}
                  onSelectPlan={handleSelectPlan}
                  showComparison={true}
                  compact={true}
                />

                <button
                  type="button"
                  onClick={() => openQuickPreview(true)}
                  className="w-full py-2.5 rounded-xl border border-borderWarm text-xs font-semibold flex items-center justify-center gap-2 hover:border-charcoal"
                >
                  <Eye size={14} /> Preview Full Website
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-mutedInk flex items-center gap-1">
                      <Lock size={11} /> Optional Passcode
                    </label>
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (e.target.value.trim()) setRemoveExistingPassword(false);
                      }}
                      placeholder={hasExistingPassword && !removeExistingPassword ? 'Leave blank to keep current' : 'Leave blank for open link'}
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-borderWarm text-xs"
                    />
                    {hasExistingPassword && !removeExistingPassword && (
                      <div className="mt-1 flex items-center justify-between text-[11px]">
                        <span className="text-emerald-700 font-medium">Passcode is set</span>
                        <button
                          type="button"
                          onClick={() => {
                            setRemoveExistingPassword(true);
                            setPassword('');
                          }}
                          className="text-roseAccent hover:underline"
                        >
                          Remove passcode
                        </button>
                      </div>
                    )}
                    {removeExistingPassword && (
                      <p className="mt-1 text-[11px] text-amber-700">
                        Passcode will be removed when you save.
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-mutedInk">Custom URL Slug</label>
                    <input
                      value={customSlug}
                      disabled={!currentPlan.allow_custom_slug}
                      onChange={(e) => setCustomSlug(e.target.value)}
                      placeholder={currentPlan.allow_custom_slug ? 'e.g. for-priya' : 'Premium / Ultimate only'}
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-borderWarm text-xs disabled:opacity-50"
                    />
                  </div>
                </div>

                {(password.trim().length > 0 || (hasExistingPassword && !removeExistingPassword)) && (
                  <div className="p-3 rounded-xl bg-canvas border border-borderWarm space-y-1">
                    <label htmlFor="passcode-hint-input" className="text-xs font-semibold text-charcoal block">
                      Optional Passcode Hint
                    </label>
                    <input
                      id="passcode-hint-input"
                      type="text"
                      maxLength={160}
                      value={passwordHint}
                      onChange={(e) => setPasswordHint(e.target.value)}
                      placeholder="e.g. Our special date"
                      className="w-full px-3 py-2 rounded-xl border border-borderWarm bg-white text-xs"
                    />
                    <p className="text-[11px] text-mutedInk">
                      Help the recipient remember the passcode without revealing it directly. Shown only if they tap &ldquo;Need a hint?&rdquo;.
                    </p>
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon code"
                    className="flex-1 px-3 py-2 rounded-xl border border-borderWarm text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 rounded-xl border border-charcoal text-xs font-semibold"
                  >
                    Apply
                  </button>
                </div>
                {couponMessage && <p className="text-xs text-roseAccent">{couponMessage}</p>}

                {/* Complete Order Summary */}
                <div className="p-4 rounded-xl bg-canvas border border-borderWarm space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-mutedInk">Occasion</span>
                    <span className="font-medium capitalize">{(occasions.find((o) => o.id === occasionId)?.name || occasionSlug || 'Surprise').replace(/-/g, ' ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mutedInk">Template</span>
                    <span className="font-medium">{activeTemplate?.name || mainHeading || 'Custom Template'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mutedInk">Selected Plan</span>
                    <span className="font-semibold text-charcoal">
                      {currentPlan.name} – {formatInr(effectiveGrossPaise)}
                      {isSignaturePrice ? ' (Signature Edition)' : currentPlan.is_recommended ? ' (Recommended)' : ''}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-borderWarm/60 space-y-1">
                    <p className="font-semibold text-charcoal">Included in {currentPlan.name}</p>
                    <ul className="space-y-1 text-[11px] text-mutedInk">
                      {planBreakdown.included.map((feat) => (
                        <li key={feat} className="flex items-center gap-1.5">
                          <Check size={12} className="text-emerald-600 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    {planBreakdown.unavailable.length > 0 && (
                      <div className="pt-1.5">
                        <p className="text-[11px] font-medium text-mutedInk/80">Not included in {currentPlan.name}:</p>
                        <ul className="space-y-0.5 text-[11px] text-mutedInk/70">
                          {planBreakdown.unavailable.map((feat) => (
                            <li key={feat}>— {feat}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-borderWarm/60">
                    <span className="text-mutedInk">Base Price</span>
                    <span>{formatInr(effectiveGrossPaise)}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount</span>
                      <span>-{formatInr(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-sm pt-2 border-t border-borderWarm">
                    <span>Final Payable Amount</span>
                    <span>{formatInr(finalPaise)}</span>
                  </div>
                </div>

                {publishError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2"
                  >
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p>{publishError}</p>
                      <button
                        type="button"
                        onClick={() => handlePayAndPublish()}
                        disabled={paying}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold underline hover:text-rose-900"
                      >
                        <RefreshCw size={11} /> Try again
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handlePayAndPublish()}
                  disabled={paying}
                  className="w-full py-3.5 rounded-xl bg-charcoal text-white text-sm font-semibold hover:bg-roseAccent transition flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {paying ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <CreditCard size={16} />
                  )}
                  <span>
                    {paying
                      ? publishStage === 'saving'
                        ? 'Saving draft...'
                        : publishStage === 'initiating'
                        ? 'Starting checkout...'
                        : publishStage === 'verifying'
                        ? 'Verifying payment...'
                        : publishStage === 'publishing'
                        ? 'Publishing surprise...'
                        : 'Processing...'
                      : `Pay ${formatInr(finalPaise)} & Publish`}
                  </span>
                </button>
              </div>
            )}

            {/* Step Navigation Footer */}
            {(!hasTemplateFields || step === 6) && (
              <div className="flex items-center justify-between pt-4 border-t border-borderWarm">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => (hasTemplateFields ? 1 : Math.max(1, s - 1)))}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-borderWarm text-xs font-semibold disabled:opacity-40"
                >
                  <ChevronLeft size={14} /> {hasTemplateFields ? 'Back to Customize' : 'Back'}
                </button>
                {step < 6 && !hasTemplateFields && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.min(6, s + 1))}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-charcoal text-white text-xs font-semibold"
                  >
                    Next Step <ChevronRight size={14} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Real-Time Preview */}
        <div className={`lg:col-span-7 space-y-3 min-w-0 ${mobilePane === 'editor' ? 'hidden lg:block' : ''}`}>
          <div className="flex items-center justify-between bg-white px-4 py-2.5 rounded-xl border border-borderWarm">
            <span className="text-xs font-semibold text-mutedInk">Live Real-Time Preview</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`p-1.5 rounded-lg ${previewDevice === 'desktop' ? 'bg-charcoal text-white' : 'text-mutedInk'}`}
                aria-label="Desktop preview"
              >
                <Monitor size={14} />
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`p-1.5 rounded-lg ${previewDevice === 'mobile' ? 'bg-charcoal text-white' : 'text-mutedInk'}`}
                aria-label="Mobile preview"
              >
                <Smartphone size={14} />
              </button>
            </div>
          </div>

          <div className="flex justify-center">
            <div
              className={`border border-borderWarm rounded-2xl overflow-hidden shadow-sm transition-all max-h-[75vh] overflow-y-auto ${
                previewDevice === 'mobile' ? 'w-full max-w-[375px]' : 'w-full'
              }`}
            >
              <SurpriseRenderer
                surprise={liveSurpriseObj}
                isPreview={true}
                disableAudio={fullPreviewOpen || (isCompactViewport && mobilePane === 'editor')}
              />
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Mobile & Tablet Floating Quick Preview Button (never shown on desktop split layout) */}
      {!fullPreviewOpen && !authModalOpen && mobilePane === 'editor' && !(hasTemplateFields && step !== 6 && studioMode === 'visual') && (
        <button
          ref={quickPreviewBtnRef}
          type="button"
          onClick={() => openQuickPreview(false)}
          aria-label="Open quick preview of your surprise"
          style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }}
          className="lg:hidden fixed right-4 z-40 inline-flex items-center gap-2 min-h-[48px] px-5 py-3 rounded-full bg-charcoal text-white text-sm font-semibold shadow-lg hover:bg-roseAccent active:scale-95 transition focus:outline-none focus:ring-2 focus:ring-roseAccent focus:ring-offset-2"
        >
          <Eye size={18} aria-hidden="true" />
          <span>Preview</span>
        </button>
      )}

      {/* Full Website / Mobile Quick Preview Modal */}
      {fullPreviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Live template preview"
          className="fixed inset-0 z-50 bg-black/75 flex flex-col"
        >
          <div
            className="bg-white px-4 py-3 flex items-center justify-between gap-2 border-b border-borderWarm shrink-0"
            style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-charcoal truncate">
                {activeTemplate?.name ? `${activeTemplate.name} · Preview` : 'Live Preview'}
              </p>
              <p className="text-[10px] text-mutedInk hidden sm:block">
                Exact responsive template rendered with your changes
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPreviewShowIntro((v) => !v)}
                className="px-2.5 py-2 rounded-lg border border-borderWarm text-[11px] font-semibold text-charcoal hover:border-charcoal min-h-[36px]"
              >
                {previewShowIntro ? 'Show Content' : 'Opening Gate'}
              </button>
              <button
                ref={previewCloseBtnRef}
                type="button"
                onClick={closeQuickPreview}
                aria-label="Close preview and return to editing"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-charcoal text-white text-xs font-semibold hover:bg-roseAccent transition min-h-[36px] focus:outline-none focus:ring-2 focus:ring-roseAccent focus:ring-offset-1"
              >
                <X size={14} aria-hidden="true" />
                <span>Back to Edit</span>
              </button>
            </div>
          </div>
          <div
            className="flex-1 overflow-y-auto bg-canvas overscroll-contain"
            style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
          >
            <SurpriseRenderer
              surprise={liveSurpriseObj}
              isPreview={true}
              showIntroGate={previewShowIntro}
              key={previewShowIntro ? 'intro-preview' : 'content-preview'}
            />
          </div>
        </div>
      )}
      {/* Interactive Photo Crop & Framing Modal */}
      <PhotoCropModal
        isOpen={editingPhotoIdx !== null || cropQueue.length > 0}
        imageSrc={
          editingPhotoIdx !== null
            ? photos[editingPhotoIdx]?.url || photos[editingPhotoIdx]?.src
            : cropQueue[0]?.objectUrl
        }
        fileName={
          editingPhotoIdx !== null
            ? photos[editingPhotoIdx]?.caption || `Photo ${editingPhotoIdx + 1}`
            : cropQueue[0]?.file?.name || 'Photo'
        }
        slotSpec={
          editingPhotoIdx !== null
            ? getSlotSpecForTemplate(currentTemplateSlug, editingPhotoIdx)
            : cropQueue[0]?.slotSpec
        }
        initialCrop={
          editingPhotoIdx !== null
            ? photos[editingPhotoIdx]?.crop
            : cropQueue[0]?.initialCrop
        }
        initialCaption={
          editingPhotoIdx !== null
            ? photos[editingPhotoIdx]?.caption || ''
            : cropQueue[0]?.initialCaption || ''
        }
        queueInfo={
          editingPhotoIdx === null && cropQueue.length > 0
            ? {
                current: framedPendingItems.length + 1,
                total: framedPendingItems.length + cropQueue.length,
              }
            : null
        }
        onCancel={handleCancelCropModal}
        onSave={handleSaveCropModal}
      />

      {/* Inline Studio Auth Modal (zero state loss for guests) */}
      <StudioAuthModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingAuthAction(null);
        }}
        actionLabel={pendingAuthAction === 'publish' ? 'publish & pay for your surprise' : 'save your draft'}
        onSuccess={() => {
          const action = pendingAuthAction;
          setAuthModalOpen(false);
          setPendingAuthAction(null);
          if (action === 'publish') {
            handlePayAndPublish(true);
          } else if (action === 'save') {
            saveDraft(false, true);
          }
        }}
      />
    </div>
  );
};

export default CreateSurprise;
