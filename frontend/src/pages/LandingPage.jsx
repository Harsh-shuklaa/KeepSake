import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Heart,
  Sparkles,
  Zap,
  Link2,
  Check,
  Palette,
  FileEdit,
  Eye,
  Send,
  Copy,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HomeHero from '../components/home/HomeHero';
import {
  TemplateInspirationSection,
  ExperienceBentoSection,
  LiveShowcaseSection,
} from '../components/home/HomeShowcaseAndBento';
import { apiRequest } from '../lib/apiClient';
import { GLOBAL_PLANS, mergeGlobalPlans, formatInr } from '../lib/pricing';
import {
  OCCASION_MAP,
  OCCASIONS_CATALOG,
  FEATURED_OCCASION_SLUGS,
} from '../engine/occasionRegistry';
import { getStitchOccasionImage } from '../lib/stitchOccasionImages';
import { getOccasionFallbackImage } from '../lib/occasionCardArtwork';

const LandingPage = () => {
  const [occasions, setOccasions] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [plans, setPlans] = useState(GLOBAL_PLANS);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [occasionsError, setOccasionsError] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingCatalog(true);

    Promise.all([
      apiRequest('/api/occasions')
        .then((res) => {
          setOccasionsError('');
          return res;
        })
        .catch((err) => {
          if (active) setOccasionsError(err.message || 'Failed to load occasions');
          return { occasions: [] };
        }),
      apiRequest('/api/templates?limit=60').catch(() => ({ templates: [] })),
      apiRequest('/api/plans').catch(() => ({ plans: [] })),
    ]).then(([occRes, tplRes, planRes]) => {
      if (!active) return;
      setOccasions(occRes.occasions || []);
      setTemplates(tplRes.templates || []);
      setPlans(mergeGlobalPlans(planRes.plans || []));
      setLoadingCatalog(false);
    });

    return () => {
      active = false;
    };
  }, []);

  // Show Top 5 Featured occasions on the Homepage (all 10+ active & 39 total remain on /occasions)
  const activePool =
    occasions.length > 0
      ? occasions.filter((occ) => OCCASION_MAP[occ.slug]?.availabilityStatus === 'active')
      : OCCASIONS_CATALOG.filter((occ) => occ.availabilityStatus === 'active');

  const activeOccasions = FEATURED_OCCASION_SLUGS.map(
    (slug) =>
      activePool.find((o) => o.slug === slug) ||
      OCCASIONS_CATALOG.find((o) => o.slug === slug)
  ).filter(Boolean);

  return (
    <div className="min-h-screen bg-canvas text-charcoal flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-1" id="top">
        {/* 1. Hero Section */}
        <HomeHero />

        {/* 2. Occasions Grid Section */}
        <section
          id="occasions"
          className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16 lg:py-24 border-t border-borderWarm"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 lg:mb-12">
            <div className="max-w-xl">
              <h2 className="font-serif text-[32px] leading-[38px] lg:text-[48px] lg:leading-[56px] tracking-[-0.4px] lg:tracking-[-0.6px] font-medium text-charcoal">
                What Are We Celebrating Today?
              </h2>
              <p className="text-base sm:text-lg text-mutedInk mt-2">
                Every special moment deserves its own little surprise.
              </p>
            </div>
            <Link
              to="/occasions"
              className="hidden sm:inline-flex items-center justify-center rounded-full border border-charcoal bg-transparent text-charcoal px-6 py-3 text-[15px] font-medium transition-colors hover:bg-stitchSecondary shrink-0"
            >
              View All Occasions
            </Link>
          </div>

          {loadingCatalog ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-44 sm:h-80 rounded-2xl bg-stitchSecondary/50 animate-pulse" />
              ))}
            </div>
          ) : occasionsError && activeOccasions.length === 0 ? (
            <div className="rounded-2xl p-6 bg-red-50/70 border border-red-200 text-center text-sm text-red-700">
              Could not load occasions: {occasionsError}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
              {activeOccasions.map((occ) => {
                const cardImage = getStitchOccasionImage(occ.slug);
                const fallbackImage = getOccasionFallbackImage(occ);
                const subtitle =
                  occ.short_description ||
                  occ.description ||
                  OCCASION_MAP[occ.slug]?.shortDescription ||
                  'Create a personalized keepsake';

                return (
                  <Link
                    key={occ.id || occ.slug}
                    to={`/occasions/${occ.slug}`}
                    className="group relative block h-44 sm:h-80 overflow-hidden rounded-2xl bg-charcoal text-white shadow-sm hover:shadow-xl transition-all duration-300"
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
                    <div className="relative h-full p-4 sm:p-6 flex flex-col justify-end">
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-lg sm:text-2xl font-medium text-white leading-snug">
                            {occ.name}
                          </h3>
                          <p className="text-[11px] sm:text-sm text-white/85 mt-0.5 line-clamp-1">
                            {subtitle}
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

              {/* Companion Editorial Card */}
              <div className="col-span-2 lg:col-span-1 rounded-2xl bg-stitchSecondary p-6 sm:p-8 flex flex-col justify-between gap-5 border border-borderWarm">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-mutedInk">
                    Every Story Matters
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl font-medium text-charcoal mt-1.5 leading-snug">
                    Celebrating something uniquely yours?
                  </h3>
                  <p className="text-sm text-mutedInk mt-2 leading-relaxed">
                    Browse all 39 occasions or start from any template and tailor the headlines, photos, and letters.
                  </p>
                </div>
                <Link
                  to="/occasions"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-6 py-3 text-sm font-medium transition-transform hover:-translate-y-0.5 w-full sm:w-fit"
                >
                  <span>View All Occasions</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* 3. Template Inspiration Section */}
        <TemplateInspirationSection />

        {/* 4. Asymmetrical Bento Grid */}
        <ExperienceBentoSection />

        {/* 5. How It Works Section */}
        <section id="how-it-works" className="bg-surfaceLow py-16 lg:py-24 border-t border-borderWarm">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
              <h2 className="font-serif text-[32px] leading-[38px] lg:text-[48px] lg:leading-[56px] tracking-[-0.4px] lg:tracking-[-0.6px] font-medium text-charcoal">
                Your Gift, Made in Just a Few Steps.
              </h2>
              <p className="text-base sm:text-lg text-mutedInk mt-3">
                From first spark to shareable surprise in under ten minutes.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
              {/* Step 01 */}
              <div className="rounded-3xl bg-white border border-borderWarm p-6 flex flex-col justify-between gap-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-stitchAccentSoft text-charcoal text-xs font-semibold tabular-nums">
                    01
                  </span>
                  <Palette size={18} className="text-mutedInk" />
                </div>
                <div className="rounded-xl bg-canvas p-4 border border-borderWarm flex items-center gap-2">
                  <span className="w-10 h-12 rounded bg-stitchAccent/40 border border-stitchAccent" />
                  <span className="w-10 h-12 rounded bg-stitchSecondary border border-borderWarm" />
                  <span className="w-10 h-12 rounded bg-stitchGoldSoft border border-stitchGold/40" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-medium text-charcoal">01 — Choose</h3>
                  <p className="text-sm text-mutedInk mt-1">Select an occasion and template.</p>
                </div>
              </div>

              {/* Step 02 */}
              <div className="rounded-3xl bg-white border border-borderWarm p-6 flex flex-col justify-between gap-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-stitchAccentSoft text-charcoal text-xs font-semibold tabular-nums">
                    02
                  </span>
                  <FileEdit size={18} className="text-mutedInk" />
                </div>
                <div className="rounded-xl bg-canvas p-4 border border-borderWarm flex flex-col gap-2">
                  <span className="h-2.5 w-3/4 rounded-full bg-stitchSecondary" />
                  <span className="h-2.5 w-1/2 rounded-full bg-stitchAccent/50" />
                  <span className="h-2.5 w-2/3 rounded-full bg-borderWarm" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-medium text-charcoal">02 — Personalize</h3>
                  <p className="text-sm text-mutedInk mt-1">Add names, photos and messages.</p>
                </div>
              </div>

              {/* Step 03 */}
              <div className="rounded-3xl bg-white border border-borderWarm p-6 flex flex-col justify-between gap-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-stitchAccentSoft text-charcoal text-xs font-semibold tabular-nums">
                    03
                  </span>
                  <Eye size={18} className="text-mutedInk" />
                </div>
                <div className="rounded-xl bg-canvas p-4 border border-borderWarm flex items-center justify-center">
                  <div className="w-24 h-12 rounded-lg border border-charcoal/25 bg-white flex items-center justify-center">
                    <Heart size={16} className="text-stitchAccent fill-stitchAccent" />
                  </div>
                </div>
                <div>
                  <h3 className="font-serif text-xl font-medium text-charcoal">03 — Preview</h3>
                  <p className="text-sm text-mutedInk mt-1">See your gift before publishing.</p>
                </div>
              </div>

              {/* Step 04 */}
              <div className="rounded-3xl bg-white border border-borderWarm p-6 flex flex-col justify-between gap-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-stitchAccentSoft text-charcoal text-xs font-semibold tabular-nums">
                    04
                  </span>
                  <Send size={18} className="text-mutedInk" />
                </div>
                <div className="rounded-xl bg-canvas p-4 border border-borderWarm flex items-center justify-between">
                  <span className="text-xs font-medium text-mutedInk">keepsake.gift/you</span>
                  <Copy size={14} className="text-charcoal" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-medium text-charcoal">04 — Share</h3>
                  <p className="text-sm text-mutedInk mt-1">
                    Complete payment and share your unique gift link.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Pricing Section */}
        <section id="pricing" className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
            <h2 className="font-serif text-[32px] leading-[38px] lg:text-[48px] lg:leading-[56px] tracking-[-0.4px] lg:tracking-[-0.6px] font-medium text-charcoal">
              A Little Something for Every Budget.
            </h2>
            <p className="text-base sm:text-lg text-mutedInk mt-3">
              One-time payment per gift. Templates offer tailored experiences across each tier.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {plans.map((plan) => {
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
                    to={`/explore?tier=${plan.id}`}
                    className={`inline-flex items-center justify-center rounded-full py-3 px-6 text-[15px] font-medium transition ${
                      isPopular
                        ? 'bg-stitchAccent text-charcoal hover:-translate-y-0.5'
                        : 'border border-charcoal text-charcoal hover:bg-stitchSecondary'
                    }`}
                  >
                    Explore Templates
                  </Link>
                </article>
              );
            })}
          </div>
        </section>

        {/* 7. Live Showcase Section */}
        <LiveShowcaseSection />

        {/* 8. Why Keepsake Section */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="max-w-2xl mb-10 lg:mb-12">
            <h2 className="font-serif text-[32px] leading-[38px] lg:text-[48px] lg:leading-[56px] tracking-[-0.4px] lg:tracking-[-0.6px] font-medium text-charcoal">
              Because Ordinary Messages Aren&apos;t Always Enough.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {[
              {
                icon: Heart,
                bg: 'bg-stitchAccentSoft',
                title: 'Made Personal',
                desc: 'Every photo, inside joke, and dedication belongs solely to the two of you.',
              },
              {
                icon: Sparkles,
                bg: 'bg-stitchSecondary',
                title: 'Beautifully Designed',
                desc: 'Editorial typography and tactile layouts that feel like a crafted heirloom.',
              },
              {
                icon: Zap,
                bg: 'bg-stitchGoldSoft',
                title: 'Easy to Create',
                desc: 'Guided sections mean you focus on your feelings, never fighting a blank canvas.',
              },
              {
                icon: Link2,
                bg: 'bg-stitchAccentSoft',
                title: 'Easy to Share',
                desc: 'Send one private link over WhatsApp, email, or a printed QR card.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl bg-white border border-borderWarm p-6 flex flex-col gap-3.5"
                >
                  <span
                    className={`w-11 h-11 rounded-full ${item.bg} flex items-center justify-center text-charcoal`}
                  >
                    <Icon size={19} />
                  </span>
                  <h3 className="font-serif text-xl font-medium text-charcoal">{item.title}</h3>
                  <p className="text-sm text-mutedInk leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 9. Final Emotional CTA Section */}
        <section id="create" className="max-w-[1320px] mx-auto px-5 sm:px-8 pb-16 lg:pb-24">
          <div className="rounded-3xl bg-stitchSecondary border border-borderWarm p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            <div className="lg:col-span-7 flex flex-col items-start gap-4">
              <h2 className="font-serif text-[32px] leading-[38px] lg:text-[48px] lg:leading-[56px] tracking-[-0.4px] lg:tracking-[-0.6px] font-medium text-charcoal text-balance">
                Someone Deserves a Little Surprise Today.
              </h2>
              <p className="text-base sm:text-lg text-mutedInk">
                Make something personal. Make something memorable.
              </p>
              <Link
                to="/create"
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-stitchAccent text-charcoal px-8 py-4 text-[15px] font-medium transition-transform hover:-translate-y-0.5 shadow-sm"
              >
                <span>Create Your First Gift</span>
                <ArrowRight size={17} />
              </Link>
            </div>
            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end gap-4">
              <div className="w-36 sm:w-44 rounded-lg bg-white p-2 border border-borderWarm shadow-md -rotate-3">
                <img
                  src="/images/stitch/hero-or-card-4.jpg"
                  alt="Keepsake birthday surprise"
                  loading="lazy"
                  className="w-full h-32 sm:h-36 object-cover rounded-sm"
                />
              </div>
              <div className="w-36 sm:w-44 rounded-lg bg-white p-2 border border-borderWarm shadow-md rotate-3">
                <img
                  src="/images/stitch/hero-or-card-5.jpg"
                  alt="Keepsake gratitude gift"
                  loading="lazy"
                  className="w-full h-32 sm:h-36 object-cover rounded-sm"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
