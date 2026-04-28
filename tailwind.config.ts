import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontSize: {
        "senior-base": "1.25rem",
        "senior-lg": "1.5rem",
        "senior-xl": "2rem",
        "senior-2xl": "2.75rem",
      },
      colors: {
        brand: {
          DEFAULT: "#1d4ed8",
          dark: "#1e3a8a",
          light: "#dbeafe",
        },
      },
    },
  },
  plugins: [],
};

export default config;
