export type Category = 'runners' | 'court' | 'high-tops' | 'boots' | 'trail' | 'slip-ons'

/** UK sizes we stock. Every product lists the same run; stock 0 means sold out. */
export type UkSize = 6 | 7 | 8 | 9 | 10 | 11

export interface SizeStock {
  size: UkSize
  stock: number
}

export interface Product {
  id: string
  /** Shelf number shown on the card, e.g. "No. 07". */
  shelfNo: number
  brand: string
  name: string
  category: Category
  /** Colourway written the way sneaker shops write it: WHITE/RED. */
  colorway: string
  /** Selling price in whole rupees. */
  price: number
  /** Maximum retail price in whole rupees. Always >= price. */
  mrp: number
  images: { src: string; alt: string }[]
  sizes: SizeStock[]
  note?: string
  isNew?: boolean
}

export type CouponKind = 'flat' | 'percent'

export interface Coupon {
  code: string
  title: string
  description: string
  kind: CouponKind
  /** Rupees for flat coupons, percent (0-100) for percent coupons. */
  value: number
  /** Cap for percent coupons, in rupees. */
  maxDiscount?: number
  /** Minimum bag value (after product discounts, before coupon), in rupees. */
  minOrder: number
  /** Minimum number of pairs in the bag. */
  minItems?: number
  /** ISO date; the coupon works until the end of this day. */
  expiresOn: string
  terms: string[]
}

export interface Address {
  id: string
  label: 'Home' | 'Work' | 'Other'
  name: string
  phone: string
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
}

export interface Bank {
  id: string
  name: string
  short: string
}
