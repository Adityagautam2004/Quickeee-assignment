import { discountPercent } from '../../data/products'
import { formatINR } from '../../lib/money'

interface PriceProps {
  price: number
  mrp: number
  size?: 'md' | 'lg'
  className?: string
}

/** Selling price, MRP struck through and the discount, in one line that wraps cleanly. */
export function Price({ price, mrp, size = 'md', className = '' }: PriceProps) {
  const off = discountPercent({ price, mrp })
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 gap-y-0.5 ${className}`}>
      <span className={`num font-semibold ${size === 'lg' ? 'text-lg' : 'text-base'}`}>
        <span className="sr-only">Price </span>
        {formatINR(price)}
      </span>
      {off > 0 && (
        <>
          <s className="num text-sm text-ink-3">
            <span className="sr-only">MRP </span>
            {formatINR(mrp)}
          </s>
          <span className="text-sm font-semibold text-go">{off}% off</span>
        </>
      )}
    </p>
  )
}
