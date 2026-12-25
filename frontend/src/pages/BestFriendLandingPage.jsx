import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  Eye,
  Wand2,
  Check,
  ChevronDown,
  Zap,
  HeartHandshake,
  Smile,
  Camera,
  Share2,
  Palette,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/apiClient';
import { BEST_FRIEND_TEMPLATES, BEST_FRIEND_TEMPLATE_CATEGORIES } from '../lib/bestFriendTemplates';
import { GLOBAL_PLANS, mergeGlobalPlans, getTemplatePlanAvailability } from '../lib/pricing';
import { GlobalPricingCards } from '../components/pricing/GlobalPricingSection';
import { BestFriendTemplateThumbnail } from '../components/templates/bestfriend/BestFriendTemplateRenderer';

const WHY_REASONS = [
  {
    icon: Smile,
    title: 'Inside Jokes Deserve a Stage',
    desc: 'Turn chaotic screenshots, road trip photos, and 2 AM voice-note memories into something way better than a plain text.',
  },
  {
    icon: Zap,
    title: 'Interactive & Playful',
    desc: 'Challenge them with a custom Friendship Quiz or let them unwrap "Open When..." letters built just for their moods.',
  },
  {
    icon: Camera,
    title: 'A Keepsake They Can Revisit',
    desc: 'No app downloads or login needed—just one shareable link they can open anytime they miss you.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Palette,
    title: 'Pick a Friendship Vibe',
    desc: 'Choose from a Pinterest moodboard, Polaroid scrapbook, interactive quiz, editorial photo story, or Open When letters.',
  },
  {
    step: '02',
    icon: Wand2,
    title: 'Drop Your Photos & Jokes',
    desc: 'Customize names, upload your favorite photos, add funny captions, or write quiz questions with instant live preview.',
  },
  {
    step: '03',
    icon: Share2,
    title: 'Send One Link & Watch Them Laugh',
    desc: 'Complete quick checkout and share the unique Keepsake link on WhatsApp or Instagram DM.',
  },
];

const FAQS = [
  {
    q: 'Does my best friend need an account to view the surprise?',
    a: 'Not at all! They just tap your link and immediately see the collage, take the quiz, or open their digital letters.',
  },
  {
    q: 'Can I write my own quiz questions and Open When letters?',
    a: 'Yes! In Friendship Quiz you can add custom questions, options, and funny score results. In Open When... you can create your own categories and hidden messages.',
  },
  {
    q: 'Will my edits break the template layout?',
    a: 'No. Every template keeps its designer-crafted layout, typography, and animations locked—you only customize the permitted content.',
  },
  {
    q: 'Can I save a draft and finish customizing later?',
    a: 'Yes, your drafts autosave and stay in your My Surprises dashboard until you are ready to publish.',
  },
];

