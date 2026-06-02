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
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#d6e0ff',
          300: '#adc2ff',
          350: '#91abff',
          400: '#7599ff',
          500: '#476eff',
          600: '#2e4eff',
          650: '#2844d9',
          700: '#223bdf',
          800: '#1d2fb4',
          900: '#1e2d8f',
          950: '#0f1754',
        },
        slate: {
          150: '#eaecf0',
          350: '#9ba3b0',
          450: '#7c8493',
          650: '#3d4654',
          850: '#141c2e',
          950: '#030712',
        },
        red: {
          405: '#f45252',
          550: '#e53935',
          650: '#c62828',
        },
        emerald: {
          450: '#2dd4a0',
          650: '#047857',
        },
        violet: {
          650: '#6d28d9',
        },
      },
      spacing: {
        '4.5': '1.125rem',
        '5.5': '1.375rem',
        '6.5': '1.625rem',
        '7.5': '1.875rem',
        '8.5': '2.125rem',
        '10.5': '2.625rem',
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow-primary': '0 0 20px rgba(71, 110, 255, 0.15)',
        'glow-success': '0 0 20px rgba(16, 185, 129, 0.15)',
        'glow-danger': '0 0 20px rgba(239, 68, 68, 0.15)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.08)',
        'premium': '0 10px 30px -10px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.02)',
        'premium-hover': '0 20px 40px -15px rgba(0, 0, 0, 0.1), 0 1px 5px rgba(0, 0, 0, 0.03)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-delayed': 'float 6s ease-in-out infinite 3s',
        'pulse-subtle': 'pulse-subtle 4s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-subtle': {
          '0%, 100%': { opacity: 0.8 },
          '50%': { opacity: 0.5 },
        },
        fadeInUp: {
          '0%': { opacity: 0, transform: 'translateY(12px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
