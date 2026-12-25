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
  Gift,
  Heart,
  Share2,
  Palette,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/apiClient';
import { BIRTHDAY_TEMPLATES } from '../lib/birthdayTemplates';
import { GLOBAL_PLANS, mergeGlobalPlans, getTemplatePlanAvailability } from '../lib/pricing';
import { GlobalPricingCards } from '../components/pricing/GlobalPricingSection';
import { BirthdayTemplateThumbnail } from '../components/templates/birthday/BirthdayTemplateRenderer';

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Palette,
    title: 'Choose a Birthday Design',
    desc: 'Pick from 5 handcrafted birthday experiences—moodboard, scrapbook, interactive gift box, cinematic gallery, or party celebration.',
  },
  {
    step: '02',
    icon: Wand2,
    title: 'Add Photos & Messages',
    desc: 'Personalize names, upload your favorite photographs, add captions, and write heartfelt birthday wishes with instant live preview.',
  },
  {
    step: '03',
    icon: Share2,
    title: 'Publish & Share One Link',
    desc: 'Complete checkout in seconds and receive a unique website URL to share via WhatsApp, text, or a QR card.',
  },
];

const FAQS = [
  {
    q: 'Does the birthday recipient need to create an account or download an app?',
    a: 'No! They simply tap your unique Keepsake link on any phone or computer and immediately experience their personalized birthday surprise.',
  },
  {
    q: 'Can I preview the template before paying?',
    a: 'Yes. Every template has a working interactive demo, and inside the Customization Studio you see a real-time live preview of your exact photos and words before checkout.',
  },
  {
    q: 'Can I change the layout or break the design by mistake?',
    a: 'Never. Each template’s layout, typography, and animations are carefully crafted by our designers—you simply fill in the permitted personal content.',
  },
  {
    q: 'How long does my birthday surprise stay live?',
    a: 'Depending on your selected plan, your published birthday website stays live for 30 days to forever so they can revisit their memories anytime.',
  },
];

