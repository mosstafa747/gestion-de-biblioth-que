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
        brand: {
          50: '#f4f7fb',
          100: '#e9eff6',
          200: '#cbddec',
          300: '#9cbddd',
          400: '#6798cb',
          500: '#4479b4',
          600: '#336097',
          700: '#2a4d7a',
          800: '#254267',
          900: '#223856',
          950: '#15243b',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
