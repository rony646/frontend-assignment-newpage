import js from '@eslint/js';
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const DATA_IMPORT_PATTERNS = [
  '@/lib/data',
  '@/lib/data/**',
  '@/data',
  '@/data/**',
  '**/lib/data',
  '**/lib/data/**',
  '**/data/*.json',
];

export default defineConfig(
  globalIgnores(['.next/**', 'docs/**', 'design/**', 'next-env.d.ts']),
  js.configs.recommended,
  tseslint.configs.recommended,
  nextCoreWebVitals,
  {
    rules: {
      'no-magic-numbers': 'off',
      '@typescript-eslint/no-magic-numbers': [
        'error',
        {
          ignore: [0, 1, -1],
          ignoreEnums: true,
          ignoreReadonlyClassProperties: true,
          enforceConst: true,
        },
      ],
    },
  },
  {
    files: ['components/ui/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: DATA_IMPORT_PATTERNS,
              message: 'components/ui is presentational: take data through props.',
            },
          ],
        },
      ],
    },
  },
  prettier,
);
