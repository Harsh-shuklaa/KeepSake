import React from 'react';
import confetti from 'canvas-confetti';

export const CONGRATS_COLORS = {
  midnight: '#152238',
  midnightDeep: '#0E1C31',
  midnightCard: '#1B2A44',
  midnightSurface: '#243147',
  gold: '#D4AF37',
  goldSoft: '#FFEFCC',
  warmCream: '#FAF5ED',
  lightSurface: '#FEF9F1',
  softPeach: '#F7D9C4',
  lavender: '#E6DDF2',
  pureWhite: '#FFFFFF',
  ink: '#1D1C17',
  mutedInk: '#44474D',
  outline: '#C5C6CD',
  outlineDark: '#3A475F',
};

export const CONGRATS_FONTS = {
  display: '"Cormorant Garamond", Georgia, serif',
  body: '"Lato", -apple-system, BlinkMacSystemFont, sans-serif',
  mono: '"Source Code Pro", ui-monospace, monospace',
};

export const TIER_CONFIG = {
  basic: {
    key: 'basic',
    badge: 'Little Celebration • Basic',
    maxCards: 3,
    maxPhotos: 2,
    maxTimeline: 0,
    allowTimeline: false,
    allowMusic: false,
    allowSurprise: false,
    allowVoiceMessage: false,
    allowFamilyWishes: false,
  },
  premium: {
    key: 'premium',
    badge: 'Big Achievement • Premium',
    maxCards: 6,
    maxPhotos: 6,
    maxTimeline: 6,
    allowTimeline: true,
    allowMusic: true,
    allowSurprise: true,
    allowVoiceMessage: false,
    allowFamilyWishes: false,
  },
  ultimate: {
    key: 'ultimate',
    badge: 'You Deserve The World • Ultimate',
    maxCards: 10,
    maxPhotos: 12,
    maxTimeline: 10,
    allowTimeline: true,
    allowMusic: true,
    allowSurprise: true,
    allowVoiceMessage: true,
    allowFamilyWishes: true,
  },
};

export function resolveCongratulationsTier(templateSlug, content = {}, planId = null) {
  const normalizedPlan = String(planId || '').toLowerCase();
  if (normalizedPlan === 'ultimate' || normalizedPlan === 'luxury') return TIER_CONFIG.ultimate;
  if (normalizedPlan === 'premium' || normalizedPlan === 'classic' || normalizedPlan === 'silver') return TIER_CONFIG.premium;
  if (normalizedPlan === 'basic' || normalizedPlan === 'mini') return TIER_CONFIG.basic;

  if (templateSlug === 'you-deserve-the-world' || content?.tierKey === 'ultimate') return TIER_CONFIG.ultimate;
  if (templateSlug === 'big-achievement' || content?.tierKey === 'premium') return TIER_CONFIG.premium;
  return TIER_CONFIG.basic;
}

export function formatAchievementDate(rawDate) {
  if (!rawDate) return '20 DEC 2026';
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return String(rawDate);
  return d
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase();
}

export function fireCelebrationConfetti(intensity = 'normal') {
  try {
    const count = intensity === 'grand' ? 110 : 65;
    confetti({
      particleCount: count,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#D4AF37', '#FFEFCC', '#F7D9C4', '#E6DDF2', '#FFFFFF'],
    });
  } catch {
    // Ignore confetti errors in headless/SSR environments
  }
}

export const TrophyCrestIllustration = ({ className = 'w-40 h-44' }) => (
  <svg viewBox="0 0 220 240" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="trophyGlow" cx="50%" cy="45%" r="50%">
        <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFEFCC" />
        <stop offset="45%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#9A7B1C" />
      </linearGradient>
    </defs>
    <circle cx="110" cy="105" r="95" fill="url(#trophyGlow)" />
    <path
      d="M70 54 H150 V102 C150 132 132 152 110 152 C88 152 70 132 70 102 Z"
      fill="url(#goldGrad)"
    />
    <path
      d="M70 68 H46 C46 98 58 112 70 112"
      fill="none"
      stroke="#FFEFCC"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M150 68 H174 C174 98 162 112 150 112"
      fill="none"
      stroke="#FFEFCC"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <rect x="100" y="152" width="20" height="32" rx="3" fill="url(#goldGrad)" />
    <rect x="74" y="184" width="72" height="16" rx="8" fill="#FFEFCC" />
    <polygon
      points="110,74 115,89 131,89 118,98 123,113 110,104 97,113 102,98 89,89 105,89"
      fill="#152238"
      opacity="0.85"
    />
  </svg>
);
