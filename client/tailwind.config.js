/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        naita: {
          maroon: '#87212E',
          'maroon-dark': '#63151F',
          'maroon-light': '#A02828',
          'maroon-tint': '#FDF2F3',
          gold: '#F8B000',
          'gold-dark': '#C98A00',
          'gold-tint': '#FEF7E0',
          blue: '#0068A8',
          surface: '#F9F8F6',
          border: '#E5E0DA',
          ink: '#1C1917',
          muted: '#57534E',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Noto Serif Sinhala', 'Noto Sans Tamil', 'system-ui', 'sans-serif'],
        sinhala: ['Noto Serif Sinhala', 'Plus Jakarta Sans', 'serif'],
        tamil: ['Noto Sans Tamil', 'Plus Jakarta Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
