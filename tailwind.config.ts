import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefdf6",
          100: "#d6f8e8",
          200: "#b0efd2",
          300: "#7be0b5",
          400: "#43c891",
          500: "#1eab74",
          600: "#138a5e",
          700: "#106e4d",
          800: "#0f573e",
          900: "#0c4733",
          950: "#062a1f",
        },
        ink: {
          50: "#f7f7f8",
          100: "#eeeef0",
          200: "#d8d9dd",
          300: "#b6b7bf",
          400: "#8d8e99",
          500: "#6d6e7a",
          600: "#555661",
          700: "#444550",
          800: "#2d2e36",
          900: "#1c1d23",
          950: "#0d0e12",
        },
        whatsapp: {
          bg: "#efeae2",
          bubbleOut: "#d9fdd3",
          bubbleIn: "#ffffff",
          header: "#f0f2f5",
          accent: "#00a884",
          accentDark: "#008069",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(0 0 0 / 0.04), 0 1px 3px 0 rgb(0 0 0 / 0.06)",
        soft: "0 2px 8px -2px rgb(0 0 0 / 0.06), 0 4px 16px -4px rgb(0 0 0 / 0.04)",
      },
      animation: {
        "fade-in": "fadeIn 200ms ease-out",
        "slide-up": "slideUp 220ms ease-out",
        "pulse-dot": "pulseDot 1.4s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
