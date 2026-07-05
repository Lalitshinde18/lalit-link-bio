/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        background: "#13121b",
        surface: "#201f27",
        "surface-low": "#1c1b23",
        "surface-high": "#35343d",
        "text-main": "#e5e0ed",
        "text-muted": "#c8c4d7",
        primary: "#c6bfff",
        "primary-strong": "#6c5ce7",
        secondary: "#d0bcff",
        cyan: "#65d9ff",
        amber: "#ffb77d",
      },
      boxShadow: {
        glass: "0 20px 60px rgba(0, 0, 0, 0.32)",
        glow: "0 0 34px rgba(108, 92, 231, 0.34)",
        "soft-glow": "0 0 28px rgba(198, 191, 255, 0.2)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
