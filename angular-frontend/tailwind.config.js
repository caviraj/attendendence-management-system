/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0f172a',
          primary: '#3b82f6',
          secondary: '#10b981',
          accent: '#8b5cf6',
          light: '#f8fafc',
        }
      }
    },
  },
  plugins: [],
}
