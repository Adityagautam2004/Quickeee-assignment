import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { stockFor } from '../../data/products'
import type { Product, UkSize } from '../../data/types'
import { formatINR } from '../../lib/money'
import { lineIdFor, maxQtyFor, useBag } from '../../store/bag'
import { Price } from '../ui/Price'
import { Sheet } from '../ui/Sheet'

interface SizeSheetProps {
  product: Product | null
  onClose: () => void
}

export function SizeSheet({ product: requested, onClose }: SizeSheetProps) {
  // Keep showing the last pair while the sheet animates closed.
  const [product, setProduct] = useState<Product | null>(requested)
  const [size, setSize] = useState<UkSize | null>(null)
  const [tried, setTried] = useState(false)
  const [lastRequested, setLastRequested] = useState<Product | null>(requested)
  const add = useBag((s) => s.add)
  const lines = useBag((s) => s.lines)
  const navigate = useNavigate()
  const groupId = useId()

  // Each time the sheet opens, start with a fresh choice. Adjusting state
  // while rendering (instead of in an effect) avoids a flash of the old size.
  if (requested !== lastRequested) {
    setLastRequested(requested)
    if (requested) {
      setProduct(requested)
      setSize(null)
      setTried(false)
    }
  }

  if (!product) return null

  const inBag = size ? lines.find((l) => l.id === lineIdFor(product.id, size))?.qty ?? 0 : 0
  const atCap = size ? inBag >= maxQtyFor(product.id, size) : false
  const left = size ? stockFor(product, size) : 0

  const submit = () => {
    if (!size) {
      setTried(true)
      return
    }
    if (atCap) return
    add(product.id, size)
    onClose()
    toast(`${product.name}, UK ${size}, is in your bag`, {
      description: `${formatINR(product.price)} · ${product.brand}`,
      action: { label: 'View bag', onClick: () => navigate('/bag') },
    })
  }

  return (
    <Sheet
      open={!!requested}
      onClose={onClose}
      title="Pick your size"
      subtitle={<>{product.brand} · {product.name}</>}
      footer={
        <button type="button" className="btn btn-ink w-full" onClick={submit} disabled={atCap}>
          {atCap
            ? `You have all we can sell in UK ${size}`
            : size
              ? `Add UK ${size} to bag · ${formatINR(product.price)}`
              : 'Add to bag'}
        </button>
      }
    >
      <div className="flex items-center gap-4">
        <img src={product.images[0].src} alt="" className="h-20 w-16 shrink-0 rounded-xs bg-sunk object-cover" />
        <div>
          <p className="label-mono text-ink-2">{product.colorway}</p>
          <Price price={product.price} mrp={product.mrp} className="mt-1" />
        </div>
      </div>

      <fieldset className="mt-6" aria-describedby={tried && !size ? `${groupId}-err` : undefined}>
        <legend className="flex w-full items-baseline justify-between text-sm font-semibold">
          <span>UK size</span>
          {product.note && <span className="font-normal text-ink-3">{product.note}</span>}
        </legend>
        <div className="mt-3 grid grid-cols-3 gap-2 xs:grid-cols-6">
          {product.sizes.map(({ size: s, stock }) => {
            const out = stock === 0
            return (
              <label
                key={s}
                className={`chip !rounded-xs !px-0 ${out ? 'cursor-not-allowed text-ink-3 line-through opacity-60' : ''}`}
              >
                <input
                  type="radio"
                  name={`${groupId}-size`}
                  value={s}
                  checked={size === s}
                  disabled={out}
                  onChange={() => setSize(s)}
                  className="sr-only"
                />
                <span className="num">{s}</span>
                {out && <span className="sr-only">, sold out</span>}
              </label>
            )
          })}
        </div>
        {tried && !size ? (
          <p id={`${groupId}-err`} className="field-error" role="alert">
            Pick a size first. Not sure? Most people take their usual UK size.
          </p>
        ) : (
          <p className="mt-3 min-h-5 text-sm text-ink-3" aria-live="polite">
            {size && left <= 3 ? `Only ${left} left in UK ${size}.` : size && inBag ? `${inBag} already in your bag.` : ' '}
          </p>
        )}
      </fieldset>
    </Sheet>
  )
}
