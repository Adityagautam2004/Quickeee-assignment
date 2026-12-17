import type { ReactNode } from 'react'

/** A numbered checkout step. Quiet on purpose: checkout should feel calm. */
export function Section({ step, title, children, aside }: { step: number; title: string; children: ReactNode; aside?: ReactNode }) {
  const id = `step-${step}`
  return (
    <section aria-labelledby={id} className="border-t border-line pt-6 first:border-t-0 first:pt-0">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={id} className="flex items-baseline gap-3 text-lg font-bold">
          <span className="num text-sm font-medium text-ink-3">0{step}</span>
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  )
}
