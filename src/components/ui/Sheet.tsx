import { X } from '@phosphor-icons/react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  /** Optional line under the title. */
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

/**
 * Bottom sheet on phones, centred panel on larger screens.
 * Built on the native <dialog>: showModal() gives us a focus trap, Esc to close,
 * an inert page behind it and focus returned to the trigger, without a library.
 */
export function Sheet({ open, onClose, title, subtitle, children, footer }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // Click on the backdrop (the dialog element itself, outside the panel) closes it.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[calc(100dvh-2rem-var(--footer-h))] flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 pt-5 pb-4">
          <div>
            <h2 id={titleId} className="text-lg leading-tight font-bold">
              {title}
            </h2>
            {subtitle && <div className="mt-1 text-sm text-ink-2">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mt-1 -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-sunk"
            aria-label="Close"
          >
            <X size={20} weight="bold" aria-hidden />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        {footer && <div className="border-t border-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </dialog>
  )
}
