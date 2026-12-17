import { ArrowClockwise, MagnifyingGlass, SlidersHorizontal, X } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { ProductCard, ProductCardSkeleton } from '../components/product/ProductCard'
import { SizeSheet } from '../components/product/SizeSheet'
import { FilterSheet } from '../components/product/FilterSheet'
import { ShopSeal } from '../components/brand/ShopSeal'
import { Photo } from '../components/ui/Photo'
import { PHOTOS } from '../data/photos'
import { CATEGORY_LABELS } from '../data/products'
import type { Category, Product } from '../data/types'
import { useCatalog } from '../hooks/useCatalog'
import { useCatalogQuery } from '../hooks/useCatalogQuery'
import { PRICE_BANDS, SORT_LABELS, queryCatalog, type SortKey } from '../lib/catalog'
import { useBag } from '../store/bag'

export function ListingScreen() {
  const catalog = useCatalog()
  const { query, update, clearAll, activeFilterCount } = useCatalogQuery()
  const wishlist = useBag((s) => s.wishlist)
  const [sheetProduct, setSheetProduct] = useState<Product | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const results = useMemo(
    () => (catalog.status === 'ready' ? queryCatalog(catalog.products, query, wishlist) : []),
    [catalog, query, wishlist],
  )

  const isDefaultView = activeFilterCount === 0 && query.sort === 'featured'
  const sheetFilterCount = query.sizes.length + (query.price ? 1 : 0)

  return (
    <>
      <Masthead total={catalog.status === 'ready' ? catalog.products.length : null} />

      <div className="sticky top-[var(--header-h)] z-20 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-2 py-3">
            <SearchBox value={query.q} onChange={(q) => update({ q })} />
            <label className="sr-only" htmlFor="sort">
              Sort by
            </label>
            <select
              id="sort"
              value={query.sort}
              onChange={(e) => update({ sort: e.target.value as SortKey })}
              className="field-input !min-h-11 !w-auto max-w-[11rem] shrink-0 !py-0 text-sm font-semibold sm:max-w-none"
            >
              {Object.entries(SORT_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-ghost btn-sm relative !min-h-11 shrink-0 !px-3 sm:!px-4"
              onClick={() => setFiltersOpen(true)}
              aria-label={`Filters${sheetFilterCount ? `, ${sheetFilterCount} applied` : ''}`}
            >
              <SlidersHorizontal size={18} weight="bold" aria-hidden />
              <span className="hidden sm:inline">Filters</span>
              {sheetFilterCount > 0 && (
                <span className="num absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-marigold px-1 text-[0.7rem] text-ink">
                  {sheetFilterCount}
                </span>
              )}
            </button>
          </div>

          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0" role="group" aria-label="Category">
            <button
              type="button"
              className="chip"
              aria-pressed={!query.category && !query.savedOnly}
              onClick={() => update({ category: null, savedOnly: false })}
            >
              All pairs
            </button>
            {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
              <button
                key={c}
                type="button"
                className="chip"
                aria-pressed={query.category === c}
                onClick={() => update({ category: query.category === c ? null : c })}
              >
                {CATEGORY_LABELS[c]}
              </button>
            ))}
            <span className="mx-1 w-px shrink-0 self-stretch bg-line" aria-hidden />
            <button
              type="button"
              className="chip"
              aria-pressed={query.savedOnly}
              onClick={() => update({ savedOnly: !query.savedOnly })}
            >
              Saved{wishlist.length ? ` (${wishlist.length})` : ''}
            </button>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-[90rem] px-4 pt-6 pb-16 sm:px-6 lg:px-10" aria-labelledby="results-heading">
        <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 id="results-heading" className="text-sm font-semibold" aria-live="polite">
            {catalog.status === 'ready'
              ? `${results.length} ${results.length === 1 ? 'pair' : 'pairs'}${activeFilterCount ? ' match' : ' on the shelf'}`
              : catalog.status === 'loading'
                ? 'Stocking the shelf…'
                : 'Shelf unavailable'}
          </h2>
          <ActiveFilters query={query} update={update} />
          {activeFilterCount > 0 && (
            <button type="button" className="link text-sm" onClick={clearAll}>
              Clear all
            </button>
          )}
        </div>

        {catalog.status === 'loading' && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6" aria-busy="true">
            {Array.from({ length: 8 }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {catalog.status === 'error' && (
          <div className="mx-auto max-w-md py-16 text-center" role="alert">
            <Photo photo={PHOTOS.shutter} sizes="18rem" className="mx-auto w-72 rotate-[-2deg]" />
            <h3 className="display mt-8 text-4xl">The shutter’s stuck</h3>
            <p className="mt-3 text-ink-2">
              {catalog.message} It’s probably the network. Your bag is safe, so give it another go.
            </p>
            <button type="button" className="btn btn-ink mt-6" onClick={catalog.retry}>
              <ArrowClockwise size={18} weight="bold" aria-hidden /> Try again
            </button>
          </div>
        )}

        {catalog.status === 'ready' && results.length === 0 && (
          <EmptyResults savedOnly={query.savedOnly} onClear={clearAll} />
        )}

        {catalog.status === 'ready' && results.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {results.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                index={i}
                feature={isDefaultView && i === 0}
                onAdd={setSheetProduct}
              />
            ))}
          </div>
        )}
      </section>

      <SizeSheet product={sheetProduct} onClose={() => setSheetProduct(null)} />
      <FilterSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        query={query}
        update={update}
        resultCount={results.length}
      />
    </>
  )
}

