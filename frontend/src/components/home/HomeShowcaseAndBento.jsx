import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, Gift, Sparkles, PlayCircle, Link2 } from 'lucide-react';

const INSPIRATION_TEMPLATES = [
  {
    slug: 'forever-our-favourite-couple',
    occasion: 'parents-anniversary',
    urlLabel: 'keepsake.gift/lifetime-of-love',
    badge: 'Interactive Scrapbook',
    eyebrow: '25 Years Together',
    title: 'Forever Our Favourite Couple',
    desc: 'Scroll through decades of letters, milestones, and family memories.',
    meta: 'Parents Anniversary • Starting at ₹99',
    image: '/images/stitch/hero-or-card-2.jpg',
    bgClass: 'bg-canvas',
    tilt: 'rotate-1',
  },
  {
    slug: 'open-when-warm-hugs',
    occasion: 'open-when-sad',
    urlLabel: 'keepsake.gift/open-when',
    badge: 'Sealed Envelopes',
    eyebrow: '6 Interactive Letters',
    title: "Open When You're Sad",
    desc: 'Tap each wax-sealed envelope for a comforting note & song.',
    meta: 'Open When • Starting at ₹79',
    image: '/images/stitch/hero-or-card-3.jpg',
    bgClass: 'bg-stitchAccentSoft/60',
    tilt: '-rotate-1',
  },
  {
    slug: 'proposal-the-big-question',
    occasion: 'proposal',
    urlLabel: 'keepsake.gift/big-question',
    badge: 'Cinematic Reveal',
    eyebrow: 'Milestone Moment',
    title: 'The Big Question',
    desc: 'A dramatic obsidian-and-gold story leading up to "Will You Marry Me?".',
    meta: 'Proposal • Starting at ₹99',
    image: '/images/stitch/hero-or-card-7.jpg',
    bgClass: 'bg-stitchGoldSoft/50',
    tilt: 'rotate-1',
  },
  {
    slug: 'long-distance-countdown-to-us',
    occasion: 'long-distance',
    urlLabel: 'keepsake.gift/countdown',
    badge: 'Live Countdown',
    eyebrow: 'Across The Miles',
    title: 'Countdown To Us',
    desc: 'Reunion timer, shared milestones, and little things you miss most.',
    meta: 'Long Distance • Starting at ₹79',
    image: '/images/stitch/hero-or-card-8.jpg',
    bgClass: 'bg-stitchSecondary/50',
    tilt: '-rotate-1',
  },
];

const SHOWCASE_ITEMS = [
  {
    url: 'maya26.keepsake.gift',
    dotClass: 'bg-stitchAccent',
    image: '/images/stitch/hero-or-card-10.jpg',
    eyebrow: 'Birthday Experience',
    title: 'Twenty-Six Candles for Maya',
    desc: 'Includes interactive candle wishes, sparkler countdown, and Polaroid reel.',
    slug: 'birthday-celebration',
    occasion: 'birthday',
  },
  {
    url: 'maa-papa-25.keepsake.gift',
    dotClass: 'bg-stitchGold',
    image: '/images/stitch/hero-or-card-2.jpg',
    eyebrow: 'Parents Anniversary',
    title: '25 Years of Sunita & Rajesh',
    desc: 'A silver jubilee timeline with family letters, wedding photos, and a tribute song.',
    slug: 'forever-our-favourite-couple',
    occasion: 'parents-anniversary',
  },
  {
    url: 'for-kabir.keepsake.gift',
    dotClass: 'bg-stitchAccent',
    image: '/images/stitch/hero-or-card-3.jpg',
    eyebrow: "Open When You're Sad",
    title: 'Six Envelopes for Rainy Days',
    desc: 'Sealed digital letters unlocked one by one whenever they need comfort most.',
    slug: 'open-when-warm-hugs',
    occasion: 'open-when-sad',
  },
];

