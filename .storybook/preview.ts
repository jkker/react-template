import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import addonThemes, { withThemeByClassName } from '@storybook/addon-themes'
import { definePreview } from '@storybook/react-vite'
import addonMsw from 'msw-storybook-addon'

import '../src/index.css'

declare module 'storybook/internal/csf' {
  interface Parameters {
    /**
     * Determines how the component is displayed within the Storybook Canvas.
     *
     * - `'centered'`: Centers the component both horizontally and vertically in the Canvas.
     * - `'fullscreen'`: Allows the component to expand to the full width and height of the Canvas.
     * - `'padded'` (default): Adds extra padding around the component.
     *
     * @see https://storybook.js.org/docs/configure/story-layout
     */
    layout?: 'centered' | 'fullscreen' | 'padded'
  }
}

const preview = definePreview({
  // Mock requests per story via `beforeEach({ msw }) { msw.use(...) }`
  addons: [addonA11y(), addonDocs(), addonThemes(), addonMsw()],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      codePanel: true,
      toc: {
        headingSelector: 'h2, h3, h4',
      },
    },
  },
  tags: ['autodocs'],
  decorators: [
    withThemeByClassName({
      themes: {
        light: '',
        dark: 'dark',
      },
      defaultTheme: 'light',
    }),
  ],
})

export default preview
