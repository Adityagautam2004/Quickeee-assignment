import { useEffect, useRef } from 'react'

/**
 * For mobile sticky action bars: measures the bar and exposes its height as
 * --sticky-bar-h on <html>, so the page can pad for it and toasts sit above it.
 */
export function useStickyBar<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    const ro = new ResizeObserver(() => {
      const visible = getComputedStyle(el).display !== 'none'
      root.style.setProperty('--sticky-bar-h', visible ? `${el.offsetHeight}px` : '0px')
    })
    ro.observe(el)
    return () => {
      ro.disconnect()
      root.style.removeProperty('--sticky-bar-h')
    }
  }, [])
  return ref
}
