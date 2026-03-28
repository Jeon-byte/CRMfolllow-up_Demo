import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1d1b18",
        brand: {
          DEFAULT: "#c76637",
          muted: "#ecd6c8",
          dark: "#8f421f"
        }
      },
      boxShadow: {
        panel: "0 18px 45px rgba(53, 35, 16, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;

