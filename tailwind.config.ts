import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // AYU-X brand palette (mirrors CRM CSS variables)
        brand: {
          primary:      "#2E8B84",
          "primary-dk": "#1F6B65",
          "primary-lt": "#5BB5AE",
          accent:       "#E8A24E",
          success:      "#4CAF7D",
          warning:      "#F0C040",
          danger:       "#E05555",
        },
      },
      fontFamily: {
        sans: ["'Segoe UI'", "Tahoma", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
