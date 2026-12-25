import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart,
  Sparkles,
  ArrowRight,
  Eye,
  Wand2,
  Check,
  ChevronDown,
  MailOpen,
  Camera,
  Stars,
  Share2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/apiClient';
import { VALENTINE_TEMPLATES, VALENTINE_TEMPLATE_CATEGORIES } from '../lib/valentineTemplates';
import { GLOBAL_PLANS, mergeGlobalPlans, getTemplatePlanAvailability } from '../lib/pricing';
import { GlobalPricingCards } from '../components/pricing/GlobalPricingSection';
import { ValentineTemplateThumbnail, VALENTINE_SAMPLE_PHOTOS } from '../components/templates/valentine/ValentineTemplateRenderer';

const ROMANTIC_EXPERIENCES = [
  {
    icon: MailOpen,
    title: 'Wax-Sealed Digital Love Letters',
    desc: 'An animated envelope opens to reveal your handwritten words, keepsake photo, and personal signature.',
    slug: 'valentine-letter-for-you',
  },
  {
    icon: Stars,
    title: 'Starlit Romantic Universe',
    desc: 'A dark-burgundy cosmic gallery with glowing constellations, your love story, and background music.',
    slug: 'valentine-romantic-universe',
  },
  {
    icon: Camera,
    title: 'Pinterest Polaroid Collages',
    desc: 'Tilted instant-film frames, paper textures, stickers, and handwritten captions you can rearrange freely.',
    slug: 'valentine-love-polaroids',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Choose a Romantic Design',
    desc: 'Select from 5 bespoke Valentine experiences — from wax-sealed love letters to interactive proposals and starry galleries.',
  },
  {
    step: '02',
    title: 'Personalize With Photos & Words',
    desc: 'Add your names, upload photographs, write your letter or reasons, and see every change in real-time live preview.',
  },
  {
    step: '03',
    title: 'Publish & Share One Private Link',
    desc: 'Complete secure Razorpay checkout and send your unique Valentine website URL over WhatsApp, text, or QR.',
  },
];

const FAQS = [
  {
    q: 'Can my partner open the Valentine surprise without logging in?',
    a: 'Yes. Your published link (/s/your-slug) opens directly on any phone or desktop browser without requiring an account or app.',
  },
  {
    q: 'Can I preview the exact experience before paying?',
    a: 'Absolutely. You can test every interactive template demo and watch your real photos, letter, and reasons update live in the Customization Studio before checkout.',
  },
  {
    q: 'Are my photos and messages saved as a draft while I edit?',
    a: 'Yes. Your work autosaves to your account and recovers automatically so you never lose your progress.',
  },
  {
    q: 'Can I add a passcode or background music?',
    a: 'Yes. Depending on your selected tier, you can protect your surprise with a private passcode and include romantic background music.',
  },
];