export function TemplateInspirationSection() {
  return (
    <section id="templates" className="bg-surfaceLow py-16 lg:py-24 border-t border-borderWarm">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
          <h2 className="font-serif text-[32px] leading-[38px] lg:text-[48px] lg:leading-[56px] tracking-[-0.4px] lg:tracking-[-0.6px] font-medium text-charcoal">
            A Little Inspiration for Your Next Surprise
          </h2>
          <p className="text-sm sm:text-lg text-mutedInk mt-3">
            Thoughtfully art-directed digital websites ready for your photos, stories, and voice.
          </p>
        </div>

        {/* Desktop 2-col grid / Mobile horizontal snap scroll */}
        <div className="flex lg:grid lg:grid-cols-2 overflow-x-auto lg:overflow-visible snap-x snap-mandatory gap-4 lg:gap-8 pb-2 lg:pb-0">
          {INSPIRATION_TEMPLATES.map((tpl) => (
            <article
              key={tpl.slug}
              className="w-[300px] sm:w-[340px] lg:w-auto shrink-0 snap-start rounded-3xl bg-white border border-borderWarm p-5 lg:p-6 flex flex-col justify-between gap-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className={`rounded-xl ${tpl.bgClass} border border-borderWarm overflow-hidden`}>
                <div className="px-4 py-2 bg-white/80 border-b border-borderWarm flex items-center justify-between text-[11px] font-medium text-mutedInk">
                  <span className="truncate">{tpl.urlLabel}</span>
                  <span className="shrink-0">{tpl.badge}</span>
                </div>
                <div className="p-5 grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-6">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                      {tpl.eyebrow}
                    </span>
                    <h4 className="font-serif text-xl font-medium text-charcoal mt-1 leading-snug">
                      {tpl.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-mutedInk mt-1.5 line-clamp-3">
                      {tpl.desc}
                    </p>
                  </div>
                  <div className="col-span-6">
                    <div className={`rounded-md bg-white p-1.5 border border-borderWarm shadow-sm ${tpl.tilt}`}>
                      <img
                        src={tpl.image}
                        alt={`${tpl.title} template preview`}
                        loading="lazy"
                        className="w-full h-32 sm:h-36 object-cover rounded-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <footer className="flex items-center justify-between gap-3 pt-1">
                <div>
                  <h3 className="font-serif text-lg sm:text-xl font-medium text-charcoal">{tpl.title}</h3>
                  <p className="text-xs sm:text-sm text-mutedInk">{tpl.meta}</p>
                </div>
                <Link
                  to={`/templates/${tpl.slug}/demo`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-charcoal px-4 sm:px-5 py-2 text-xs sm:text-[13px] font-medium text-charcoal transition-colors hover:bg-stitchSecondary shrink-0"
                >
                  <span>View Template</span>
                  <ArrowUpRight size={14} />
                </Link>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ExperienceBentoSection() {
  const [revealed, setRevealed] = useState(false);

  return (
    <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16 lg:py-24">
      <div className="max-w-2xl mb-10 lg:mb-12">
        <h2 className="font-serif text-[32px] leading-[38px] lg:text-[48px] lg:leading-[56px] tracking-[-0.4px] lg:tracking-[-0.6px] font-medium text-charcoal">
          Not Just a Gift. An Experience.
        </h2>
        <p className="text-base sm:text-lg text-mutedInk mt-3">
          Every Keepsake is built to be opened slowly, explored with curiosity, and revisited for years.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Feature 1: Heartfelt Letters */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-borderWarm p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <h3 className="font-serif text-2xl font-medium text-charcoal">Heartfelt Letters</h3>
            <p className="text-sm sm:text-base text-mutedInk mt-1.5 max-w-md">
              Write unhurried letters styled like fine cotton stationery, complete with wax-seal reveals.
            </p>
          </div>
          <div className="rounded-xl bg-canvas p-5 sm:p-6 border border-borderWarm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-mutedInk">
                Letter 01 of 04
              </span>
              <span className="w-7 h-7 rounded-full bg-stitchAccent flex items-center justify-center text-charcoal">
                <Heart size={13} className="fill-charcoal" />
              </span>
            </div>
            <p className="font-serif italic text-lg sm:text-xl text-charcoal leading-relaxed">
              &ldquo;Dear Aarav, thank you for every quiet morning coffee and every late-night laugh...&rdquo;
            </p>
            <p className="text-xs sm:text-sm text-mutedInk mt-3">— Always yours, Ananya</p>
          </div>
        </div>

        {/* Feature 2: Beautiful Memories */}
        <div className="lg:col-span-5 rounded-3xl bg-stitchSecondary p-6 sm:p-8 flex flex-col justify-between gap-6 border border-borderWarm">
          <div>
            <h3 className="font-serif text-2xl font-medium text-charcoal">Beautiful Memories</h3>
            <p className="text-sm sm:text-base text-mutedInk mt-1.5">
              Layer Polaroid frames with handwritten captions and dates.
            </p>
          </div>
          <div className="relative flex items-center justify-center py-2">
            <div className="w-40 sm:w-44 rounded-lg bg-white p-2 border border-borderWarm shadow-md -rotate-6 -mr-6 z-10">
              <img
                src="/images/stitch/hero-or-card-9.jpg"
                alt="Polaroid memory"
                loading="lazy"
                className="w-full h-28 sm:h-32 object-cover rounded-sm"
              />
              <p className="font-serif italic text-xs sm:text-sm text-mutedInk text-center pt-1.5">
                Goa, Dec &apos;25
              </p>
            </div>
            <div className="w-40 sm:w-44 rounded-lg bg-white p-2 border border-borderWarm shadow-md rotate-6">
              <img
                src="/images/stitch/hero-or-card-5.jpg"
                alt="Cafe Polaroid memory"
                loading="lazy"
                className="w-full h-28 sm:h-32 object-cover rounded-sm"
              />
              <p className="font-serif italic text-xs sm:text-sm text-mutedInk text-center pt-1.5">
                Sunday Coffee
              </p>
            </div>
          </div>
        </div>

        {/* Feature 3: Little Surprises */}
        <div className="lg:col-span-5 rounded-3xl bg-stitchAccentSoft p-6 sm:p-8 flex flex-col justify-between gap-6 border border-stitchAccent/30">
          <div>
            <h3 className="font-serif text-2xl font-medium text-charcoal">Little Surprises</h3>
            <p className="text-sm sm:text-base text-mutedInk mt-1.5">
              Hide secret coupons, scratch-to-reveal notes, and voice memos.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setRevealed((r) => !r)}
              className="w-full text-left rounded-xl bg-white border border-borderWarm p-3.5 flex items-center justify-between hover:border-charcoal transition"
            >
              <div className="flex items-center gap-2.5">
                <Gift size={16} className="text-stitchAccent shrink-0" />
                <span className="text-xs sm:text-[13px] font-medium text-charcoal">
                  {revealed
                    ? 'Unlocked: Dinner at your favorite spot tonight!'
                    : 'Tap to reveal: Dinner at your favorite spot'}
                </span>
              </div>
              <Sparkles size={15} className="text-mutedInk shrink-0" />
            </button>
            <div className="rounded-xl bg-white border border-borderWarm p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <PlayCircle size={16} className="text-charcoal shrink-0" />
                <span className="text-xs sm:text-[13px] font-medium text-charcoal">
                  Voice Note • 0:42
                </span>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                Included
              </span>
            </div>
          </div>
        </div>

        {/* Feature 4: Your Personal Touch */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-borderWarm p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <h3 className="font-serif text-2xl font-medium text-charcoal">Your Personal Touch</h3>
            <p className="text-sm sm:text-base text-mutedInk mt-1.5 max-w-md">
              Match their favorite palette, pair editorial fonts, and publish on a custom keepsake link.
            </p>
          </div>
          <div className="rounded-xl bg-canvas border border-borderWarm p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-stitchAccent border-2 border-charcoal" />
              <span className="w-8 h-8 rounded-full bg-stitchGold border border-borderWarm" />
              <span className="w-8 h-8 rounded-full bg-stitchSecondary border border-borderWarm" />
              <span className="w-8 h-8 rounded-full bg-charcoal border border-borderWarm" />
            </div>
            <div className="rounded-full bg-white border border-borderWarm px-4 py-2 flex items-center gap-2">
              <Link2 size={15} className="text-mutedInk" />
              <span className="text-xs sm:text-[13px] font-medium text-charcoal">
                keepsake.gift/for-maya
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LiveShowcaseSection() {
  return (
    <section id="showcase" className="bg-stitchSecondary/50 py-16 lg:py-24 border-t border-borderWarm">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 lg:mb-12">
          <h2 className="font-serif text-[32px] leading-[38px] lg:text-[48px] lg:leading-[56px] tracking-[-0.4px] lg:tracking-[-0.6px] font-medium text-charcoal">
            See the Magic Before You Create It.
          </h2>
          <p className="text-sm sm:text-lg text-mutedInk mt-3">
            Step inside three live Keepsake gifts crafted for real moments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {SHOWCASE_ITEMS.map((item) => (
            <div
              key={item.slug}
              className="rounded-3xl bg-white border border-borderWarm overflow-hidden shadow-md flex flex-col justify-between"
            >
              <div className="bg-surfaceLow px-4 py-2.5 border-b border-borderWarm flex items-center justify-between">
                <span className="text-xs font-medium text-mutedInk">{item.url}</span>
                <span className={`w-2 h-2 rounded-full ${item.dotClass}`} />
              </div>
              <div className="p-6 bg-canvas flex-1 flex flex-col gap-4">
                <img
                  src={item.image}
                  alt={item.eyebrow}
                  loading="lazy"
                  className="w-full h-48 object-cover rounded-xl"
                />
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                    {item.eyebrow}
                  </span>
                  <h3 className="font-serif text-2xl font-medium text-charcoal mt-1">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-mutedInk mt-1.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
              <div className="p-6 pt-0 bg-canvas flex items-center gap-2.5">
                <Link
                  to={`/templates/${item.slug}/demo`}
                  className="flex-1 text-center rounded-full border border-charcoal py-2.5 px-3 text-xs font-medium text-charcoal transition-colors hover:bg-stitchSecondary"
                >
                  View Live Demo
                </Link>
                <Link
                  to={`/create?template=${item.slug}&occasion=${item.occasion}`}
                  className="flex-1 text-center rounded-full bg-stitchAccent py-2.5 px-3 text-xs font-medium text-charcoal transition-transform hover:-translate-y-0.5"
                >
                  Create Similar
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
