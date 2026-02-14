/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#0c1021',
          800: '#151a2d',
          700: '#1b2240',
          600: '#232b4a',
        }
      },
      fontFamily: {
        chinese: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
