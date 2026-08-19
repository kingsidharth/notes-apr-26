import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#0f1115",
        panel: "#171a21",
        edge: "#262b36",
        accent: "#7c8cff",
      },
    },
  },
  plugins: [],
};

export default config;
