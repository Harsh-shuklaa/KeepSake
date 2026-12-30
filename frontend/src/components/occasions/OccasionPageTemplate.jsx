import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  FileEdit,
  Lock,
  Palette,
  Send,
} from 'lucide-react';
import Navbar from '../Navbar';
import Footer from '../Footer';
import TemplateCard from '../marketplace/TemplateCard';
import UniversalTemplateRenderer from '../../engine/UniversalTemplateRenderer';
import {
  ALL_REGISTERED_TEMPLATES,
  resolveTemplate,
  validateTemplateDefinition,
} from '../../engine/templateRegistry';
import {
  GLOBAL_PLANS,
  formatInr,
  getEffectiveTemplatePricePaise,
  getTemplatePlanAvailability,
  isTemplateAvailable as isDbTemplateAvailable,
  pickOneTemplatePerPrice,
} from '../../lib/pricing';
import { getOccasionPersonality } from '../../lib/occasionPersonalities';
import { getStitchOccasionImage } from '../../lib/stitchOccasionImages';
import { getOccasionFallbackImage } from '../../lib/occasionCardArtwork';

const STEP_ICONS = [Palette, FileEdit, Eye, Send];

const normalizeForCard = (tpl, occasionSlug) => {
  if (!tpl) return null;
  const resolved = resolveTemplate(tpl.slug || tpl.id, tpl.raw || tpl);
  if (resolved) {
    return {
      ...resolved,
      occasionSlug: resolved.occasionSlug || occasionSlug || 'general',
      raw: tpl.raw || tpl,
    };
  }
  return {
    ...tpl,
    occasionSlug: tpl.occasionSlug || occasionSlug || 'general',
    thumbnail: tpl.thumbnail || tpl.thumbnail_url || tpl.preview_image_url || null,
    isActive: tpl.isActive !== false && tpl.is_active !== false,
    raw: tpl.raw || tpl,
  };
};

const isTemplateAvailable = (tpl) => {
  if (!tpl) return false;
  if (!isDbTemplateAvailable(tpl)) return false;
  return validateTemplateDefinition(tpl).valid;
};

/**
 * Sorts templates strictly:
 * 1. Available templates first, Coming Soon templates last.
 * 2. Within each group: cheapest -> most expensive (using actual price/plan).
 * 3. Tie-breakers: displayOrder asc, then name asc.
 */
const sortAvailableThenPriceAsc = (list, plans) => {
  return [...list].sort((a, b) => {
    const availA = isTemplateAvailable(a) ? 0 : 1;
    const availB = isTemplateAvailable(b) ? 0 : 1;
    if (availA !== availB) return availA - availB;

    const priceDiff =
      getEffectiveTemplatePricePaise(a, plans) - getEffectiveTemplatePricePaise(b, plans);
    if (priceDiff !== 0) return priceDiff;

    const orderA = Number(a?.displayOrder ?? a?.display_order ?? a?.raw?.display_order ?? 999);
    const orderB = Number(b?.displayOrder ?? b?.display_order ?? b?.raw?.display_order ?? 999);
    if (orderA !== orderB) return orderA - orderB;

    return String(a?.name || '').localeCompare(String(b?.name || ''));
  });
};

