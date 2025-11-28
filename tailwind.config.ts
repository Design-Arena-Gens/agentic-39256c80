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
        binance: {
          yellow: "#F0B90B",
          dark: "#0B0E11",
          gray: "#1E2329",
          lightGray: "#2B3139",
        },
      },
    },
  },
  plugins: [],
};
export default config;
