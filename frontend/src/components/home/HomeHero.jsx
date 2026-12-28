import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Lock, Heart, Mail } from 'lucide-react';

export default function HomeHero() {
  return (
    <section className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-16 lg:pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
        {/* Left Copy */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-5 flex flex-col items-start gap-5 lg:gap-6"
        >
          <span
            className="inline-flex items-center rounded-full bg-stitchSecondary text-charcoal px-4 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em]"
          >
            MAKE EVERY MOMENT SPECIAL
          </span>

          <h1 className="font-serif text-[36px] leading-[42px] sm:text-[48px] sm:leading-[56px] lg:text-[60px] lg:leading-[68px] tracking-[-0.5px] lg:tracking-[-0.8px] font-medium text-charcoal text-balance">
            Some Feelings Deserve More Than Just a{' '}
            <em className="italic font-normal">Message.</em>
          </h1>

          <p className="text-base sm:text-lg leading-relaxed text-mutedInk max-w-prose">
            Create beautiful personalized digital gifts filled with memories, heartfelt messages and little surprises for the people who matter most.
          </p>

          <div className="flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
            <Link
              to="/create"
              className="inline-flex items-center justify-center rounded-full bg-stitchAccent text-charcoal px-7 py-3.5 text-[15px] font-medium transition-transform duration-150 hover:-translate-y-0.5 shadow-sm"
            >
              Create Your Gift
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center justify-center rounded-full border border-charcoal bg-transparent text-charcoal px-7 py-3.5 text-[15px] font-medium transition-colors duration-150 hover:bg-stitchSecondary"
            >
              Explore Templates
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-2.5 sm:gap-6 pt-3 border-t border-borderWarm w-full text-sm text-mutedInk">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-stitchGold shrink-0" />
              <span>No design skills needed.</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-stitchGold shrink-0" />
              <span>Personalize in minutes.</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-stitchGold shrink-0" />
              <span>Share with one simple link.</span>
            </div>
          </div>
        </motion.div>

        {/* Right Visual Composition — Desktop Layered Mockups */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="hidden lg:block lg:col-span-7 relative min-h-[560px] rounded-3xl bg-stitchSecondary/50 border border-borderWarm p-8"
        >
          <div className="grid grid-cols-12 gap-4 h-full items-center">
            {/* 1. Main Birthday Browser Frame */}
            <div className="col-span-7 rounded-xl bg-white border border-borderWarm shadow-lg overflow-hidden">
              <div className="bg-surfaceLow px-4 py-2.5 border-b border-borderWarm flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-stitchAccent" />
                  <span className="w-2.5 h-2.5 rounded-full bg-stitchGold" />
                  <span className="w-2.5 h-2.5 rounded-full bg-stitchSecondary" />
                </div>
                <span className="text-[11px] font-medium text-mutedInk bg-white px-3 py-0.5 rounded-full border border-borderWarm">
                  keepsake.gift/maya-26
                </span>
                <Lock size={13} className="text-mutedInk" />
              </div>

              <div className="p-6 bg-canvas flex flex-col gap-4">
                <div className="flex items-center justify-between text-xs text-mutedInk">
                  <span className="uppercase tracking-wider font-semibold">Birthday Edition</span>
                  <span>Oct 14</span>
                </div>
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  Happy 26th, Maya!
                </h2>
                <div className="relative rounded-lg overflow-hidden bg-white p-2 border border-borderWarm -rotate-1 shadow-sm">
                  <img
                    src="/images/stitch/hero-or-card-1.jpg"
                    alt="Birthday cake with sparkler candles"
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-44 object-cover rounded"
                  />
                  <p className="font-serif italic text-sm text-mutedInk text-center pt-2 pb-1">
                    &ldquo;Make a wish — the best year is ahead.&rdquo;
                  </p>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-mutedInk">12 memories inside</span>
                  <Link
                    to="/occasions/birthday"
                    className="inline-flex items-center rounded-full bg-stitchAccent text-charcoal px-4 py-1.5 text-xs font-medium hover:opacity-90 transition"
                  >
                    Open Surprise
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Column: Stacked Anniversary, Open When & Thank You */}
            <div className="col-span-5 flex flex-col gap-4">
              {/* Anniversary Scrapbook */}
              <div className="rounded-xl bg-white border border-borderWarm p-3.5 shadow-md rotate-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                    Anniversary Scrapbook
                  </span>
                  <Heart size={15} className="text-stitchAccent fill-stitchAccent" />
                </div>
                <div className="rounded overflow-hidden mb-2">
                  <img
                    src="/images/stitch/hero-or-card-2.jpg"
                    alt="Couple laughing on a sunlit terrace"
                    className="w-full h-28 object-cover"
                  />
                </div>
                <p className="font-serif text-lg font-medium text-charcoal">Four Years of Us</p>
                <p className="text-xs text-mutedInk mt-0.5">
                  1,461 days, 42 polaroids &amp; our favorite playlist.
                </p>
              </div>

              {/* Open When Envelope */}
              <Link
                to="/occasions/open-when-sad"
                className="block rounded-xl bg-stitchAccentSoft border border-stitchAccent/40 p-4 shadow-sm -rotate-1 hover:rotate-0 transition-transform"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoal/70">
                      Open When
                    </span>
                    <h3 className="font-serif text-lg font-medium text-charcoal mt-0.5">
                      You Miss Home
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white border border-stitchAccent flex items-center justify-center shrink-0">
                    <Mail size={16} className="text-stitchAccent" />
                  </div>
                </div>
                <p className="text-xs text-mutedInk mt-2">
                  Tap the wax seal to read your letter &amp; voice note.
                </p>
              </Link>

              {/* Thank You Card */}
              <div className="rounded-xl bg-white border border-borderWarm p-3.5 shadow-sm">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/stitch/hero-or-card-3.jpg"
                    alt="Thank you handwritten note preview"
                    className="w-14 h-14 rounded-lg object-cover shrink-0"
                  />
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-mutedInk">
                      Thank You
                    </span>
                    <p className="font-serif text-sm font-medium text-charcoal">
                      A Note of Gratitude
                    </p>
                    <p className="text-xs text-mutedInk">From Rohan to Meera</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Mobile Hero Gift Mockup Stack (matches Stitch mobile screen) */}
        <div className="lg:hidden rounded-2xl bg-stitchSecondary/50 border border-borderWarm p-4 flex flex-col gap-3.5">
          <div className="rounded-xl bg-white border border-borderWarm overflow-hidden shadow-sm">
            <div className="bg-surfaceLow px-3 py-2 border-b border-borderWarm flex items-center justify-between text-[11px] font-medium text-mutedInk">
              <span>keepsake.gift/maya-26</span>
              <span>Birthday</span>
            </div>
            <div className="p-4 flex flex-col gap-2.5">
              <h2 className="font-serif text-lg font-medium text-charcoal">Happy 26th, Maya!</h2>
              <img
                src="/images/stitch/hero-or-card-1.jpg"
                alt="Birthday cake with sparklers"
                className="w-full h-36 object-cover rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white border border-borderWarm p-3">
              <img
                src="/images/stitch/hero-or-card-2.jpg"
                alt="Anniversary Polaroid"
                className="w-full h-20 object-cover rounded mb-2"
              />
              <p className="font-serif text-sm font-medium text-charcoal">Four Years of Us</p>
              <p className="text-[11px] text-mutedInk">Anniversary</p>
            </div>
            <Link
              to="/occasions/open-when-sad"
              className="rounded-xl bg-stitchAccentSoft border border-stitchAccent/40 p-3 flex flex-col justify-between"
            >
              <Mail size={18} className="text-stitchAccent" />
              <div>
                <p className="font-serif text-sm font-medium text-charcoal">Open When...</p>
                <p className="text-[11px] text-mutedInk">Sealed Letter</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
