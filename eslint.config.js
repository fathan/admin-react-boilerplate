import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Isinya aturan yang menangkap bug, bukan gaya penulisan.
// `npm run lint` gagal kalau ada error. Warning boleh lewat, tapi sebaiknya dikurangi.
export default tseslint.config(
  { ignores: ['dist', 'coverage'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended, jsxA11y.flatConfigs.recommended],
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    languageOptions: { globals: globals.browser },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      'no-console': ['warn', { allow: ['info', 'warn', 'error'] }],
      // Atom Chakra dihitung sebagai input di dalam <label>.
      'jsx-a11y/label-has-associated-control': ['error', { assert: 'either', controlComponents: ['Input'], depth: 3 }],
      // Dipakai saat user membuka dialog atau form balasan, jadi fokusnya memang diharapkan pindah.
      'jsx-a11y/no-autofocus': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-self-compare': 'error',
      'no-template-curly-in-string': 'error',
      'no-unreachable-loop': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true, argsIgnorePattern: '^_' }],
    },
  },
  {
    // Contoh kode ditulis sebagai string, jadi `${...}` di dalamnya disengaja.
    files: ['src/pages/cms/Documentation/**'],
    rules: { 'no-template-curly-in-string': 'off' },
  }
);
