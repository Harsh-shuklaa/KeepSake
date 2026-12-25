import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, Wand2, Check, Zap } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/apiClient';
import { BEST_FRIEND_TEMPLATES, BEST_FRIEND_TEMPLATE_CATEGORIES } from '../lib/bestFriendTemplates';
import { BestFriendTemplateThumbnail } from '../components/templates/bestfriend/BestFriendTemplateRenderer';
import { STARTING_PRICE_INR } from '../lib/pricing';
import { PlanBadgesInline } from '../components/pricing/GlobalPricingSection';

const BestFriendTemplatesPage = () => {
  const [searchParams] = useSearchParams();
  const [templates, setTemplates] = useState(BEST_FRIEND_TEMPLATES);
  const [activeCategory, setActiveCategory] = useState(searchParams.get('style') || 'all');

  useEffect(() => {
    document.title = 'Best Friend Templates — Keepsake';
    apiRequest('/api/occasions/best-friend')
      .then((res) => {
        if (Array.isArray(res.templates) && res.templates.length > 0) {
          const merged = BEST_FRIEND_TEMPLATES.map((bft) => {
            const dbMatch = res.templates.find((rt) => rt.slug === bft.slug);
            return dbMatch ? { ...bft, ...dbMatch } : bft;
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
    <div className="min-h-screen flex flex-col bg-[#FFFDF5] text-[#1E1B18]">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 w-full space-y-10">
        <div className="space-y-4">
          <Link
            to="/occasions/best-friend"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#57504A] hover:text-[#1E1B18]"
          >
            <ArrowLeft size={16} /> Back to Best Friend Surprises
          </Link>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FFE066] border border-[#1E1B18] text-xs font-extrabold uppercase tracking-wider">
              <Zap size={12} /> Best Friend Marketplace
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold">
              Choose Your Friendship Template
            </h1>
            <p className="text-sm sm:text-base text-[#57504A] max-w-2xl">
              Five distinct friendship experiences—from chaotic Pinterest moodboards to interactive bestie quizzes and Open When letters.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 pt-2">
            {BEST_FRIEND_TEMPLATE_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold border-2 border-[#1E1B18] transition ${
                    active
                      ? 'bg-[#1E1B18] text-white'
                      : 'bg-white text-[#1E1B18] hover:bg-[#FFE066]'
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
            const category = tpl.category || tpl.layout_configuration?.category || 'Best Friend';
            const features = tpl.includedFeatures || [];

            return (
              <article
                key={tpl.slug}
                className="bg-white rounded-3xl border-2 border-[#1E1B18] shadow-[5px_5px_0px_#1E1B18] hover:-translate-y-1 transition overflow-hidden flex flex-col"
              >
                <div className="relative h-64 overflow-hidden border-b-2 border-[#1E1B18]">
                  <BestFriendTemplateThumbnail
                    templateSlug={tpl.slug}
                    previewImageUrl={tpl.preview_image_url || tpl.thumbnail_url}
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FFE066] border border-[#1E1B18] text-[11px] font-bold">
                    {category}
                  </span>
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#1E1B18] text-white text-[11px] font-bold">
                    From ₹{STARTING_PRICE_INR}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <h2 className="font-serif text-2xl font-bold">{tpl.name}</h2>
                    <p className="text-xs sm:text-sm text-[#57504A] leading-relaxed">
                      {tpl.description}
                    </p>

                    {features.length > 0 && (
                      <ul className="space-y-1.5 pt-1">
                        {features.map((feat, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-xs text-[#3F3A36]">
                            <Check size={13} className="text-[#FF5A5F] shrink-0" />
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
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-[#1E1B18] text-xs font-bold hover:bg-stone-50 transition"
                    >
                      <Eye size={14} /> Preview
                    </Link>
                    <Link
                      to={`/create?occasion=best-friend&template=${encodeURIComponent(tpl.slug)}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#2563EB] text-white border-2 border-[#1E1B18] text-xs font-bold hover:opacity-90 transition"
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

export default BestFriendTemplatesPage;