const HeroPreviewFrame = ({ template, fallbackImage, backupImage, occasionName, dotClass }) => {
  const [imgError, setImgError] = useState(false);
  const thumb = template?.thumbnail;

  return (
    <div className="rounded-xl bg-white border border-borderWarm shadow-lg overflow-hidden">
      <div className="bg-surfaceLow px-4 py-2.5 border-b border-borderWarm flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-stitchAccent" />
          <span className="w-2.5 h-2.5 rounded-full bg-stitchGold" />
          <span className="w-2.5 h-2.5 rounded-full bg-stitchSecondary" />
        </div>
        <span className="text-[11px] font-medium text-mutedInk bg-white px-3 py-0.5 rounded-full border border-borderWarm truncate max-w-[190px]">
          keepsake.gift/{template?.slug || 'preview'}
        </span>
        <Lock size={13} className="text-mutedInk shrink-0" />
      </div>

      <div className="p-5 sm:p-6 bg-canvas flex flex-col gap-3.5">
        <div className="flex items-center justify-between text-xs text-mutedInk">
          <span className="uppercase tracking-wider font-semibold">{occasionName} Edition</span>
          <span className={`w-2 h-2 rounded-full ${dotClass}`} />
        </div>

        <div className="relative rounded-lg overflow-hidden bg-white p-2 border border-borderWarm shadow-sm h-48 sm:h-56">
          {thumb && !imgError ? (
            <img
              src={thumb}
              alt={template?.name || occasionName}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover rounded"
            />
          ) : template ? (
            <div className="w-full h-full overflow-hidden rounded">
              <UniversalTemplateRenderer
                templateId={template.slug}
                templateConfig={template.raw || template}
                mode="marketplace-preview"
              />
            </div>
          ) : (
            <img
              src={fallbackImage}
              alt={occasionName}
              onError={(e) => {
                if (backupImage && e.currentTarget.src !== backupImage) {
                  e.currentTarget.src = backupImage;
                }
              }}
              className="w-full h-full object-cover rounded"
            />
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="min-w-0">
            <h2 className="font-serif text-lg sm:text-xl font-medium text-charcoal truncate">
              {template?.name || `${occasionName} Keepsake`}
            </h2>
            <p className="text-xs text-mutedInk">
              {template ? 'Interactive live preview' : 'New collection in crafting'}
            </p>
          </div>
          {template ? (
            <Link
              to={`/templates/${template.slug}/demo`}
              className="inline-flex items-center rounded-full bg-stitchAccent text-charcoal px-4 py-1.5 text-xs font-medium hover:opacity-90 transition shrink-0"
            >
              Preview
            </Link>
          ) : (
            <Link
              to="/explore"
              className="inline-flex items-center rounded-full border border-charcoal text-charcoal px-4 py-1.5 text-xs font-medium hover:bg-stitchSecondary transition shrink-0"
            >
              Explore
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default function OccasionPageTemplate({
  slug,
  occasion,
  templates = [],
  plans = GLOBAL_PLANS,
  loading = false,
  error = '',
  customInteractiveSection = null,
}) {
  const [tierFilter, setTierFilter] = useState('all');
  const [openFaq, setOpenFaq] = useState(0);

  const occasionName = occasion?.name || slug?.replace(/-/g, ' ') || 'Occasion';
  const personality = useMemo(() => getOccasionPersonality(slug, occasion), [slug, occasion]);
  const activePlans = plans && plans.length > 0 ? plans : GLOBAL_PLANS;

  // Deduplicate, normalize, and sort: Available first -> Cheapest to most expensive -> Coming Soon last
  const sortedTemplates = useMemo(() => {
    const bySlug = new Map();
    for (const rawTpl of templates || []) {
      const normalized = normalizeForCard(rawTpl, slug);
      if (normalized?.slug && !bySlug.has(normalized.slug)) {
        bySlug.set(normalized.slug, normalized);
      }
    }
    return sortAvailableThenPriceAsc(Array.from(bySlug.values()), activePlans);
  }, [templates, slug, activePlans]);

  const availableTemplates = useMemo(
    () => sortedTemplates.filter((t) => isTemplateAvailable(t)),
    [sortedTemplates]
  );

  const filteredTemplates = useMemo(() => {
    if (tierFilter === 'all') {
      return pickOneTemplatePerPrice(availableTemplates, activePlans);
    }
    const list = sortedTemplates.filter(
      (t) => getTemplatePlanAvailability(t.raw || t, activePlans).minPlanId === tierFilter
    );
    return sortAvailableThenPriceAsc(list, activePlans);
  }, [sortedTemplates, availableTemplates, tierFilter, activePlans]);

  // For Coming Soon occasions (no templates yet), surface 3 available keepsakes sorted by price
  const suggestedAvailable = useMemo(() => {
    if (availableTemplates.length > 0) return [];
    const pool = ALL_REGISTERED_TEMPLATES.filter((t) => isTemplateAvailable(t));
    return sortAvailableThenPriceAsc(pool, activePlans).slice(0, 3);
  }, [availableTemplates.length, activePlans]);

  const heroPrimaryTemplate = availableTemplates[0] || sortedTemplates[0] || null;
  const heroSecondaryTemplate = availableTemplates[1] || sortedTemplates[1] || null;
  const occasionImage = getStitchOccasionImage(slug);
  const fallbackArtwork = getOccasionFallbackImage(occasion || { slug, name: occasionName });
  const isComingSoonOccasion =
    occasion?.availabilityStatus === 'coming_soon' || sortedTemplates.length === 0;

  const startingPrice = availableTemplates[0]
    ? getTemplatePlanAvailability(availableTemplates[0].raw || availableTemplates[0], activePlans)
        .startingPriceInr
    : 49;

  const primaryCtaHref = heroPrimaryTemplate
    ? `/create?occasion=${encodeURIComponent(slug)}&template=${encodeURIComponent(heroPrimaryTemplate.slug)}`
    : `/explore?sort=price-asc`;

  const tierTabs = [
    { id: 'all', label: 'All Plans' },
    ...activePlans.map((p) => ({
      id: p.id,
      label: `${p.name} · ${formatInr(p.price_paise)}`,
    })),
  ];

  return (
    <div className="min-h-screen bg-canvas text-charcoal flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-1" id="top">
        {loading ? (
          <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-12 space-y-10">
            <div className="h-5 w-28 rounded-full bg-stitchSecondary/60 animate-pulse" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-4">
                <div className="h-7 w-40 rounded-full bg-stitchSecondary/60 animate-pulse" />
                <div className="h-14 w-full rounded-2xl bg-stitchSecondary/50 animate-pulse" />
                <div className="h-20 w-5/6 rounded-2xl bg-stitchSecondary/40 animate-pulse" />
              </div>
              <div className="lg:col-span-7 h-80 lg:h-[440px] rounded-3xl bg-stitchSecondary/50 animate-pulse" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-stitchSecondary/40 animate-pulse" />
              ))}
            </div>
          </section>
        ) : error || !occasion ? (
          <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-20">
            <div className="editorial-card p-10 max-w-lg mx-auto text-center space-y-4">
              <h1 className="font-serif text-3xl font-medium text-charcoal">Occasion Not Found</h1>
              <p className="text-sm text-mutedInk leading-relaxed">
                {error || 'We could not find this occasion. Browse all occasions to discover active templates.'}
              </p>
              <Link
                to="/occasions"
                className="inline-flex items-center justify-center rounded-full bg-stitchAccent text-charcoal px-7 py-3 text-sm font-medium hover:-translate-y-0.5 transition"
              >
                Browse All Occasions
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* 1. HERO SECTION — Matches Homepage HomeHero Layout & Design Language */}
            <section className="relative overflow-hidden">
              <div
                className="pointer-events-none absolute inset-0"
                style={{ background: personality.heroGradient }}
                aria-hidden="true"
              />

              <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-16 lg:pb-24">
                <Link
                  to="/occasions"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-mutedInk hover:text-charcoal transition mb-6 sm:mb-8"
                >
                  <ArrowLeft size={15} />
                  <span>All Occasions</span>
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
                  {/* Left Copy */}
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="lg:col-span-5 flex flex-col items-start gap-5 lg:gap-6"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-4 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em] ${personality.eyebrowClass}`}
                      >
                        {personality.eyebrow}
                      </span>
                      {isComingSoonOccasion && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white border border-borderWarm px-3 py-1 text-[11px] font-semibold text-mutedInk">
                          <Clock size={12} /> Coming Soon
                        </span>
                      )}
                    </div>

                    <h1 className="font-serif text-[36px] leading-[42px] sm:text-[48px] sm:leading-[56px] lg:text-[58px] lg:leading-[66px] tracking-[-0.5px] lg:tracking-[-0.8px] font-medium text-charcoal text-balance">
                      {personality.headline}
                      {personality.headlineAccent ? (
                        <>
                          {' '}
                          <em className="italic font-normal">{personality.headlineAccent}</em>
                        </>
                      ) : null}
                    </h1>

                    <p className="text-base sm:text-lg leading-relaxed text-mutedInk max-w-prose">
                      {personality.subtitle}
                    </p>

                    <div className="flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
                      <Link
                        to={primaryCtaHref}
                        className="inline-flex items-center justify-center rounded-full bg-stitchAccent text-charcoal px-7 py-3.5 text-[15px] font-medium transition-transform duration-150 hover:-translate-y-0.5 shadow-sm"
                      >
                        {heroPrimaryTemplate ? 'Create Your Gift' : 'Explore Available Gifts'}
                      </Link>
                      <a
                        href="#templates"
                        className="inline-flex items-center justify-center rounded-full border border-charcoal bg-transparent text-charcoal px-7 py-3.5 text-[15px] font-medium transition-colors duration-150 hover:bg-stitchSecondary"
                      >
                        Explore Templates
                      </a>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-2.5 sm:gap-6 pt-3 border-t border-borderWarm w-full text-sm text-mutedInk">
                      {personality.trustPoints.map((point) => (
                        <div key={point} className="flex items-center gap-1.5">
                          <CheckCircle2 size={15} className="text-stitchGold shrink-0" />
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Right Visual Composition — Desktop Layered Mockups */}
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.08 }}
                    className={`hidden lg:block lg:col-span-7 relative rounded-3xl ${personality.frameBgClass} border border-borderWarm p-7 xl:p-8`}
                  >
                    <div className="grid grid-cols-12 gap-5 items-center">
                      <div className="col-span-7">
                        <HeroPreviewFrame
                          template={heroPrimaryTemplate}
                          fallbackImage={occasionImage}
                          backupImage={fallbackArtwork}
                          occasionName={occasionName}
                          dotClass={personality.dotClass}
                        />
                      </div>

                      <div className="col-span-5 flex flex-col gap-4">
                        <div className="rounded-xl bg-white border border-borderWarm p-3.5 shadow-md rotate-1">
                          <div className="rounded-lg overflow-hidden mb-2.5 h-32 bg-surfaceLow">
                            {heroSecondaryTemplate?.thumbnail ? (
                              <img
                                src={heroSecondaryTemplate.thumbnail}
                                alt={heroSecondaryTemplate.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <img
                                src={occasionImage}
                                alt={`${occasionName} keepsake`}
                                onError={(e) => {
                                  if (e.currentTarget.src !== fallbackArtwork) {
                                    e.currentTarget.src = fallbackArtwork;
                                  }
                                }}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                            {personality.vibeLabel}
                          </span>
                          <p className="font-serif text-lg font-medium text-charcoal mt-0.5 line-clamp-1">
                            {heroSecondaryTemplate?.name || `${occasionName} Memories`}
                          </p>
                          <p className="text-xs text-mutedInk mt-0.5">
                            {availableTemplates.length > 0
                              ? `${availableTemplates.length} templates • From ₹${startingPrice}`
                              : 'Curated designs coming soon'}
                          </p>
                        </div>

                        <div className="rounded-xl bg-stitchAccentSoft/80 border border-stitchAccent/40 p-4 shadow-sm -rotate-1">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoal/75">
                            One-Time Keepsake
                          </span>
                          <p className="font-serif text-lg font-medium text-charcoal mt-0.5">
                            Personalize &amp; Share
                          </p>
                          <p className="text-xs text-mutedInk mt-1 leading-relaxed">
                            No app or login needed for the recipient to open your surprise link.
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Mobile / Tablet Compact Preview Frame */}
                  <div
                    className={`lg:hidden rounded-2xl ${personality.frameBgClass} border border-borderWarm p-4`}
                  >
                    <HeroPreviewFrame
                      template={heroPrimaryTemplate}
                      fallbackImage={occasionImage}
                      backupImage={fallbackArtwork}
                      occasionName={occasionName}
                      dotClass={personality.dotClass}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 2. TEMPLATE COLLECTION — Available First, Cheapest → Most Expensive, Coming Soon Last */}
            <section
              id="templates"
              className="bg-surfaceLow py-16 lg:py-24 border-t border-borderWarm"
            >
              <div className="max-w-[1320px] mx-auto px-5 sm:px-8 space-y-8 lg:space-y-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div className="max-w-2xl">
                    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-mutedInk">
                      {isComingSoonOccasion ? 'Coming Soon Collection' : `${occasionName} Collection`}
                    </span>
                    <h2 className="font-serif text-[32px] leading-[38px] lg:text-[44px] lg:leading-[52px] tracking-[-0.4px] font-medium text-charcoal mt-1.5">
                      {isComingSoonOccasion
                        ? `${occasionName} Templates Are Coming Soon`
                        : `Choose Your ${occasionName} Design`}
                    </h2>
                    <p className="text-sm sm:text-base text-mutedInk mt-2">
                      {isComingSoonOccasion
                        ? `We are crafting bespoke ${occasionName} experiences. Meanwhile, explore our ready-to-customize Keepsake templates below.`
                        : 'One available template per price tier — click Browse All to explore every design sorted by price.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {!isComingSoonOccasion && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-borderWarm px-3.5 py-2 text-xs font-medium text-mutedInk">
                        <ArrowUpDown size={13} className="text-charcoal" />
                        Price: Low to High
                      </span>
                    )}
                    <Link
                      to={
                        isComingSoonOccasion
                          ? '/explore?sort=price-asc'
                          : `/explore?occasion=${encodeURIComponent(slug)}&sort=price-asc`
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-charcoal bg-transparent text-charcoal px-5 py-2.5 text-sm font-medium transition-colors hover:bg-stitchSecondary"
                    >
                      <span>Browse All</span>
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>

                {/* Tier Filter Pills */}
                {!isComingSoonOccasion && sortedTemplates.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter templates by plan">
                    {tierTabs.map((tab) => {
                      const active = tierFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setTierFilter(tab.id)}
                          className={`rounded-full px-4 sm:px-5 py-2 text-xs sm:text-[13px] font-medium transition-colors ${
                            active
                              ? 'bg-charcoal text-white'
                              : 'bg-white border border-borderWarm text-mutedInk hover:text-charcoal hover:border-charcoal'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {isComingSoonOccasion ? (
                  <div className="space-y-8">
                    <div className="rounded-3xl bg-white border border-borderWarm p-8 sm:p-10 text-center space-y-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-stitchSecondary px-4 py-1.5 text-xs font-semibold text-charcoal">
                        <Clock size={13} /> Coming Soon
                      </span>
                      <h3 className="font-serif text-2xl sm:text-3xl font-medium text-charcoal">
                        Dedicated {occasionName} Designs Are On the Way
                      </h3>
                      <p className="text-sm sm:text-base text-mutedInk max-w-xl mx-auto leading-relaxed">
                        You can still create a beautiful personalized {occasionName.toLowerCase()} surprise today using any of our live templates below and customizing the text and photos.
                      </p>
                      <div className="pt-1">
                        <Link
                          to="/explore?sort=price-asc"
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-7 py-3 text-sm font-medium transition-transform hover:-translate-y-0.5"
                        >
                          <span>Browse All Templates</span>
                          <ArrowRight size={15} />
                        </Link>
                      </div>
                    </div>

                    {suggestedAvailable.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {suggestedAvailable.map((tpl) => (
                          <TemplateCard key={tpl.slug} template={tpl} occasionName="Available Now" />
                        ))}
                      </div>
                    )}
                  </div>
                ) : filteredTemplates.length === 0 ? (
                  <div className="rounded-3xl bg-white border border-borderWarm p-8 sm:p-10 text-center space-y-3">
                    <p className="font-serif text-xl text-charcoal">
                      No templates in this plan tier yet.
                    </p>
                    <p className="text-sm text-mutedInk">
                      Try viewing all plans to see every available {occasionName} design.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTierFilter('all')}
                      className="inline-flex items-center justify-center rounded-full bg-stitchAccent text-charcoal px-6 py-2.5 text-sm font-medium"
                    >
                      Show All {occasionName} Templates
                    </button>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <div
                      className={`grid grid-cols-1 md:grid-cols-2 ${
                        filteredTemplates.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
                      } gap-6`}
                    >
                      {filteredTemplates.map((tpl) => (
                        <TemplateCard
                          key={tpl.slug}
                          template={tpl}
                          occasionName={occasionName}
                        />
                      ))}
                    </div>
                    {tierFilter === 'all' && sortedTemplates.length > filteredTemplates.length && (
                      <div className="text-center">
                        <Link
                          to={`/explore?occasion=${encodeURIComponent(slug)}&sort=price-asc`}
                          className="inline-flex items-center justify-center gap-2 rounded-full border border-charcoal bg-white text-charcoal px-7 py-3 text-sm font-medium transition-colors hover:bg-stitchSecondary"
                        >
                          <span>
                            Browse All {occasionName} Templates ({sortedTemplates.length})
                          </span>
                          <ArrowRight size={15} />
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Optional Occasion Interactive Moment Preview */}
            {customInteractiveSection && (
              <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
                {customInteractiveSection}
              </section>
            )}

            {/* 3. HOW IT WORKS — Matches Homepage 4-Step Editorial Cards */}
            <section className="bg-canvas py-16 lg:py-24 border-t border-borderWarm">
              <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
                <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
                  <h2 className="font-serif text-[32px] leading-[38px] lg:text-[44px] lg:leading-[52px] tracking-[-0.4px] font-medium text-charcoal">
                    Your {occasionName} Gift, Made in Minutes.
                  </h2>
                  <p className="text-base sm:text-lg text-mutedInk mt-3">
                    From first spark to shareable surprise in just a few simple steps.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
                  {personality.howItWorks.slice(0, 4).map((item, idx) => {
                    const Icon = STEP_ICONS[idx] || Palette;
                    return (
                      <div
                        key={item.step || idx}
                        className="rounded-3xl bg-white border border-borderWarm p-6 flex flex-col gap-5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-stitchAccentSoft text-charcoal text-xs font-semibold tabular-nums">
                            {item.step || `0${idx + 1}`}
                          </span>
                          <Icon size={18} className="text-mutedInk" />
                        </div>
                        <div>
                          <h3 className="font-serif text-xl font-medium text-charcoal">
                            {item.title}
                          </h3>
                          <p className="text-sm text-mutedInk mt-1.5 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 4. PRICING SECTION — Matches Homepage Pricing Cards */}
            <section className="bg-surfaceLow py-16 lg:py-24 border-t border-borderWarm">
              <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
                <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
                  <h2 className="font-serif text-[32px] leading-[38px] lg:text-[44px] lg:leading-[52px] tracking-[-0.4px] font-medium text-charcoal">
                    A Little Something for Every Budget.
                  </h2>
                  <p className="text-base sm:text-lg text-mutedInk mt-3">
                    One-time payment per gift. Zero subscriptions.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                  {activePlans.map((plan) => {
                    const isPopular = Boolean(plan.is_recommended || plan.id === 'premium');
                    return (
                      <article
                        key={plan.id}
                        className={`h-full rounded-3xl bg-white p-7 sm:p-8 flex flex-col justify-between gap-6 ${
                          isPopular
                            ? 'border-2 border-stitchGold shadow-md relative'
                            : 'border border-borderWarm'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-mutedInk">
                              {plan.name}
                            </span>
                            {isPopular && (
                              <span className="inline-flex items-center rounded-full bg-stitchGold text-charcoal px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                                Most Popular
                              </span>
                            )}
                          </div>
                          <div className="mt-2 flex items-baseline gap-1.5">
                            <span className="font-serif text-4xl sm:text-5xl font-medium text-charcoal tabular-nums">
                              {formatInr(plan.price_paise)}
                            </span>
                            <span className="text-sm text-mutedInk">per gift</span>
                          </div>
                          <p className="text-sm sm:text-base text-mutedInk mt-2">{plan.tagline}</p>

                          <ul className="mt-6 space-y-3 border-t border-borderWarm pt-6">
                            {(plan.features || []).slice(0, 4).map((feat, idx) => (
                              <li key={idx} className="flex items-start gap-2.5 text-sm text-charcoal">
                                <Check size={16} className="text-mutedInk shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <Link
                          to={`/explore?tier=${plan.id}${!isComingSoonOccasion ? `&occasion=${encodeURIComponent(slug)}` : ''}&sort=price-asc`}
                          className={`inline-flex items-center justify-center rounded-full py-3 px-6 text-[15px] font-medium transition ${
                            isPopular
                              ? 'bg-stitchAccent text-charcoal hover:-translate-y-0.5'
                              : 'border border-charcoal text-charcoal hover:bg-stitchSecondary'
                          }`}
                        >
                          Explore {plan.name}
                        </Link>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 5. FAQS */}
            <section className="max-w-3xl mx-auto px-5 sm:px-8 py-16 lg:py-20 space-y-6">
              <div className="text-center space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-mutedInk">
                  Questions &amp; Answers
                </span>
                <h2 className="font-serif text-[28px] leading-[34px] sm:text-[36px] sm:leading-[44px] font-medium text-charcoal">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="space-y-3">
                {personality.faqs.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-2xl bg-white border border-borderWarm overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left"
                      >
                        <span className="text-sm sm:text-base font-medium text-charcoal">
                          {item.q}
                        </span>
                        <ChevronDown
                          size={17}
                          className={`shrink-0 text-mutedInk transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 sm:px-6 pb-5 text-sm text-mutedInk leading-relaxed">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 6. FINAL EMOTIONAL CTA — Matches Homepage Final CTA */}
            <section className="max-w-[1320px] mx-auto px-5 sm:px-8 pb-16 lg:pb-24">
              <div className="rounded-3xl bg-stitchSecondary border border-borderWarm p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
                <div className="lg:col-span-7 flex flex-col items-start gap-4">
                  <h2 className="font-serif text-[30px] leading-[36px] lg:text-[44px] lg:leading-[52px] tracking-[-0.4px] font-medium text-charcoal text-balance">
                    {personality.ctaTitle}
                  </h2>
                  <p className="text-base sm:text-lg text-mutedInk">
                    {personality.ctaSubtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      to={primaryCtaHref}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-8 py-4 text-[15px] font-medium transition-transform hover:-translate-y-0.5 shadow-sm"
                    >
                      <span>{personality.ctaButton}</span>
                      <ArrowRight size={17} />
                    </Link>
                    <Link
                      to="/explore?sort=price-asc"
                      className="inline-flex items-center justify-center rounded-full border border-charcoal bg-transparent text-charcoal px-7 py-4 text-[15px] font-medium transition-colors hover:bg-white/60"
                    >
                      Browse All Templates
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5 flex items-center justify-center lg:justify-end gap-4">
                  <div className="w-36 sm:w-44 rounded-lg bg-white p-2 border border-borderWarm shadow-md -rotate-3">
                    <img
                      src={heroPrimaryTemplate?.thumbnail || occasionImage}
                      alt={`${occasionName} preview`}
                      loading="lazy"
                      onError={(e) => {
                        if (e.currentTarget.src !== fallbackArtwork) {
                          e.currentTarget.src = fallbackArtwork;
                        }
                      }}
                      className="w-full h-32 sm:h-36 object-cover rounded-sm"
                    />
                  </div>
                  <div className="w-36 sm:w-44 rounded-lg bg-white p-2 border border-borderWarm shadow-md rotate-3">
                    <img
                      src={heroSecondaryTemplate?.thumbnail || occasionImage}
                      alt={`${occasionName} keepsake`}
                      loading="lazy"
                      onError={(e) => {
                        if (e.currentTarget.src !== fallbackArtwork) {
                          e.currentTarget.src = fallbackArtwork;
                        }
                      }}
                      className="w-full h-32 sm:h-36 object-cover rounded-sm"
                    />
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
