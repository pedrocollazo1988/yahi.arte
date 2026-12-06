import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        /* Sistema Yahi@rte: fucsia, blush, crema y tinta */
        primary: { DEFAULT: "#C8167B", dark: "#A3126A", bright: "#A3126A", soft: "#FCE4F1" },
        ink: "#1E1A1D",
        forest: { DEFAULT: "#C8167B", deep: "#A3126A", soft: "#FCE4F1" },
        plum: { DEFAULT: "#1E1A1D", deep: "#1E1A1D", soft: "#3A3036" },
        ivory: "#FFF8F3",
        paper: "#FFFFFF",
        cream: "#FFF8F3",
        sand: "#FCE4F1",
        line: "#F0DDE7",
        muted: "#6E5F66",
        /* Acentos */
        sage: { DEFAULT: "#FCE4F1", soft: "#FCE4F1", deep: "#A3126A" },
        clay: "#FCE4F1",
        blush: "#FCE4F1",
        mauve: { DEFAULT: "#C8167B", deep: "#A3126A", soft: "#FCE4F1", hover: "#A3126A", active: "#8A0E59" },
        champagne: { DEFAULT: "#FCE4F1", deep: "#A3126A", soft: "#FCE4F1" },
        gold: { DEFAULT: "#C8167B", deep: "#A3126A", soft: "#FCE4F1" },
        /* Funcionales */
        coral: "#A33A3A",
        success: { DEFAULT: "#2F6B4A", soft: "#A9CBB8" },
        error: { DEFAULT: "#A33A3A", soft: "#E29B9B" },
        warning: "#B7791F",
        /* Superficies oscuras */
        night: { DEFAULT: "#1E1A1D", soft: "#2A2127", raised: "#342A31" },
        /* Alias heredados */
        orchid: { DEFAULT: "#C8167B", soft: "#FCE4F1", hover: "#A3126A", active: "#8A0E59" },
        copper: {
          DEFAULT: "rgb(var(--copper) / <alpha-value>)",
          solid: "#C8167B",
          soft: "rgb(var(--copper-soft) / <alpha-value>)",
          deep: "rgb(var(--copper-deep) / <alpha-value>)",
          glow: "#FCE4F1",
          light: "rgb(var(--copper-soft) / <alpha-value>)",
          dark: "rgb(var(--copper-deep) / <alpha-value>)"
        }
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Playfair Display", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Manrope", "system-ui", "sans-serif"],
        script: ["var(--font-script)", "Great Vibes", "cursive"]
      },
      boxShadow: {
        soft: "0 1px 2px rgba(30,26,29,.04), 0 8px 24px rgba(30,26,29,.035)",
        card: "0 1px 2px rgba(30,26,29,.045), 0 10px 28px rgba(30,26,29,.05)",
        lift: "0 2px 4px rgba(30,26,29,.05), 0 18px 40px rgba(30,26,29,.08)",
        nav: "0 1px 2px rgba(30,26,29,.05), 0 8px 24px rgba(30,26,29,.05)"
      },
      borderRadius: {
        none: "0px",
        sm: "6px",
        DEFAULT: "12px",
        md: "12px",
        lg: "16px",
        xl: "16px",
        "2xl": "16px",
        "3xl": "16px",
        xl2: "16px",
        card: "16px",
        field: "12px",
        btn: "12px",
        pill: "999px",
        full: "9999px"
      },
      opacity: { 8: "0.08", 15: "0.15", 35: "0.35", 45: "0.45", 55: "0.55", 65: "0.65", 85: "0.85" },
      spacing: { 13: "3.25rem", 18: "4.5rem", 22: "5.5rem", 28: "7rem" },
      minWidth: { 4: "1rem" },
      maxWidth: { reading: "68ch" },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(12px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        bump: {
          "0%, 100%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.14)" }
        },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-8px) rotate(.6deg)" }
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "0.7", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.02)" }
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(.97)" },
          "100%": { opacity: "1", transform: "scale(1)" }
        },
        draw: { to: { strokeDashoffset: "0" } }
      },
      animation: {
        "fade-up": "fade-up .5s ease-out both",
        "fade-in": "fade-in .4s ease-out both",
        bump: "bump .3s ease-out",
        shimmer: "shimmer 1.8s infinite",
        "float-slow": "float 8s ease-in-out infinite",
        "pulse-soft": "pulse-soft 6s ease-in-out infinite",
        "scale-in": "scale-in .4s cubic-bezier(.22,1,.36,1) both"
      }
    }
  },
  plugins: []
};
export default config;
