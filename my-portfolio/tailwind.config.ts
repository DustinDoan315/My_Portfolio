import type { Config } from 'tailwindcss';

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        surface: token('surface'),
        'surface-2': token('surface-2'),
        fg: token('text'),
        muted: token('muted'),
        line: token('border'),
        accent: token('accent'),
        'accent-2': token('accent-2'),
        live: token('live'),
        'live-text': token('live-text'),
        review: token('review'),
      },
      fontFamily: {
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        display: [
          'clamp(2.6rem, 6.2vw, 4.75rem)',
          { lineHeight: '1.02', letterSpacing: '-0.04em', fontWeight: '700' },
        ],
      },
      maxWidth: {
        page: '68rem',
      },
    },
  },
  plugins: [],
};
export default config;
