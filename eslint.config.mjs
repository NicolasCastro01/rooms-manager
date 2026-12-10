import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const EXTERNAL_IMPORT_OUTSIDE = (allowed) => `^(?!\\.{1,2}/|@/(${allowed})(/|$)).*`;

const layerRestriction = (patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

const outsideRule = (allowed, message) => ({
  regex: EXTERNAL_IMPORT_OUTSIDE(allowed),
  message,
});

const OUTER_LAYERS = ['**/infrastructure/**', '**/app/**', '**/main/**'];

export default tseslint.config(
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'artifacts/**',
      'coverage/**',
      'next-env.d.ts',
      '.claude/**',
      '.github/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'error' },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': 'error',
      'no-warning-comments': [
        'error',
        { terms: ['todo', 'fixme', 'xxx', 'hack'], location: 'anywhere' },
      ],
      'no-else-return': 'error',
      'max-params': ['error', 3],
      'max-lines-per-function': ['warn', { max: 20, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: { globals: { process: 'readonly' } },
  },
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: layerRestriction([
      outsideRule('domain', 'domain só importa domain e arquivos relativos.'),
      {
        group: ['**/application/**', ...OUTER_LAYERS],
        message: 'domain não depende de outras camadas.',
      },
    ]),
  },
  {
    files: ['src/application/**/*.{ts,tsx}'],
    rules: layerRestriction([
      outsideRule('domain|application', 'application só importa domain.'),
      { group: OUTER_LAYERS, message: 'application não depende de camadas externas.' },
    ]),
  },
  {
    files: ['src/infrastructure/**/*.{ts,tsx}'],
    rules: layerRestriction([
      { group: ['**/app/**', '**/main/**'], message: 'infrastructure não importa app nem main.' },
    ]),
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: layerRestriction([
      {
        group: ['**/infrastructure/**', '@prisma/*'],
        message: 'app acessa infraestrutura só via main.',
      },
    ]),
  },
  {
    files: ['tests/**/*.ts'],
    rules: { 'max-lines-per-function': 'off' },
  },
);
