export const DESIGN_TOKENS = {
  colors: {
    canvas: '#FAF8F5',
    surface: '#FFFFFF',
    charcoal: '#24211F',
    mutedInk: '#77716D',
    roseAccent: '#D96C83',
    borderWarm: '#EAE6E1',
  },
};

export const OCCASION_THEMES = {
  birthday: {
    surface: 'bg-[#FDF6EC]',
    badge: 'bg-[#F5E6D0] text-[#7A4E1D]',
    accent: 'text-[#B45309]',
    label: 'Celebration',
  },
  'valentines-day': {
    surface: 'bg-[#F9EDF0]',
    badge: 'bg-[#F3DCE2] text-[#9D374E]',
    accent: 'text-[#D96C83]',
    label: 'Romance',
  },
  anniversary: {
    surface: 'bg-[#F6F1EB]',
    badge: 'bg-[#E9DFD3] text-[#5C4938]',
    accent: 'text-[#8C6D4F]',
    label: 'Milestone',
  },
  apology: {
    surface: 'bg-[#EFF2F5]',
    badge: 'bg-[#DCE3EA] text-[#3B4A59]',
    accent: 'text-[#475569]',
    label: 'Heartfelt',
  },
  'miss-you': {
    surface: 'bg-[#F1EFF8]',
    badge: 'bg-[#E2DDF3] text-[#4E4282]',
    accent: 'text-[#8478B8]',
    label: 'Distance',
  },
  'long-distance': {
    surface: 'bg-[#EEF1F9]',
    badge: 'bg-[#DCE2F2] text-[#3C4B78]',
    accent: 'text-[#5C6FA8]',
    label: 'Connection',
  },
  'marriage-proposal': {
    surface: 'bg-[#FAF6EE]',
    badge: 'bg-[#EFE6D2] text-[#6E5625]',
    accent: 'text-[#B58E3E]',
    label: 'Forever',
  },
  'best-friend': {
    surface: 'bg-[#EEF5F0]',
    badge: 'bg-[#D9E8DE] text-[#2F5A3E]',
    accent: 'text-[#3F7A54]',
    label: 'Friendship',
  },
  friendship: {
    surface: 'bg-[#F0F5F4]',
    badge: 'bg-[#DCE8E6] text-[#2F544E]',
    accent: 'text-[#42756D]',
    label: 'Bond',
  },
  'parents-anniversary': {
    surface: 'bg-[#F7F3EE]',
    badge: 'bg-[#EAE0D5] text-[#5C4938]',
    accent: 'text-[#8B6B4A]',
    label: 'Family',
  },
  congratulations: {
    surface: 'bg-[#F4F3FA]',
    badge: 'bg-[#E4E1F5] text-[#483E80]',
    accent: 'text-[#6A5ACD]',
    label: 'Achievement',
  },
  'just-because': {
    surface: 'bg-[#F8F1F2]',
    badge: 'bg-[#EFE0E3] text-[#7D414E]',
    accent: 'text-[#D96C83]',
    label: 'Spontaneous',
  },
};

export const getOccasionTheme = (slug) =>
  OCCASION_THEMES[slug] || OCCASION_THEMES['just-because'];
