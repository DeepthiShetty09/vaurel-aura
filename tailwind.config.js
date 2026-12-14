/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: 'rgb(var(--bg-ivory-rgb) / <alpha-value>)',
          surface: 'rgb(var(--bg-surface-rgb) / <alpha-value>)',
          sand: 'rgb(var(--bg-blush-sand-rgb) / <alpha-value>)',
          backdrop: 'rgb(var(--bg-bottle-backdrop-rgb) / <alpha-value>)',
        },
        obsidian: {
          DEFAULT: 'rgb(var(--bg-obsidian-rgb) / <alpha-value>)',
          deep: '#0B0B0B',
          elevated: 'rgb(var(--bg-obsidian-elevated-rgb) / <alpha-value>)',
          cta: 'rgb(var(--cta-dark-rgb) / <alpha-value>)',
          'cta-hover': 'rgb(var(--cta-dark-hover-rgb) / <alpha-value>)',
        },
        gold: {
          DEFAULT: 'rgb(var(--accent-gold-rgb) / <alpha-value>)',
          hover: 'rgb(var(--accent-gold-hover-rgb) / <alpha-value>)',
          soft: 'rgb(var(--accent-gold-soft-rgb) / <alpha-value>)',
          star: 'rgb(var(--star-rating-gold-rgb) / <alpha-value>)',
          brand: '#C9A86A',
        },
        ink: {
          primary: 'rgb(var(--text-primary-rgb) / <alpha-value>)',
          secondary: 'rgb(var(--text-secondary-rgb) / <alpha-value>)',
          muted: 'rgb(var(--text-muted-rgb) / <alpha-value>)',
          'on-dark': 'rgb(var(--text-on-dark-rgb) / <alpha-value>)',
          'on-dark-muted': 'rgb(var(--text-on-dark-muted-rgb) / <alpha-value>)',
        },
        border: {
          light: 'rgb(var(--border-light-rgb) / <alpha-value>)',
          card: 'rgb(var(--border-card-rgb) / <alpha-value>)',
          dark: 'rgb(var(--border-dark-rgb) / <alpha-value>)',
        },
        semantic: {
          success: '#2E6F40',
          'success-bg': '#EDF7F0',
          warning: '#B4690E',
          'warning-bg': '#FEF6EC',
          error: '#B91C1C',
          'error-bg': '#FEF2F2',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      maxWidth: {
        container: '1280px',
        bleed: '1440px',
      },
      boxShadow: {
        'floating-bar': '0 12px 32px rgba(15, 15, 17, 0.08)',
        card: '0 2px 8px rgba(15, 15, 17, 0.03)',
        'card-hover': '0 12px 28px rgba(15, 15, 17, 0.09)',
      },
      transitionTimingFunction: {
        luxury: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      borderRadius: {
        card: '8px',
        floating: '12px',
        btn: '4px',
      },
    },
  },
  plugins: [],
};
