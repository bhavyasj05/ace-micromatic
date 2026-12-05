/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#627d98',
          600: '#486581',
          700: '#334e68',
          800: '#1e3a5f',
          900: '#0b2239',
          950: '#071728',
        },
        brand: {
          teal: '#378c87',
          tealDark: '#2a6e6a',
          tealLight: '#eef7f6',
          navy: '#0b2239',
          red: '#b52930',
          redDark: '#961f25',
          redLight: '#fdf2f2',
        },
      },
    },
  },
  plugins: [],
};
