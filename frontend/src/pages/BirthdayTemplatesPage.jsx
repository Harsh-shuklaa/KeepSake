import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, Wand2, Check, Sparkles } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/apiClient';
import { BIRTHDAY_TEMPLATES, BIRTHDAY_TEMPLATE_CATEGORIES } from '../lib/birthdayTemplates';
import { BirthdayTemplateThumbnail } from '../components/templates/birthday/BirthdayTemplateRenderer';
import { STARTING_PRICE_INR } from '../lib/pricing';
import { PlanBadgesInline } from '../components/pricing/GlobalPricingSection';

const BirthdayTemplatesPage = () => {
  const [templates, setTemplates] = useState(BIRTHDAY_TEMPLATES);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    document.title = 'Birthday Templates — Keepsake';
    apiRequest('/api/occasions/birthday')
      .then((res) => {
        if (Array.isArray(res.templates) && res.templates.length > 0) {
          const merged = BIRTHDAY_TEMPLATES.map((bt) => {
            const dbMatch = res.templates.find((rt) => rt.slug === bt.slug);
            return dbMatch ? { ...bt, ...dbMatch } : bt;
          });
          setTemplates(merged);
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
    <div className="min-h-screen flex flex-col bg-[#FFFBF7] text-[#241E1C]">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 w-full space-y-10">
        <div className="space-y-4">
          <Link
            to="/occasions/birthday"
            className="inline-flex items-center gap-1.5 text-sm text-[#6E625D] hover:text-[#241E1C]"
          >
            <ArrowLeft size={16} /> Back to Birthday Surprises
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCECEF] text-[#C85A72] text-xs font-semibold uppercase tracking-widest">
                <Sparkles size={12} /> Birthday Template Marketplace
              </span>
              <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#241E1C]">
                Choose Your Birthday Design
              </h1>
              <p className="text-sm sm:text-base text-[#6E625D] max-w-2xl">
                Every template is crafted with its own layout, animations, and storytelling. Preview the live demo or jump straight into customizing.
              </p>
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 pt-2">
            {BIRTHDAY_TEMPLATE_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                    active
                      ? 'bg-[#241E1C] text-white border-[#241E1C]'
                      : 'bg-white text-[#5E524E] border-[#E6DAD0] hover:border-[#241E1C]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Template Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((tpl) => {
            const category = tpl.category || tpl.layout_configuration?.category || 'Birthday';
            const features = tpl.includedFeatures || [];

            return (
              <article
                key={tpl.slug}
                className="bg-white rounded-3xl border border-[#ECE2DA] shadow-sm hover:shadow-xl transition overflow-hidden flex flex-col"
              >
                {/* Live Rendered Preview Thumbnail */}
                <div className="relative h-64 overflow-hidden border-b border-[#F2E9E1]">
                  <BirthdayTemplateThumbnail
                    templateSlug={tpl.slug}
                    previewImageUrl={tpl.preview_image_url || tpl.thumbnail_url}
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[11px] font-semibold text-[#241E1C] shadow-sm">
                    {category}
                  </span>
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#241E1C] text-white text-[11px] font-semibold">
                    From ₹{STARTING_PRICE_INR}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-semibold text-[#241E1C]">{tpl.name}</h2>
                    <p className="text-xs sm:text-sm text-[#6E625D] leading-relaxed">
                      {tpl.description}
                    </p>

                    {features.length > 0 && (
                      <ul className="space-y-1.5 pt-1">
                        {features.map((feat, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-xs text-[#4B413D]">
                            <Check size={13} className="text-[#C85A72] shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <PlanBadgesInline className="pt-1" />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <Link
                      to={`/templates/${tpl.slug}/demo`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-[#E6DAD0] text-xs font-semibold text-[#241E1C] hover:bg-stone-50 transition"
                    >
                      <Eye size={14} /> Preview
                    </Link>
                    <Link
                      to={`/create?occasion=birthday&template=${encodeURIComponent(tpl.slug)}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#C85A72] text-white text-xs font-semibold hover:opacity-90 transition"
                    >
                      <Wand2 size={14} /> Customize
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BirthdayTemplatesPage;
