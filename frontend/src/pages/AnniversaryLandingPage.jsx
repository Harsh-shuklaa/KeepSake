import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Check,
  Heart,
  ChevronDown,
  Clock,
  BookOpen,
  Film,
  Gem,
  Eye,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../lib/apiClient';
import { ANNIVERSARY_TEMPLATES, ANNIVERSARY_TEMPLATE_CATEGORIES } from '../lib/anniversaryTemplates';
import { GLOBAL_PLANS, mergeGlobalPlans, getTemplatePlanAvailability } from '../lib/pricing';
import { GlobalPricingCards } from '../components/pricing/GlobalPricingSection';
import { AnniversaryTemplateThumbnail } from '../components/templates/anniversary/AnniversaryTemplateRenderer';

const DESIGN_STYLES = [
  { id: 'Romantic', title: 'Romantic Editorial', desc: 'Ivory pages, serif vows & warm rose-gold tones.', icon: Heart },
  { id: 'Timeline', title: 'Relationship Timeline', desc: 'Interactive chapters from first meeting to today.', icon: Clock },
  { id: 'Scrapbook', title: 'Digital Scrapbook', desc: 'Polaroids, parchment notes & keepsake stickers.', icon: BookOpen },
  { id: 'Minimal', title: 'Minimal Luxury', desc: 'Calm champagne spacing & timeless photography.', icon: Gem },
  { id: 'Cinematic', title: 'Cinematic Story', desc: 'Full-screen acts, music & secret reveals.', icon: Film },
];

const ANNIVERSARY_FAQS = [
  {
    q: 'Can we both add photos and customize every chapter?',
    a: 'Yes. Upload couple photographs, add captions, rearrange milestones, edit headings, and write personal anniversary letters with instant live preview.',
  },
  {
    q: 'Does my partner need an account to open the anniversary link?',
    a: 'No. Simply send your private link over WhatsApp or text and they can experience the complete animated keepsake immediately.',
  },
  {
    q: 'Are the demo, live preview, and published website identical?',
    a: 'Yes. Every template uses the exact same shared rendering engine across its demo, customization preview, and final published link.',
  },
  {
    q: 'Can I save my draft and finish later?',
    a: 'Yes. Drafts autosave to your account so you can return anytime from My Surprises, polish your story, and publish when ready.',
  },
  {
    q: 'How long does our anniversary website stay live?',
    a: 'Mini stays live for 30 days, Classic for 180 days, Premium for 1 year, and Luxury includes lifetime validity.',
  },
];

