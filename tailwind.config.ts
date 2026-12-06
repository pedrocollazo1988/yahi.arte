import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#241A26",
        ivory: "#FBF7F0",
        paper: "#FFFDF8",
        blush: "#F7E9EB",
        muted: "#6D5D70",
        line: "#E7D9DC",
        orchid: {
          DEFAULT: "#9E2F5F",
          soft: "#F3DCE6",
          hover: "#84264F",
          active: "#701F43"
        },
        champagne: {
          DEFAULT: "#C7A15C",
          deep: "#82632A"
        },
        sage: {
          DEFAULT: "#5B7661",
          soft: "#E5EFE7"
        },
        coral: "#B84A3B",
        night: {
          DEFAULT: "#19121C",
          soft: "#201724",
          raised: "#281D2C"
        },
        copper: {
          DEFAULT: "rgb(var(--copper) / <alpha-value>)",
          solid: "#A8326D",
          soft: "rgb(var(--copper-soft) / <alpha-value>)",
          deep: "rgb(var(--copper-deep) / <alpha-value>)",
          glow: "#F1D7E2",
          light: "rgb(var(--copper-soft) / <alpha-value>)",
          dark: "rgb(var(--copper-deep) / <alpha-value>)"
        }
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Cormorant Garamond", "Georgia", "serif"],
        sans: ["var(--font-sans)", "DM Sans", "system-ui", "sans-serif"],
        script: ["var(--font-script)", "Pinyon Script", "cursive"]
      },
      boxShadow: {
        soft: "0 18px 50px -28px rgba(36,26,38,.28)",
        card: "0 2px 18px -10px rgba(36,26,38,.18)",
        lift: "0 30px 70px -34px rgba(36,26,38,.38)"
      },
      borderRadius: { xl2: "1.25rem", card: "1.35rem" },
      opacity: { 8: "0.08", 15: "0.15", 35: "0.35", 45: "0.45", 55: "0.55", 65: "0.65", 85: "0.85" },
      spacing: { 13: "3.25rem" },
      minWidth: { 4: "1rem" },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(12px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        bump: {
          "0%, 100%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.18)" }
        },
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
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(.94)" },
          "100%": { opacity: "1", transform: "scale(1)" }
        }
      },
      animation: {
        "fade-up": "fade-up .6s ease-out both",
        "fade-in": "fade-in .5s ease-out both",
        bump: "bump .35s ease-out",
        shimmer: "shimmer 1.8s infinite",
        "float-slow": "float 7s ease-in-out infinite",
        "pulse-soft": "pulse-soft 5s ease-in-out infinite",
        "gradient-pan": "gradient-pan 14s ease infinite",
        "scale-in": "scale-in .5s cubic-bezier(.22,1,.36,1) both"
      }
    }
  },
  plugins: []
};
export default config;
