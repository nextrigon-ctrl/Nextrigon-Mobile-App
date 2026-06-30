/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: "#070c18",
        "bg-2": "#0b1322",
        surface: "#111a2e",
        brand: "#ea580c",
        "brand-bright": "#fb923c",
        ink: "#f6f8fc",
        muted: "#97a4ba",
        dim: "#5d6c86",
        line: "#1d2740",
        success: "#2dd47f",
        danger: "#fb5b6b",
        gold: "#e8b765",
      },
    },
  },
  plugins: [],
};
