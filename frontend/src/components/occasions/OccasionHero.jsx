import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowDown, Heart, PartyPopper, Moon, Gem } from 'lucide-react';
import confetti from 'canvas-confetti';
import { OccasionHeroIllustration } from './OccasionVisualAssets';

const getMotionProps = (animationStyle) => {
  if (animationStyle === 'calm-minimal') {
    return { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.45 } };
  }
  if (animationStyle === 'playful-bounce' || animationStyle === 'energetic-pop') {
    return {
      initial: { opacity: 0, y: 18, scale: 0.98 },
      animate: { opacity: 1, y: 0, scale: 1 },
      transition: { type: 'spring', stiffness: 210, damping: 20 },
    };
  }
  return {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, ease: 'easeOut' },
  };
};

export const getCtaButtonStyle = (design) => {
  const { primaryColor, accentColor, isDark, ctaStyle } = design;
  switch (ctaStyle) {
    case 'gilded-gold':
    case 'champagne-gold':
      return {
        background: `linear-gradient(135deg, ${primaryColor}, ${accentColor})`,
        color: '#140C0F',
      };
    case 'lavender-glow':
    case 'peach-dusk':
      return {
        backgroundColor: primaryColor,
        color: '#FFFFFF',
        boxShadow: `0 8px 28px ${primaryColor}45`,
      };
    case 'vibrant-pill':
    case 'pop-coral':
      return {
        backgroundColor: primaryColor,
        color: '#FFFFFF',
        boxShadow: `0 6px 0 ${design.secondaryColor}40`,
      };
    default:
      return {
        backgroundColor: primaryColor,
        color: isDark ? '#0F172A' : '#FFFFFF',
      };
  }
};

