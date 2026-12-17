import { MotionConfig } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Outlet, ScrollRestoration, useLocation, useMatches } from 'react-router'
import { Toaster } from 'sonner'
import { MadeWithFooter } from './MadeWithFooter'
import { SiteHeader } from './SiteHeader'

interface RouteHandle {
  title?: string
  calm?: boolean
}

export function AppLayout() {
  const matches = useMatches()
  const handle = (matches[matches.length - 1]?.handle ?? {}) as RouteHandle
  const { pathname } = useLocation()
  const firstRender = useRef(true)

  useEffect(() => {
    document.title = handle.title ? `${handle.title} · Kicks Kirana` : 'Kicks Kirana'
  }, [handle.title])

  // On client-side navigation, move focus to the new page's heading so
  // screen reader users hear where they landed (and keyboard users start there).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const h1 = document.querySelector<HTMLElement>('main h1')
    if (h1) {
      h1.setAttribute('tabindex', '-1')
      h1.focus({ preventScroll: true })
    }
  }, [pathname])

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only z-50 bg-ink px-4 py-3 font-semibold text-paper focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <SiteHeader calm={!!handle.calm} />
      <main id="main" className="outline-none">
        <Outlet />
      </main>
      <MadeWithFooter />
      <Toaster
        position="bottom-center"
        offset={{ bottom: 'calc(var(--footer-h) + var(--sticky-bar-h, 0px) + 12px)' }}
        mobileOffset={{ bottom: 'calc(var(--footer-h) + var(--sticky-bar-h, 0px) + 12px)' }}
        toastOptions={{
          classNames: {
            toast: '!bg-ink !text-paper !border-0 !rounded-[4px] !font-sans !shadow-lg',
            description: '!text-paper/75',
            actionButton: '!bg-marigold !text-ink !font-semibold !rounded-[2px] !h-8 !px-3',
          },
        }}
      />
      <ScrollRestoration />
    </MotionConfig>
  )
}