const ValentineLandingPage = () => {
  const [templates, setTemplates] = useState(VALENTINE_TEMPLATES);
  const [plans, setPlans] = useState(GLOBAL_PLANS);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = "Valentine's Day Surprises — Keepsake";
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
        if (Array.isArray(res.plans) && res.plans.length > 0) {
          setPlans(mergeGlobalPlans(res.plans));
        }
      })
      .catch(() => {});
  }, []);

  const featured = templates.filter((t) => t.is_featured).slice(0, 3);
  const styleBrowse = VALENTINE_TEMPLATE_CATEGORIES.filter((c) => c.id !== 'all');

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF8F5] text-[#2D0A14]">
      <Navbar />

      {/* 1. ROMANTIC HERO SECTION (Deep Burgundy, Rose Red, Blush & Ivory) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2B0611] via-[#5A0F24] to-[#7A1631] text-[#FDF8F5] py-16 sm:py-24 px-4 sm:px-6">
        <div className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#E06D85]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-[380px] h-[380px] rounded-full bg-[#B81D43]/25 blur-3xl" />

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FADCE4]/15 border border-[#FADCE4]/30 text-[#FADCE4] text-xs font-semibold uppercase tracking-widest">
              <Heart size={13} className="fill-[#FADCE4]" /> Valentine&apos;s Day Collection
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl font-semibold leading-[1.08] tracking-tight">
              Say It In A Way They Will Never Forget.
            </h1>
            <p className="text-base sm:text-lg text-[#FADCE4]/90 max-w-xl leading-relaxed">
              Craft a bespoke romantic surprise website — wax-sealed love letters, interactive reasons, starry universes, and Polaroid collages built with your own photos and words.
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/explore?occasion=valentines-day"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#FDF8F5] text-[#5A0F24] text-sm font-semibold hover:bg-[#FADCE4] transition shadow-lg"
              >
                Explore Valentine Designs <ArrowRight size={16} />
              </Link>
              <Link
                to="/create?occasion=valentines-day&template=valentine-letter-for-you"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#FADCE4]/40 text-[#FDF8F5] text-sm font-semibold hover:bg-white/10 transition"
              >
                <Wand2 size={16} /> Start With A Love Letter
              </Link>
            </div>
          </motion.div>

          {/* Editorial Framed Visual Composition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 grid grid-cols-2 gap-3.5"
          >
            <div className="rounded-t-full overflow-hidden border-2 border-[#FADCE4]/40 shadow-2xl aspect-[3/4] bg-[#4A0B1D]">
              <img src={VALENTINE_SAMPLE_PHOTOS[0].url} alt="Romantic keepsake" className="w-full h-full object-cover" />
            </div>
            <div className="space-y-3.5 pt-8">
              <div className="rounded-2xl overflow-hidden border border-[#FADCE4]/30 shadow-xl aspect-square bg-[#4A0B1D]">
                <img src={VALENTINE_SAMPLE_PHOTOS[2].url} alt="Starlit evening" className="w-full h-full object-cover" />
              </div>
              <div className="rounded-2xl bg-[#FDF8F5] text-[#2D0A14] p-4 shadow-xl border border-[#FADCE4]">
                <p className="font-handwritten text-xl text-[#7A1631]">“Forever yours”</p>
                <p className="text-[11px] text-[#6B4A53] mt-0.5">5 interactive romantic templates</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-16 w-full space-y-20">
        {/* 2. FEATURED VALENTINE TEMPLATES */}
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B81D43]">
                Curated For Romance
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2D0A14] mt-1">
                Featured Valentine Templates
              </h2>
            </div>
            <Link
              to="/explore?occasion=valentines-day"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7A1631] hover:underline"
            >
              View All 5 Designs <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {featured.map((tpl) => (
              <div
                key={tpl.slug}
                className="rounded-3xl overflow-hidden bg-white border border-[#EED7DE] shadow-sm hover:shadow-xl hover:border-[#7A1631]/40 transition flex flex-col"
              >
                <div className="h-56 relative overflow-hidden">
                  <ValentineTemplateThumbnail templateSlug={tpl.slug} />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FDF8F5]/95 text-[#7A1631] border border-[#EED7DE]">
                    {tpl.category || tpl.layout_configuration?.category}
                  </span>
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold bg-[#2D0A14] text-[#FDF8F5]">
                    {getTemplatePlanAvailability(tpl, plans).badgeLabel}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-[#2D0A14]">{tpl.name}</h3>
                    <p className="text-xs text-[#6B4A53] mt-2 leading-relaxed">{tpl.description}</p>
                  </div>
                  <div className="flex gap-2.5">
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
            ))}
          </div>
        </section>

        {/* 3. BROWSE BY DESIGN STYLE */}
        <section className="rounded-3xl bg-[#FAF0F2] border border-[#EED7DE] p-8 sm:p-10 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B81D43]">Design Aesthetics</p>
            <h2 className="font-serif text-3xl font-semibold text-[#2D0A14]">Browse by Design Style</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {styleBrowse.map((style) => (
              <Link
                key={style.id}
                to={`/explore?occasion=valentines-day&style=${encodeURIComponent(style.id)}`}
                className="px-5 py-2.5 rounded-full bg-white border border-[#E8C8D1] text-sm font-semibold text-[#5A0F24] hover:bg-[#7A1631] hover:text-white hover:border-[#7A1631] transition shadow-sm"
              >
                {style.label}
              </Link>
            ))}
          </div>
        </section>

        {/* 4. ROMANTIC EXPERIENCES SHOWCASE */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B81D43]">More Than A Card</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2D0A14]">
              Romantic Experiences Crafted For Two
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ROMANTIC_EXPERIENCES.map((exp) => (
              <div key={exp.slug} className="rounded-3xl bg-white border border-[#EED7DE] p-7 space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-[#FADCE4] text-[#7A1631] flex items-center justify-center">
                  <exp.icon size={20} />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#2D0A14]">{exp.title}</h3>
                <p className="text-sm text-[#6B4A53] leading-relaxed">{exp.desc}</p>
                <Link
                  to={`/templates/${exp.slug}/demo`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B81D43] hover:underline"
                >
                  Try Live Demo <ArrowRight size={13} />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* 5. HOW IT WORKS */}
        <section className="rounded-3xl bg-[#2D0A14] text-[#FDF8F5] p-8 sm:p-12 space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#FADCE4]">Simple &amp; Personal</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold">How It Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="rounded-2xl bg-white/5 border border-white/10 p-6 space-y-3">
                <span className="font-mono text-xs font-bold text-[#FADCE4]">{item.step}</span>
                <h3 className="font-serif text-xl font-semibold">{item.title}</h3>
                <p className="text-sm text-[#FADCE4]/80 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. PRICING */}
        <section className="space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B81D43]">Transparent Plans</p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2D0A14]">
              Choose Your Keepsake Tier
            </h2>
          </div>
          <GlobalPricingCards plans={plans} />
        </section>

        {/* 7. FAQS */}
        <section className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B81D43]">Questions</p>
            <h2 className="font-serif text-3xl font-semibold text-[#2D0A14]">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="rounded-2xl bg-white border border-[#EED7DE] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-[#2D0A14]"
                >
                  <span>{faq.q}</span>
                  <ChevronDown size={16} className={`shrink-0 transition ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-6 pb-5 text-sm text-[#6B4A53] leading-relaxed">{faq.a}</div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 8. FINAL CTA */}
        <section className="rounded-3xl bg-gradient-to-r from-[#5A0F24] to-[#9E2A47] text-[#FDF8F5] p-10 sm:p-14 text-center space-y-5 shadow-xl">
          <Sparkles className="mx-auto text-[#FADCE4]" size={26} />
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold">
            Ready to Make Their Heart Skip a Beat?
          </h2>
          <p className="text-sm sm:text-base text-[#FADCE4]/90 max-w-xl mx-auto">
            Pick your favorite Valentine design, customize it in minutes, and share a private link they will treasure forever.
          </p>
          <div className="pt-2">
            <Link
              to="/explore?occasion=valentines-day"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FDF8F5] text-[#5A0F24] text-sm font-semibold hover:bg-[#FADCE4] transition"
            >
              Browse Valentine Marketplace <Share2 size={15} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ValentineLandingPage;
