/**
 * Always visible at the bottom of every screen, as the brief asks.
 * Fixed rather than at the end of the page, so it shows even on long screens.
 */
export function MadeWithFooter() {
  return (
    <footer
      className="no-print fixed inset-x-0 bottom-0 z-40 flex items-center justify-center gap-3 border-t border-ink/10 bg-ink text-paper"
      style={{ height: 'var(--footer-h)' }}
    >
      <p className="text-[0.8125rem] font-medium">
        Made with <span aria-label="love" role="img">❤️</span> by Aditya Gautam
      </p>
    </footer>
  )
}
