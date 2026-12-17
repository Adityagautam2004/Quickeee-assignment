import { COUPONS, COUPONS_BY_CODE } from '../data/coupons'
import type { Coupon } from '../data/types'
import { formatDate, toISODate } from './dates'
import { formatINR } from './money'

export interface CouponContext {
  /** Bag value after product discounts, before any coupon. */
  subtotal: number
  itemCount: number
  today: Date
}

export type CouponCheck =
  | { ok: true; discount: number }
  | { ok: false; reason: string; kind: 'expired' | 'min-order' | 'min-items' | 'empty-bag' }

/** Raw discount a coupon gives on a subtotal, ignoring eligibility. Never more than the subtotal. */
export function couponDiscount(coupon: Coupon, subtotal: number): number {
  if (subtotal <= 0) return 0
  const raw =
    coupon.kind === 'flat'
      ? coupon.value
      : // Floor so we never give away a fraction of a rupee more than promised.
        Math.floor((subtotal * coupon.value) / 100)
  const capped = coupon.maxDiscount !== undefined ? Math.min(raw, coupon.maxDiscount) : raw
  return Math.min(capped, subtotal)
}

export function checkCoupon(coupon: Coupon, ctx: CouponContext): CouponCheck {
  if (toISODate(ctx.today) > coupon.expiresOn) {
    return { ok: false, kind: 'expired', reason: `Expired on ${formatDate(coupon.expiresOn)}` }
  }
  if (ctx.itemCount === 0) {
    return { ok: false, kind: 'empty-bag', reason: 'Add a pair to your bag to use this' }
  }
  if (coupon.minItems && ctx.itemCount < coupon.minItems) {
    const more = coupon.minItems - ctx.itemCount
    return {
      ok: false,
      kind: 'min-items',
      reason: `Add ${more} more ${more === 1 ? 'pair' : 'pairs'} to unlock`,
    }
  }
  if (ctx.subtotal < coupon.minOrder) {
    return {
      ok: false,
      kind: 'min-order',
      reason: `Add ${formatINR(coupon.minOrder - ctx.subtotal)} more to unlock`,
    }
  }
  return { ok: true, discount: couponDiscount(coupon, ctx.subtotal) }
}

export interface RankedCoupons {
  available: { coupon: Coupon; discount: number }[]
  unavailable: { coupon: Coupon; reason: string }[]
  /** Code of the coupon that saves the most on this bag, if any. */
  bestCode: string | null
}

export function rankCoupons(ctx: CouponContext, coupons: Coupon[] = COUPONS): RankedCoupons {
  const available: RankedCoupons['available'] = []
  const unavailable: (RankedCoupons['unavailable'][number] & { expired: boolean })[] = []
  for (const coupon of coupons) {
    const res = checkCoupon(coupon, ctx)
    if (res.ok) available.push({ coupon, discount: res.discount })
    else unavailable.push({ coupon, reason: res.reason, expired: res.kind === 'expired' })
  }
  available.sort((a, b) => b.discount - a.discount)
  // Closest to unlocking first; expired coupons always last.
  unavailable.sort((a, b) => Number(a.expired) - Number(b.expired) || a.coupon.minOrder - b.coupon.minOrder)
  return { available, unavailable, bestCode: available[0]?.coupon.code ?? null }
}

export type CodeEntryResult =
  | { ok: true; coupon: Coupon; discount: number }
  | { ok: false; error: string }

/** Validates a code the shopper typed. Error messages are written to be read, not decoded. */
export function validateCodeEntry(input: string, ctx: CouponContext, appliedCode: string | null): CodeEntryResult {
  const code = input.trim().toUpperCase()
  if (!code) return { ok: false, error: 'Type a coupon code first.' }
  if (!/^[A-Z0-9]+$/.test(code)) {
    return { ok: false, error: 'Coupon codes only have letters and numbers, no spaces or symbols.' }
  }
  const coupon = COUPONS_BY_CODE[code]
  if (!coupon) return { ok: false, error: `We couldn't find “${code}”. Check the spelling and try again.` }
  if (appliedCode === code) return { ok: false, error: `${code} is already applied to your bag.` }
  const res = checkCoupon(coupon, ctx)
  if (!res.ok) {
    const why =
      res.kind === 'expired'
        ? `${code} has expired. It was valid until ${formatDate(coupon.expiresOn)}.`
        : `${code} isn't unlocked yet. ${res.reason}.`
    return { ok: false, error: why }
  }
  return { ok: true, coupon, discount: res.discount }
}
