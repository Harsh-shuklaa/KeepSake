import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Check, Sparkles, Gift, Heart, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/apiClient';
import { AestheticGalleryRenderer } from '../components/templates/TemplateLayouts';
import { LAYOUT_CATEGORY_MAP, resolveTemplateStyleTags, getArrangementsForLayout } from '../lib/aestheticTemplates';
import UniversalTemplateRenderer from '../engine/UniversalTemplateRenderer';
import { resolveTemplate, DEDICATED_COMPONENT_KEYS } from '../engine/templateRegistry';
import { getTemplatePlanAvailability } from '../lib/pricing';

const TemplatePreview = () => {
  const { slug } = useParams();
  const [template, setTemplate] = useState(null);
  const [occasion, setOccasion] = useState(null);
  const [loading, setLoading] = useState(true);

  // Interactive demo states
  const [candlesLit, setCandlesLit] = useState([true, true, true]);
  const [giftOpened, setGiftOpened] = useState(false);
  const [hugSent, setHugSent] = useState(false);
  const [flippedIdx, setFlippedIdx] = useState(null);
  const [arrangement, setArrangement] = useState('default');

  useEffect(() => {
    setLoading(true);
    setArrangement('default');
    apiRequest(`/api/templates/${encodeURIComponent(slug)}`)
      .then((res) => {
        setTemplate(res.template || null);
        setOccasion(res.occasion || null);
        if (res.template?.name) document.title = `${res.template.name} Demo — Keepsake`;
      })
      .catch(() => setTemplate(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const layout = template?.layout_configuration?.layout || 'editorial-card';
  const palette = template?.layout_configuration?.palette || { bg: '#FAF8F5', accent: '#D96C83' };
  const demo = template?.layout_configuration?.demo || {
    title: template?.name || 'Special Surprise',
    subtitle: template?.description || '',
  };
  const isDark =
    palette.bg === '#1C1917' ||
    palette.bg === '#141211' ||
    palette.bg === '#181512' ||
    layout === 'cinematic-experience' ||
    layout === 'retro-film';
  const isAestheticLayout = Boolean(
    LAYOUT_CATEGORY_MAP[layout] || layout === 'polaroid-grid' || layout === 'cinematic-editorial'
  );
  const resolvedTpl = template ? resolveTemplate(template.slug, template) : null;
  const isRegisteredSpecial = Boolean(
    resolvedTpl && DEDICATED_COMPONENT_KEYS.has(resolvedTpl.componentKey)
  );
  const isBirthdayTemplate = resolvedTpl?.componentKey === 'birthday';
  const isAnniversaryTemplate = resolvedTpl?.componentKey === 'anniversary';
  const isValentineTemplate = resolvedTpl?.componentKey === 'valentine';
  const isBestFriendTemplate = resolvedTpl?.componentKey === 'best-friend';
  const birthdayMeta = isBirthdayTemplate ? resolvedTpl.raw : null;
  const bestFriendMeta = isBestFriendTemplate ? resolvedTpl.raw : null;
  const valentineMeta = isValentineTemplate ? resolvedTpl.raw : null;
  const styleTags = template ? resolveTemplateStyleTags(template) : [];

  const blowCandle = (idx) => {
    const next = [...candlesLit];
    next[idx] = false;
    setCandlesLit(next);
    if (next.every((c) => !c)) {
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 w-full">
        <Link
          to={
            isValentineTemplate
              ? '/explore?occasion=valentines-day'
              : isBestFriendTemplate
              ? '/explore?occasion=best-friend'
              : isAnniversaryTemplate
              ? '/explore?occasion=anniversary'
              : isBirthdayTemplate
              ? '/explore?occasion=birthday'
              : '/explore'
          }
          className="inline-flex items-center gap-1.5 text-sm text-mutedInk hover:text-charcoal mb-6"
        >
          <ArrowLeft size={16} />{' '}
          {isValentineTemplate
            ? 'Back to Valentine Templates'
            : isBestFriendTemplate
            ? 'Back to Best Friend Templates'
            : isAnniversaryTemplate
            ? 'Back to Anniversary Templates'
            : isBirthdayTemplate
            ? 'Back to Birthday Templates'
            : 'Back to Marketplace'}
        </Link>

        {loading ? (
          <div className="h-96 rounded-2xl bg-stone-200/60 animate-pulse" />
        ) : !template ? (
          <div className="saas-card p-10 text-center space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-charcoal">Template not found</h2>
            <Link to="/explore" className="inline-block px-5 py-2.5 rounded-xl bg-charcoal text-white text-sm font-semibold">
              Browse Templates
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LIVE INTERACTIVE DEMO STAGE */}
            <div className="lg:col-span-8 saas-card overflow-hidden">
              <div className="px-4 py-2.5 bg-[#F4F1EE] border-b border-borderWarm flex items-center justify-between text-xs text-mutedInk">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-charcoal text-white text-[10px] font-bold tracking-wider uppercase">
                    DEMO
                  </span>
                  <span>Interactive Live Preview · {layout}</span>
                </div>
                <span className="font-mono hidden sm:inline">keepsake.app/templates/{template.slug}/demo</span>
              </div>

              {isRegisteredSpecial ? (
                <div className="max-h-[760px] overflow-y-auto">
                  <UniversalTemplateRenderer
                    templateId={template.slug}
                    templateConfig={template}
                    mode="full-preview"
                  />
                </div>
              ) : (
              <div
                className="p-8 sm:p-14 min-h-[460px] flex flex-col items-center justify-center text-center space-y-8 transition-colors"
                style={{
                  backgroundColor: palette.bg,
                  color: isDark ? '#FAF8F5' : '#24211F',
                }}
              >
                <span
                  className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
                  style={{ backgroundColor: `${palette.accent}22`, color: palette.accent }}
                >
                  {occasion?.name || template.tier}
                </span>

                <div className="space-y-3 max-w-lg">
                  <h2 className="font-serif text-3xl sm:text-5xl font-semibold">{demo.title}</h2>
                  <p className="text-sm sm:text-base opacity-80">{demo.subtitle}</p>
                </div>

                {/* Interactive Cake Demo */}
                {layout === 'interactive-cake' && (
                  <div className="space-y-4">
                    <div className="flex justify-center gap-6">
                      {candlesLit.map((lit, i) => (
                        <button
                          key={i}
                          onClick={() => blowCandle(i)}
                          className="flex flex-col items-center gap-1 group"
                        >
                          <Flame
                            size={28}
                            className={lit ? 'text-amber-500 fill-amber-400 animate-pulse' : 'text-stone-300'}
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
                        <p className="font-serif text-lg font-semibold">“A special evening is waiting for us.”</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Interactive Virtual Hug Demo */}
                {layout === 'virtual-hug' && (
                  <div className="space-y-3">
                    <button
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

                {/* Timeline / Countdown / Letter / Grid Preview */}
                {!isAestheticLayout && !['interactive-cake', 'gift-box-reveal', 'virtual-hug', 'flip-cards'].includes(layout) && (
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
            </div>

            {/* TEMPLATE DETAILS & CTA */}
            <div className="lg:col-span-4 saas-card p-6 sm:p-8 space-y-6">
              {(() => {
                const availability = getTemplatePlanAvailability(template);
                return (
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-roseSoft text-roseAccent">
                    {availability.minPlanId === 'basic' ? 'All 3 Plans' : availability.availabilityLabel}
                  </span>
                  <span className="text-xl font-bold text-charcoal">
                    {availability.badgeLabel}
                  </span>
                </div>
                <p className="text-[11px] text-mutedInk mt-2">
                  {availability.availabilityLabel}. Choose Basic (₹49), Premium (₹79), or Ultimate (₹99) after customization.
                </p>
                <h1 className="font-serif text-3xl font-semibold text-charcoal mt-4">{template.name}</h1>
                <p className="text-sm text-mutedInk mt-2 leading-relaxed">{template.description}</p>
                {styleTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {styleTags.map((tag) => (
                      <span key={tag} className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-canvas border border-borderWarm text-charcoal">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
                );
              })()}

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal mb-3">
                  {birthdayMeta || valentineMeta || bestFriendMeta ? 'Included Features' : 'Included Sections'}
                </h3>
                <ul className="space-y-2 text-sm text-mutedInk">
                  {(bestFriendMeta?.includedFeatures || valentineMeta?.includedFeatures || birthdayMeta?.includedFeatures || (Array.isArray(template.supported_sections) ? template.supported_sections : [])).map((sec, i) => (
                    <li key={i} className="flex items-center gap-2 capitalize">
                      <Check size={15} className="text-roseAccent" /> {String(sec).replace('_', ' ')}
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={`/create?template=${template.slug}${
                  isValentineTemplate ? '&occasion=valentines-day' : isBestFriendTemplate ? '&occasion=best-friend' : isBirthdayTemplate ? '&occasion=birthday' : occasion?.slug ? `&occasion=${occasion.slug}` : ''
                }`}
                className="w-full py-3.5 rounded-xl bg-charcoal text-white text-sm font-semibold hover:bg-roseAccent transition flex items-center justify-center gap-2"
              >
                <Sparkles size={16} /> Customize This Template
              </Link>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default TemplatePreview;
