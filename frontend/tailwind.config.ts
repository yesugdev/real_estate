import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1.25rem',
      screens: { '2xl': '1280px' },
    },
    extend: {
      colors: {
        ink: {
          50: '#f6f7f9',
          100: '#eceef2',
          200: '#d5d9e2',
          300: '#b0b7c5',
          400: '#838ea2',
          500: '#5f6a82',
          600: '#4a5468',
          700: '#3c4456',
          800: '#2a3142',
          900: '#1a1f2c',
          950: '#0f131c',
        },
        brand: {
          50: '#f3f6fb',
          100: '#e5ecf6',
          200: '#c4d2e9',
          300: '#9bb3d8',
          400: '#6e8dc4',
          500: '#4a6cae',
          600: '#385594',
          700: '#2d4577',
          800: '#283c63',
          900: '#243553',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,19,28,0.04), 0 1px 3px rgba(15,19,28,0.06)',
        elevated: '0 4px 16px rgba(15,19,28,0.06), 0 2px 6px rgba(15,19,28,0.04)',
      },
      borderRadius: {
        xl: '0.875rem',
      },
    },
  },
  plugins: [],
};

export default config;
