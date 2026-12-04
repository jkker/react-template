import arkenv from '@arkenv/core'
import arkenvPlugin from '@arkenv/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { devtools as tanstackDevtools } from '@tanstack/devtools-vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite-plus'
import { playwright } from 'vite-plus/test/browser-playwright'

// Server-only config values; client `VITE_*` vars live in src/env.ts
const env = arkenv({
  PORT: 'number.port = 5173',
  DEVTOOLS: 'boolean = false',
})

const CI = !!process.env.CI

export default defineConfig({
  plugins: [
    tanstackDevtools(),
    tanstackRouter({ target: 'react' }),
    tailwindcss(),
    react({ compiler: true }),
    arkenvPlugin(),
  ],
  devtools: { enabled: env.DEVTOOLS },
  server: { port: env.PORT },

  // ── Format (oxfmt) ────────────────────────────────────────────────
  fmt: {
    // Vendored agent skills and generated files stay byte-identical to upstream
    ignorePatterns: ['**/routeTree.gen.ts', '.agents', 'pnpm-lock.yaml'],
    semi: false,
    singleQuote: true,
    jsdoc: true,
    sortImports: { partitionByComment: true },
    sortTailwindcss: {
      functions: ['cn', 'cva'],
      stylesheet: 'src/index.css',
    },
  },

  // ── Lint (oxlint) ─────────────────────────────────────────────────
  lint: {
    plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'import', 'promise', 'react', 'jsx-a11y'],
    categories: { correctness: 'deny', suspicious: 'warn' },
    env: { builtin: true, browser: true },
    options: { typeAware: true, typeCheck: true, reportUnusedDisableDirectives: 'warn' },
    rules: {
      curly: ['warn', 'multi-line'],
      'arrow-body-style': 'warn',
      'no-var': 'deny',
      'prefer-const': 'error',
      eqeqeq: ['error', 'smart'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-shadow': 'off',
      'no-unused-vars': [
        'warn',
        {
          args: 'after-used',
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],

      'react/rules-of-hooks': 'deny',
      'react/only-export-components': ['warn', { allowConstantExport: true }],
      'react/react-in-jsx-scope': 'off',
      'react/self-closing-comp': 'warn',
      'react/jsx-no-useless-fragment': 'warn',
      'react/button-has-type': 'warn',
      'react/jsx-fragments': 'warn',
      'react/jsx-boolean-value': 'warn',
      'react/jsx-curly-brace-presence': [
        'warn',
        { props: 'never', children: 'never', propElementValues: 'always' },
      ],
      // React Compiler rules beyond the correctness category (native since Oxlint 1.79)
      'react/capitalized-calls': 'error',
      'react/exhaustive-effect-dependencies': 'error',
      'react/hooks': 'error',
      'react/incompatible-library': 'off',
      'react/invariant': 'error',
      'react/memo-dependencies': 'error',
      'react/no-deriving-state-in-effects': 'error',
      'react/syntax': 'error',
      'react/unsupported-syntax': 'error',

      'import/export': 'deny',
      'import/no-duplicates': 'warn',
      'import/no-cycle': 'deny',
      'import/no-named-default': 'warn',
      'import/namespace': 'off',
      'import/default': 'off',
      'import/no-named-as-default-member': 'off',
      'import/no-named-as-default': 'off',
      'import/no-unassigned-import': 'off',

      'typescript/no-inferrable-types': 'warn',
      'typescript/no-import-type-side-effects': 'error',
      'typescript/array-type': ['warn', { default: 'array-simple' }],
      'typescript/no-empty-object-type': ['error', { allowInterfaces: 'with-single-extends' }],
      'typescript/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports', disallowTypeAnnotations: false },
      ],
      'typescript/no-confusing-non-null-assertion': 'error',
      'typescript/no-extraneous-class': 'error',
      'typescript/no-explicit-any': 'deny',
      'typescript/no-unsafe-argument': 'deny',
      'typescript/no-unsafe-assignment': 'deny',
      'typescript/no-unsafe-call': 'deny',
      'typescript/no-unsafe-member-access': 'deny',
      'typescript/no-unsafe-return': 'deny',
      'typescript/no-unsafe-type-assertion': 'off',
      'typescript/prefer-function-type': 'error',
      'typescript/prefer-nullish-coalescing': 'error',
      'typescript/switch-exhaustiveness-check': 'error',
      'typescript/only-throw-error': 'error',
      'typescript/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
      'typescript/no-deprecated': 'warn',
      // Flags exhaustive switches; return types + switch-exhaustiveness-check already cover it
      'typescript/consistent-return': 'off',

      'unicorn/no-array-for-each': 'warn',
      'unicorn/prefer-array-find': 'warn',
      'unicorn/prefer-node-protocol': 'error',
      'unicorn/require-post-message-target-origin': 'off',

      'promise/param-names': 'deny',
    },
    settings: {
      react: { linkComponents: ['Link'], version: '19.3' },
      vitest: { typecheck: true },
    },
    overrides: [
      {
        files: ['**/*.{test,spec}.*', '**/tests/**/*.*'],
        plugins: ['vitest'],
        rules: {
          'unicorn/consistent-function-scoping': 'off',
          'typescript/no-explicit-any': 'off',
          'typescript/no-unsafe-argument': 'off',
          'typescript/no-unsafe-assignment': 'off',
          'typescript/no-unsafe-call': 'off',
          'typescript/no-unsafe-member-access': 'off',
          'typescript/no-unsafe-return': 'off',
          'react/rules-of-hooks': 'off',
        },
      },
      {
        files: ['**/components/ui/**/*.{ts,tsx}', '**/hooks/**/*.{ts,tsx}', '**/lib/**/*.{ts,tsx}'],
        rules: { 'react/only-export-components': 'off' },
      },
      {
        // Vendored shadcn/ui: keep upstream code verbatim so `shadcn add --overwrite` stays clean.
        // a11y patterns here (role=group, tabIndex on <pre>, …) are upstream's deliberate choices.
        files: [
          '**/components/ui/**/*.{ts,tsx}',
          'src/hooks/use-highlighted-code.ts',
          'src/lib/highlighter.tsx',
        ],
        rules: {
          eqeqeq: 'off',
          'typescript/restrict-template-expressions': 'off',
          'jsx-a11y/prefer-tag-over-role': 'off',
          'jsx-a11y/click-events-have-key-events': 'off',
          'jsx-a11y/label-has-associated-control': 'off',
          'jsx-a11y/no-noninteractive-element-interactions': 'off',
          'jsx-a11y/no-noninteractive-tabindex': 'off',
          'react/no-unstable-nested-components': 'off',
          'promise/always-return': 'off',
          'typescript/prefer-nullish-coalescing': 'off',
          'typescript/no-import-type-side-effects': 'off',
          'typescript/no-unsafe-argument': 'off',
          'typescript/no-unsafe-assignment': 'off',
          'typescript/no-unsafe-member-access': 'off',
          'react/set-state-in-effect': 'off',
          'react/button-has-type': 'off',
          'no-underscore-dangle': 'off',
        },
      },
      {
        files: ['**/*.stories.*', '.storybook/**'],
        rules: { 'react/rules-of-hooks': 'off' },
      },
    ],
    ignorePatterns: ['public', '.agents', '**/routeTree.gen.ts'],
  },

  // ── Staged (pre-commit) ───────────────────────────────────────────
  // `--no-error-on-unmatched-pattern`: commits touching only ignored paths (e.g. .agents) must not fail
  staged: {
    '*.{js,ts,jsx,tsx}': 'vp check --fix --no-error-on-unmatched-pattern',
    '*.{json,md,css,html,yml,yaml}': 'vp fmt --no-error-on-unmatched-pattern',
  },

  // ── Test (vitest) ─────────────────────────────────────────────────
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['**/*.test.ts'],
          environment: 'node',
        },
      },
      {
        extends: true,
        test: {
          name: 'browser',
          include: ['./**/*.test.tsx', './**/*.test.browser.{ts,tsx}'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
            trace: 'on-first-retry',
          },
        },
        optimizeDeps: { include: ['react-dom/client'] },
      },
    ],
    silent: 'passed-only',
    reporters: CI ? ['default', 'junit'] : [],
    outputFile: { junit: 'junit-test-report.xml' },
    coverage: {
      reportsDirectory: './coverage',
      exclude: ['src/components/ui/*', 'routeTree.gen.ts'],
      reporter: CI ? ['text', 'cobertura', 'lcov'] : ['html', 'text'],
    },
  },
})
