import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          600: '#2a3a5c',
          700: '#1e2d4a',
          800: '#172238',
          900: '#101827',
          950: '#0a1020',
        },
        gold: {
          400: '#f0c040',
          500: '#d4a017',
          600: '#b8860b',
          700: '#9a6f0a',
          800: '#7a5608',
        },
      },
    },
  },
  plugins: [],
};
export default config;
