import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./content/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "20px", md: "32px", lg: "48px", "2xl": "64px" },
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        green: {
          50: "#EAF1EE",
          100: "#CDDED7",
          200: "#9DBDB0",
          300: "#6B9A88",
          400: "#3F7363",
          500: "#1F5546",
          600: "#17493C",
          700: "#123D32",
          800: "#0D2E26",
          900: "#081E19",
          DEFAULT: "#123D32",
        },
        gold: {
          50: "#FBF6EC",
          100: "#F3E7CF",
          200: "#E9D4A9",
          300: "#DFC38C",
          400: "#D5AF70",
          500: "#C39A55",
          600: "#A67F3F",
          700: "#846330",
          800: "#5E4722",
          900: "#3B2C15",
          DEFAULT: "#D5AF70",
        },
        ivory: "#F8F6EF",
        charcoal: "#222C29",
        neutral: {
          100: "#F1EEE4",
          200: "#E5E1D4",
          300: "#D2CCBC",
          400: "#A9A396",
          500: "#6E6A60",
          600: "#5E5A52",
          700: "#3E3B36",
          900: "#161C1A",
        },
        success: "#2E7D5B",
        error: "#B23A3A",
        warning: "#B8862F",
        info: "#3F6E86",
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        arabic: ["var(--font-amiri)", "serif"],
      },
      fontSize: {
        display: [
          "clamp(2.75rem, 1.6rem + 5.7vw, 5.5rem)",
          { lineHeight: "1.02", letterSpacing: "-0.02em" },
        ],
        h1: [
          "clamp(2.25rem, 1.5rem + 3.7vw, 4rem)",
          { lineHeight: "1.06", letterSpacing: "-0.015em" },
        ],
        h2: [
          "clamp(1.875rem, 1.4rem + 2.4vw, 3rem)",
          { lineHeight: "1.1", letterSpacing: "-0.01em" },
        ],
        h3: [
          "clamp(1.5rem, 1.25rem + 1.2vw, 2.125rem)",
          { lineHeight: "1.15", letterSpacing: "-0.005em" },
        ],
        h4: ["clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)", { lineHeight: "1.2" }],
        "body-lg": [
          "clamp(1.125rem, 1.05rem + 0.4vw, 1.25rem)",
          { lineHeight: "1.65" },
        ],
        body: ["1.125rem", { lineHeight: "1.7" }],
        "body-sm": ["0.9375rem", { lineHeight: "1.6" }],
        caption: ["0.8125rem", { lineHeight: "1.5", letterSpacing: "0.01em" }],
        overline: ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.18em" }],
      },
      maxWidth: {
        content: "1280px",
        wide: "1440px",
        narrow: "760px",
        measure: "72ch",
      },
      borderRadius: { sm: "6px", md: "12px", lg: "20px", xl: "28px" },
      boxShadow: {
        xs: "0 1px 2px rgba(18,61,50,.04)",
        sm: "0 2px 8px rgba(18,61,50,.06)",
        md: "0 8px 24px rgba(18,61,50,.08)",
        lg: "0 18px 48px rgba(18,61,50,.10)",
      },
      transitionTimingFunction: {
        standard: "cubic-bezier(.22,1,.36,1)",
        emphasis: "cubic-bezier(.16,1,.3,1)",
      },
      transitionDuration: {
        fast: "160ms",
        base: "280ms",
        slow: "520ms",
      },
      spacing: { 18: "4.5rem", 30: "7.5rem", 40: "10rem" },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};

export default config;
