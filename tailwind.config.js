/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          red: "#C81E1E",
          "red-dark": "#9B1C1C",
          "red-light": "#FEE2E2",
          slate: "#2D3748",
          ink: "#1E293B",
        },
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Noto Sans Devanagari"',
          "Arial",
          "sans-serif",
        ],
        pdf: ["Arial", "Helvetica", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)",
        sheet: "0 10px 30px rgba(15, 23, 42, 0.14)",
        sticky: "0 -4px 16px rgba(15, 23, 42, 0.08)",
      },
    },
  },
  plugins: [],
};
