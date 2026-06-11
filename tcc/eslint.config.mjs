import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import next from 'eslint-config-next';
import prettier from 'eslint-config-prettier';

const eslintConfig = defineConfig([
  globalIgnores([
    '.next/**',
    '.open-next/**',
    '.sst/**',
    'out/**',
    'build/**',
    'dist/**',
    'coverage/**',
    'node_modules/**',
    'next-env.d.ts',
    'src/components/features/visualisation/react-pivottable/**',
  ]),
  ...nextVitals,
  ...nextTs,
  ...next,
  {
    files: ['**/*.cjs', 'jest.config.js', '**/*.config.js', '**/*.config.cjs'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  prettier,
]);

export default eslintConfig;
