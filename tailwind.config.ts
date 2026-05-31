import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        inj: {
          50: '#f0f4ff',
          100: '#dce7ff',
          200: '#b9cffe',
          300: '#8aadfd',
          400: '#5481fa',
          500: '#2d59f5',
          600: '#1a3bea',
          700: '#162fd7',
          800: '#1828ae',
          900: '#192789',
          950: '#131853',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};

export default config;
