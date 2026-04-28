import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontSize: {
        "senior-base": ["1.25rem", { lineHeight: "1.7" }],   // 20px
        "senior-lg": ["1.5rem", { lineHeight: "1.6" }],      // 24px
        "senior-xl": ["2rem", { lineHeight: "1.4" }],        // 32px — 제목 최소 크기
        "senior-2xl": ["2.5rem", { lineHeight: "1.25" }],    // 40px — 페이지 메인 제목
      },
      colors: {
        brand: {
          DEFAULT: "#1d4ed8",
          dark: "#1e40af",
          light: "#dbeafe",
        },
      },
    },
  },
  plugins: [],
};

export default config;
