import { COUPONS_BY_CODE } from '../data/coupons'
import { PRODUCTS_BY_ID } from '../data/products'
import type { Product } from '../data/types'
import { checkCoupon } from './coupons'

export const FREE_DELIVERY_THRESHOLD = 999
export const DELIVERY_FEE = 49
export const COD_LIMIT = 5000

export interface PricedLine {
  productId: string
  qty: number
}

export interface Totals {
  itemCount: number
  /** Sum of MRP × qty. */
  totalMrp: number
  /** What product discounts take off MRP. */
  mrpDiscount: number
  /** Bag value after product discounts, before coupon. Coupons and free delivery look at this. */
  subtotal: number
  couponCode: string | null
  couponDiscount: number
  deliveryFee: number
  /** What the shopper pays: subtotal − coupon + delivery. */
  payable: number
  /** Everything saved vs MRP, including the coupon. */
  savings: number
  /** Rupees still needed for free delivery; 0 when already free (or bag empty). */
  freeDeliveryShortfall: number
}

/**
 * The single source of truth for money. Every screen reads totals from here,
 * so the bag, coupons, checkout and receipt can never disagree.
 *
 * Decision: free delivery is judged on the subtotal *before* the coupon, so
 * applying a coupon never makes a shopper suddenly pay ₹49 for delivery.
 */
export function computeTotals(
  lines: PricedLine[],
  couponCode: string | null,
  today: Date = new Date(),
  catalog: Record<string, Product> = PRODUCTS_BY_ID,
): Totals {
  let itemCount = 0
  let totalMrp = 0
  let subtotal = 0

  for (const line of lines) {
    const p = catalog[line.productId]
    if (!p || line.qty <= 0) continue
    itemCount += line.qty
    totalMrp += p.mrp * line.qty
    subtotal += p.price * line.qty
  }

  const mrpDiscount = totalMrp - subtotal

  let couponDiscount = 0
  let appliedCode: string | null = null
  const coupon = couponCode ? COUPONS_BY_CODE[couponCode] : undefined
  if (coupon) {
    const res = checkCoupon(coupon, { subtotal, itemCount, today })
    if (res.ok) {
      couponDiscount = res.discount
      appliedCode = coupon.code
    }
  }

  const isEmpty = itemCount === 0
  const freeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD
  const deliveryFee = isEmpty || freeDelivery ? 0 : DELIVERY_FEE
  const freeDeliveryShortfall = isEmpty || freeDelivery ? 0 : FREE_DELIVERY_THRESHOLD - subtotal

  return {
    itemCount,
    totalMrp,
    mrpDiscount,
    subtotal,
    couponCode: appliedCode,
    couponDiscount,
    deliveryFee,
    payable: subtotal - couponDiscount + deliveryFee,
    savings: mrpDiscount + couponDiscount,
    freeDeliveryShortfall,
  }
}

export function codAllowed(payable: number): boolean {
  return payable < COD_LIMIT
}
