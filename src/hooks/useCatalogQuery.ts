import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { CATEGORY_LABELS } from '../data/products'
import type { Category, UkSize } from '../data/types'
import { PRICE_BANDS, SORT_LABELS, type CatalogQuery, type PriceBandId, type SortKey } from '../lib/catalog'

const SIZES: UkSize[] = [6, 7, 8, 9, 10, 11]

/**
 * Listing filters live in the URL (?cat=boots&sort=price-asc&size=8,9).
 * That makes them survive a refresh, work with the back button and be shareable.
 * Anything unrecognised in the URL is ignored rather than trusted.
 */
export function useCatalogQuery() {
  const [params, setParams] = useSearchParams()

  const query: CatalogQuery = useMemo(() => {
    const cat = params.get('cat')
    const sort = params.get('sort')
    const price = params.get('price')
    return {
      q: params.get('q') ?? '',
      category: cat && cat in CATEGORY_LABELS ? (cat as Category) : null,
      sort: sort && sort in SORT_LABELS ? (sort as SortKey) : 'featured',
      price: PRICE_BANDS.some((b) => b.id === price) ? (price as PriceBandId) : null,
      sizes: (params.get('size') ?? '')
        .split(',')
        .map(Number)
        .filter((n): n is UkSize => SIZES.includes(n as UkSize)),
      savedOnly: params.get('saved') === '1',
    }
  }, [params])

  const update = useCallback(
    (patch: Partial<CatalogQuery>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          const set = (key: string, value: string | null) => (value ? next.set(key, value) : next.delete(key))
          if ('q' in patch) set('q', patch.q?.trim() ? patch.q : null)
          if ('category' in patch) set('cat', patch.category ?? null)
          if ('sort' in patch) set('sort', patch.sort === 'featured' ? null : (patch.sort ?? null))
          if ('price' in patch) set('price', patch.price ?? null)
          if ('sizes' in patch) set('size', patch.sizes?.length ? [...patch.sizes].sort((a, b) => a - b).join(',') : null)
          if ('savedOnly' in patch) set('saved', patch.savedOnly ? '1' : null)
          return next
        },
        // Typing in search shouldn't flood the history; other filters should be "back"-able.
        { replace: 'q' in patch, preventScrollReset: true },
      )
    },
    [setParams],
  )

  const clearAll = useCallback(() => {
    setParams(new URLSearchParams(), { preventScrollReset: true })
  }, [setParams])

  const activeFilterCount =
    (query.category ? 1 : 0) + (query.price ? 1 : 0) + query.sizes.length + (query.savedOnly ? 1 : 0) + (query.q ? 1 : 0)

  return { query, update, clearAll, activeFilterCount, SIZES }
}
