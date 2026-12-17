import { describe, expect, it } from 'vitest'
import { PRODUCTS, discountPercent } from '../data/products'
import { queryCatalog, type CatalogQuery } from './catalog'

const base: CatalogQuery = { q: '', category: null, sizes: [], price: null, savedOnly: false, sort: 'featured' }

describe('catalogue data', () => {
  it('has at least 12 products, each with MRP >= price and two images', () => {
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(12)
    for (const p of PRODUCTS) {
      expect(p.mrp).toBeGreaterThanOrEqual(p.price)
      expect(p.images.length).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('queryCatalog', () => {
  it('sorts by price both ways and by discount', () => {
    const asc = queryCatalog(PRODUCTS, { ...base, sort: 'price-asc' }, []).map((p) => p.price)
    expect(asc).toEqual([...asc].sort((a, b) => a - b))
    const desc = queryCatalog(PRODUCTS, { ...base, sort: 'price-desc' }, []).map((p) => p.price)
    expect(desc).toEqual([...desc].sort((a, b) => b - a))
    const disc = queryCatalog(PRODUCTS, { ...base, sort: 'discount' }, []).map(discountPercent)
    expect(disc).toEqual([...disc].sort((a, b) => b - a))
  })

  it('filters by category, price band and in-stock size', () => {
    expect(queryCatalog(PRODUCTS, { ...base, category: 'boots' }, []).every((p) => p.category === 'boots')).toBe(true)
    expect(queryCatalog(PRODUCTS, { ...base, price: 'u2k' }, []).every((p) => p.price < 2000)).toBe(true)
    const size11 = queryCatalog(PRODUCTS, { ...base, sizes: [11] }, [])
    expect(size11.every((p) => p.sizes.find((s) => s.size === 11)!.stock > 0)).toBe(true)
    expect(size11.find((p) => p.id === 'gully-sprint-01')).toBeUndefined() // sold out in UK 11
  })

  it('searches brand, name and colourway, word by word', () => {
    expect(queryCatalog(PRODUCTS, { ...base, q: 'gully red' }, []).map((p) => p.id)).toEqual([
      'gully-sprint-01',
      'gully-rebound',
    ])
  })

  it('shows only saved pairs when asked', () => {
    expect(queryCatalog(PRODUCTS, { ...base, savedOnly: true }, ['dhool-ghat-boot']).map((p) => p.id)).toEqual([
      'dhool-ghat-boot',
    ])
  })
})
