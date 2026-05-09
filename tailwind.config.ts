import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17211b",
        paper: "#fbfaf6",
        moss: "#45624e",
        coral: "#d86f45",
        gold: "#d9a441"
      },
      boxShadow: {
        soft: "0 18px 45px rgba(23, 33, 27, 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
