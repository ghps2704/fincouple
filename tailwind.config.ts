import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        income: {
          DEFAULT: '#10b981',
          dark: '#059669',
          muted: '#d1fae5',
        },
        expense: {
          DEFAULT: '#ef4444',
          dark: '#dc2626',
          muted: '#fee2e2',
        },
        savings: {
          DEFAULT: '#6366f1',
          dark: '#4f46e5',
          muted: '#e0e7ff',
        },
        surface: {
          DEFAULT: '#1e1e2e',
          light: '#ffffff',
          hover: '#2a2a3e',
          'hover-light': '#f1f5f9',
        },
        base: {
          DEFAULT: '#13131f',
          light: '#f8fafc',
        },
        border: {
          DEFAULT: '#2e2e42',
          light: '#e2e8f0',
        },
        muted: {
          DEFAULT: '#6b7280',
          light: '#94a3b8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
