/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        // Smile Please design tokens
        canvas: '#F7F8FC',
        ink: '#334155',
        muted: '#64748B',
        line: '#E8EAF2',
        brand: {
          50: '#F5F4FC',
          100: '#ECEAF9',
          200: '#D9D5F3',
          300: '#B9B3E8',
          400: '#A39BE1',
          500: '#8C83D9', // accent (decorative: icons, rings, borders)
          600: '#6D63C4', // interactive (buttons, links) – AA on white
          700: '#5A50B0',
        },
        lavender: { DEFAULT: '#A8B5F5', soft: '#EEF1FE', ink: '#4655A8' },
        mint: { DEFAULT: '#9ADCCB', soft: '#E6F6F1', ink: '#2F7A68' },
        peach: { DEFAULT: '#FFBFA9', soft: '#FFF1EB', ink: '#A4543A' },
        butter: { DEFAULT: '#F5D98E', soft: '#FCF5E1', ink: '#8A6A1C' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(51, 65, 85, 0.04), 0 8px 24px -12px rgba(51, 65, 85, 0.10)',
        'card-hover': '0 2px 4px rgba(51, 65, 85, 0.05), 0 16px 32px -16px rgba(51, 65, 85, 0.16)',
        brand: '0 6px 16px -6px rgba(109, 99, 196, 0.45)',
      },
      keyframes: {
        scan: {
          '0%': { top: '6%' },
          '50%': { top: '90%' },
          '100%': { top: '6%' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        scan: 'scan 2.4s ease-in-out infinite',
        'fade-up': 'fade-up 0.35s ease-out both',
      },
    },
  },
  plugins: [],
}
