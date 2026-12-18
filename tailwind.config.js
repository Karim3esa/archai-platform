/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#05080f',
          900: '#0a0f1c',
          800: '#0f1729',
          700: '#16203a',
        },
        electric: {
          400: '#5cacf9',
          500: '#2e90fa',
          600: '#1d6fd6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Tajawal', 'Cairo', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