const AnniversaryLandingPage = () => {
  const [plans, setPlans] = useState(GLOBAL_PLANS);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = 'Anniversary Digital Surprises — Keepsake';
    apiRequest('/api/plans')
      .then((res) => {
        setPlans(mergeGlobalPlans(res.plans || []));
      })
      .catch(() => {});
  }, []);

  const coupleTemplates = ANNIVERSARY_TEMPLATES.filter((t) => t.occasionSlug === 'anniversary');
  const featured = coupleTemplates.filter((t) => t.is_featured).slice(0, 3);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: '#FBF7F0', color: '#2B221E', fontFamily: "'Lora', Georgia, serif" }}
    >
      <Navbar />

      {/* 1. ROMANTIC CINEMATIC HERO */}
      <section className="relative overflow-hidden border-b border-[#E8DBC5]">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 80% 20%, #F1DFD6 0%, transparent 45%), radial-gradient(circle at 10% 85%, #EFE3CC 0%, transparent 45%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#DEC9A4] bg-white/80 text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#8E6F43]">
              <Gem size={13} /> Anniversary Collection
            </span>

            <h1
              className="text-4xl sm:text-6xl font-normal leading-[1.08] tracking-tight text-[#2B221E]"
              style={{ fontFamily: "'DM Serif Display', 'Cormorant Garamond', Georgia, serif" }}
            >
              Every Year Together Deserves Its Own Story.
            </h1>

            <p className="text-base sm:text-lg text-[#5C4C42] leading-relaxed max-w-xl">
              Craft a timeless champagne, ivory, and rose-gold digital anniversary keepsake — complete with your favorite photos, milestones, music, and vows.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 pt-2 font-sans">
              <Link
                to="/explore?occasion=anniversary"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#2B221E] text-[#FBF7F0] text-sm font-semibold hover:bg-[#B8925A] transition-colors shadow-sm"
              >
                Explore Anniversary Templates <ArrowRight size={16} />
              </Link>
              <Link
                to="/templates/our-love-story/demo"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-[#C9B08A] bg-white/80 text-[#2B221E] text-sm font-semibold hover:border-[#2B221E] transition-colors"
              >
                <Eye size={16} /> Preview Our Love Story
              </Link>
            </div>
          </div>

          {/* Cinematic Hero Card Showcase */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="rounded-[2rem] p-3 bg-white border border-[#E6D7BE] shadow-[0_30px_70px_rgba(43,34,30,0.12)]"
            >
              <div className="h-[360px] sm:h-[420px] rounded-[1.5rem] overflow-hidden relative">
                <AnniversaryTemplateThumbnail templateSlug="our-love-story" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between px-4 py-2.5 rounded-full bg-[#2B221E]/85 backdrop-blur-md text-[#FBF7F0] text-xs font-sans">
                  <span>Our Love Story · Live Template</span>
                  <Link to="/templates/our-love-story/demo" className="text-[#E3C899] font-semibold hover:underline">
                    Open Demo →
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED ANNIVERSARY TEMPLATES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.26em] text-[#B8925A]">
              Curated Keepsakes
            </p>
            <h2
              className="text-3xl sm:text-4xl text-[#2B221E]"
              style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
            >
              Featured Anniversary Templates
            </h2>
          </div>
          <Link
            to="/explore?occasion=anniversary"
            className="text-sm font-sans font-semibold text-[#8E6F43] hover:text-[#2B221E] inline-flex items-center gap-1.5"
          >
            View all {coupleTemplates.length} designs <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {featured.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-3xl bg-white border border-[#E7DAC3] overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
            >
              <div className="h-56 overflow-hidden border-b border-[#EFE4D1]">
                <AnniversaryTemplateThumbnail templateSlug={tpl.slug} />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-sans uppercase tracking-wider">
                    <span className="text-[#B8925A] font-semibold">{tpl.category}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F5EDE1] text-[#2B221E] font-bold normal-case tracking-normal">
                      {getTemplatePlanAvailability(tpl, plans).badgeLabel}
                    </span>
                  </div>
                  <h3
                    className="text-2xl text-[#2B221E]"
                    style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
                  >
                    {tpl.name}
                  </h3>
                  <p className="text-sm text-[#66554A] line-clamp-2">{tpl.description}</p>
                </div>
                <div className="flex gap-2.5 font-sans">
                  <Link
                    to={`/templates/${tpl.slug}/demo`}
                    className="flex-1 py-2.5 text-center rounded-full border border-[#DEC9A4] text-xs font-semibold text-[#2B221E] hover:border-[#2B221E] transition"
                  >
                    Preview
                  </Link>
                  <Link
                    to={`/create?occasion=anniversary&template=${tpl.slug}`}
                    className="flex-1 py-2.5 text-center rounded-full bg-[#2B221E] text-[#FBF7F0] text-xs font-semibold hover:bg-[#B8925A] transition"
                  >
                    Customize
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. BROWSE BY DESIGN STYLE */}
      <section className="bg-[#F4ECE0] border-y border-[#E6D7BE] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.26em] text-[#B8925A]">
              Tailored Aesthetics
            </p>
            <h2
              className="text-3xl sm:text-4xl text-[#2B221E]"
              style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
            >
              Browse by Design Style
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {DESIGN_STYLES.map((style) => (
              <Link
                key={style.id}
                to={`/explore?occasion=anniversary&style=${encodeURIComponent(style.id)}`}
                className="rounded-2xl p-6 bg-white/90 border border-[#E5D5BA] hover:border-[#B8925A] transition space-y-3"
              >
                <style.icon size={22} className="text-[#B8925A]" />
                <h3
                  className="text-xl text-[#2B221E]"
                  style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
                >
                  {style.title}
                </h3>
                <p className="text-xs text-[#6B5A4F] leading-relaxed font-sans">{style.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.26em] text-[#B8925A]">
            Effortless Creation
          </p>
          <h2
            className="text-3xl sm:text-4xl text-[#2B221E]"
            style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
          >
            How It Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            ['01', 'Choose Your Aesthetic', 'Pick from 5 bespoke Anniversary designs — editorial, timeline, scrapbook, minimal, or cinematic.'],
            ['02', 'Add Your Story', 'Upload couple photos, dates, handwritten notes, milestones, and background music.'],
            ['03', 'Preview Live', 'See the exact published design update in real time on desktop and mobile frames.'],
            ['04', 'Share the Link', 'Publish securely with Razorpay and send a private link on WhatsApp — no login needed to open.'],
          ].map(([num, title, desc]) => (
            <div key={num} className="rounded-2xl p-6 bg-white border border-[#E7DAC3] space-y-3">
              <span className="text-2xl text-[#C5A367]" style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}>
                {num}
              </span>
              <h3 className="font-sans font-semibold text-sm text-[#2B221E]">{title}</h3>
              <p className="font-sans text-xs text-[#6B5A4F] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. WHY CREATE A DIGITAL ANNIVERSARY SURPRISE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full">
        <div className="rounded-[2rem] p-8 sm:p-14 bg-[#2B221E] text-[#FBF7F0] grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="md:col-span-1 space-y-3">
            <Sparkles size={22} className="text-[#D6B278]" />
            <h2
              className="text-3xl leading-tight"
              style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
            >
              Why a Digital Anniversary Keepsake?
            </h2>
          </div>
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6 font-sans text-sm">
            {[
              ['Lasts Forever', 'Flowers fade in days. Your private website stays alive to revisit every year.'],
              ['Deeply Personal', 'Combine real photos, music, dates, and vows in one serene experience.'],
              ['Instant Delivery', 'Perfect for last-minute planning or long-distance anniversaries across time zones.'],
              ['Zero Clutter', 'Recipients open a pure romantic story — never a login wall or dashboard.'],
            ].map(([title, desc]) => (
              <div key={title} className="space-y-1.5 border-l border-[#D6B278]/40 pl-4">
                <h3 className="font-semibold text-[#E8C99A]">{title}</h3>
                <p className="text-xs text-[#DDD1C4] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PRICING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full space-y-10">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.26em] text-[#B8925A]">
            One-Time Keepsake Plans
          </p>
          <h2
            className="text-3xl sm:text-4xl text-[#2B221E]"
            style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
          >
            Simple, Transparent Pricing
          </h2>
        </div>

        <GlobalPricingCards plans={plans} />
      </section>

      {/* 7. FAQS */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full space-y-8">
        <h2
          className="text-3xl sm:text-4xl text-center text-[#2B221E]"
          style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
        >
          Frequently Asked Questions
        </h2>
        <div className="space-y-3 font-sans">
          {ANNIVERSARY_FAQS.map((item, idx) => (
            <div key={idx} className="rounded-2xl bg-white border border-[#E7DAC3] overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 text-sm font-semibold text-[#2B221E]"
              >
                <span>{item.q}</span>
                <ChevronDown
                  size={17}
                  className={`shrink-0 text-[#B8925A] transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-4 text-xs sm:text-sm text-[#66554A] leading-relaxed">{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 8. FINAL CTA */}
      <section className="border-t border-[#E6D7BE] bg-[#F4ECE0] py-20 text-center px-6">
        <div className="max-w-2xl mx-auto space-y-5">
          <Heart size={20} className="mx-auto text-[#C7938C] fill-[#E8C9C3]" />
          <h2
            className="text-3xl sm:text-5xl text-[#2B221E]"
            style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
          >
            Turn Your Years Into a Keepsake They’ll Never Forget.
          </h2>
          <p className="text-sm sm:text-base text-[#5C4C42] font-sans">
            Pick an Anniversary design, personalize every photo and vow, and share it in minutes.
          </p>
          <div className="pt-2 font-sans">
            <Link
              to="/explore?occasion=anniversary"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#2B221E] text-[#FBF7F0] text-sm font-semibold hover:bg-[#B8925A] transition"
            >
              Start Creating Now <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AnniversaryLandingPage;
