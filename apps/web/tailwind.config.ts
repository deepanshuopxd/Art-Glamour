import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        cream: {
          DEFAULT: 'var(--bg-cream)',
          deep: 'var(--bg-cream-deep)',
        },
        surface: 'var(--surface-card)',
        resin: {
          orange: 'var(--accent-orange)',
          'orange-text': 'var(--accent-orange-text)',
          'orange-bright': 'var(--accent-orange-bright)',
          'orange-hover': 'var(--accent-orange-hover)',
          apricot: 'var(--accent-apricot)',
          gold: 'var(--accent-gold)',
          'gold-soft': 'var(--accent-gold-soft)',
        },
        ink: {
          primary: 'var(--ink-primary)',
          secondary: 'var(--ink-secondary)',
          muted: 'var(--ink-muted)',
        },
        border: {
          warm: 'var(--border-warm)',
        },
        status: {
          success: 'var(--status-success)',
          'success-bg': 'var(--status-success-bg)',
          warning: 'var(--status-warning)',
          'warning-bg': 'var(--status-warning-bg)',
          danger: 'var(--status-danger)',
          'danger-bg': 'var(--status-danger-bg)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      boxShadow: {
        warm: '0 12px 32px -12px var(--resin-shadow)',
        'warm-lg': '0 22px 48px -16px rgba(184, 83, 24, 0.22)',
        'resin-glow': '0 0 0 1px rgba(200, 155, 60, 0.28), 0 18px 36px -14px rgba(217, 107, 39, 0.22)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};

export default config;
