import { discountPercent } from '../data/products'
import type { Category, Product, UkSize } from '../data/types'

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'discount'

export const SORT_LABELS: Record<SortKey, string> = {
  featured: 'Shop’s pick',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  discount: 'Biggest discount',
}

export const PRICE_BANDS = [
  { id: 'u2k', label: 'Under ₹2,000', min: 0, max: 1999 },
  { id: '2k-4k', label: '₹2,000 – ₹3,999', min: 2000, max: 3999 },
  { id: '4k-6k', label: '₹4,000 – ₹5,999', min: 4000, max: 5999 },
  { id: '6k+', label: '₹6,000 and up', min: 6000, max: Infinity },
] as const

export type PriceBandId = (typeof PRICE_BANDS)[number]['id']

export interface CatalogQuery {
  q: string
  category: Category | null
  sizes: UkSize[]
  price: PriceBandId | null
  savedOnly: boolean
  sort: SortKey
}

/** Pure filter + sort, so the listing logic is testable without rendering. */
export function queryCatalog(products: Product[], query: CatalogQuery, wishlist: string[]): Product[] {
  const q = query.q.trim().toLowerCase()
  const band = PRICE_BANDS.find((b) => b.id === query.price)

  const filtered = products.filter((p) => {
    if (query.category && p.category !== query.category) return false
    if (query.savedOnly && !wishlist.includes(p.id)) return false
    if (band && (p.price < band.min || p.price > band.max)) return false
    if (query.sizes.length && !query.sizes.some((size) => p.sizes.some((s) => s.size === size && s.stock > 0))) {
      return false
    }
    if (q) {
      const haystack = `${p.brand} ${p.name} ${p.colorway} ${p.category}`.toLowerCase()
      if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false
    }
    return true
  })

  const sorted = [...filtered]
  switch (query.sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price || a.shelfNo - b.shelfNo)
      break
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price || a.shelfNo - b.shelfNo)
      break
    case 'discount':
      sorted.sort((a, b) => discountPercent(b) - discountPercent(a) || a.price - b.price)
      break
    default:
      sorted.sort((a, b) => a.shelfNo - b.shelfNo)
  }
  return sorted
}
