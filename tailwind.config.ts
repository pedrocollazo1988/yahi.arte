import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111111",
        ivory: "#F7F4EE",
        paper: "#FFFFFF",
        muted: "#6F6A63",
        copper: {
          DEFAULT: "rgb(var(--copper) / <alpha-value>)",
          solid: "#C2185B",
          soft: "rgb(var(--copper-soft) / <alpha-value>)",
          deep: "rgb(var(--copper-deep) / <alpha-value>)",
          glow: "#F4B8D0",
          light: "rgb(var(--copper-soft) / <alpha-value>)",
          dark: "rgb(var(--copper-deep) / <alpha-value>)"
        }
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        script: ["var(--font-parisienne)", "cursive"]
      },
      boxShadow: {
        soft: "0 10px 40px -20px rgba(17,17,17,.35)",
        card: "0 2px 20px -8px rgba(17,17,17,.18)"
      },
      borderRadius: { xl2: "1.25rem" },
      opacity: { 8: "0.08", 15: "0.15", 35: "0.35", 45: "0.45", 55: "0.55", 65: "0.65", 85: "0.85" },
      spacing: { 13: "3.25rem" },
      minWidth: { 4: "1rem" },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(16px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(1deg)" }
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "0.65", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.04)" }
        },
        "gradient-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" }
        }
      },
      animation: {
        "fade-up": "fade-up .6s ease-out both",
        "fade-in": "fade-in .5s ease-out both",
        "float-slow": "float 7s ease-in-out infinite",
        "pulse-soft": "pulse-soft 5s ease-in-out infinite",
        "gradient-pan": "gradient-pan 14s ease infinite"
      }
    }
  },
  plugins: []
};
export default config;
