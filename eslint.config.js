import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['**/dist/', '**/coverage/', 'apps/api/data/']),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    rules: {
      // Omitting a property with rest syntax is intentional.
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
    },
  },
  {
    files: ['apps/web/**/*.{ts,tsx}', 'apps/mobile/**/*.{ts,tsx}', 'packages/client/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended],
  },
);
