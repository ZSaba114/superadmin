import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";
import typography from "@tailwindcss/typography";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        serif: ["'DM Serif Display'", "Georgia", "'Times New Roman'", "serif"],
        sans: ["'Poppins'", "Arial", "Helvetica", "sans-serif"],
        display: [
          "'DM Serif Display'",
          "Georgia",
          "'Times New Roman'",
          "serif",
        ],
        body: ["'Poppins'", "Arial", "Helvetica", "sans-serif"],
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1.5" }],
        sm: ["0.875rem", { lineHeight: "1.5" }],
        base: ["1rem", { lineHeight: "1.6" }],
        lg: ["1.125rem", { lineHeight: "1.6" }],
        xl: ["1.25rem", { lineHeight: "1.6" }],
        "2xl": ["1.5rem", { lineHeight: "1.4" }],
        "3xl": ["1.875rem", { lineHeight: "1.3" }],
        "4xl": ["2.25rem", { lineHeight: "1.2" }],
        "5xl": ["3rem", { lineHeight: "1.1" }],
      },
      fontWeight: {
        light: "300",
        normal: "400",
        medium: "500",
        semibold: "600",
        bold: "700",
      },
      letterSpacing: {
        tight: "-0.025em",
        normal: "0em",
        wide: "0.025em",
        wider: "0.05em",
        widest: "0.1em",
      },
      colors: {
        // Graphic Charter Colors
        primary: {
          50: "#F6F5F1",
          100: "#F1EFE8",
          200: "#E5E1D4",
          300: "#D9D2BF",
          400: "#CDC3AA",
          500: "#AF9171", // Primary color
          600: "#9D8265",
          700: "#8B7359",
          800: "#79644D",
          900: "#675541",
          950: "#554635",
          DEFAULT: "#AF9171",
          foreground: "#FFFFFF",
        },
        secondary: {
          50: "#FEFDF9",
          100: "#FEFAF2",
          200: "#FCF4E6",
          300: "#F9EED8",
          400: "#F6E8CA",
          500: "#CFB27A", // Secondary color
          600: "#BDA579", // Third color
          700: "#AB976D",
          800: "#998961",
          900: "#877B55",
          950: "#756D49",
          DEFAULT: "#CFB27A",
          foreground: "#1C1710",
        },
        accent: {
          50: "#F6F5F1",
          100: "#F1EFE8",
          200: "#E5E1D4",
          300: "#D9D2BF",
          400: "#CDC3AA",
          500: "#BDA579", // Third color as accent
          600: "#AB976D",
          700: "#998961",
          800: "#877B55",
          900: "#756D49",
          950: "#635F3D",
          DEFAULT: "#BDA579",
          foreground: "#1C1710",
        },
        background: {
          DEFAULT: "#F6F5F1", // Background color
          foreground: "#1C1710",
        },
        foreground: {
          DEFAULT: "#1C1710",
          foreground: "#F6F5F1",
        },
        // Semantic Colors
        success: {
          50: "#F0FDF4",
          100: "#DCFCE7",
          200: "#BBF7D0",
          300: "#86EFAC",
          400: "#4ADE80",
          500: "#22C55E",
          600: "#16A34A",
          700: "#15803D",
          800: "#166534",
          900: "#14532D",
          950: "#052E16",
          DEFAULT: "#22C55E",
          foreground: "#FFFFFF",
        },
        warning: {
          50: "#FFFDF2",
          100: "#FFFEF3",
          200: "#FEF9C3",
          300: "#FEF08A",
          400: "#FDE047",
          500: "#EAB308",
          600: "#CA8A04",
          700: "#A16207",
          800: "#854D0E",
          900: "#713F12",
          950: "#422006",
          DEFAULT: "#EAB308",
          foreground: "#1C1710",
        },
        error: {
          50: "#FEF2F2",
          100: "#FEE2E2",
          200: "#FECACA",
          300: "#FCA5A5",
          400: "#F87171",
          500: "#EF4444",
          600: "#DC2626",
          700: "#B91C1C",
          800: "#991B1B",
          900: "#7F1D1D",
          950: "#450A0A",
          DEFAULT: "#EF4444",
          foreground: "#FFFFFF",
        },
        // System Colors (keeping for compatibility)
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#1C1710",
        },
        popover: {
          DEFAULT: "#FFFFFF",
          foreground: "#1C1710",
        },
        muted: {
          50: "#F6F5F1",
          100: "#F1EFE8",
          200: "#E5E1D4",
          300: "#D9D2BF",
          400: "#CDC3AA",
          500: "#E5E1D4",
          600: "#4A4035",
          700: "#5A534E",
          800: "#3A3328",
          900: "#1E1B14",
          950: "#0D0C0A",
          DEFAULT: "#E5E1D4",
          foreground: "#4A4035",
        },
        border: "#CDC3AA",
        input: "#F6F5F1",
        ring: "#AF9171",
        chart: {
          "1": "#AF9171",
          "2": "#CFB27A",
          "3": "#BDA579",
          "4": "#9B9086",
          "5": "#7A7068",
        },
        sidebar: {
          DEFAULT: "#1C1710",
          foreground: "#F6F5F1",
          primary: "#AF9171",
          "primary-foreground": "#FFFFFF",
          accent: "#CFB27A",
          "accent-foreground": "#1C1710",
          border: "#3A3328",
          ring: "#AF9171",
        },
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [tailwindcssAnimate, typography],
} satisfies Config;
