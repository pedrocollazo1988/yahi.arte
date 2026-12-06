import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        /* Sistema Yahi@rte: verde bosque, crema marfil y dorado champán */
        primary: { DEFAULT: "#1F3A2E", dark: "#162A21", bright: "#2F5745", soft: "#E4EAE0" },
        ink: "#1B2420",
        forest: { DEFAULT: "#1F3A2E", deep: "#162A21", soft: "#E4EAE0" },
        plum: { DEFAULT: "#1F3A2E", deep: "#162A21", soft: "#2A4638" },
        ivory: "#F7F2EA",
        paper: "#FFFFFF",
        cream: "#F7F2EA",
        sand: "#EFE8DB",
        line: "#E4DED2",
        muted: "#5C6660",
        /* Acentos */
        sage: { DEFAULT: "#9CAE96", soft: "#E4EAE0", deep: "#4F6249" },
        clay: "#E9D5CC",
        blush: "#E9D5CC",
        mauve: { DEFAULT: "#A8648C", deep: "#8C4A73", soft: "#F3E2EB", hover: "#8C4A73", active: "#6E3859" },
        champagne: { DEFAULT: "#B8935A", deep: "#7D5F2E", soft: "#F2E6D2" },
        gold: { DEFAULT: "#B8935A", deep: "#7D5F2E", soft: "#F2E6D2" },
        /* Funcionales */
        coral: "#A33A3A",
        success: { DEFAULT: "#2F6B4A", soft: "#A9CBB8" },
        error: { DEFAULT: "#A33A3A", soft: "#E29B9B" },
        warning: "#B7791F",
        /* Superficies oscuras */
        night: { DEFAULT: "#1B2420", soft: "#22302A", raised: "#2B3A32" },
        /* Alias heredados */
        orchid: { DEFAULT: "#A8648C", soft: "#F3E2EB", hover: "#8C4A73", active: "#6E3859" },
        copper: {
          DEFAULT: "rgb(var(--copper) / <alpha-value>)",
          solid: "#1F3A2E",
          soft: "rgb(var(--copper-soft) / <alpha-value>)",
          deep: "rgb(var(--copper-deep) / <alpha-value>)",
          glow: "#E4EAE0",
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
        soft: "0 1px 2px rgba(27,36,32,.04)",
        card: "0 1px 2px rgba(27,36,32,.04)",
        lift: "0 10px 30px rgba(27,36,32,.07)",
        nav: "0 6px 18px rgba(27,36,32,.06)"
      },
      borderRadius: {
        none: "0px",
        sm: "4px",
        DEFAULT: "8px",
        md: "8px",
        lg: "12px",
        xl: "12px",
        "2xl": "12px",
        "3xl": "12px",
        xl2: "12px",
        card: "8px",
        field: "8px",
        btn: "6px",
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
