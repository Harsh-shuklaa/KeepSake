import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Sparkles, ChevronDown, Check, Clock } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/apiClient';
import { resolveOccasionDesign } from '../lib/occasionDesigns';
import { resolveOccasion, getTemplatesForOccasion } from '../engine/occasionRegistry';
import TemplateCard from '../components/marketplace/TemplateCard';
import OccasionHero, { getCtaButtonStyle } from '../components/occasions/OccasionHero';
import OccasionInteractiveDemo from '../components/occasions/OccasionInteractiveDemo';
import { GLOBAL_PLANS, mergeGlobalPlans, getTemplatePlanAvailability } from '../lib/pricing';
import { GlobalPricingCards } from '../components/pricing/GlobalPricingSection';

const TIER_FILTERS = [
  { id: 'all', label: 'All Templates' },
  { id: 'basic', label: 'Basic · ₹49' },
  { id: 'premium', label: 'Premium · ₹79' },
  { id: 'ultimate', label: 'Ultimate · ₹99' },
];

const OccasionDetailPage = () => {
  const { slug } = useParams();
  const [occasion, setOccasion] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [plans, setPlans] = useState(GLOBAL_PLANS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError('');
    setTierFilter('all');
    setOpenFaq(0);
    apiRequest(`/api/occasions/${encodeURIComponent(slug)}`)
      .then((res) => {
        const resolved = resolveOccasion(slug, res.occasion);
        if (!resolved || resolved.availabilityStatus === 'hidden') {
          setOccasion(null);
          setError('This occasion is currently unavailable.');
          return;
        }
        setOccasion(resolved);
        const registryTpls = getTemplatesForOccasion(slug);
        setTemplates(registryTpls);
        setPlans(res.plans || []);
        if (resolved?.name) document.title = `${resolved.name} Surprises — Keepsake`;
      })
      .catch(() => {
        const fallback = resolveOccasion(slug, null);
        if (!fallback || fallback.availabilityStatus === 'hidden') {
          setOccasion(null);
          setError('Occasion not found');
        } else {
          setOccasion(fallback);
          setTemplates(getTemplatesForOccasion(slug));
          document.title = `${fallback.name} Surprises — Keepsake`;
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const design = useMemo(() => resolveOccasionDesign(occasion, slug), [occasion, slug]);

  const featuredTemplates = useMemo(() => {
    const feat = templates.filter((t) => t.is_featured);
    return feat.length > 0 ? feat.slice(0, 3) : templates.slice(0, 2);
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    if (tierFilter === 'all') return templates;
    return templates.filter((t) => getTemplatePlanAvailability(t.raw || t).minPlanId === tierFilter);
  }, [templates, tierFilter]);

  const jumpToDemo = () => {
    const el = document.getElementById('interactive-demo');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const renderSection = (sectionKey) => {
    if (!design.enabledSections[sectionKey]) return null;

    switch (sectionKey) {
      case 'hero':
        return (
          <OccasionHero
            key="hero"
            occasion={occasion}
            design={design}
            onJumpToDemo={design.enabledSections.interactive_demo ? jumpToDemo : null}
          />
        );

      case 'featured_templates':
        if (featuredTemplates.length === 0) return null;
        return (
          <section key="featured_templates" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-widest"
                  style={{ color: design.isDark ? design.accentColor : design.primaryColor }}
                >
                  Curated Highlights
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-semibold mt-1"
                  style={{ fontFamily: design.headingFontCss, color: design.textColor }}
                >
                  Featured {occasion.name} Experiences
                </h2>
              </div>
              <Link
                to={`/explore?occasion=${occasion.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                style={{ color: design.isDark ? design.accentColor : design.primaryColor }}
              >
                Explore full catalog <ArrowRight size={14} />
              </Link>
            </div>

            <div className={`grid grid-cols-1 ${featuredTemplates.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-6`}>
              {featuredTemplates.map((tpl) => (
                <TemplateCard
                  key={tpl.slug}
                  template={tpl}
                  occasionName={occasion.name}
                />
              ))}
            </div>
          </section>
        );

      case 'marketplace':
        return (
          <section key="marketplace" className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-widest"
                  style={{ color: design.isDark ? design.accentColor : design.primaryColor }}
                >
                  Template Marketplace
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-semibold mt-1"
                  style={{ fontFamily: design.headingFontCss, color: design.textColor }}
                >
                  All {occasion.name} Templates
                </h2>
              </div>

              {/* Pricing Tier Filters */}
              <div className="flex flex-wrap gap-2">
                {TIER_FILTERS.map((t) => {
                  const active = tierFilter === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTierFilter(t.id)}
                      className="px-4 py-2 rounded-full text-xs font-semibold border transition"
                      style={{
                        backgroundColor: active ? design.primaryColor : design.surfaceColor,
                        color: active ? (design.isDark ? '#0F172A' : '#FFFFFF') : design.textColor,
                        borderColor: active ? design.primaryColor : design.borderColor,
                      }}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {occasion.availabilityStatus === 'coming_soon' || templates.length === 0 ? (
              <div
                className="rounded-3xl border p-8 sm:p-12 text-center space-y-4"
                style={{ backgroundColor: design.surfaceColor, borderColor: design.borderColor }}
              >
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-stone-100 text-mutedInk text-xs font-semibold uppercase tracking-wider">
                  <Clock size={13} /> Coming Soon
                </span>
                <h3 className="font-serif text-2xl font-semibold" style={{ color: design.textColor }}>
                  Dedicated {occasion.name} Templates Are In Crafting
                </h3>
                <p className="text-sm max-w-lg mx-auto" style={{ color: design.mutedColor }}>
                  We are designing bespoke {occasion.name} experiences with custom interactions and layouts. Meanwhile, explore our active template collections in the marketplace.
                </p>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold"
                  style={getCtaButtonStyle(design)}
                >
                  Browse Active Templates <ArrowRight size={14} />
                </Link>
              </div>
            ) : filteredTemplates.length === 0 ? (
              <div
                className="rounded-3xl border p-8 sm:p-10 text-center space-y-3"
                style={{ backgroundColor: design.surfaceColor, borderColor: design.borderColor }}
              >
                <p className="text-sm" style={{ color: design.mutedColor }}>
                  No {tierFilter} templates for {occasion.name} yet. Try another tier or browse the full marketplace.
                </p>
                <button
                  type="button"
                  onClick={() => setTierFilter('all')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold"
                  style={getCtaButtonStyle(design)}
                >
                  Show All {occasion.name} Templates
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTemplates.map((tpl) => (
                  <TemplateCard
                    key={tpl.slug}
                    template={tpl}
                    occasionName={occasion.name}
                  />
                ))}
              </div>
            )}

            {/* Global Pricing Strip */}
            <div className="pt-4">
              <GlobalPricingCards plans={mergeGlobalPlans(plans)} compact={true} />
            </div>
          </section>
        );

      case 'interactive_demo':
        return <OccasionInteractiveDemo key="interactive_demo" design={design} occasion={occasion} />;

      case 'how_it_works':
        return (
          <section key="how_it_works" className="space-y-6">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: design.isDark ? design.accentColor : design.primaryColor }}
              >
                Simple & Personal
              </p>
              <h2
                className="text-2xl sm:text-3xl font-semibold mt-1"
                style={{ fontFamily: design.headingFontCss, color: design.textColor }}
              >
                How Your {occasion.name} Gift Comes Together
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {design.howItWorks.map((step, i) => (
                <div
                  key={step.title}
                  className="rounded-2xl border p-6 space-y-3"
                  style={{ backgroundColor: design.surfaceColor, borderColor: design.borderColor }}
                >
                  <span
                    className="inline-flex w-8 h-8 rounded-full items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor: `${design.primaryColor}20`,
                      color: design.isDark ? design.accentColor : design.primaryColor,
                    }}
                  >
                    0{i + 1}
                  </span>
                  <h3
                    className="text-lg font-semibold"
                    style={{ fontFamily: design.headingFontCss, color: design.textColor }}
                  >
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: design.mutedColor }}>
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      case 'faqs':
        return (
          <section key="faqs" className="space-y-5 max-w-3xl">
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: design.isDark ? design.accentColor : design.primaryColor }}
              >
                Questions & Answers
              </p>
              <h2
                className="text-2xl sm:text-3xl font-semibold mt-1"
                style={{ fontFamily: design.headingFontCss, color: design.textColor }}
              >
                {occasion.name} FAQs
              </h2>
            </div>

            <div className="space-y-2.5">
              {design.faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-2xl border overflow-hidden"
                    style={{ backgroundColor: design.surfaceColor, borderColor: design.borderColor }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="text-sm font-semibold" style={{ color: design.textColor }}>
                        {item.q}
                      </span>
                      <ChevronDown
                        size={16}
                        className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        style={{ color: design.mutedColor }}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-xs sm:text-sm leading-relaxed" style={{ color: design.mutedColor }}>
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );

      case 'cta':
        return (
          <section
            key="cta"
            className="rounded-[2rem] border p-8 sm:p-12 text-center space-y-5"
            style={{
              background: design.isDark
                ? `linear-gradient(135deg, ${design.surfaceColor}, ${design.secondaryColor}55)`
                : `linear-gradient(135deg, ${design.surfaceColor}, ${design.secondaryColor}35)`,
              borderColor: design.borderColor,
            }}
          >
            <h2
              className="text-3xl sm:text-4xl font-semibold max-w-2xl mx-auto"
              style={{ fontFamily: design.headingFontCss, color: design.textColor }}
            >
              Ready to Craft a {occasion.name} Keepsake They’ll Never Forget?
            </h2>
            <p className="text-sm sm:text-base max-w-xl mx-auto" style={{ color: design.mutedColor }}>
              Personalize photos, letters, music, and interactive reveals in minutes—and share a private link they can treasure anywhere.
            </p>
            <div className="pt-1">
              <Link
                to={`/create?occasion=${occasion.slug}`}
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full text-sm font-semibold transition-transform hover:-translate-y-0.5"
                style={getCtaButtonStyle(design)}
              >
                <Sparkles size={16} /> Create {occasion.name} Surprise
              </Link>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-300 overflow-x-hidden"
      style={{
        backgroundColor: design.backgroundColor,
        color: design.textColor,
        fontFamily: design.bodyFontCss,
      }}
    >
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 w-full space-y-12 sm:space-y-16">
        <Link
          to="/occasions"
          className="inline-flex items-center gap-1.5 text-sm font-medium hover:opacity-80"
          style={{ color: design.mutedColor }}
        >
          <ArrowLeft size={16} /> All Occasions
        </Link>

        {loading ? (
          <div className="space-y-8">
            <div className="h-80 rounded-[2rem] bg-stone-200/40 animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-72 rounded-2xl bg-stone-200/30 animate-pulse" />
              ))}
            </div>
          </div>
        ) : error || !occasion ? (
          <div
            className="rounded-3xl border p-10 text-center space-y-3"
            style={{ backgroundColor: design.surfaceColor, borderColor: design.borderColor }}
          >
            <h1 className="font-serif text-2xl font-semibold">Occasion Not Found</h1>
            <p className="text-sm" style={{ color: design.mutedColor }}>{error}</p>
            <Link
              to="/occasions"
              className="inline-block px-5 py-2.5 rounded-xl bg-charcoal text-white text-xs font-semibold"
            >
              Browse Occasions
            </Link>
          </div>
        ) : (
          design.sectionOrder.map((sectionKey) => renderSection(sectionKey))
        )}
      </main>
      <Footer />
    </div>
  );
};

export default OccasionDetailPage;
