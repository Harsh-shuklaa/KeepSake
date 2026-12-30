import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Mail, Music, Crown } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import UniversalTemplateRenderer from '../engine/UniversalTemplateRenderer';
import { apiRequest } from '../lib/apiClient';
import {
  OCCASIONS_CATALOG,
  DISCOVERY_CATEGORIES,
  FEATURED_OCCASION_SLUGS,
  resolveOccasion,
} from '../engine/occasionRegistry';
import { ALL_REGISTERED_TEMPLATES, resolveTemplate } from '../engine/templateRegistry';
import {
  GLOBAL_PLANS,
  getTemplatePlanAvailability,
  isTemplateAvailable,
  mergeGlobalPlans,
  sortTemplatesByPriceAsc,
} from '../lib/pricing';
import { getStitchOccasionImage } from '../lib/stitchOccasionImages';
import { getOccasionFallbackImage } from '../lib/occasionCardArtwork';

const OccasionTemplatePreviewCard = ({ template, plans }) => {
  const [imgError, setImgError] = useState(false);
  const available = isTemplateAvailable(template);
  const availability = getTemplatePlanAvailability(template.raw || template, plans);
  const priceInr = availability.startingPriceInr;
  const isSignature = available && priceInr > 99;
  const CardWrapper = available ? Link : 'div';
  const wrapperProps = available
    ? { to: `/templates/${template.slug}/demo` }
    : { 'aria-disabled': true };

  return (
    <CardWrapper
      {...wrapperProps}
      className={`group flex flex-col rounded-2xl bg-white border overflow-hidden transition-all duration-200 min-w-[235px] sm:min-w-0 snap-start shrink-0 sm:shrink ${
        !available
          ? 'border-borderWarm/80 opacity-85 cursor-not-allowed select-none'
          : isSignature
          ? 'border-[#C6A46D] ring-1 ring-[#C6A46D]/25 hover:border-[#9E7B42] hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(37,34,31,0.09)]'
          : 'border-borderWarm hover:border-charcoal hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(37,34,31,0.09)]'
      }`}
    >
      <div className="relative h-44 sm:h-48 bg-surfaceLow overflow-hidden">
        {template.thumbnail && !imgError ? (
          <img
            src={template.thumbnail}
            alt={template.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover ${
              available ? 'transition-transform duration-500 group-hover:scale-105' : 'opacity-75'
            }`}
          />
        ) : (
          <div className="absolute inset-0">
            <UniversalTemplateRenderer
              templateId={template.slug}
              templateConfig={template.raw || template}
              mode="marketplace-preview"
            />
          </div>
        )}

        {available ? (
          <span
            className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm border ${
              isSignature
                ? 'bg-gradient-to-r from-[#25221F] to-[#3A3027] text-[#F2CA50] border-[#C6A46D]'
                : availability.minPlanId === 'ultimate'
                ? 'bg-charcoal text-[#D4AF37] border-charcoal'
                : availability.minPlanId === 'premium'
                ? 'bg-lavenderSoft text-lavenderAccent border-lavenderAccent/30'
                : 'bg-white/95 text-charcoal border-borderWarm'
            }`}
          >
            {isSignature && <Crown size={10} aria-hidden="true" />}
            ₹{priceInr}
          </span>
        ) : (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm bg-stone-900/90 text-white border border-stone-800">
            Coming Soon
          </span>
        )}
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col gap-1 flex-1 justify-between">
        <div>
          <h4 className={`font-serif text-base sm:text-lg font-medium text-charcoal leading-snug line-clamp-1 ${
            available ? 'group-hover:text-roseAccent transition-colors' : ''
          }`}>
            {template.name}
          </h4>
          <p className="text-[11px] sm:text-xs text-mutedInk line-clamp-1 mt-0.5">
            {available ? (template.category || availability.minPlanId) : 'Coming Soon'}
          </p>
        </div>
        {available ? (
          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-charcoal group-hover:text-roseAccent transition-colors">
            Preview Template
            <ArrowRight size={12} className="transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        ) : (
          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-mutedInk">
            Coming Soon
          </span>
        )}
      </div>
    </CardWrapper>
  );
};

