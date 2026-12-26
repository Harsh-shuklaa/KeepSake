import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, Wand2, Heart, Check } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/apiClient';
import { VALENTINE_TEMPLATES, VALENTINE_TEMPLATE_CATEGORIES } from '../lib/valentineTemplates';
import { ValentineTemplateThumbnail } from '../components/templates/valentine/ValentineTemplateRenderer';
import { getTemplatePlanAvailability } from '../lib/pricing';
import { PlanBadgesInline } from '../components/pricing/GlobalPricingSection';

const ValentineTemplatesPage = () => {
  const [searchParams] = useSearchParams();
  const [templates, setTemplates] = useState(VALENTINE_TEMPLATES);
  const [activeCategory, setActiveCategory] = useState(searchParams.get('style') || 'all');

  useEffect(() => {
    document.title = "Valentine's Day Templates — Keepsake";
    apiRequest('/api/occasions/valentines-day')
      .then((res) => {
        if (Array.isArray(res.templates) && res.templates.length > 0) {
          const valSlugs = new Set(VALENTINE_TEMPLATES.map((t) => t.slug));
          const merged = VALENTINE_TEMPLATES.map((vt) => {
            const dbMatch = res.templates.find((rt) => rt.slug === vt.slug);
            return dbMatch ? { ...vt, ...dbMatch } : vt;
          });
          const extras = res.templates.filter((rt) => !valSlugs.has(rt.slug));
          setTemplates([...merged, ...extras]);
        }
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return templates;
    return templates.filter((t) => {
      const cat = t.category || t.layout_configuration?.category;
      const tags = t.layout_configuration?.styleTags || [];
      return cat === activeCategory || tags.includes(activeCategory);
    });
  }, [templates, activeCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF8F5] text-[#2D0A14]">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 w-full space-y-10">
        <div className="space-y-4">
          <Link
            to="/occasions/valentines-day"
            className="inline-flex items-center gap-1.5 text-sm text-[#6B4A53] hover:text-[#2D0A14]"
          >
            <ArrowLeft size={16} /> Back to Valentine&apos;s Day
          </Link>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FADCE4] text-[#7A1631] text-xs font-semibold uppercase tracking-widest">
              <Heart size={12} className="fill-[#7A1631]" /> Valentine Marketplace
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#2D0A14]">
              Choose Your Romantic Experience
            </h1>
            <p className="text-sm sm:text-base text-[#6B4A53] max-w-2xl">
              Each Valentine template has its own layout, animations, and interactive storytelling. Preview the live working template or customize it with your memories.
            </p>
          </div>

          {/* 8 Marketplace Filters */}
          <div className="flex flex-wrap gap-2 pt-2">
            {VALENTINE_TEMPLATE_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                    active
                      ? 'bg-[#7A1631] text-white border-[#7A1631] shadow-sm'
                      : 'bg-white text-[#5A0F24] border-[#E8C8D1] hover:border-[#7A1631]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#EED7DE] p-10 text-center space-y-3">
            <p className="text-sm text-[#6B4A53]">No Valentine templates match this filter.</p>
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="px-5 py-2.5 rounded-xl bg-[#7A1631] text-white text-xs font-semibold"
            >
              Show All Designs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((tpl) => {
              const category = tpl.category || tpl.layout_configuration?.category || 'Romantic';
              const features = tpl.includedFeatures || [];

              return (
                <div
                  key={tpl.slug}
                  className="rounded-3xl overflow-hidden bg-white border border-[#EED7DE] shadow-sm hover:shadow-xl hover:border-[#7A1631]/40 transition flex flex-col"
                >
                  <div className="h-56 relative overflow-hidden">
                    {tpl.thumbnail_url ? (
                      <img src={tpl.thumbnail_url} alt={tpl.name} className="w-full h-full object-cover" />
                    ) : (
                      <ValentineTemplateThumbnail templateSlug={tpl.slug} />
                    )}
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FDF8F5]/95 text-[#7A1631] border border-[#EED7DE]">
                      {category}
                    </span>
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold bg-[#2D0A14] text-[#FDF8F5]">
                      {getTemplatePlanAvailability(tpl).badgeLabel}
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <h2 className="font-serif text-2xl font-semibold text-[#2D0A14]">{tpl.name}</h2>
                      <p className="text-xs text-[#6B4A53] leading-relaxed">{tpl.description}</p>
                      {features.length > 0 && (
                        <ul className="space-y-1.5 pt-1">
                          {features.slice(0, 3).map((feat, i) => (
                            <li key={i} className="flex items-center gap-1.5 text-[11px] text-[#5A0F24]">
                              <Check size={12} className="text-[#B81D43] shrink-0" /> {feat}
                            </li>
                          ))}
                        </ul>
                      )}
                      <PlanBadgesInline className="pt-1" />
                    </div>

                    <div className="flex gap-2.5 pt-2">
                      <Link
                        to={`/templates/${tpl.slug}/demo`}
                        className="flex-1 py-2.5 rounded-xl border border-[#E6C7D0] text-xs font-semibold text-[#5A0F24] hover:border-[#5A0F24] transition flex items-center justify-center gap-1.5"
                      >
                        <Eye size={14} /> Preview
                      </Link>
                      <Link
                        to={`/create?occasion=valentines-day&template=${tpl.slug}`}
                        className="flex-1 py-2.5 rounded-xl bg-[#7A1631] text-white text-xs font-semibold hover:bg-[#B81D43] transition flex items-center justify-center gap-1.5"
                      >
                        <Wand2 size={14} /> Customize
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ValentineTemplatesPage;
