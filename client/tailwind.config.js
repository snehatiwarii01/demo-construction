/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#101C35',
          light: '#192A4D',
          dark: '#0A1324',
        },
        charcoal: {
          DEFAULT: '#252A34',
          muted: '#4B5563',
        },
        construction: {
          DEFAULT: '#F5B82E',
          hover: '#E0A31C',
          soft: '#FEF7E0',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#F4F6F8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(16, 28, 53, 0.06), 0 2px 8px -2px rgba(16, 28, 53, 0.04)',
        'card-hover': '0 14px 32px -4px rgba(16, 28, 53, 0.12), 0 4px 12px -2px rgba(16, 28, 53, 0.06)',
      },
    },
  },
  plugins: [],
};
