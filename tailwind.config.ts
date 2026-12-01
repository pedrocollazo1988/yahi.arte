import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111111",
        ivory: "#FAF7F2",
        champagne: { DEFAULT: "#B08D57", light: "#C9A874", dark: "#8C6D3F" },
        orchid: { DEFAULT: "#D9B8C4", dark: "#B98B9D" },
        candy: "#F43F8E",
        coral: "#FF7A59",
        sun: "#FFC145",
        mint: "#2DD4BF",
        grape: "#8B5CF6",
        sky: "#38BDF8",
        muted: "#6B6B6B"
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
        shimmer: { "100%": { transform: "translateX(100%)" } }
      },
      animation: { "fade-up": "fade-up .6s ease-out both" }
    }
  },
  plugins: []
};
export default config;