const BestFriendLandingPage = () => {
  const [templates, setTemplates] = useState(BEST_FRIEND_TEMPLATES);
  const [plans, setPlans] = useState(GLOBAL_PLANS);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Best Friend Surprises — Keepsake';
    apiRequest('/api/occasions/best-friend')
      .then((res) => {
        if (Array.isArray(res.templates) && res.templates.length > 0) {
          const bfSlugs = new Set(BEST_FRIEND_TEMPLATES.map((t) => t.slug));
          const merged = BEST_FRIEND_TEMPLATES.map((bft) => {
            const dbMatch = res.templates.find((rt) => rt.slug === bft.slug);
            return dbMatch ? { ...bft, ...dbMatch } : bft;
          });
          const extras = res.templates.filter((rt) => !bfSlugs.has(rt.slug));
          setTemplates([...merged, ...extras]);
        }
        if (Array.isArray(res.plans) && res.plans.length > 0) {
          setPlans(mergeGlobalPlans(res.plans));
        }
      })
      .catch(() => {});
  }, []);

  const featured = templates.filter((t) => t.is_featured).slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF5] text-[#1E1B18]">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative overflow-hidden border-b-2 border-[#1E1B18]/10">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 12% 20%, rgba(255, 224, 102, 0.48), transparent 45%), radial-gradient(circle at 88% 25%, rgba(255, 90, 95, 0.22), transparent 45%), radial-gradient(circle at 55% 90%, rgba(37, 99, 235, 0.14), transparent 50%)',
            }}
          />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-6 space-y-6"
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFE066] border-2 border-[#1E1B18] shadow-[2px_2px_0px_#1E1B18] text-xs font-extrabold uppercase tracking-wider">
                <Zap size={13} /> Best Friend Collection
              </span>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1E1B18] leading-[1.06]">
                Celebrate Your Favorite Human in Chaos &amp; Style.
              </h1>

              <p className="text-base sm:text-lg text-[#4B443E] leading-relaxed max-w-xl">
                Build a playful, expressive friendship website packed with inside jokes, Polaroid memories, interactive bestie quizzes, and “Open When...” letters.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/explore?occasion=best-friend"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#FF5A5F] text-white border-2 border-[#1E1B18] shadow-[4px_4px_0px_#1E1B18] text-sm font-bold hover:-translate-y-0.5 transition"
                >
                  Explore Friendship Templates <ArrowRight size={16} />
                </Link>
                <Link
                  to="/create?occasion=best-friend&template=best-friend-crazy-memories"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#1E1B18] border-2 border-[#1E1B18] shadow-[4px_4px_0px_#2563EB] text-sm font-bold hover:-translate-y-0.5 transition"
                >
                  <Sparkles size={16} /> Start Creating
                </Link>
              </div>
            </motion.div>

            {/* Live Template Preview Collage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-6 grid grid-cols-2 gap-4"
            >
              <div className="rounded-3xl overflow-hidden border-2 border-[#1E1B18] shadow-[6px_6px_0px_#FF5A5F] bg-white aspect-[4/5]">
                <BestFriendTemplateThumbnail templateSlug="best-friend-crazy-memories" />
              </div>
              <div className="space-y-4 pt-6">
                <div className="rounded-3xl overflow-hidden border-2 border-[#1E1B18] shadow-[6px_6px_0px_#2563EB] bg-white aspect-square">
                  <BestFriendTemplateThumbnail templateSlug="best-friend-quiz" />
                </div>
                <div className="rounded-3xl overflow-hidden border-2 border-[#1E1B18] shadow-[6px_6px_0px_#FACC15] bg-white aspect-[4/3]">
                  <BestFriendTemplateThumbnail templateSlug="best-friend-open-when" />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. FEATURED FRIENDSHIP TEMPLATES */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A5F]">
                Featured Designs
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold mt-1">
                Best Friend Favorites
              </h2>
            </div>
            <Link
              to="/explore?occasion=best-friend"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2563EB] hover:underline"
            >
              View All 5 Friendship Designs <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featured.map((tpl) => (
              <div
                key={tpl.slug}
                className="group bg-white rounded-3xl border-2 border-[#1E1B18] shadow-[5px_5px_0px_#1E1B18] hover:-translate-y-1 transition overflow-hidden flex flex-col"
              >
                <div className="relative h-60 overflow-hidden border-b-2 border-[#1E1B18]">
                  <BestFriendTemplateThumbnail
                    templateSlug={tpl.slug}
                    previewImageUrl={tpl.preview_image_url || tpl.thumbnail_url}
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FFE066] border border-[#1E1B18] text-[11px] font-bold">
                    {tpl.category || tpl.layout_configuration?.category}
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#1E1B18] text-white text-[11px] font-bold">
                    {getTemplatePlanAvailability(tpl, plans).badgeLabel}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-xl font-bold">{tpl.name}</h3>
                    <p className="text-xs text-[#57504A] leading-relaxed line-clamp-2">
                      {tpl.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2">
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
              </div>
            ))}
          </div>
        </section>

        {/* 3. BROWSE DESIGN STYLES */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
          <div className="rounded-3xl bg-[#FFE066]/45 border-2 border-[#1E1B18] p-7 sm:p-10 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A5F]">
                  Browse Design Styles
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1">
                  Find the Exact Vibe for Your Bestie
                </h2>
              </div>
              <Link
                to="/explore?occasion=best-friend"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E1B18] text-white text-xs font-bold"
              >
                Open Marketplace <ArrowRight size={14} />
              </Link>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {BEST_FRIEND_TEMPLATE_CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/explore?occasion=best-friend&style=${encodeURIComponent(cat.id)}`}
                  className="px-4 py-2 rounded-full bg-white border-2 border-[#1E1B18] text-xs font-bold shadow-[2px_2px_0px_#1E1B18] hover:bg-[#FF5A5F] hover:text-white transition"
                >
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 4. WHY CREATE A FRIENDSHIP SURPRISE */}
        <section className="bg-white border-y-2 border-[#1E1B18]/10 py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="text-center space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">
                More Than A Group Chat Message
              </p>
              <h2 className="font-serif text-3xl font-bold">Why Create a Friendship Surprise?</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {WHY_REASONS.map((r, idx) => {
                const Icon = r.icon;
                return (
                  <div
                    key={idx}
                    className="rounded-3xl p-7 bg-[#FFFDF5] border-2 border-[#1E1B18] shadow-[4px_4px_0px_#1E1B18] space-y-3"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-[#FFE066] border-2 border-[#1E1B18] flex items-center justify-center">
                      <Icon size={20} />
                    </span>
                    <h3 className="font-serif text-xl font-bold">{r.title}</h3>
                    <p className="text-sm text-[#57504A] leading-relaxed">{r.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. HOW IT WORKS */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-10">
          <div className="text-center space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A5F]">
              3 Quick Steps
            </p>
            <h2 className="font-serif text-3xl font-bold">How It Works</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-3xl p-7 bg-white border-2 border-[#1E1B18] shadow-[4px_4px_0px_#2563EB] space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-11 h-11 rounded-2xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center">
                      <Icon size={20} />
                    </span>
                    <span className="font-mono text-xs font-extrabold text-[#2563EB]">{item.step}</span>
                  </div>
                  <h3 className="font-serif text-xl font-bold">{item.title}</h3>
                  <p className="text-sm text-[#57504A] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. PRICING */}
        <section className="bg-white border-y-2 border-[#1E1B18]/10 py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="text-center space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A5F]">
                Simple Plans
              </p>
              <h2 className="font-serif text-3xl font-bold">One-Time Checkout, Forever Memories</h2>
            </div>

            <GlobalPricingCards plans={plans} />
          </div>
        </section>

        {/* 7. FAQS */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#2563EB]">FAQs</p>
            <h2 className="font-serif text-3xl font-bold">Got Questions?</h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border-2 border-[#1E1B18] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left gap-4"
                  >
                    <span className="font-bold text-sm sm:text-base">{item.q}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && <div className="px-5 pb-4 text-sm text-[#57504A]">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. FINAL CTA */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
          <div className="rounded-3xl bg-[#2563EB] text-white border-2 border-[#1E1B18] shadow-[8px_8px_0px_#1E1B18] p-8 sm:p-14 text-center space-y-5">
            <HeartHandshake size={30} className="mx-auto text-[#FFE066]" />
            <h2 className="font-serif text-3xl sm:text-4xl font-bold">
              Ready to Surprise Your Best Friend?
            </h2>
            <p className="text-sm sm:text-base text-blue-100 max-w-xl mx-auto">
              Pick a friendship template, add your favorite memories or quiz questions, and send a personalized website link in minutes.
            </p>
            <div className="pt-2">
              <Link
                to="/explore?occasion=best-friend"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FFE066] text-[#1E1B18] border-2 border-[#1E1B18] text-sm font-extrabold shadow-[3px_3px_0px_#1E1B18] hover:-translate-y-0.5 transition"
              >
                Create Your Best Friend Surprise <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default BestFriendLandingPage;
