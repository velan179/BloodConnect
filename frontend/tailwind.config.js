/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        medical: {
          red: '#D62828',
          redHover: '#B91C1C',
          redLight: '#FEF2F2',
          bg: '#F7F8FA',
          surface: '#FFFFFF',
          charcoal: '#1E293B',
          muted: '#64748B',
          success: '#16A34A',
          warning: '#EA580C',
          border: '#E2E8F0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(15, 23, 42, 0.06), 0 1px 3px 0 rgba(15, 23, 42, 0.04)',
        soft: '0 8px 24px -4px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
