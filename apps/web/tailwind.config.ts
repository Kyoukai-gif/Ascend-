import type { Config } from 'tailwindcss';

/**
 * Design system ASCEND — palette et tokens définis dans la spec produit.
 * Les couleurs sont branchées sur des variables CSS (index.css) pour
 * supporter le thème sombre et le thème clair.
 */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--c-bg) / <alpha-value>)',
        'bg-secondary': 'rgb(var(--c-bg-secondary) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        border: 'rgb(var(--c-border) / <alpha-value>)',
        primary: 'rgb(var(--c-primary) / <alpha-value>)',
        blue: 'rgb(var(--c-blue) / <alpha-value>)',
        cyan: 'rgb(var(--c-cyan) / <alpha-value>)',
        success: 'rgb(var(--c-success) / <alpha-value>)',
        reward: 'rgb(var(--c-reward) / <alpha-value>)',
        'text-primary': 'rgb(var(--c-text-primary) / <alpha-value>)',
        'text-secondary': 'rgb(var(--c-text-secondary) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        btn: '12px',
      },
      boxShadow: {
        card: '0 1px 2px rgb(0 0 0 / 0.15), 0 4px 16px rgb(0 0 0 / 0.12)',
        glow: '0 0 24px rgb(var(--c-primary) / 0.25)',
      },
    },
  },
  plugins: [],
} satisfies Config;
