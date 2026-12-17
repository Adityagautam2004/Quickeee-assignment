import { Heart, Trash } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useId } from 'react'
import { PRODUCTS_BY_ID } from '../../data/products'
import type { UkSize } from '../../data/types'
import { formatINR } from '../../lib/money'
import { maxQtyFor, useBag, type BagLine } from '../../store/bag'
import { QtyStepper } from '../ui/QtyStepper'

interface BagLineItemProps {
  line: BagLine
  onRemove: (line: BagLine) => void
  onMoveToWishlist: (line: BagLine) => void
}

export function BagLineItem({ line, onRemove, onMoveToWishlist }: BagLineItemProps) {
  const p = PRODUCTS_BY_ID[line.productId]
  const setQty = useBag((s) => s.setQty)
  const changeSize = useBag((s) => s.changeSize)
  const sizeId = useId()
  if (!p) return null

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-line py-5 sm:grid-cols-[7.5rem_1fr] sm:gap-5"
    >
      <img
        src={p.images[0].src}
        alt={p.images[0].alt}
        className="aspect-[4/5] w-full rounded-xs bg-sunk object-cover"
        loading="lazy"
      />

      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="label-mono truncate text-ink-2">{p.brand}</p>
            <h3 className="display mt-1 text-[1.65rem]">{p.name}</h3>
            <p className="mt-0.5 text-sm text-ink-3">{p.colorway}</p>
          </div>
          <div className="text-right">
            <p className="num font-semibold">{formatINR(p.price * line.qty)}</p>
            {p.mrp > p.price && <s className="num text-sm text-ink-3">{formatINR(p.mrp * line.qty)}</s>}
            {line.qty > 1 && <p className="num text-xs text-ink-3">{formatINR(p.price)} each</p>}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-start gap-x-4 gap-y-3">
          <div>
            <label htmlFor={sizeId} className="sr-only">
              Size for {p.name}
            </label>
            <select
              id={sizeId}
              value={line.size}
              onChange={(e) => changeSize(line.id, Number(e.target.value) as UkSize)}
              className="field-input !min-h-10 !w-auto !rounded-full !border-ink !py-0 !pr-8 !pl-4 text-sm font-semibold"
            >
              {p.sizes.map(({ size, stock }) => (
                <option key={size} value={size} disabled={stock === 0 && size !== line.size}>
                  UK {size}
                  {stock === 0 ? ' · sold out' : stock <= 2 ? ` · ${stock} left` : ''}
                </option>
              ))}
            </select>
          </div>
          <QtyStepper
            label={`Quantity of ${p.name}`}
            value={line.qty}
            max={maxQtyFor(line.productId, line.size)}
            onChange={(q) => setQty(line.id, q)}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          <button
            type="button"
            onClick={() => onMoveToWishlist(line)}
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-ink"
          >
            <Heart size={16} weight="bold" aria-hidden /> Save for later
            <span className="sr-only">: {p.name}</span>
          </button>
          <button
            type="button"
            onClick={() => onRemove(line)}
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-stop"
          >
            <Trash size={16} weight="bold" aria-hidden /> Remove
            <span className="sr-only">: {p.name}, UK {line.size}</span>
          </button>
        </div>
      </div>
    </motion.li>
  )
}
