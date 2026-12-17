import { useEffect, useRef } from 'react'
import { formatINR } from '../../lib/money'

/**
 * Blocks the page while the mock gateway works. It can't be dismissed:
 * Esc is swallowed, so nobody "cancels" a payment that's mid-flight.
 */
export function ProcessingDialog({ open, amount, line }: { open: boolean; amount: number; line: string }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="sheet !mb-auto"
      aria-labelledby="processing-title"
      aria-describedby="processing-desc"
      onCancel={(e) => e.preventDefault()}
    >
      <div className="px-6 py-8 text-center" role="status" aria-live="assertive">
        <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-sunk border-t-ink motion-reduce:animate-none" aria-hidden />
        <h2 id="processing-title" className="mt-5 text-xl font-bold">
          Confirming <span className="num">{formatINR(amount)}</span>
        </h2>
        <p id="processing-desc" className="mt-2 text-ink-2">
          {line}
        </p>
        <p className="mt-4 text-sm text-ink-3">Please don’t refresh or go back. This takes a few seconds.</p>
      </div>
    </dialog>
  )
}
