/** @type {import('tailwindcss').Config} */
export default {
  // Only .jsx is scanned: the data file is prose-heavy and would generate unused utilities.
  content: ['./index.html', './src/**/*.jsx'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF9F6', // off-white page
        paper: '#FFFEFA', // card surface
        rule: '#DCDED5', // hairline borders
        ink: { DEFAULT: '#1E293B' }, // slate navy: primary elements
        amber: { DEFAULT: '#D97706' }, // false positives and bridge alerts (standard amber shades stay available)
        signal: { DEFAULT: '#059669' }, // forest emerald: high-signal sources and primary track matches
        pine: '#174F40',
      },
      fontFamily: { display: ['Georgia', '"Times New Roman"', 'serif'] },
    },
  },
  plugins: [],
};
