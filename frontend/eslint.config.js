import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'coverage/'] },
  js.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    files: ['**/*.{js,jsx,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: globals.browser,
    },
  },
  { files: ['*.config.js', '*.cjs'], languageOptions: { globals: globals.node } },
  { files: ['*.cjs'], languageOptions: { sourceType: 'commonjs' } },
  { files: ['tests/**'], languageOptions: { globals: { ...globals.jest, ...globals.node } } },
];
