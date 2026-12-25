/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'Manrope', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        canvas: '#FAF8F5',
        surface: '#FFFFFF',
        surfaceLow: '#F5F1EC',
        charcoal: '#25221F',
        mutedInk: '#625E5A',
        roseAccent: '#D96C83',
        roseSoft: '#F8ECEF',
        stitchAccent: '#DFAE9F',
        stitchAccentSoft: '#FFEDE8',
        stitchSecondary: '#E9DFD2',
        stitchGold: '#C6A46D',
        stitchGoldSoft: '#FFEED9',
        lavenderAccent: '#8478B8',
        lavenderSoft: '#F1EFF8',
        borderWarm: '#E8E1DC',
        // Legacy aliases preserved for existing /mtto, /proposal & /final routes
        pastelPink: '#FFE5EC',
        pastelRed: '#FFB3C1',
        deepRed: '#D96C83',
        warmWhite: '#FAF8F5',
        luxuryBlack: '#24211F',
        luxuryGold: '#C9A24B',
      },
    },
  },
  plugins: [],
};
