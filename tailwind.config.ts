import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f4efe6",
        ink: "#1c1714",
        crimson: "#8e1e2d",
        turf: "#1d6a45",
        gold: "#8d6b2f",
        card: "#fffaf3",
        line: "#e3d6c4",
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
