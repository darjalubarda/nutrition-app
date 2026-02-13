/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          50: '#F8FAF7',
          100: '#EEF2EC',
          200: '#DCE4D8',
          300: '#C4D1BE',
          400: '#A8B9A0',
          500: '#8B9A7B',
          600: '#7A8968',
          700: '#5F6B51',
          800: '#4A5340',
          900: '#2D3A2E',
        },
      },
    },
  },
  plugins: [],
}
