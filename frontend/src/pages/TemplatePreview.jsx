import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, Gift, Heart, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TemplatePreviewStage from '../components/preview/TemplatePreviewStage';
import TemplateInfoPanel from '../components/preview/TemplateInfoPanel';
import { apiRequest } from '../lib/apiClient';
import { AestheticGalleryRenderer } from '../components/templates/TemplateLayouts';
import {
  LAYOUT_CATEGORY_MAP,
  resolveTemplateStyleTags,
  getArrangementsForLayout,
} from '../lib/aestheticTemplates';
import UniversalTemplateRenderer from '../engine/UniversalTemplateRenderer';
import { resolveTemplate, DEDICATED_COMPONENT_KEYS } from '../engine/templateRegistry';
import { OCCASION_MAP } from '../engine/occasionRegistry';
import { getTemplatePlanAvailability } from '../lib/pricing';
import { resolveMusicSelection } from '../lib/musicLibrary';

const TemplatePreview = () => {
  const { slug } = useParams();
  const [template, setTemplate] = useState(null);
  const [occasion, setOccasion] = useState(null);
  const [loading, setLoading] = useState(true);

  // Interactive demo states for non-dedicated aesthetic/interactive layouts
  const [candlesLit, setCandlesLit] = useState([true, true, true]);
  const [giftOpened, setGiftOpened] = useState(false);
  const [hugSent, setHugSent] = useState(false);
  const [flippedIdx, setFlippedIdx] = useState(null);
  const [arrangement, setArrangement] = useState('default');

  // Music playback state (only active when template supports music & track URL is available)
  const audioRef = useRef(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setArrangement('default');
    setCandlesLit([true, true, true]);
    setGiftOpened(false);
    setHugSent(false);
    setFlippedIdx(null);
    setIsMusicPlaying(false);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current = null;
    }

    apiRequest(`/api/templates/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (cancelled) return;
        const apiTemplate = res?.template || null;
        if (apiTemplate) {
          setTemplate(apiTemplate);
          setOccasion(res.occasion || null);
          if (apiTemplate.name) document.title = `${apiTemplate.name} Preview — Keepsake`;
          return;
        }
        // Fallback to single frontend registry when API returns empty
        const local = resolveTemplate(slug);
        if (local) {
          setTemplate(local.raw || local);
          setOccasion(OCCASION_MAP[local.occasionSlug] || null);
          document.title = `${local.name} Preview — Keepsake`;
        } else {
          setTemplate(null);
        }
      })
      .catch(() => {
        if (cancelled) return;
        const local = resolveTemplate(slug);
        if (local) {
          setTemplate(local.raw || local);
          setOccasion(OCCASION_MAP[local.occasionSlug] || null);
          document.title = `${local.name} Preview — Keepsake`;
        } else {
          setTemplate(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const resolvedTpl = useMemo(
    () => (template ? resolveTemplate(template.slug || slug, template) : null),
    [template, slug]
  );

  const layout =
    template?.layout_configuration?.layout ||
    resolvedTpl?.componentId ||
    'editorial-card';
  const palette =
    template?.layout_configuration?.palette ||
    resolvedTpl?.stylingConfiguration?.palette || { bg: '#FAF8F5', accent: '#D96C83' };
  const demo = useMemo(
    () =>
      template?.layout_configuration?.demo ||
      resolvedTpl?.defaultContent || {
        title: template?.name || 'Special Surprise',
        subtitle: template?.description || '',
      },
    [template, resolvedTpl]
  );

  const isDark =
    palette.bg === '#1C1917' ||
    palette.bg === '#141211' ||
    palette.bg === '#181512' ||
    layout === 'cinematic-experience' ||
    layout === 'retro-film';

  const isAestheticLayout = Boolean(
    LAYOUT_CATEGORY_MAP[layout] || layout === 'polaroid-grid' || layout === 'cinematic-editorial'
  );

  const isRegisteredSpecial = Boolean(
    resolvedTpl && DEDICATED_COMPONENT_KEYS.has(resolvedTpl.componentKey)
  );

  const styleTags = useMemo(
    () => (template ? resolveTemplateStyleTags(template) : resolvedTpl?.styleTags || []),
    [template, resolvedTpl]
  );

  const occasionSlug =
    occasion?.slug ||
    (resolvedTpl?.occasionSlug && resolvedTpl.occasionSlug !== 'general'
      ? resolvedTpl.occasionSlug
      : '');
  const occasionMeta = occasionSlug ? OCCASION_MAP[occasionSlug] : null;
  const occasionName = occasion?.name || occasionMeta?.name || '';

  // Sections for multi-page/section navigation
  const sections = useMemo(() => {
    const raw =
      template?.supported_sections ||
      resolvedTpl?.supportedInteractions ||
      [];
    return Array.isArray(raw) ? raw.filter(Boolean) : [];
  }, [template, resolvedTpl]);

  // Features list for info panel
  const features = useMemo(() => {
    const rawIncluded =
      resolvedTpl?.raw?.includedFeatures ||
      resolvedTpl?.supportedFeatures ||
      template?.includedFeatures;
    if (Array.isArray(rawIncluded) && rawIncluded.length > 0) {
      return rawIncluded;
    }
    return sections;
  }, [resolvedTpl, template, sections]);

  // Animation & Music capability flags (only show controls when supported)
  const supportsAnimation =
    resolvedTpl?.animationConfiguration?.enabled !== false &&
    template?.animation_configuration?.enabled !== false;

  const supportsMusic = Boolean(
    resolvedTpl?.musicConfig?.supportsMusic ||
      template?.customization_options?.allowMusic
  );

  const resolvedMusic = useMemo(() => {
    if (!supportsMusic) {
      return { enabled: false, isAvailable: false, url: '', title: '' };
    }
    return resolveMusicSelection({
      musicTrackId: resolvedTpl?.musicConfig?.defaultMusic || '',
      musicUrl: demo?.musicUrl || '',
    });
  }, [supportsMusic, resolvedTpl, demo]);

  // Manage real audio element only when a valid playable URL exists
  useEffect(() => {
    if (!supportsMusic || !resolvedMusic.isAvailable || !resolvedMusic.url) {
      setIsMusicPlaying(false);
      return;
    }
    const audio = new Audio(resolvedMusic.url);
    audio.loop = true;
    audio.volume = 0.5;
    audio.preload = 'none';
    audio.onerror = () => setIsMusicPlaying(false);
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeAttribute('src');
      audioRef.current = null;
      setIsMusicPlaying(false);
    };
  }, [supportsMusic, resolvedMusic.isAvailable, resolvedMusic.url]);

  const toggleMusicPlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isMusicPlaying) {
      audio.pause();
      setIsMusicPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsMusicPlaying(true))
        .catch(() => setIsMusicPlaying(false));
    }
  };

  const availability = template
    ? getTemplatePlanAvailability(resolvedTpl?.raw || template)
    : null;

  const customizeUrl = template
    ? `/create?template=${encodeURIComponent(template.slug || slug)}${
        availability?.minPlanId ? `&tier=${encodeURIComponent(availability.minPlanId)}` : ''
      }${occasionSlug ? `&occasion=${encodeURIComponent(occasionSlug)}` : ''}`
    : '/create';

  const backLink = occasionSlug
    ? `/explore?occasion=${encodeURIComponent(occasionSlug)}`
    : '/explore';
  const backLabel = occasionName ? `Back to ${occasionName} Templates` : 'Back to Templates';

  const blowCandle = (idx) => {
    const next = [...candlesLit];
    next[idx] = false;
    setCandlesLit(next);
    if (next.every((c) => !c)) {
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-1 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 lg:pb-14 w-full">
        {/* Top Breadcrumb Bar */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link
            to={backLink}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-mutedInk hover:text-charcoal transition"
          >
            <ArrowLeft size={16} />
            <span className="truncate">{backLabel}</span>
          </Link>

          {template && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-mutedInk">
              <span className="w-1.5 h-1.5 rounded-full bg-roseAccent" aria-hidden="true" />
              Interactive Template Showcase
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 h-[620px] rounded-3xl bg-stone-200/60 animate-pulse" />
            <div className="lg:col-span-4 h-[460px] rounded-3xl bg-stone-200/60 animate-pulse" />
          </div>
        ) : !template ? (
          <div className="bg-white border border-borderWarm rounded-3xl p-12 text-center space-y-4 max-w-lg mx-auto my-12 shadow-sm">
            <h2 className="font-serif text-3xl font-semibold text-charcoal">Template not found</h2>
            <p className="text-sm text-mutedInk">
              We couldn&apos;t locate this template preview. Explore our full collection to find the right Keepsake.
            </p>
            <Link
              to="/explore"
              className="inline-flex items-center justify-center px-6 py-3 rounded-2xl bg-charcoal text-white text-sm font-semibold hover:bg-roseAccent transition"
            >
              Browse Templates
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
            {/* MAIN PREMIUM PREVIEW STAGE */}
            <div className="lg:col-span-8 xl:col-span-9 min-w-0">
              <TemplatePreviewStage
                template={template}
                sections={sections}
                supportsAnimation={supportsAnimation}
                supportsMusic={supportsMusic}
                musicState={{
                  isAvailable: resolvedMusic.isAvailable,
                  isPlaying: isMusicPlaying,
                  title: resolvedMusic.title,
                  togglePlay: toggleMusicPlay,
                }}
                customizeSlot={
                  <Link
                    to={customizeUrl}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-charcoal text-white text-xs font-semibold hover:bg-roseAccent transition"
                  >
                    <Sparkles size={13} />
                    Customize
                  </Link>
                }
              >
                {isRegisteredSpecial ? (
                  <UniversalTemplateRenderer
                    templateId={template.slug || slug}
                    templateConfig={template}
                    mode="full-preview"
                  />
                ) : (
                  <div
                    className="p-8 sm:p-14 min-h-[520px] flex flex-col items-center justify-center text-center space-y-8 transition-colors"
                    style={{
                      backgroundColor: palette.bg,
                      color: isDark ? '#FAF8F5' : '#24211F',
                    }}
                  >
                    <span
                      className="px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
                      style={{ backgroundColor: `${palette.accent}22`, color: palette.accent }}
                    >
                      {occasionName || template.tier}
                    </span>

                    <div className="space-y-3 max-w-lg">
                      <h2 className="font-serif text-3xl sm:text-5xl font-semibold leading-tight">
                        {demo.title || template.name}
                      </h2>
                      <p className="text-sm sm:text-base opacity-80 leading-relaxed">
                        {demo.subtitle || template.description}
                      </p>
                    </div>

                    {/* Interactive Cake Demo */}
                    {layout === 'interactive-cake' && (
                      <div className="space-y-4">
                        <div className="flex justify-center gap-6">
                          {candlesLit.map((lit, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => blowCandle(i)}
                              className="flex flex-col items-center gap-1 group"
                            >
                              <Flame
                                size={28}
                                className={
                                  lit ? 'text-amber-500 fill-amber-400 animate-pulse' : 'text-stone-300'
                                }
                              />
                              <div className="w-3 h-10 rounded bg-roseAccent/80" />
                            </button>
                          ))}
                        </div>
                        <p className="text-xs opacity-75">
                          {candlesLit.every((c) => !c)
                            ? 'Wish made! Gift unlocked!'
                            : 'Tap each candle flame to blow it out'}
                        </p>
                      </div>
                    )}

                    {/* Interactive Gift Box Demo */}
                    {layout === 'gift-box-reveal' && (
                      <div className="space-y-3">
                        {!giftOpened ? (
                          <button
                            type="button"
                            onClick={() => {
                              setGiftOpened(true);
                              confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
                            }}
                            className="px-6 py-3.5 rounded-xl text-white text-sm font-semibold shadow-md inline-flex items-center gap-2"
                            style={{ backgroundColor: palette.accent }}
                          >
                            <Gift size={18} /> Tap to Open Surprise Box
                          </button>
                        ) : (
                          <div className="p-5 rounded-2xl bg-white text-charcoal border border-borderWarm shadow-sm max-w-sm">
                            <p className="font-serif text-lg font-semibold">
                              &ldquo;A special evening is waiting for us.&rdquo;
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Interactive Virtual Hug Demo */}
                    {layout === 'virtual-hug' && (
                      <div className="space-y-3">
                        <button
                          type="button"
                          onClick={() => {
                            setHugSent(true);
                            confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
                          }}
                          className="px-6 py-3.5 rounded-full text-white text-sm font-semibold shadow-md inline-flex items-center gap-2"
                          style={{ backgroundColor: palette.accent }}
                        >
                          <Heart size={16} className="fill-white" />
                          {hugSent ? 'Virtual Hug Received!' : 'Tap for a Virtual Hug'}
                        </button>
                      </div>
                    )}

                    {/* Interactive Flip Cards Demo */}
                    {layout === 'flip-cards' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-xl">
                        {[
                          { front: 'Reason #1', back: 'Your laugh brightens every room.' },
                          { front: 'Reason #2', back: 'You always listen with your heart.' },
                          { front: 'Reason #3', back: 'Life feels lighter with you.' },
                        ].map((card, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setFlippedIdx(flippedIdx === i ? null : i)}
                            className="p-5 rounded-xl bg-white text-charcoal border border-borderWarm shadow-sm text-sm font-medium min-h-[100px] flex items-center justify-center transition"
                          >
                            {flippedIdx === i ? card.back : card.front}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Aesthetic Visual Layout Demo */}
                    {isAestheticLayout && (
                      <div className="w-full text-left space-y-4">
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          {getArrangementsForLayout(layout).map((arr) => (
                            <button
                              key={arr.id}
                              type="button"
                              onClick={() => setArrangement(arr.id)}
                              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition border ${
                                arrangement === arr.id
                                  ? 'bg-white text-charcoal border-white shadow-sm'
                                  : isDark
                                  ? 'bg-white/10 text-white/85 border-white/20 hover:bg-white/20'
                                  : 'bg-white/70 text-charcoal border-borderWarm hover:bg-white'
                              }`}
                            >
                              {arr.label}
                            </button>
                          ))}
                        </div>
                        <AestheticGalleryRenderer layout={layout} arrangement={arrangement} />
                      </div>
                    )}

                    {/* Fallback Section Preview */}
                    {!isAestheticLayout &&
                      !['interactive-cake', 'gift-box-reveal', 'virtual-hug', 'flip-cards'].includes(
                        layout
                      ) && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-xl text-left">
                          <div className="p-4 rounded-xl bg-white/90 text-charcoal border border-borderWarm shadow-sm">
                            <p className="text-[10px] uppercase tracking-wider text-mutedInk">Section 1</p>
                            <p className="font-serif font-semibold mt-1">Personal Letter</p>
                          </div>
                          <div className="p-4 rounded-xl bg-white/90 text-charcoal border border-borderWarm shadow-sm">
                            <p className="text-[10px] uppercase tracking-wider text-mutedInk">Section 2</p>
                            <p className="font-serif font-semibold mt-1">Memory Gallery</p>
                          </div>
                          <div className="p-4 rounded-xl bg-white/90 text-charcoal border border-borderWarm shadow-sm">
                            <p className="text-[10px] uppercase tracking-wider text-mutedInk">Section 3</p>
                            <p className="font-serif font-semibold mt-1">Final Keepsake</p>
                          </div>
                        </div>
                      )}
                  </div>
                )}
              </TemplatePreviewStage>
            </div>

            {/* TEMPLATE INFORMATION PANEL */}
            <div className="lg:col-span-4 xl:col-span-3 min-w-0">
              <TemplateInfoPanel
                template={resolvedTpl || template}
                occasionName={occasionName}
                sections={sections}
                features={features}
                styleTags={styleTags}
                supportsAnimation={supportsAnimation}
                supportsMusic={supportsMusic}
                customizeUrl={customizeUrl}
              />
            </div>
          </div>
        )}
      </main>

      {/* Mobile Sticky Customize Bar */}
      {template && !loading && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-borderWarm px-4 pt-3 pb-safe shadow-[0_-8px_24px_-12px_rgba(37,34,31,0.16)]">
          <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
            <div className="min-w-0">
              <p className="font-serif text-sm font-semibold text-charcoal truncate">
                {template.name}
              </p>
              <p className="text-xs text-mutedInk font-medium">
                ₹{availability?.startingPriceInr ?? 49}{' '}
                <span className="font-normal">
                  {availability?.minPlanId === 'basic' ? 'starting' : 'onwards'}
                </span>
              </p>
            </div>
            <Link
              to={customizeUrl}
              className="shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-charcoal text-white text-xs font-semibold hover:bg-roseAccent transition"
            >
              <Sparkles size={14} />
              Customize
            </Link>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default TemplatePreview;
