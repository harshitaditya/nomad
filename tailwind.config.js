/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      colors: {
        sand: {
          50: '#fbf8f3',
          100: '#f5efe4',
          200: '#eae0cc',
          300: '#dbc9aa',
        },
        terracotta: {
          500: '#d95d24',
          600: '#b84817',
          700: '#943712',
        },
        peacock: {
          500: '#0f766e',
          600: '#0d5e58',
        },
        indigoNight: {
          900: '#101524',
          950: '#0a0e1a',
        },
      },
    },
  },
  plugins: [],
};