function Masthead({ total }: { total: number | null }) {
  return (
    <section className="border-b-2 border-ink">
      <div className="mx-auto grid max-w-[90rem] gap-x-10 gap-y-8 px-4 pt-8 pb-8 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] md:items-end lg:grid-cols-[minmax(0,1fr)_minmax(0,0.62fr)] lg:px-10 lg:pt-12 lg:pb-10">
        <div>
          <h1 className="display text-[clamp(4.25rem,15vw,11.5rem)] leading-[0.8]">
            The shelf
          </h1>
          <p className="mt-5 max-w-[34rem] text-lg leading-snug text-ink-2">
            Pairs from independent Indian labels, priced like your neighbourhood kirana. No hype, no
            raffles, no queues.
          </p>
          <MastheadFacts total={total} />
        </div>
        <div className="relative">
          <Photo
            photo={PHOTOS.hero}
            priority
            sizes="(min-width: 64rem) 34vw, (min-width: 48rem) 42vw, 100vw"
            frameClassName="aspect-[2/1] sm:aspect-[16/9] md:aspect-[4/5] lg:aspect-square"
          />
          <ShopSeal className="absolute -top-6 right-3 w-20 rotate-[10deg] drop-shadow-[3px_3px_0_var(--color-ink)] sm:w-28 md:-left-12 md:top-auto md:right-auto md:bottom-14 lg:w-32" />
        </div>
      </div>
      <Ticker />
    </section>
  )
}

function MastheadFacts({ total }: { total: number | null }) {
  return (
    <dl className="mt-8 grid max-w-[26rem] grid-cols-3 gap-px overflow-hidden rounded-xs border-[1.5px] border-ink bg-ink text-center">
      <ShelfFact term="On the shelf" value={total === null ? '—' : String(total)} unit="pairs" />
      <ShelfFact term="Free delivery" value="₹999" unit="& above" />
      <ShelfFact term="Cash on delivery" value="₹5k" unit="& under" />
    </dl>
  )
}

function ShelfFact({ term, value, unit }: { term: string; value: string; unit: string }) {
  return (
    <div className="flex flex-col-reverse bg-paper px-2 py-3">
      <dt className="label-mono mt-1 text-ink-2">{term}</dt>
      <dd>
        <span className="display block text-[2rem]">{value}</span>
        <span className="text-xs text-ink-3">{unit}</span>
      </dd>
    </div>
  )
}

const TICKER = [
  'FIRSTSTEP takes ₹200 off your first pair',
  'Free delivery on bags of ₹999 and above',
  'Two pairs? PAIRUP20 takes 20% off',
  'Cash on delivery for bags under ₹5,000',
  'Every pair checked by hand before it ships',
]

/** The kirana noticeboard: a slow ticker of shop rules. Pauses on hover and for reduced motion. */
function Ticker() {
  const items = [...TICKER, ...TICKER]
  return (
    <div className="group overflow-hidden border-t-2 border-ink bg-marigold py-2" aria-label="Shop notices" role="region">
      <ul className="flex w-max animate-[ticker_48s_linear_infinite] gap-10 pr-10 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {items.map((t, i) => (
          <li key={i} className="flex items-center gap-10 text-sm font-semibold whitespace-nowrap" aria-hidden={i >= TICKER.length}>
            {t}
            <span aria-hidden>✱</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative min-w-0 flex-1">
      <label htmlFor="search" className="sr-only">
        Search pairs
      </label>
      <MagnifyingGlass size={18} weight="bold" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-2" aria-hidden />
      <input
        id="search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search brand, name or colour"
        className="field-input !min-h-11 !py-0 !pl-9 text-sm"
        autoComplete="off"
      />
    </div>
  )
}

function ActiveFilters({
  query,
  update,
}: {
  query: ReturnType<typeof useCatalogQuery>['query']
  update: ReturnType<typeof useCatalogQuery>['update']
}) {
  const pills: { label: string; clear: () => void }[] = []
  if (query.q) pills.push({ label: `“${query.q}”`, clear: () => update({ q: '' }) })
  if (query.price) {
    pills.push({ label: PRICE_BANDS.find((b) => b.id === query.price)!.label, clear: () => update({ price: null }) })
  }
  for (const s of query.sizes) {
    pills.push({ label: `UK ${s}`, clear: () => update({ sizes: query.sizes.filter((x) => x !== s) }) })
  }
  if (!pills.length) return null
  return (
    <ul className="flex flex-wrap gap-2">
      {pills.map((p) => (
        <li key={p.label}>
          <button
            type="button"
            onClick={p.clear}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink pr-2 pl-3 text-xs font-semibold text-paper hover:bg-ink-2"
            aria-label={`Remove filter ${p.label}`}
          >
            {p.label}
            <X size={12} weight="bold" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  )
}

function EmptyResults({ savedOnly, onClear }: { savedOnly: boolean; onClear: () => void }) {
  return (
    <div className="mx-auto max-w-md py-12 text-center">
      <Photo photo={PHOTOS.noResults} sizes="18rem" className="mx-auto w-72 rotate-[2deg]" />
      <h3 className="display mt-8 text-4xl">{savedOnly ? 'Nothing saved yet' : 'Empty box'}</h3>
      <p className="mt-3 text-ink-2">
        {savedOnly
          ? 'Tap the heart on any pair to keep it here for later.'
          : 'No pairs match all of those filters. Try a different size or price, or start over.'}
      </p>
      <button type="button" className="btn btn-ink mt-6" onClick={onClear}>
        {savedOnly ? 'Browse the shelf' : 'Clear filters'}
      </button>
    </div>
  )
}
