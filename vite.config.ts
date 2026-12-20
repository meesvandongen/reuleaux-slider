import { defineConfig } from 'vite-plus';

export default defineConfig({
  fmt: {
    ignorePatterns: ['**/dist/**', '**/coverage/**', '**/*.md', '**/CHANGELOG.md'],
    singleQuote: true,
    printWidth: 100,
    sortPackageJson: true,
  },
  lint: {
    ignorePatterns: ['**/dist/**', '**/coverage/**'],
    plugins: ['typescript', 'oxc', 'unicorn', 'import', 'react', 'jsx-a11y'],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: { 'vite-plus/prefer-vite-plus-imports': 'error' },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    overrides: [
      {
        files: ['**/test/**'],
        plugins: ['vitest'],
        rules: {
          'vitest/expect-expect': [
            'warn',
            { assertFunctionNames: ['expect', 'expectValue', 'expectPoint'] },
          ],
        },
      },
    ],
  },
  run: {
    cache: true,
  },
});
