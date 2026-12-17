import { CaretRight, SealPercent, X } from '@phosphor-icons/react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { COUPONS_BY_CODE } from '../../data/coupons'
import { useToday } from '../../hooks/useToday'
import { rankCoupons } from '../../lib/coupons'
import { formatINR } from '../../lib/money'
import type { Totals } from '../../lib/pricing'
import { useBag } from '../../store/bag'

/** On the bag: either the applied coupon (with remove) or a link to browse coupons. */
export function CouponRow({ totals }: { totals: Totals }) {
  const removeCoupon = useBag((s) => s.removeCoupon)
  const today = useToday()
  const ranked = useMemo(
    () => rankCoupons({ subtotal: totals.subtotal, itemCount: totals.itemCount, today }),
    [totals.subtotal, totals.itemCount, today],
  )

  if (totals.couponCode) {
    const c = COUPONS_BY_CODE[totals.couponCode]
    return (
      <div className="ticket !grid-cols-[4.5rem_1fr] [--stub:4.5rem]">
        <div className="ticket-stub grid place-items-center bg-marigold">
          <SealPercent size={30} weight="fill" aria-hidden />
        </div>
        <div className="flex items-center justify-between gap-3 py-3 pr-2 pl-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              <span className="code">{c.code}</span> applied
            </p>
            <p className="text-sm text-go">
              You save <span className="num font-semibold">{formatINR(totals.couponDiscount)}</span>
            </p>
            <Link to="/bag/coupons" className="link mt-1 inline-block text-xs">
              Change coupon
            </Link>
          </div>
          <button
            type="button"
            onClick={removeCoupon}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-sunk"
            aria-label={`Remove coupon ${c.code}`}
          >
            <X size={18} weight="bold" aria-hidden />
          </button>
        </div>
      </div>
    )
  }

  const best = ranked.available[0]
  return (
    <Link
      to="/bag/coupons"
      className="group flex items-center gap-3 rounded-xs border-[1.5px] border-dashed border-ink bg-card px-4 py-3 hover:bg-marigold-soft"
    >
      <SealPercent size={26} weight="bold" aria-hidden className="shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">Apply a coupon</span>
        <span className="block text-sm text-ink-2">
          {best
            ? `${ranked.available.length} available · best saves ${formatINR(best.discount)}`
            : 'See what unlocks as your bag grows'}
        </span>
      </span>
      <CaretRight size={20} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}
