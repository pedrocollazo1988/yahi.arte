import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#2B1A33",
        ivory: "#FFF9F5",
        paper: "#FFFDFB",
        blush: "#FBEEF2",
        muted: "#6B5A70",
        line: "#E9D9DF",
        orchid: {
          DEFAULT: "#A8326D",
          soft: "#F6DDE8",
          hover: "#8E2859",
          active: "#7A2250"
        },
        champagne: {
          DEFAULT: "#C9A66B",
          deep: "#8A6A2B"
        },
        sage: {
          DEFAULT: "#4F7A63",
          soft: "#E4EFE8"
        },
        coral: "#C8452F",
        night: {
          DEFAULT: "#1F1424",
          soft: "#24172A",
          raised: "#2A1C31"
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
        soft: "0 18px 50px -28px rgba(43,26,51,.28)",
        card: "0 2px 18px -10px rgba(43,26,51,.18)",
        lift: "0 24px 60px -30px rgba(43,26,51,.35)"
      },
      borderRadius: { xl2: "1.25rem", card: "1.25rem" },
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
        }
      },
      animation: {
        "fade-up": "fade-up .6s ease-out both",
        "fade-in": "fade-in .5s ease-out both",
        bump: "bump .35s ease-out",
        shimmer: "shimmer 1.8s infinite",
        "float-slow": "float 7s ease-in-out infinite",
        "pulse-soft": "pulse-soft 5s ease-in-out infinite",
        "gradient-pan": "gradient-pan 14s ease infinite"
      }
    }
  },
  plugins: []
};
export default config;
