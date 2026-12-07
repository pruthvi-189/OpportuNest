/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#202337',
        muted: '#777d91',
        primary: '#6758dc',
        surface: '#ffffff',
        canvas: '#f6f7fb'
      },
      boxShadow: {
        soft: '0 12px 36px rgba(31, 37, 71, 0.07)'
      }
    }
  },
  plugins: []
};
