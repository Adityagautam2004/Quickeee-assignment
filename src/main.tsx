import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { router } from './router'
import { useBag } from './store/bag'
import { useCheckout } from './store/checkout'

// Keep the bag in sync if the shop is open in two tabs.
window.addEventListener('storage', (e) => {
  if (e.key === 'kk-bag') useBag.persist.rehydrate()
  if (e.key === 'kk-checkout') useCheckout.persist.rehydrate()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