const OccasionHero = ({ occasion, design, onJumpToDemo }) => {
  const motionProps = getMotionProps(design.animationStyle);
  const ctaStyle = getCtaButtonStyle(design);
  const isCentered =
    design.heroLayout === 'quiet-letter' ||
    design.heroLayout === 'starlit-sky' ||
    design.heroLayout === 'cinematic-dark';

  const triggerCelebration = () => {
    confetti({
      particleCount: 70,
      spread: 65,
      origin: { y: 0.55 },
      colors: [design.primaryColor, design.secondaryColor, design.accentColor],
    });
  };

  const heroSurfaceStyle = (() => {
    if (design.heroLayout === 'starlit-sky') {
      return {
        background: `radial-gradient(circle at 20% 20%, ${design.secondaryColor}, ${design.backgroundColor} 70%)`,
        borderColor: design.borderColor,
      };
    }
    if (design.heroLayout === 'cinematic-dark') {
      return {
        background: `radial-gradient(circle at 50% 0%, ${design.secondaryColor}90, ${design.backgroundColor} 75%)`,
        borderColor: `${design.primaryColor}40`,
      };
    }
    if (design.heroLayout === 'horizon-bridge') {
      return {
        background: `linear-gradient(135deg, ${design.backgroundColor} 0%, #1E1B4B 60%, ${design.secondaryColor}35 100%)`,
        borderColor: design.borderColor,
      };
    }
    if (design.heroLayout === 'confetti-stage') {
      return {
        background: `linear-gradient(135deg, #FFFDF9 0%, ${design.backgroundColor} 55%, ${design.accentColor}20 100%)`,
        borderColor: design.borderColor,
      };
    }
    return {
      backgroundColor: design.isDark ? design.surfaceColor : '#FFFFFF',
      borderColor: design.borderColor,
    };
  })();

  const HeroBadgeIcon =
    design.presetKey === 'birthday'
      ? PartyPopper
      : design.presetKey === 'miss-you' || design.presetKey === 'long-distance'
      ? Moon
      : design.presetKey === 'proposal'
      ? Gem
      : Heart;

  return (
    <motion.section
      {...motionProps}
      className="relative rounded-[2rem] border overflow-hidden p-6 sm:p-10 lg:p-14 shadow-sm"
      style={heroSurfaceStyle}
    >
      {/* Subtle decorative corner glow for non-minimal layouts */}
      {design.heroLayout !== 'quiet-letter' && (
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: design.primaryColor }}
        />
      )}

      <div
        className={`relative z-10 grid grid-cols-1 ${
          isCentered ? 'max-w-3xl mx-auto text-center gap-8' : 'lg:grid-cols-12 gap-8 lg:gap-12 items-center'
        }`}
      >
        <div className={isCentered ? 'space-y-5' : 'lg:col-span-7 space-y-5'}>
          {/* Eyebrow / Tagline */}
          <div className={`flex flex-wrap items-center gap-2 ${isCentered ? 'justify-center' : ''}`}>
            <span
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide"
              style={{
                backgroundColor: `${design.primaryColor}18`,
                color: design.isDark ? design.accentColor : design.primaryColor,
                border: `1px solid ${design.primaryColor}30`,
              }}
            >
              <HeroBadgeIcon size={13} />
              {design.tagline}
            </span>
            <span
              className="px-3 py-1 rounded-full text-[11px] font-medium"
              style={{
                backgroundColor: design.isDark ? 'rgba(255,255,255,0.08)' : `${design.secondaryColor}25`,
                color: design.mutedColor,
              }}
            >
              {occasion.category}
            </span>
          </div>

          {/* Heading */}
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight"
            style={{ fontFamily: design.headingFontCss, color: design.textColor }}
          >
            {occasion.name}
          </h1>

          {/* Description */}
          <p
            className="text-base sm:text-lg leading-relaxed max-w-xl"
            style={{
              fontFamily: design.bodyFontCss,
              color: design.mutedColor,
              marginInline: isCentered ? 'auto' : undefined,
            }}
          >
            {occasion.description || occasion.short_description}
          </p>

          {/* Action CTAs */}
          <div className={`flex flex-wrap items-center gap-3 pt-2 ${isCentered ? 'justify-center' : ''}`}>
            <Link
              to={`/create?occasion=${occasion.slug}`}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold transition-transform hover:-translate-y-0.5"
              style={ctaStyle}
            >
              <Sparkles size={16} />
              Create {occasion.name} Surprise
            </Link>

            {onJumpToDemo && (
              <button
                type="button"
                onClick={() => {
                  if (design.presetKey === 'birthday') triggerCelebration();
                  onJumpToDemo();
                }}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-sm font-semibold border transition"
                style={{
                  borderColor: design.borderColor,
                  color: design.textColor,
                  backgroundColor: design.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)',
                }}
              >
                Try Interactive Demo <ArrowDown size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Visual Asset / Uploaded Banner */}
        <div className={isCentered ? 'flex justify-center' : 'lg:col-span-5 flex justify-center'}>
          {design.heroImage ? (
            <div
              className="w-full max-w-md rounded-2xl overflow-hidden border shadow-md"
              style={{ borderColor: design.borderColor }}
            >
              <img
                src={design.heroImage}
                alt={occasion.name}
                className="w-full h-60 sm:h-72 object-cover"
                loading="eager"
              />
            </div>
          ) : (
            <OccasionHeroIllustration design={design} occasionName={occasion.name} />
          )}
        </div>
      </div>

      {/* Anniversary timeline bar accent */}
      {design.heroLayout === 'timeline-cover' && (
        <div className="mt-8 pt-6 border-t flex flex-wrap items-center justify-between gap-4 text-xs" style={{ borderColor: design.borderColor, color: design.mutedColor }}>
          <span>Chapter 01 · First Hello</span>
          <span className="h-px flex-1 hidden sm:block mx-4" style={{ backgroundColor: design.borderColor }} />
          <span>Chapter 02 · Favorite Memories</span>
          <span className="h-px flex-1 hidden sm:block mx-4" style={{ backgroundColor: design.borderColor }} />
          <span>Chapter 03 · Every Tomorrow</span>
        </div>
      )}
    </motion.section>
  );
};

export default OccasionHero;
