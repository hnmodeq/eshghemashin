/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Vazirmatn', 'Tahoma', 'Arial', 'sans-serif'],
        display: ['Lalezar', 'Vazirmatn', 'Tahoma', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#07090c',
          900: '#0a0c10',
          800: '#10141b',
          700: '#161b24',
          600: '#1e2530',
          500: '#2a323f',
        },
        accent: {
          DEFAULT: '#ff6a00',
          soft: '#ff8a3d',
          deep: '#e05a00',
        },
      },
      boxShadow: {
        glow: '0 8px 32px -8px rgba(255,106,0,0.55)',
        card: '0 18px 40px -18px rgba(0,0,0,0.65)',
      },
    },
  },
  plugins: [],
}
