/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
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
