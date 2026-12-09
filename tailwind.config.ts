import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        /* Sistema Yahi@rte: lila, lavanda, blanco malva y tinta ciruela */
        primary: { DEFAULT: "#5E3F8F", dark: "#46306d", bright: "#46306d", soft: "#EFE6F7" },
        ink: "#2B2138",
        forest: { DEFAULT: "#5E3F8F", deep: "#46306d", soft: "#EFE6F7" },
        plum: { DEFAULT: "#5B4291", deep: "#432F6D", soft: "#7458A8" },
        ivory: "#FBF8FD",
        paper: "#FFFFFF",
        cream: "#FBF8FD",
        sand: "#EFE6F7",
        line: "#E7DCF0",
        muted: "#6B6178",
        /* Acentos */
        sage: { DEFAULT: "#EFE6F7", soft: "#EFE6F7", deep: "#46306d" },
        clay: "#EFE6F7",
        blush: "#EFE6F7",
        mauve: { DEFAULT: "#5E3F8F", deep: "#46306d", soft: "#EFE6F7", hover: "#46306d", active: "#36245A" },
        champagne: { DEFAULT: "#D9C6F0", deep: "#7D55B0", soft: "#F3ECFA" },
        gold: { DEFAULT: "#7D55B0", deep: "#5E3F8F", soft: "#EFE6F7" },
        /* Funcionales */
        coral: "#A33A3A",
        success: { DEFAULT: "#2F6B4A", soft: "#A9CBB8" },
        error: { DEFAULT: "#A33A3A", soft: "#E29B9B" },
        warning: "#B7791F",
        /* Superficies oscuras */
        night: { DEFAULT: "#1E1828", soft: "#251E31", raised: "#2E253C" },
        /* Alias heredados */
        orchid: { DEFAULT: "#5E3F8F", soft: "#EFE6F7", hover: "#46306d", active: "#36245A" },
        copper: {
          DEFAULT: "rgb(var(--copper) / <alpha-value>)",
          solid: "#5E3F8F",
          soft: "rgb(var(--copper-soft) / <alpha-value>)",
          deep: "rgb(var(--copper-deep) / <alpha-value>)",
          glow: "#EFE6F7",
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
        soft: "0 1px 2px rgba(43,33,56,.04), 0 8px 24px rgba(43,33,56,.035)",
        card: "0 1px 2px rgba(43,33,56,.045), 0 10px 28px rgba(43,33,56,.05)",
        lift: "0 2px 4px rgba(43,33,56,.05), 0 18px 40px rgba(43,33,56,.08)",
        nav: "0 1px 2px rgba(43,33,56,.05), 0 8px 24px rgba(43,33,56,.05)"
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