const BirthdayLandingPage = () => {
  const [templates, setTemplates] = useState(BIRTHDAY_TEMPLATES);
  const [plans, setPlans] = useState(GLOBAL_PLANS);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Birthday Surprises — Keepsake';
    apiRequest('/api/occasions/birthday')
      .then((res) => {
        if (Array.isArray(res.templates) && res.templates.length > 0) {
          const birthdaySlugs = new Set(BIRTHDAY_TEMPLATES.map((t) => t.slug));
          const merged = BIRTHDAY_TEMPLATES.map((bt) => {
            const dbMatch = res.templates.find((rt) => rt.slug === bt.slug);
            return dbMatch ? { ...bt, ...dbMatch } : bt;
          });
          const extras = res.templates.filter((rt) => !birthdaySlugs.has(rt.slug));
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
    <div className="min-h-screen flex flex-col bg-[#FFFBF7] text-[#241E1C]">
      <Navbar />

      <main className="flex-1">
        {/* 1. BIRTHDAY HERO SECTION */}
        <section className="relative overflow-hidden border-b border-[#F3E5DC]">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 15% 20%, rgba(255, 198, 210, 0.45), transparent 45%), radial-gradient(circle at 85% 25%, rgba(253, 224, 173, 0.5), transparent 45%), radial-gradient(circle at 50% 90%, rgba(221, 214, 254, 0.35), transparent 50%)',
            }}
          />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-6 space-y-6"
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-rose-200 shadow-sm text-xs font-semibold uppercase tracking-widest text-[#C85A72]">
                <Sparkles size={13} /> Birthday Occasion Collection
              </span>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#241E1C] leading-[1.08]">
                Make Their Birthday Unforgettable.
              </h1>

              <p className="text-base sm:text-lg text-[#5E524E] leading-relaxed max-w-xl">
                Create a beautiful personalized birthday surprise filled with memories, photographs and heartfelt moments.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/explore?occasion=birthday"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#241E1C] text-white text-sm font-semibold shadow-lg hover:bg-[#3A312E] transition"
                >
                  Explore Birthday Designs <ArrowRight size={16} />
                </Link>
                <Link
                  to="/create?occasion=birthday&template=birthday-moodboard"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white border border-rose-200 text-[#C85A72] text-sm font-semibold hover:bg-rose-50 transition"
                >
                  <Gift size={16} /> Create Your Surprise
                </Link>
              </div>
            </motion.div>

            {/* Real Template Preview Collage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-6 grid grid-cols-2 gap-4"
            >
              <div className="space-y-4">
                <div className="rounded-3xl overflow-hidden border border-stone-200/80 shadow-lg bg-white aspect-[4/5]">
                  <BirthdayTemplateThumbnail templateSlug="birthday-moodboard" />
                </div>
              </div>
              <div className="space-y-4 pt-6">
                <div className="rounded-3xl overflow-hidden border border-stone-200/80 shadow-lg bg-white aspect-square">
                  <BirthdayTemplateThumbnail templateSlug="birthday-surprise-box" />
                </div>
                <div className="rounded-3xl overflow-hidden border border-stone-200/80 shadow-lg bg-white aspect-[4/3]">
                  <BirthdayTemplateThumbnail templateSlug="birthday-celebration" />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 2. SHORT STORYTELLING DESCRIPTION */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A72]">
            Designed Like a Keepsake, Not a Generic Card
          </p>
          <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-[#241E1C]">
            Five Distinct Birthday Experiences, Ready for Your Story
          </h2>
          <p className="text-sm sm:text-base text-[#6E625D] max-w-2xl mx-auto">
            Whether they love aesthetic Pinterest moodboards, handwritten scrapbooks, interactive gift reveals, cinematic galleries, or playful cake-and-balloon celebrations—just pick a design and add your personal touch.
          </p>
        </section>

        {/* 3. FEATURED BIRTHDAY TEMPLATES (Real Live Previews) */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A72]">
                Featured Designs
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">
                Most Loved Birthday Templates
              </h2>
            </div>
            <Link
              to="/explore?occasion=birthday"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C85A72] hover:underline"
            >
              Explore All 5 Birthday Designs <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featured.map((tpl) => (
              <div
                key={tpl.slug}
                className="group bg-white rounded-3xl border border-[#ECE2DA] shadow-sm hover:shadow-xl transition overflow-hidden flex flex-col"
              >
                <div className="relative h-60 overflow-hidden border-b border-[#F2E9E1]">
                  <BirthdayTemplateThumbnail
                    templateSlug={tpl.slug}
                    previewImageUrl={tpl.preview_image_url || tpl.thumbnail_url}
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[11px] font-semibold text-[#241E1C] shadow-sm">
                    {tpl.category || tpl.layout_configuration?.category || 'Birthday'}
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#241E1C] text-white text-[11px] font-semibold">
                    {getTemplatePlanAvailability(tpl, plans).badgeLabel}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-xl font-semibold text-[#241E1C]">{tpl.name}</h3>
                    <p className="text-xs text-[#6E625D] leading-relaxed line-clamp-2">
                      {tpl.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2">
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
              </div>
            ))}
          </div>
        </section>

        {/* 4. EXPLORE ALL BIRTHDAY DESIGNS BANNER */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
          <div className="rounded-3xl bg-gradient-to-r from-[#FCECEF] via-[#FFF4E4] to-[#F3EEFF] border border-[#F0DFDA] p-7 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C85A72]">
                Birthday Template Marketplace
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#241E1C]">
                Compare All 5 Birthday Templates Side-by-Side
              </h2>
              <p className="text-sm text-[#5E524E]">
                Filter by Pinterest Aesthetic, Scrapbook, Interactive, Photo Based, or Celebration and test every live demo before customizing.
              </p>
            </div>
            <Link
              to="/explore?occasion=birthday"
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#241E1C] text-white text-sm font-semibold shadow-md hover:bg-[#3A312E] transition"
            >
              Browse All Birthday Templates <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* 5. HOW IT WORKS */}
        <section className="bg-white border-y border-[#F0E6DE] py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="text-center space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A72]">
                Simple &amp; Effortless
              </p>
              <h2 className="font-serif text-3xl font-semibold">How It Works</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOW_IT_WORKS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-3xl p-7 bg-[#FFFBF7] border border-[#EFE4DC] space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-11 h-11 rounded-2xl bg-[#FCECEF] text-[#C85A72] flex items-center justify-center">
                        <Icon size={20} />
                      </span>
                      <span className="font-mono text-xs font-bold text-[#C85A72]">{item.step}</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold">{item.title}</h3>
                    <p className="text-sm text-[#6E625D] leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. PRICING INFORMATION */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-10">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A72]">
              Transparent Pricing
            </p>
            <h2 className="font-serif text-3xl font-semibold">One-Time Payment, Zero Subscriptions</h2>
          </div>

          <GlobalPricingCards plans={plans} />
        </section>

        {/* 7. FAQS */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C85A72]">Questions</p>
            <h2 className="font-serif text-3xl font-semibold">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-[#ECE2DA] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left gap-4"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#241E1C]">{item.q}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-[#6E625D] transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-sm text-[#6E625D] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. FINAL CTA */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
          <div className="rounded-3xl bg-[#241E1C] text-white p-8 sm:p-14 text-center space-y-5 shadow-xl">
            <Heart size={26} className="mx-auto text-[#F48FB1]" />
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
              Ready to Create Their Birthday Surprise?
            </h2>
            <p className="text-sm sm:text-base text-stone-300 max-w-xl mx-auto">
              Pick a template, add your favorite photos and memories, and publish a personalized birthday website in minutes.
            </p>
            <div className="pt-2">
              <Link
                to="/explore?occasion=birthday"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C85A72] text-white text-sm font-semibold shadow-lg hover:opacity-90 transition"
              >
                Create Your Birthday Surprise <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default BirthdayLandingPage;
