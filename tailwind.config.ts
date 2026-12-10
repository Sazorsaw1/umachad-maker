import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--paper) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        crimson: "rgb(var(--crimson) / <alpha-value>)",
        turf: "rgb(var(--turf) / <alpha-value>)",
        gold: "rgb(var(--gold) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        chrome: "rgb(var(--chrome) / <alpha-value>)",
        "on-chrome": "rgb(var(--on-chrome) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      maxWidth: {
        reading: "46rem",
      },
    },
  },
  plugins: [],
};

export default config;
