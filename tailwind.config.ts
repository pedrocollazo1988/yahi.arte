import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        /* Sistema Yahi@rte: fucsia orquídea #C8167B, vino #7B1E4B, rosa empolvado #F6D7E3, blanco rosado #FFF7FA y tinta del logo #231A1F */
        primary: { DEFAULT: "#C8167B", dark: "#9e1062", bright: "#9e1062", soft: "#F6D7E3" },
        ink: "#231A1F",
        forest: { DEFAULT: "#C8167B", deep: "#9e1062", soft: "#F6D7E3" },
        plum: { DEFAULT: "#7B1E4B", deep: "#5E1639", soft: "#A23A6E" },
        ivory: "#FFF7FA",
        paper: "#FFFFFF",
        cream: "#FFF7FA",
        sand: "#F6D7E3",
        line: "#F1D9E3",
        muted: "var(--color-muted)",
        /* Acentos */
        sage: { DEFAULT: "#F6D7E3", soft: "#F6D7E3", deep: "#9e1062" },
        clay: "#F6D7E3",
        blush: "#F6D7E3",
        mauve: { DEFAULT: "#C8167B", deep: "#9e1062", soft: "#F6D7E3", hover: "#9e1062", active: "#7B1E4B" },
        champagne: { DEFAULT: "#F2B8CF", deep: "#B0306A", soft: "#FCEAF1" },
        gold: { DEFAULT: "#B0306A", deep: "#C8167B", soft: "#F6D7E3" },
        /* Funcionales */
        coral: "#A33A3A",
        success: { DEFAULT: "#2F6B4A", soft: "#A9CBB8" },
        error: { DEFAULT: "#A33A3A", soft: "#E29B9B" },
        warning: "#B7791F",
        /* Superficies oscuras */
        night: { DEFAULT: "#1F1519", soft: "#281B21", raised: "#33232B" },
        /* Alias heredados */
        orchid: { DEFAULT: "#C8167B", soft: "#F6D7E3", hover: "#9e1062", active: "#7B1E4B" },
        copper: {
          DEFAULT: "rgb(var(--copper) / <alpha-value>)",
          solid: "#C8167B",
          soft: "rgb(var(--copper-soft) / <alpha-value>)",
          deep: "rgb(var(--copper-deep) / <alpha-value>)",
          glow: "#F6D7E3",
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
        soft: "0 1px 2px rgba(35,26,31,.04), 0 8px 24px rgba(35,26,31,.035)",
        card: "0 1px 2px rgba(35,26,31,.045), 0 10px 28px rgba(35,26,31,.05)",
        lift: "0 2px 4px rgba(35,26,31,.05), 0 18px 40px rgba(35,26,31,.08)",
        nav: "0 1px 2px rgba(35,26,31,.05), 0 8px 24px rgba(35,26,31,.05)"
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
