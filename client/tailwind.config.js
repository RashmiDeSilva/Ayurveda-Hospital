/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ayurveda: {
          50: '#f2f9f4',
          100: '#e1f2e5',
          200: '#c4e5cc',
          300: '#97d1a7',
          400: '#64b47b',
          500: '#3e9657',
          600: '#2e7843', // Primary Herbal Green
          700: '#266037',
          800: '#224d2f',
          900: '#1d4029',
          950: '#0c2214',
        },
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Cormorant Garamond', 'serif'],
      }
    },
  },
  plugins: [],
}
