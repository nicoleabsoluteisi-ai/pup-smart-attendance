/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        maroon: {
          DEFAULT: "#800000",
          dark: "#6B0000",
          light: "#FDEEEE",
          soft: "#FFF3F3",
          border: "#E8B4B4",
        },
        gold: "#FFCC00",
        coral: "#FF6B6B",
      },
    },
  },
  plugins: [],
};
