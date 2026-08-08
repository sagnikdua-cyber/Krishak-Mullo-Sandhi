/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#FDFBF7', // Cream
        primary: '#2D5A3D', // Deep Green
        accent: '#D4A24C', // Gold/Amber
      },
      fontFamily: {
        bengali: ['"Noto Sans Bengali"', 'sans-serif'],
        english: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
