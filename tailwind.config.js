/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#003769',         // Primary Deep Blue anchor
          teal: '#009480',         // Dark Teal accent
          mint: '#acd3c0',         // Mint fresh highlight
          black: '#1A1A1A',        // 90% Black body text
          'light-blue': '#e6f0f5', // Light Blue 1 background
          'light-blue-2': '#94c5e3', // Light Blue 2 accent
          grey: '#e6e6e6',         // Grey divider/border
        },
        montefiore: {
          50: '#e6f0f5',
          100: '#d1e4ef',
          200: '#94c5e3',
          300: '#5a9fcb',
          400: '#237bb3',
          500: '#003769', // Brand Deep Blue
          600: '#00305d',
          700: '#002548',
          800: '#001a33',
          900: '#000f1f',
          950: '#000812',
        },
        teal: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          500: '#009480', // Brand Dark Teal
          600: '#008371',
          700: '#006d5e',
        }
      },
      fontFamily: {
        serif: ['Lora', 'Leitura', 'Georgia', 'Times New Roman', 'serif'],
        sans: ['Inter', 'Fakt', 'Arial', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
