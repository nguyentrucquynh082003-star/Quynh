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
          50: '#fff8f1',
          100: '#feeedc',
          200: '#fcd9b6',
          300: '#f9bd85',
          400: '#f5964f',
          500: '#f17424',
          600: '#e25719',
          700: '#bc4016',
          800: '#953419',
          900: '#792d18',
          950: '#41130a',
        },
        sand: {
          50: '#faf9f5',
          100: '#f5f3ec',
          200: '#e9e4d6',
          300: '#d7ceba',
          400: '#bfb299',
          500: '#a8987d',
          600: '#8d7d65',
          700: '#716452',
          800: '#5e5346',
          900: '#4f463c',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'card': '0 4px 20px 0 rgba(0, 0, 0, 0.05)',
        'elevated': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
      }
    },
  },
  plugins: [],
}