const OccasionsPage = () => {
  const [dbOccasions, setDbOccasions] = useState([]);
  const [dbTemplates, setDbTemplates] = useState([]);
  const [plans, setPlans] = useState(GLOBAL_PLANS);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all'); // all | active | coming_soon
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    document.title = 'Explore Occasions — Keepsake';
    Promise.all([
      apiRequest('/api/occasions').catch(() => ({ occasions: [] })),
      apiRequest('/api/templates?sort=price-asc').catch(() => ({ templates: [] })),
      apiRequest('/api/plans').catch(() => ({ plans: [] })),
    ]).then(([occRes, tplRes, planRes]) => {
      if (!active) return;
      setDbOccasions(occRes.occasions || []);
      setDbTemplates(tplRes.templates || []);
      if (Array.isArray(planRes?.plans) && planRes.plans.length > 0) {
        setPlans(mergeGlobalPlans(planRes.plans));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Deduplicated template catalog merged with DB records, grouped strictly by occasionSlug and sorted by price asc
  const templatesByOccasion = useMemo(() => {
    const bySlug = new Map();
    for (const reg of ALL_REGISTERED_TEMPLATES) {
      bySlug.set(reg.slug, reg);
    }
    for (const dbTpl of dbTemplates) {
      const merged = resolveTemplate(dbTpl.slug, dbTpl);
      if (merged) bySlug.set(merged.slug, merged);
    }

    const grouped = new Map();
    for (const tpl of bySlug.values()) {
      if (tpl.isPublished === false) continue;
      const occSlug = tpl.occasionSlug;
      if (!occSlug || occSlug === 'general') continue;
      if (!grouped.has(occSlug)) grouped.set(occSlug, []);
      grouped.get(occSlug).push(tpl);
    }

    for (const [occSlug, list] of grouped.entries()) {
      grouped.set(occSlug, sortTemplatesByPriceAsc(list, plans));
    }
    return grouped;
  }, [dbTemplates, plans]);

  const occasions = useMemo(() => {
    const dbMap = new Map((dbOccasions || []).map((o) => [o.slug, o]));
    return OCCASIONS_CATALOG.map((occ) => resolveOccasion(occ.slug, dbMap.get(occ.slug)))
      .filter((o) => o && o.availabilityStatus !== 'hidden')
      .sort((a, b) => {
        const aFeat = FEATURED_OCCASION_SLUGS.indexOf(a.slug);
        const bFeat = FEATURED_OCCASION_SLUGS.indexOf(b.slug);
        if (aFeat !== -1 || bFeat !== -1) {
          if (aFeat === -1) return 1;
          if (bFeat === -1) return -1;
          return aFeat - bFeat;
        }
        const aActive = a.availabilityStatus === 'active' ? 0 : 1;
        const bActive = b.availabilityStatus === 'active' ? 0 : 1;
        return aActive - bActive;
      });
  }, [dbOccasions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return occasions.filter((o) => {
      if (selectedCategory !== 'all' && o.category !== selectedCategory) return false;
      if (availabilityFilter !== 'all' && o.availabilityStatus !== availabilityFilter) return false;
      if (q) {
        return (
          o.name.toLowerCase().includes(q) ||
          o.shortDescription?.toLowerCase().includes(q) ||
          o.description?.toLowerCase().includes(q) ||
          o.category?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [occasions, selectedCategory, availabilityFilter, search]);

  return (
    <div className="min-h-screen bg-canvas text-charcoal flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-1" id="top">
        {/* Editorial Page Header + Filter Bar */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col items-start gap-4 max-w-3xl">
              <span
                className="inline-flex items-center rounded-full bg-stitchSecondary text-charcoal px-4 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em]"
              >
                EXPLORE OCCASIONS
              </span>
              <h1 className="font-serif text-[34px] leading-[40px] sm:text-[48px] sm:leading-[56px] lg:text-[60px] lg:leading-[68px] tracking-[-0.5px] lg:tracking-[-0.8px] font-medium text-charcoal text-balance">
                Find the Perfect Occasion to Celebrate
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-mutedInk max-w-prose">
                Every special moment deserves something unforgettable. Explore occasions and create a personalized surprise for someone special.
              </p>
            </div>

            <div className="relative w-full lg:w-80 shrink-0">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mutedInk" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search occasions..."
                aria-label="Search occasions"
                className="w-full pl-11 pr-4 py-3 rounded-full border border-borderWarm bg-white text-sm text-charcoal placeholder:text-mutedInk focus:outline-none focus:border-charcoal transition"
              />
            </div>
          </div>

          {/* Category & Availability Filter Pills */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-8 pt-6 border-t border-borderWarm">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter occasions by category">
              {DISCOVERY_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`rounded-full px-4 sm:px-5 py-2 text-[13px] font-medium transition-colors ${
                      active
                        ? 'bg-charcoal text-white'
                        : 'bg-white border border-borderWarm text-mutedInk hover:text-charcoal'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 bg-white p-1 rounded-full border border-borderWarm self-start sm:self-auto">
              {[
                { id: 'all', label: 'All' },
                { id: 'active', label: 'Available Now' },
                { id: 'coming_soon', label: 'Coming Soon' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAvailabilityFilter(opt.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                    availabilityFilter === opt.id
                      ? 'bg-stitchAccent text-charcoal'
                      : 'text-mutedInk hover:text-charcoal'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Occasion Spotlight */}
        {selectedCategory === 'all' && !search && availabilityFilter !== 'coming_soon' && (
          <section className="max-w-[1320px] mx-auto px-5 sm:px-8 pb-12">
            <div className="rounded-3xl bg-stitchSecondary/60 border border-borderWarm p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
              <div className="lg:col-span-6 flex flex-col items-start gap-4">
                <span className="inline-flex items-center rounded-full bg-stitchGold text-charcoal px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em]">
                  Featured Collection
                </span>
                <h2 className="font-serif text-[32px] leading-[38px] lg:text-[44px] lg:leading-[52px] font-medium text-charcoal text-balance">
                  Open When Letters
                </h2>
                <p className="text-base sm:text-lg text-mutedInk leading-relaxed">
                  A collection of sealed digital envelopes your loved one can unlock across different moods and future moments—from &ldquo;when you miss me&rdquo; to &ldquo;when you need a smile.&rdquo;
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    to="/occasions/open-when-sad"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-7 py-3 text-[15px] font-medium transition-transform hover:-translate-y-0.5"
                  >
                    <span>Explore Open When</span>
                    <ArrowRight size={16} />
                  </Link>
                  <span className="text-sm text-mutedInk">3 templates • From ₹49</span>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-center">
                <div className="col-span-7 rounded-2xl bg-white border border-borderWarm p-2.5 shadow-md -rotate-1">
                  <img
                    src="/images/stitch/hero-or-card-3.jpg"
                    alt="Open When sealed envelopes collection"
                    className="w-full h-48 sm:h-60 object-cover rounded-xl"
                  />
                </div>
                <div className="col-span-5 flex flex-col gap-3">
                  <Link
                    to="/occasions/open-when-sad"
                    className="rounded-2xl bg-white border border-borderWarm p-4 shadow-sm rotate-1 hover:rotate-0 transition"
                  >
                    <Mail size={18} className="text-stitchAccent" />
                    <p className="font-serif text-base sm:text-lg font-medium text-charcoal mt-1.5">
                      Open When You&apos;re Sad
                    </p>
                    <p className="text-xs text-mutedInk mt-0.5">Wax-sealed comfort notes</p>
                  </Link>
                  <div className="rounded-2xl bg-stitchAccentSoft border border-stitchAccent/40 p-4 shadow-sm -rotate-1">
                    <Music size={18} className="text-charcoal" />
                    <p className="font-serif text-base sm:text-lg font-medium text-charcoal mt-1.5">
                      Voice &amp; Song
                    </p>
                    <p className="text-xs text-mutedInk mt-0.5">Pair every envelope with audio</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Occasion Directory — Active Categories Show Price-Sorted Templates Inline */}
        <section id="directory" className="max-w-[1320px] mx-auto px-5 sm:px-8 pb-16 lg:pb-20 space-y-12">
          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-white border border-borderWarm p-12 text-center space-y-3">
              <p className="font-serif text-2xl text-charcoal">No matching occasions</p>
              <p className="text-sm text-mutedInk">
                Try a different keyword or reset your filters to browse all {occasions.length} occasions.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('all');
                  setAvailabilityFilter('all');
                }}
                className="inline-flex items-center justify-center rounded-full bg-stitchAccent text-charcoal px-6 py-2.5 text-sm font-medium"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            (() => {
              const activeWithTemplates = filtered.filter(
                (occ) =>
                  occ.availabilityStatus === 'active' &&
                  (templatesByOccasion.get(occ.slug) || []).length > 0
              );
              const comingSoonOrCompact = filtered.filter(
                (occ) =>
                  occ.availabilityStatus !== 'active' ||
                  (templatesByOccasion.get(occ.slug) || []).length === 0
              );

              return (
                <>
                  {activeWithTemplates.map((occ) => {
                    const allOccTemplates = templatesByOccasion.get(occ.slug) || [];
                    const previewTemplates = allOccTemplates.slice(0, 4);
                    const firstAvailable = allOccTemplates.find((t) => isTemplateAvailable(t));
                    const minPrice = firstAvailable
                      ? getTemplatePlanAvailability(
                          firstAvailable.raw || firstAvailable,
                          plans
                        ).startingPriceInr
                      : null;

                    return (
                      <div
                        key={occ.slug}
                        className="rounded-3xl bg-surfaceLow/60 border border-borderWarm/80 p-5 sm:p-7 space-y-5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-roseAccent">
                                {occ.name}
                              </span>
                              {FEATURED_OCCASION_SLUGS.includes(occ.slug) && (
                                <span className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold bg-stitchGold text-charcoal">
                                  Top Pick
                                </span>
                              )}
                              <span className="text-[11px] text-mutedInk">
                                {allOccTemplates.length} templates
                                {minPrice !== null ? ` • Starting at ₹${minPrice}` : ' • Coming Soon'}
                              </span>
                            </div>
                            <h3 className="font-serif text-2xl sm:text-3xl font-medium text-charcoal">
                              {occ.name} Templates
                            </h3>
                            <p className="text-xs sm:text-sm text-mutedInk line-clamp-1 max-w-2xl">
                              {occ.shortDescription || occ.description}
                            </p>
                          </div>

                          <Link
                            to={`/explore?occasion=${encodeURIComponent(occ.slug)}&sort=price-asc`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-borderWarm hover:border-charcoal px-4 py-2 text-xs font-semibold text-charcoal transition self-start sm:self-auto shrink-0"
                          >
                            <span>Browse All ({allOccTemplates.length})</span>
                            <ArrowRight size={14} />
                          </Link>
                        </div>

                        <div
                          className={`flex overflow-x-auto gap-3 pb-2 -mx-5 px-5 snap-x snap-mandatory sm:overflow-visible sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 sm:gap-5 ${
                            previewTemplates.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
                          }`}
                        >
                          {previewTemplates.map((tpl) => (
                            <OccasionTemplatePreviewCard
                              key={tpl.slug}
                              template={tpl}
                              plans={plans}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  {comingSoonOrCompact.length > 0 && (
                    <div className="space-y-4">
                      {activeWithTemplates.length > 0 && (
                        <h3 className="font-serif text-2xl font-medium text-charcoal">
                          More Occasions &amp; Coming Soon
                        </h3>
                      )}
                      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {comingSoonOrCompact.map((occ) => {
                          const isActive = occ.availabilityStatus === 'active';
                          const cardImage = getStitchOccasionImage(occ.slug);
                          const fallbackImage = getOccasionFallbackImage(occ);

                          return (
                            <Link
                              key={occ.slug}
                              to={`/occasions/${occ.slug}`}
                              className="group relative block h-56 sm:h-72 overflow-hidden rounded-2xl bg-charcoal text-white shadow-sm hover:shadow-xl transition-all duration-300 min-w-0"
                            >
                              <img
                                src={cardImage}
                                alt={`${occ.name} digital gift preview`}
                                loading="lazy"
                                onError={(e) => {
                                  if (e.currentTarget.src !== fallbackImage) {
                                    e.currentTarget.src = fallbackImage;
                                  }
                                }}
                                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/35 to-transparent" />
                              <div className="relative h-full p-4 sm:p-6 flex flex-col justify-between">
                                <span
                                  className={`self-start rounded-full px-3 py-1 text-[10px] sm:text-xs font-semibold ${
                                    isActive
                                      ? 'bg-white/95 text-charcoal'
                                      : 'bg-charcoal/80 text-white/90 border border-white/20'
                                  }`}
                                >
                                  {isActive
                                    ? `${occ.templateCount || 3} templates • From ₹49`
                                    : 'Coming Soon'}
                                </span>

                                <div className="flex items-end justify-between gap-3">
                                  <div>
                                    <h3 className="font-serif text-lg sm:text-2xl font-medium text-white leading-snug">
                                      {occ.name}
                                    </h3>
                                    <p className="text-[11px] sm:text-sm text-white/85 mt-0.5 line-clamp-2">
                                      {occ.shortDescription || occ.description}
                                    </p>
                                  </div>
                                  <ArrowRight
                                    size={18}
                                    className="hidden sm:block text-white shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                                  />
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              );
            })()
          )}
        </section>

        {/* Final CTA */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 pb-16 lg:pb-24">
          <div className="rounded-3xl bg-stitchSecondary border border-borderWarm p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-serif text-[28px] leading-[34px] sm:text-[40px] sm:leading-[48px] font-medium text-charcoal">
                Not Sure Where to Begin?
              </h2>
              <p className="text-base sm:text-lg text-mutedInk mt-1.5">
                Start with any template and customize every headline, photo, and letter in minutes.
              </p>
            </div>
            <Link
              to="/create"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-8 py-4 text-[15px] font-medium transition-transform hover:-translate-y-0.5 shrink-0"
            >
              <span>Create Your First Gift</span>
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default OccasionsPage;
