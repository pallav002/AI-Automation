/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f4f5f7',
          100: '#e9eaf0',
          200: '#c8cbdc',
          300: '#a7acc7',
          400: '#656d9e',
          500: '#242f75',
          600: '#202a69',
          700: '#1b2358',
          800: '#151c46',
          900: '#0b0f26',
          950: '#050712',
        },
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#1d0046',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow-purple': '0 0 15px rgba(124, 58, 237, 0.4)',
        'glow-emerald': '0 0 15px rgba(16, 185, 129, 0.4)',
      }
    },
  },
  plugins: [],
}
