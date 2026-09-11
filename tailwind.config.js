/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./Components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: '#09090b', // Zinc 950 (Very deep dark)
        surface: '#18181b', // Zinc 900
        'surface-light': '#27272a', // Zinc 800
        primary: '#4f46e5', // Indigo 600
        'primary-dark': '#3730a3', // Indigo 800
        secondary: '#06b6d4', // Cyan 500
        accent: '#f43f5e', // Rose 500
        success: '#10b981', 
        danger: '#ef4444',
        warning: '#f59e0b',
        text: '#f8fafc',
        'text-muted': '#a1a1aa', // Zinc 400
        border: '#27272a', // Zinc 800
      },
      fontFamily: {
        sans: ['System'],
      }
    },
  },
  plugins: [],
};
