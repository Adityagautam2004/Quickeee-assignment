import { WarningCircle } from '@phosphor-icons/react'
import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  error?: string | null
  hint?: ReactNode
  /** Something to show inside the right edge of the input, like a card brand. */
  adornment?: ReactNode
}

/**
 * Label above, error below, wired up with aria-describedby so screen readers
 * read the error with the field. Errors only appear after the field is touched;
 * the parent decides when to pass one.
 */
export function Field({ label, error, hint, adornment, className = '', ...input }: FieldProps) {
  const id = useId()
  const errId = `${id}-err`
  const hintId = `${id}-hint`
  const describedBy = [error ? errId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`field-input ${adornment ? 'pr-16' : ''}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...input}
        />
        {adornment && (
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">{adornment}</div>
        )}
      </div>
      {error ? (
        <p id={errId} className="field-error">
          <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
