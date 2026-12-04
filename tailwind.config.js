/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0B0E14',
        surface: '#161B26',
        surfaceCard: '#1E2636',
        gold: '#D4AF37',
        goldLight: '#FEF08A',
        cyan: '#38BDF8',
      },
    },
  },
  plugins: [],
};
