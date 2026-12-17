import type { Product, SizeStock, UkSize } from './types'

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=900&q=75&auto=format&fit=crop`

/** Compact way to write a size run: stock for UK 6..11 in order. */
const run = (...stock: [number, number, number, number, number, number]): SizeStock[] =>
  ([6, 7, 8, 9, 10, 11] as UkSize[]).map((size, i) => ({ size, stock: stock[i] }))

export const PRODUCTS: Product[] = [
  {
    id: 'gully-sprint-01',
    shelfNo: 1,
    brand: 'Gully Labs',
    name: 'Sprint 01',
    category: 'runners',
    colorway: 'WHITE/RED',
    price: 3499,
    mrp: 4999,
    images: [
      { src: img('1600185365483-26d7a4cc7519'), alt: 'White running shoe with red accents, side view' },
      { src: img('1600185365778-7875a359b924'), alt: 'White, red and black running shoe on a plain backdrop' },
    ],
    sizes: run(3, 6, 8, 5, 2, 0),
    isNew: true,
  },
  {
    id: 'monsoon-drizzle',
    shelfNo: 2,
    brand: 'Monsoon Runners',
    name: 'Drizzle',
    category: 'runners',
    colorway: 'WHITE/ORANGE',
    price: 2799,
    mrp: 3999,
    images: [
      { src: img('1600185365926-3a2ce3cdb9eb'), alt: 'White and orange sneaker floating against a plain background' },
      { src: img('1560769629-975ec94e6a86'), alt: 'Pair of white and orange sneakers resting on a white box' },
    ],
    sizes: run(4, 4, 7, 7, 3, 2),
  },
  {
    id: 'tarmac-long-haul',
    shelfNo: 3,
    brand: 'Tarmac & Co',
    name: 'Long Haul',
    category: 'runners',
    colorway: 'STORM GREY',
    price: 5499,
    mrp: 6999,
    images: [
      { src: img('1491553895911-0055eca6402d'), alt: 'Single grey running shoe, side profile' },
      { src: img('1621315271772-28b1f3a5df87'), alt: 'Grey and white performance running shoe' },
    ],
    sizes: run(0, 2, 5, 6, 4, 1),
  },
  {
    id: 'paavla-retro-jog-84',
    shelfNo: 4,
    brand: 'Paavla',
    name: 'Retro Jog ’84',
    category: 'runners',
    colorway: 'ROSE/GREY/CREAM',
    price: 4299,
    mrp: 5999,
    images: [
      { src: img('1551107696-a4b0c5a0d9a2'), alt: 'Pink, grey and white retro jogger sneaker' },
      { src: img('1778854096758-b787fdc26581'), alt: 'Two retro sneakers next to a blue chair' },
    ],
    sizes: run(2, 3, 3, 1, 0, 0),
    note: 'Runs half a size small',
  },
  {
    id: 'chalk-court-high',
    shelfNo: 5,
    brand: 'Chalk Line',
    name: 'Court High',
    category: 'high-tops',
    colorway: 'TRIPLE WHITE',
    price: 3999,
    mrp: 4999,
    images: [
      { src: img('1512374382149-233c42b6a83b'), alt: 'Pair of white high-top sneakers' },
      { src: img('1524532787116-e70228437bbe'), alt: 'White high-top sneakers with black and green details' },
    ],
    sizes: run(5, 5, 6, 6, 5, 3),
  },
  {
    id: 'gully-rebound',
    shelfNo: 6,
    brand: 'Gully Labs',
    name: 'Rebound Hi',
    category: 'high-tops',
    colorway: 'VARSITY RED/WHITE',
    price: 7999,
    mrp: 10999,
    images: [
      { src: img('1575537302964-96cd47c06b1b'), alt: 'Red basketball high-top sneaker' },
      { src: img('1537636568536-a2e00b44cb85'), alt: 'White and red basketball sneaker, close up' },
    ],
    sizes: run(0, 1, 2, 2, 1, 1),
    isNew: true,
  },
  {
    id: 'kirana-night-shift',
    shelfNo: 7,
    brand: 'Kirana House',
    name: 'Night Shift',
    category: 'high-tops',
    colorway: 'BLACK CANVAS',
    price: 1899,
    mrp: 2499,
    images: [
      { src: img('1463100099107-aa0980c362e6'), alt: 'Black canvas high-top sneakers' },
      { src: img('1560858001-2a568c6ea1d7'), alt: 'Black skate high-tops standing on a lot' },
    ],
    sizes: run(6, 8, 9, 9, 6, 4),
  },
  {
    id: 'paavla-plimsoll',
    shelfNo: 8,
    brand: 'Paavla',
    name: 'Everyday Plimsoll',
    category: 'court',
    colorway: 'MAROON',
    price: 899,
    mrp: 1299,
    images: [
      { src: img('1525966222134-fcfa99b8ae77'), alt: 'Maroon canvas plimsoll on a yellow background' },
      { src: img('1784236404795-70e745263086'), alt: 'Pair of low canvas sneakers' },
    ],
    sizes: run(8, 9, 9, 9, 7, 5),
  },
  {
    id: 'chalk-daily-low',
    shelfNo: 9,
    brand: 'Chalk Line',
    name: 'Daily Low',
    category: 'court',
    colorway: 'WHITE/BLACK',
    price: 2499,
    mrp: 3299,
    images: [
      { src: img('1587563871167-1ee9c731aefb'), alt: 'White leather low-top sneaker with black detail' },
      { src: img('1625860191460-10a66c7384fb'), alt: 'Pair of clean white low-top sneakers' },
    ],
    sizes: run(4, 6, 6, 6, 4, 2),
  },
  {
    id: 'tarmac-blackout',
    shelfNo: 10,
    brand: 'Tarmac & Co',
    name: 'Blackout Suede',
    category: 'court',
    colorway: 'BLACK SUEDE',
    price: 4799,
    mrp: 5999,
    images: [
      { src: img('1545289414-1c3cb1c06238'), alt: 'Pair of black suede low-top sneakers' },
      { src: img('1543508282-6319a3e2621f'), alt: 'Black leather sneaker on a white desk' },
    ],
    sizes: run(1, 3, 4, 4, 3, 0),
  },
  {
    id: 'dhool-ghat-boot',
    shelfNo: 11,
    brand: 'Dhool',
    name: 'Ghat Boot',
    category: 'boots',
    colorway: 'TOBACCO LEATHER',
    price: 6499,
    mrp: 8999,
    images: [
      { src: img('1608256246200-53e635b5b65f'), alt: 'Brown leather lace-up boots' },
      { src: img('1605733160314-4fc7dac4bb16'), alt: 'Close up of brown leather boots' },
    ],
    sizes: run(2, 4, 5, 5, 3, 2),
    note: 'Waxed leather, made for the monsoon',
  },
  {
    id: 'dhool-sunday-derby',
    shelfNo: 12,
    brand: 'Dhool',
    name: 'Sunday Derby',
    category: 'court',
    colorway: 'SAND SUEDE',
    price: 3299,
    mrp: 4499,
    images: [
      { src: img('1626947346165-4c2288dadc2a'), alt: 'Grey and brown suede lace-up shoe' },
      { src: img('1626947346194-1c926eff4066'), alt: 'Black and brown suede lace-up shoe' },
    ],
    sizes: run(3, 3, 4, 4, 2, 1),
  },
  {
    id: 'monsoon-olive-trail',
    shelfNo: 13,
    brand: 'Monsoon Runners',
    name: 'Olive Trail',
    category: 'trail',
    colorway: 'OLIVE/BONE',
    price: 5999,
    mrp: 7499,
    images: [
      { src: img('1539185441755-769473a23570'), alt: 'Olive green sneaker with a white sole' },
      { src: img('1549298916-b41d501d3772'), alt: 'Brown trail sneaker on a yellow background' },
    ],
    sizes: run(2, 3, 4, 3, 2, 2),
  },
  {
    id: 'kirana-lazy-sunday',
    shelfNo: 14,
    brand: 'Kirana House',
    name: 'Lazy Sunday',
    category: 'slip-ons',
    colorway: 'COGNAC',
    price: 1499,
    mrp: 1999,
    images: [
      { src: img('1787166125913-1a9d9332ec8e'), alt: 'Brown perforated leather slip-on' },
      { src: img('1614252235316-8c857d38b5f4'), alt: 'Brown leather shoes, close up' },
    ],
    sizes: run(3, 5, 5, 5, 3, 0),
  },
]

export const PRODUCTS_BY_ID: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((p) => [p.id, p]),
)

export const CATEGORY_LABELS: Record<Product['category'], string> = {
  runners: 'Runners',
  court: 'Court & low',
  'high-tops': 'High-tops',
  boots: 'Boots',
  trail: 'Trail',
  'slip-ons': 'Slip-ons',
}

/** Rounded the way price tags round: 30.4% shows as 30%. */
export function discountPercent(p: Pick<Product, 'price' | 'mrp'>): number {
  if (p.mrp <= 0 || p.price >= p.mrp) return 0
  return Math.round(((p.mrp - p.price) / p.mrp) * 100)
}

export function stockFor(p: Product, size: UkSize): number {
  return p.sizes.find((s) => s.size === size)?.stock ?? 0
}

export function isSoldOut(p: Product): boolean {
  return p.sizes.every((s) => s.stock === 0)
}
