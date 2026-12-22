/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        eco: {
          dark: "#0F172A",
          card: "#1E293B",
          border: "#334155",
          primary: "#10B981", // Emerald
          cyan: "#06B6D4",
          blue: "#3B82F6",
          amber: "#F59E0B",
          purple: "#8B5CF6"
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    },
  },
  plugins: [],
};
