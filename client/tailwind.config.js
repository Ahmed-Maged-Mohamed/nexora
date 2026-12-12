/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // SRS Section 5.1 Brand Colors. #6366F1 itself is kept in the logo. For text and
        // buttons, primary is one shade darker in light mode and one lighter in dark mode
        // (values in index.css) so it passes the WCAG AA 4.5:1 contrast minimum in both.
        primary: 'rgb(var(--primary) / <alpha-value>)',
        secondary: '#8B5CF6',
        accent: '#38BDF8',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Poppins', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
