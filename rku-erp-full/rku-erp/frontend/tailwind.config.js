/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        'rku-gradient': 'linear-gradient(135deg, #C62828 0%, #C62828 40%, #991B1B 100%)',
        'header-gradient': 'linear-gradient(90deg, #C62828 0%, #C62828 50%, #991B1B 100%)',
      }
    },
  },
  plugins: [],
}

