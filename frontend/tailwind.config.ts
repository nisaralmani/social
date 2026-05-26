import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        brand: {
          slate: "var(--brand-slate)",
          card: "var(--brand-card)",
          indigo: "#09090b",
          violet: "#27272a",
          pink: "#71717a",
          emerald: "#10b981",
        }
      },
      fontFamily: {
        sans: ["var(--font-outfit)", "Inter", "sans-serif"],
      },
      boxShadow: {
        glass: "var(--glow-shadow)",
        "glass-light": "var(--glow-shadow)",
        neon: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
      },
      backdropBlur: {
        glass: "8px",
      }
    },
  },
  plugins: [],
};
export default config;
