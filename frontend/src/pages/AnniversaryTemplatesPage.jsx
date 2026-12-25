import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, Sparkles, Check } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ANNIVERSARY_TEMPLATES, ANNIVERSARY_TEMPLATE_CATEGORIES } from '../lib/anniversaryTemplates';
import { AnniversaryTemplateThumbnail } from '../components/templates/anniversary/AnniversaryTemplateRenderer';
import { STARTING_PRICE_INR } from '../lib/pricing';
import { PlanBadgesInline } from '../components/pricing/GlobalPricingSection';

const AnniversaryTemplatesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const [selectedCategory, setSelectedCategory] = useState(initialCat);

  useEffect(() => {
    document.title = 'Anniversary Templates — Keepsake';
  }, []);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return ANNIVERSARY_TEMPLATES;
    return ANNIVERSARY_TEMPLATES.filter((t) => {
      const tags = t.layout_configuration?.styleTags || [];
      return t.category === selectedCategory || tags.includes(selectedCategory);
    });
  }, [selectedCategory]);

  const handleFilter = (catId) => {
    setSelectedCategory(catId);
    if (catId === 'all') setSearchParams({});
    else setSearchParams({ category: catId });
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: '#FBF7F0', color: '#2B221E', fontFamily: "'Lora', Georgia, serif" }}
    >
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-10">
        <div className="space-y-4">
          <Link
            to="/occasions/anniversary"
            className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-[#8E6F43] hover:text-[#2B221E]"
          >
            <ArrowLeft size={14} /> Back to Anniversary Collection
          </Link>
          <div className="space-y-2">
            <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.26em] text-[#B8925A]">
              Anniversary Marketplace
            </p>
            <h1
              className="text-3xl sm:text-5xl text-[#2B221E]"
              style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
            >
              Choose Your Anniversary Design
            </h1>
            <p className="text-sm sm:text-base text-[#66554A] font-sans max-w-2xl">
              Every preview renders the exact interactive template you’ll customize and share.
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 font-sans">
          {ANNIVERSARY_TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleFilter(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition border ${
                selectedCategory === cat.id
                  ? 'bg-[#2B221E] text-[#FBF7F0] border-[#2B221E]'
                  : 'bg-white text-[#2B221E] border-[#E5D5BA] hover:border-[#B8925A]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Template Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((tpl) => (
            <article
              key={tpl.id}
              className="rounded-3xl bg-white border border-[#E7DAC3] overflow-hidden flex flex-col hover:shadow-xl transition-shadow"
            >
              <div className="h-60 overflow-hidden border-b border-[#EFE4D1] relative">
                <AnniversaryTemplateThumbnail templateSlug={tpl.slug} />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#2B221E]/85 backdrop-blur-sm text-[#E8C99A] text-[10px] font-sans font-semibold uppercase tracking-wider">
                  {tpl.category}
                </span>
                <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/95 border border-[#E5D5BA] text-[#2B221E] text-xs font-sans font-bold">
                  From ₹{STARTING_PRICE_INR}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2
                      className="text-2xl text-[#2B221E]"
                      style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
                    >
                      {tpl.name}
                    </h2>
                    <span className="text-[10px] font-sans uppercase tracking-wider px-2 py-0.5 rounded bg-[#F5EDE1] text-[#8E6F43] font-semibold">
                      All 3 Plans
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#66554A] font-sans leading-relaxed">
                    {tpl.description}
                  </p>
                  <ul className="space-y-1.5 pt-1 font-sans text-xs text-[#5C4C42]">
                    {(tpl.includedFeatures || []).slice(0, 3).map((feat, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check size={13} className="text-[#B8925A] shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <PlanBadgesInline className="pt-1 font-sans" />
                </div>

                <div className="flex gap-2.5 font-sans">
                  <Link
                    to={`/templates/${tpl.slug}/demo`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-[#DEC9A4] text-xs font-semibold text-[#2B221E] hover:border-[#2B221E] transition"
                  >
                    <Eye size={13} /> Preview
                  </Link>
                  <Link
                    to={`/create?occasion=anniversary&template=${tpl.slug}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#2B221E] text-[#FBF7F0] text-xs font-semibold hover:bg-[#B8925A] transition"
                  >
                    <Sparkles size={13} /> Customize
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AnniversaryTemplatesPage;
