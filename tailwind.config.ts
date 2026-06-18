import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./types/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "#F7F5F0",
        surface: "#FFFFFF",
        navy: "#0E1A2B",
        charcoal: "#1F2430",
        gold: "#B08D57",
        border: "#E7E1D6",
        muted: "#5B6472"
      },
      boxShadow: {
        premium: "0 12px 40px rgba(14, 26, 43, 0.08)"
      },
      borderRadius: {
        "2xl": "1.25rem"
      }
    }
  },
  plugins: []
};

export default config;
