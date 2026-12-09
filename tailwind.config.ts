import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          500: "#2563eb",
          600: "#1d4ed8",
          700: "#1e40af",
          900: "#172554",
        },
      },
      fontFamily: { sans: ["var(--font-geist-sans)", "sans-serif"] },
      boxShadow: {
        soft: "0 12px 40px rgba(15, 23, 42, 0.07)",
      },
    },
  },
  plugins: [],
};

export default config;
