# From CLI session to Vitest browser test

This project has no Playwright Test runner. Tests run in Vitest browser mode (`vp test`, Chromium via `vite-plus/test/browser-playwright`) and render components with `vitest-browser-react`. Use `playwright-cli` to explore the running app (`vp dev`), then port what you learned into a `*.test.tsx` next to the component.

## 1. Explore and collect locators

Every action prints the equivalent Playwright code. Its `getByRole`/`getByLabel`/`getByText` calls map almost 1:1 onto Vitest browser locators.

```bash
vpx playwright-cli open http://localhost:5173/
vpx playwright-cli snapshot
vpx playwright-cli fill e3 "user@example.com"
# Ran Playwright code:
# await page.getByRole('textbox', { name: 'Email' }).fill('user@example.com');
vpx playwright-cli click e7
# await page.getByRole('button', { name: 'Submit' }).click();

# stable locator for an assertion target
vpx playwright-cli --raw generate-locator e9
# expected values
vpx playwright-cli --raw eval "el => el.textContent" e9
vpx playwright-cli --raw eval "el => el.value" e3
```

## 2. Write the test

```tsx
import { expect, test } from 'vite-plus/test'
import { render } from 'vitest-browser-react'

import { SignupForm } from './signup-form'

test('submits a valid email', async () => {
  const screen = await render(<SignupForm />)

  await screen.getByRole('textbox', { name: 'Email' }).fill('user@example.com')
  await screen.getByRole('button', { name: 'Submit' }).click()

  await expect.element(screen.getByRole('status')).toHaveTextContent('Thanks!')
})
```

Mapping from generated Playwright code:

| playwright-cli output | Vitest browser test |
|---|---|
| `page.getByRole(...)` | `screen.getByRole(...)` (or `page` from `vite-plus/test/browser`) |
| `.fill()` / `.click()` / `.hover()` | same on the locator, `await` them |
| `page.keyboard.press('Enter')` | `userEvent.keyboard('{Enter}')` from `vite-plus/test/browser` |
| `await expect(loc).toBeVisible()` | `await expect.element(loc).toBeVisible()` |
| `toHaveText('x')` | `toHaveTextContent('x')` (whole-text match; strings only) |
| `toHaveValue` / `toBeChecked` | same, via `expect.element` |

Rules:

- Prefer role/label locators; `data-testid` is banned in this project.
- Use `expect.element(...)` for anything async (it retries); plain `expect` only for synchronous values.
- Use `toMatchInlineSnapshot()` for snapshots.
- Route/page-level flows: render with a memory-history TanStack router (see `src/components/layout/app-header.test.tsx`).

## 3. Run and heal

```bash
vp test src/components/signup-form.test.tsx
```

On failure, read the DOM dump in the Vitest output first, then re-explore with `vpx playwright-cli snapshot` / `console` / `requests` against `vp dev` and copy the corrected locator back. Never fix flakiness with sleeps.
