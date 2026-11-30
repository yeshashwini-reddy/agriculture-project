// Purpose: Configures Tailwind CSS theme colors, fonts, and responsive breakpoints for Farmer Advisor.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    path.join(__dirname, 'index.html'),
    path.join(__dirname, 'src/**/*.{js,jsx}'),
  ],
  theme: {
    extend: {
      colors: {
        agri: {
          50: '#F2F7F2',
          100: '#E1EDE2',
          200: '#C3DBC5',
          500: '#2E7D32',
          600: '#256628',
          700: '#1B5E20',
          800: '#144418',
          900: '#102A14',
        },
        cream: {
          50: '#FCFBF7',
          100: '#FAF8F2',
          200: '#F2EFE4',
          300: '#E6E0CE',
        },
        earth: {
          600: '#6D4C41',
          700: '#5D4037',
        },
      },
      fontFamily: {
        sans: [
          '"Noto Sans"',
          '"Noto Sans Telugu"',
          '"Noto Sans Devanagari"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(0.95)', opacity: '0.75' },
          '70%': { transform: 'scale(1.18)', opacity: '0' },
          '100%': { transform: 'scale(1.18)', opacity: '0' },
        },
        'wave-bar': {
          '0%, 100%': { transform: 'scaleY(0.4)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 1.6s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
        'wave-bar': 'wave-bar 0.9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
