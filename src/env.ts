import arkenv from '@arkenv/core'

/**
 * Validated client environment.
 *
 * @remarks
 *   `@arkenv/vite-plugin` validates this schema at config time and rewrites this module in the
 *   client graph, inlining `VITE_*` values. Import `env` instead of reading `import.meta.env`.
 */
export const env = arkenv({
  'VITE_API_URL?': 'string.url',
  'VITE_APP_NAME?': 'string',
  VITE_ENABLE_DEBUGGING: 'boolean = false',
  VITE_API_TIMEOUT: '1000 <= number.integer <= 60000 = 5000',
})
