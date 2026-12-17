import { Minus, Plus } from '@phosphor-icons/react'

interface QtyStepperProps {
  value: number
  min?: number
  max: number
  onChange: (next: number) => void
  label: string
}

export function QtyStepper({ value, min = 1, max, onChange, label }: QtyStepperProps) {
  const atMax = value >= max
  return (
    <div>
      <div
        role="group"
        aria-label={label}
        className="inline-flex h-10 items-stretch overflow-hidden rounded-full border-[1.5px] border-ink bg-card"
      >
        <button
          type="button"
          className="grid w-10 place-items-center hover:bg-sunk disabled:text-line-strong disabled:hover:bg-transparent"
          onClick={() => onChange(value - 1)}
          disabled={value <= min}
          aria-label="Decrease quantity"
        >
          <Minus size={16} weight="bold" aria-hidden />
        </button>
        <output className="num grid min-w-8 place-items-center text-sm font-semibold" aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          className="grid w-10 place-items-center hover:bg-sunk disabled:text-line-strong disabled:hover:bg-transparent"
          onClick={() => onChange(value + 1)}
          disabled={atMax}
          aria-label="Increase quantity"
        >
          <Plus size={16} weight="bold" aria-hidden />
        </button>
      </div>
      {atMax && max > 0 && (
        <p className="mt-1 text-xs text-ink-3">
          {max === 5 ? 'Max 5 per size' : `Only ${max} left in this size`}
        </p>
      )}
    </div>
  )
}
