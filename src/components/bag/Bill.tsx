import { Sparkle } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { formatINR, formatINRDiscount } from '../../lib/money'
import type { Totals } from '../../lib/pricing'

interface BillProps {
  totals: Totals
  title?: string
  children?: ReactNode
  /** Extra rows above the totals, e.g. the item list on checkout. */
  before?: ReactNode
  className?: string
}

/**
 * The price breakdown, printed like a shop bill. Used on the bag, on checkout
 * and on the receipt, always fed from the same computeTotals() result.
 */
export function Bill({ totals: t, title = 'Bill details', children, before, className = '' }: BillProps) {
  return (
    <section className={`bill px-5 pt-5 ${className}`} aria-label={title}>
      <h2 className="label-mono flex items-center justify-between text-ink-2">
        <span>{title}</span>
        <span>
          {t.itemCount} {t.itemCount === 1 ? 'pair' : 'pairs'}
        </span>
      </h2>
      <hr className="dotted-rule my-3" />
      {before}
      <dl className="text-[0.9375rem]">
        <BillRow label="Total MRP" value={formatINR(t.totalMrp)} />
        <BillRow label="Discount on MRP" value={formatINRDiscount(t.mrpDiscount)} tone="go" />
        <BillRow
          label={t.couponCode ? `Coupon (${t.couponCode})` : 'Coupon'}
          value={t.couponDiscount ? formatINRDiscount(t.couponDiscount) : 'Not applied'}
          tone={t.couponDiscount ? 'go' : 'muted'}
        />
        <BillRow
          label="Delivery"
          value={
            t.deliveryFee === 0 ? (
              <>
                {t.itemCount > 0 && <s className="mr-1.5 text-ink-3">₹49</s>}
                <span className="font-semibold text-go">FREE</span>
              </>
            ) : (
              formatINR(t.deliveryFee)
            )
          }
        />
      </dl>
      <hr className="dotted-rule my-3" />
      <dl>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="font-bold">Amount payable</dt>
          <dd className="num text-xl font-semibold">{formatINR(t.payable)}</dd>
        </div>
      </dl>
      <p className="mt-0.5 text-right text-xs text-ink-3">Inclusive of all taxes</p>

      {t.savings > 0 && (
        <p className="mt-4 flex items-center gap-2 rounded-xs bg-go-soft px-3 py-2.5 text-sm font-semibold text-go">
          <Sparkle size={18} weight="fill" aria-hidden />
          You’re saving <span className="num">{formatINR(t.savings)}</span> on this order
        </p>
      )}
      {children}
    </section>
  )
}

function BillRow({ label, value, tone }: { label: string; value: ReactNode; tone?: 'go' | 'muted' }) {
  return (
    <div className="bill-row">
      <dt className="text-ink-2">{label}</dt>
      <dd className={`num text-right ${tone === 'go' ? 'text-go' : tone === 'muted' ? 'text-ink-3' : ''}`}>{value}</dd>
    </div>
  )
}
