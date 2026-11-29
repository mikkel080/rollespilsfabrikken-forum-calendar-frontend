import js from '@eslint/js';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'tools/**', 'vendor-src/**'],
  },
  {
    // Several untouched files carry airbnb-era disable comments; reporting them would only
    // invite formatting churn.
    linterOptions: {
      reportUnusedDisableDirectives: 'off',
    },
  },
  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      // Same relaxations as the old .eslintrc.js.
      'vue/multi-word-component-names': 'off',
      'vue/no-mutating-props': 'off',
      'vue/require-default-prop': 'off',
      // As in airbnb-base, which the old config extended: unused `catch (err)` is fine.
      'no-unused-vars': ['error', {
        vars: 'all', args: 'after-used', ignoreRestSiblings: true, caughtErrors: 'none',
      }],
      // Every component that emits must declare it (Vue 3 falls native-named listeners through otherwise).
      'vue/require-explicit-emits': 'error',
    },
  },
  {
    // Vendored third-party code: keep it as close to upstream as possible.
    files: ['src/components/vendor/**', 'src/plugins/dialog/**'],
    rules: {
      'no-useless-escape': 'off',
    },
  },
  {
    files: ['bumpVersion.js', 'vite.config.js', 'eslint.config.js'],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: { ...globals.node },
    },
  },
];
