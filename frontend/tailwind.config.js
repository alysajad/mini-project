/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#2A7FFF',
        secondary: '#00C9A7',
        alert: '#FF6B6B',
        surface: '#F7F9FC',
      },
    },
  },
  plugins: [],
}
