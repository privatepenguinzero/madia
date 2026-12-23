// Lint: names used without an import, imports never used. `npm run lint`.
import globals from 'globals';
export default [
  { ignores: ['dist/', 'web/src/lang/', 'web/src/vendor/', 'node_modules/'] },
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: { ecmaVersion: 2025, sourceType: 'module', globals: { ...globals.browser, __PROD__: 'readonly', __BUILD_DATE__: 'readonly' } },
    rules: { 'no-undef': 'error', 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }] },
  },
  { files: ['scripts/**', 'test/**'], languageOptions: { globals: { ...globals.node } } },
  { files: ['web/sw.js'], languageOptions: { sourceType: 'script', globals: { ...globals.serviceworker } } },
];
