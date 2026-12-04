import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '#/stores/theme'
import { Toaster } from '#/components/ui/toast'
import { TooltipProvider } from '#/components/ui/tooltip'
import { ReactI18nextProvider } from '#/lib/i18next'
import { TanStackQueryProvider } from '#/lib/tanstack-query'
import { TanstackRouterProvider } from '#/lib/tanstack-router'

import './index.css'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element not found')

createRoot(rootElement).render(
  <StrictMode>
    <ReactI18nextProvider>
      <TanStackQueryProvider>
        <TooltipProvider>
          <Toaster>
            <TanstackRouterProvider />
          </Toaster>
        </TooltipProvider>
      </TanStackQueryProvider>
    </ReactI18nextProvider>
  </StrictMode>,
)
