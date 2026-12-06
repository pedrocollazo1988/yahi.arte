import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        /* Base */
        ink: "#1B2420",
        forest: { DEFAULT: "#1F3A2E", deep: "#16291F", soft: "#2A4A3B" },
        ivory: "#F7F2EA",
        paper: "#FFFFFF",
        cream: "#F7F2EA",
        sand: "#EFE7DA",
        line: "#E4DCD0",
        muted: "#5C6660",
        /* Accents */
        sage: { DEFAULT: "#9CAE96", soft: "#E4EAE0", deep: "#6E8268" },
        clay: "#E9D5CC",
        blush: "#E9D5CC",
        mauve: { DEFAULT: "#A8648C", deep: "#8C4A73", soft: "#F2E4EB", hover: "#8C4A73", active: "#743C60" },
        champagne: { DEFAULT: "#B8935A", deep: "#7D5F2E", soft: "#F0E4CF" },
        gold: { DEFAULT: "#B8935A", deep: "#7D5F2E", soft: "#F0E4CF" },
        /* Functional */
        coral: "#A33A3A",
        success: "#2F6B4A",
        warning: "#B7791F",
        /* Dark surfaces */
        night: { DEFAULT: "#121A16", soft: "#17211C", raised: "#1E2A23" },
        /* Legacy aliases kept so existing components inherit the new system. */
        orchid: { DEFAULT: "#1F3A2E", soft: "#E4EAE0", hover: "#16291F", active: "#101F16" },
        copper: {
          DEFAULT: "rgb(var(--copper) / <alpha-value>)",
          solid: "#1F3A2E",
          soft: "rgb(var(--copper-soft) / <alpha-value>)",
          deep: "rgb(var(--copper-deep) / <alpha-value>)",
          glow: "#F2E4EB",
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
        soft: "0 1px 2px rgba(27,36,32,.04), 0 18px 40px -32px rgba(27,36,32,.35)",
        card: "0 1px 2px rgba(27,36,32,.04), 0 10px 26px -24px rgba(27,36,32,.28)",
        lift: "0 1px 2px rgba(27,36,32,.05), 0 26px 50px -36px rgba(27,36,32,.38)"
      },
      borderRadius: {
        none: "0px",
        sm: "4px",
        DEFAULT: "6px",
        md: "8px",
        lg: "10px",
        xl: "12px",
        "2xl": "14px",
        "3xl": "16px",
        xl2: "12px",
        card: "8px",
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
