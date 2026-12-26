/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Vazirmatn', 'Tahoma', 'Arial', 'sans-serif'],
      },
      colors: {
        ink: {
          900: '#0a0c10',
          800: '#10141b',
          700: '#161b24',
          600: '#1e2530',
          500: '#2a323f',
        },
        accent: {
          DEFAULT: '#e63946',
          soft: '#ff5a67',
          gold: '#d4af37',
        },
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(230,57,70,0.45)',
      },
    },
  },
  plugins: [],
}
