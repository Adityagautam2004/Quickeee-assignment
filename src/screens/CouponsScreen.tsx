import { ArrowLeft, CaretDown, Check, Copy, LockSimple, WarningCircle } from '@phosphor-icons/react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import type { Coupon } from '../data/types'
import { useToday } from '../hooks/useToday'
import { rankCoupons, validateCodeEntry } from '../lib/coupons'
import { formatDate } from '../lib/dates'
import { formatINR } from '../lib/money'
import { useBag, useTotals } from '../store/bag'

export function CouponsScreen() {
  const totals = useTotals()
  const applyCoupon = useBag((s) => s.applyCoupon)
  const removeCoupon = useBag((s) => s.removeCoupon)
  const navigate = useNavigate()
  const today = useToday()

  const ctx = useMemo(
    () => ({ subtotal: totals.subtotal, itemCount: totals.itemCount, today }),
    [totals.subtotal, totals.itemCount, today],
  )
  const ranked = useMemo(() => rankCoupons(ctx), [ctx])

  const apply = (coupon: Coupon, discount: number) => {
    applyCoupon(coupon.code)
    toast(`${coupon.code} applied`, { description: `You save ${formatINR(discount)} on this bag.` })
    navigate('/bag')
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-6">
      <Link to="/bag" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline">
        <ArrowLeft size={18} weight="bold" aria-hidden /> Back to bag
      </Link>
      <div className="mt-2 border-b-2 border-ink pb-5">
        <h1 className="display text-[clamp(3.25rem,10vw,6rem)] leading-[0.82]">Coupons</h1>
        <p className="mt-3 text-ink-2">
          One coupon per order. Savings below are worked out on your bag of{' '}
          <span className="num font-semibold text-ink">{formatINR(totals.subtotal)}</span>.
        </p>
      </div>

      <CodeEntry ctx={ctx} appliedCode={totals.couponCode} onApply={apply} />

      <section className="mt-10" aria-labelledby="avail-h">
        <h2 id="avail-h" className="label-mono text-ink-2">
          Available for this bag · {ranked.available.length}
        </h2>
        {ranked.available.length === 0 ? (
          <p className="mt-4 rounded-xs bg-sunk px-4 py-4 text-sm text-ink-2">
            {totals.itemCount === 0
              ? 'Your bag is empty, so nothing unlocks yet. Add a pair and come back.'
              : 'Nothing unlocks for this bag yet. Each coupon below tells you how close you are.'}
          </p>
        ) : (
          <ul className="mt-4 grid gap-4">
            {ranked.available.map(({ coupon, discount }) => (
              <li key={coupon.code}>
                <CouponTicket
                  coupon={coupon}
                  isBest={coupon.code === ranked.bestCode && ranked.available.length > 1}
                  isApplied={coupon.code === totals.couponCode}
                  saving={discount}
                  onApply={() => apply(coupon, discount)}
                  onRemove={removeCoupon}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      {ranked.unavailable.length > 0 && (
        <section className="mt-12" aria-labelledby="unavail-h">
          <h2 id="unavail-h" className="label-mono text-ink-2">
            Not yet · {ranked.unavailable.length}
          </h2>
          <ul className="mt-4 grid gap-4">
            {ranked.unavailable.map(({ coupon, reason }) => (
              <li key={coupon.code}>
                <CouponTicket coupon={coupon} reason={reason} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function CodeEntry({
  ctx,
  appliedCode,
  onApply,
}: {
  ctx: Parameters<typeof validateCodeEntry>[1]
  appliedCode: string | null
  onApply: (c: Coupon, discount: number) => void
}) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const res = validateCodeEntry(value, ctx, appliedCode)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setError(null)
    onApply(res.coupon, res.discount)
  }

  return (
    <form onSubmit={submit} className="mt-6" noValidate>
      <label htmlFor="code" className="field-label">
        Have a code?
      </label>
      <div className="flex gap-2">
        <input
          id="code"
          value={value}
          onChange={(e) => {
            setValue(e.target.value.toUpperCase())
            if (error) setError(null)
          }}
          className="field-input code uppercase placeholder:font-sans placeholder:normal-case"
          placeholder="e.g. FIRSTSTEP"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={20}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'code-err' : undefined}
        />
        <button type="submit" className="btn btn-ink shrink-0">
          Apply
        </button>
      </div>
      {error && (
        <p id="code-err" className="field-error" role="alert">
          <WarningCircle size={18} weight="fill" className="mt-px shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </form>
  )
}

interface CouponTicketProps {
  coupon: Coupon
  saving?: number
  isBest?: boolean
  isApplied?: boolean
  reason?: string
  onApply?: () => void
  onRemove?: () => void
}

function CouponTicket({ coupon: c, saving, isBest, isApplied, reason, onApply, onRemove }: CouponTicketProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const locked = !!reason
  const termsId = `terms-${c.code}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      toast('Couldn’t copy. Long-press the code to copy it instead.')
    }
  }

  return (
    <article
      className={`ticket ${locked ? 'opacity-75' : ''} ${isApplied ? 'outline-2 outline-go' : ''}`}
      aria-label={`${c.code}: ${c.title}`}
    >
      <div
        className={`ticket-stub flex flex-col items-center justify-center gap-1 px-2 py-4 text-center ${
          locked ? 'bg-sunk' : isBest ? 'bg-marigold' : 'bg-marigold-soft'
        }`}
      >
        <span className="display text-[2.1rem] leading-[0.85]">
          {c.kind === 'flat' ? formatINR(c.value) : `${c.value}%`}
        </span>
        <span className="label-mono">off</span>
      </div>

      <div className="min-w-0 px-4 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <p className="code rounded-xs border-[1.5px] border-dashed border-ink px-2 py-0.5 text-sm font-semibold tracking-wider">
            {c.code}
          </p>
          {isBest && (
            <span className="rotate-[-3deg] rounded-xs bg-ink px-2 py-0.5 text-xs font-bold text-marigold uppercase">
              Best for this bag
            </span>
          )}
          {isApplied && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-go">
              <Check size={14} weight="bold" aria-hidden /> Applied
            </span>
          )}
        </div>

        <h3 className="mt-2 font-bold">{c.title}</h3>
        <p className="text-sm text-ink-2">{c.description}</p>

        {locked ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
            <LockSimple size={16} weight="bold" aria-hidden /> {reason}
          </p>
        ) : (
          saving !== undefined && (
            <p className="mt-2 text-sm font-semibold text-go">
              Saves <span className="num">{formatINR(saving)}</span> on this bag
            </p>
          )
        )}

        <p className="mt-2 text-xs text-ink-3">
          {c.minOrder > 0 ? `Min. order ${formatINR(c.minOrder)}` : 'No minimum order'}
          {c.minItems ? ` · ${c.minItems}+ pairs` : ''} · Valid till {formatDate(c.expiresOn)}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          {!locked &&
            (isApplied ? (
              <button type="button" className="btn btn-ghost btn-sm" onClick={onRemove}>
                Remove
              </button>
            ) : (
              <button type="button" className="btn btn-ink btn-sm" onClick={onApply}>
                Apply
                <span className="sr-only"> {c.code}</span>
              </button>
            ))}
          <button type="button" onClick={copy} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold">
            {copied ? <Check size={16} weight="bold" aria-hidden /> : <Copy size={16} weight="bold" aria-hidden />}
            <span aria-live="polite">{copied ? 'Copied' : 'Copy code'}</span>
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={termsId}
            className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold"
          >
            Terms
            <CaretDown size={14} weight="bold" aria-hidden className={`transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <ul id={termsId} hidden={!open} className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-2">
          {c.terms.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </article>
  )
}
