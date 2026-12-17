import type { UkSize } from '../../data/types'
import { PRICE_BANDS, type CatalogQuery } from '../../lib/catalog'
import { Sheet } from '../ui/Sheet'

const SIZES: UkSize[] = [6, 7, 8, 9, 10, 11]

interface FilterSheetProps {
  open: boolean
  onClose: () => void
  query: CatalogQuery
  update: (patch: Partial<CatalogQuery>) => void
  resultCount: number
}

/** Size and price filters. They apply live, so the button just shows the result. */
export function FilterSheet({ open, onClose, query, update, resultCount }: FilterSheetProps) {
  const toggleSize = (s: UkSize) =>
    update({ sizes: query.sizes.includes(s) ? query.sizes.filter((x) => x !== s) : [...query.sizes, s] })

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filters"
      subtitle="Changes apply as you pick."
      footer={
        <div className="flex gap-3">
          <button
            type="button"
            className="btn btn-ghost flex-1"
            onClick={() => update({ sizes: [], price: null })}
            disabled={!query.sizes.length && !query.price}
          >
            Reset
          </button>
          <button type="button" className="btn btn-ink flex-[2]" onClick={onClose}>
            Show {resultCount} {resultCount === 1 ? 'pair' : 'pairs'}
          </button>
        </div>
      }
    >
      <fieldset>
        <legend className="text-sm font-semibold">Size in stock (UK)</legend>
        <p className="mt-1 text-sm text-ink-3">Pick more than one if you’re between sizes.</p>
        <div className="mt-3 grid grid-cols-6 gap-2">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              className="chip num !rounded-xs !px-0"
              aria-pressed={query.sizes.includes(s)}
              onClick={() => toggleSize(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-8">
        <legend className="text-sm font-semibold">Price</legend>
        <div className="mt-3 grid gap-2">
          {PRICE_BANDS.map((b) => (
            <label
              key={b.id}
              className="flex min-h-12 items-center gap-3 rounded-xs border-[1.5px] border-line-strong bg-card px-4 has-checked:border-ink has-focus-visible:outline-3 has-focus-visible:outline-ink"
            >
              <input
                type="radio"
                name="price-band"
                checked={query.price === b.id}
                onChange={() => update({ price: b.id })}
                className="h-4 w-4 accent-ink"
              />
              <span className="text-sm font-medium">{b.label}</span>
            </label>
          ))}
          <label className="flex min-h-12 items-center gap-3 rounded-xs border-[1.5px] border-line-strong bg-card px-4 has-checked:border-ink">
            <input
              type="radio"
              name="price-band"
              checked={!query.price}
              onChange={() => update({ price: null })}
              className="h-4 w-4 accent-ink"
            />
            <span className="text-sm font-medium">Any price</span>
          </label>
        </div>
      </fieldset>
    </Sheet>
  )
}
