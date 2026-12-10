import type { Config } from 'tailwindcss';

const semanticColor = (name: string): string => `rgb(var(--color-${name}) / <alpha-value>)`;

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: semanticColor('background'),
        foreground: semanticColor('foreground'),
        surface: semanticColor('surface'),
        'surface-muted': semanticColor('surface-muted'),
        border: semanticColor('border'),
        'muted-foreground': semanticColor('muted-foreground'),
        primary: semanticColor('primary'),
        'primary-foreground': semanticColor('primary-foreground'),
        danger: semanticColor('danger'),
        success: semanticColor('success'),
        warning: semanticColor('warning'),
        ring: semanticColor('ring'),
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
      minHeight: { touch: 'var(--touch-target)' },
      minWidth: { touch: 'var(--touch-target)' },
    },
  },
  plugins: [],
};

export default config;
