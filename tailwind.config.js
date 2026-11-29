/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#5a67c2',
        brand2: '#7d76cf',
        paper: '#F6F6F3',
        ink: '#1F2129',
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', 'Songti SC', 'Georgia', 'serif'],
        sans: ['-apple-system', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
