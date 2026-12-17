import { Truck } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { formatINR } from '../../lib/money'
import { FREE_DELIVERY_THRESHOLD, type Totals } from '../../lib/pricing'

export function FreeDeliveryMeter({ totals }: { totals: Totals }) {
  const unlocked = totals.freeDeliveryShortfall === 0
  const pct = Math.min(100, (totals.subtotal / FREE_DELIVERY_THRESHOLD) * 100)

  return (
    <div className="rounded-xs border-[1.5px] border-ink bg-card px-4 py-3">
      <p className="flex items-center gap-2 text-sm font-semibold" aria-live="polite">
        <Truck size={20} weight="bold" aria-hidden />
        {unlocked ? (
          <span>Free delivery unlocked.</span>
        ) : (
          <span>
            Add <span className="num">{formatINR(totals.freeDeliveryShortfall)}</span> more for free delivery
          </span>
        )}
      </p>
      <div
        className="mt-2.5 h-2 overflow-hidden rounded-full bg-sunk"
        role="progressbar"
        aria-label="Progress to free delivery"
        aria-valuemin={0}
        aria-valuemax={FREE_DELIVERY_THRESHOLD}
        aria-valuenow={Math.min(totals.subtotal, FREE_DELIVERY_THRESHOLD)}
        aria-valuetext={unlocked ? 'Free delivery unlocked' : `${formatINR(totals.freeDeliveryShortfall)} to go`}
      >
        <motion.div
          className={`h-full rounded-full ${unlocked ? 'bg-go' : 'bg-marigold'}`}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 160, damping: 24 }}
        />
      </div>
    </div>
  )
}
