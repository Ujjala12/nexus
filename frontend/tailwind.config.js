/** @type {import('tailwindcss').Config} */
export default {
  // Use class-based dark mode so the theme toggle adds/removes "dark" on <html>
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      // Semantic colors backed by CSS variables (defined in src/index.css)
      // so dark mode and light mode stay consistent everywhere.
      colors: {
        canvas: 'rgb(var(--color-canvas) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        elevated: 'rgb(var(--color-elevated) / <alpha-value>)',
        line: 'rgb(var(--color-line) / <alpha-value>)',
        content: {
          DEFAULT: 'rgb(var(--color-text) / <alpha-value>)',
          muted: 'rgb(var(--color-text-muted) / <alpha-value>)',
          subtle: 'rgb(var(--color-text-subtle) / <alpha-value>)',
        },
        // One consistent status color system across the whole app
        healthy: {
          DEFAULT: '#10b981', // emerald-500
          soft: 'rgb(var(--color-healthy-soft) / <alpha-value>)',
        },
        warning: {
          DEFAULT: '#f59e0b', // amber-500
          soft: 'rgb(var(--color-warning-soft) / <alpha-value>)',
        },
        critical: {
          DEFAULT: '#ef4444', // red-500
          soft: 'rgb(var(--color-critical-soft) / <alpha-value>)',
        },
        info: {
          DEFAULT: '#3b82f6', // blue-500
          soft: 'rgb(var(--color-info-soft) / <alpha-value>)',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.1)',
        glow: '0 0 0 1px rgba(59, 130, 246, 0.25), 0 8px 24px -8px rgba(59, 130, 246, 0.25)',
      },
      animation: {
        'pulse-soft': 'pulse-soft 2.2s ease-in-out infinite',
        'fade-in': 'fade-in 0.25s ease-out',
        'slide-up': 'slide-up 0.25s ease-out',
        'value-flash': 'value-flash 0.6s ease-out',
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'value-flash': {
          '0%': { opacity: '0.65' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
