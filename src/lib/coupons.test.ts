import { describe, expect, it } from 'vitest'
import { COUPONS_BY_CODE } from '../data/coupons'
import { checkCoupon, couponDiscount, rankCoupons, validateCodeEntry } from './coupons'

const today = new Date(2026, 11, 17)

describe('couponDiscount', () => {
  it('never discounts more than the subtotal', () => {
    expect(couponDiscount(COUPONS_BY_CODE.BIGBOX750, 500)).toBe(500)
  })
})

describe('checkCoupon', () => {
  it('explains the rupee shortfall', () => {
    const res = checkCoupon(COUPONS_BY_CODE.FIRSTSTEP, { subtotal: 1259, itemCount: 1, today })
    expect(res).toEqual({ ok: false, kind: 'min-order', reason: 'Add ₹240 more to unlock' })
  })

  it('explains the pair shortfall', () => {
    const res = checkCoupon(COUPONS_BY_CODE.PAIRUP20, { subtotal: 5000, itemCount: 1, today })
    expect(res).toMatchObject({ ok: false, reason: 'Add 1 more pair to unlock' })
  })

  it('treats the expiry date as valid through the end of that day', () => {
    const lastDay = new Date(2027, 0, 31, 23, 59)
    const res = checkCoupon(COUPONS_BY_CODE.PAIRUP20, { subtotal: 5000, itemCount: 2, today: lastDay })
    expect(res.ok).toBe(true)
  })
})

describe('rankCoupons', () => {
  it('sorts available coupons by saving and marks the best', () => {
    const r = rankCoupons({ subtotal: 9000, itemCount: 2, today })
    const savings = r.available.map((a) => a.discount)
    expect(savings).toEqual([...savings].sort((a, b) => b - a))
    expect(r.bestCode).toBe('PAIRUP20') // 20% of 9,000 = 1,800, capped at 1,200
    expect(r.unavailable.map((u) => u.coupon.code)).toContain('DIWALI500')
  })
})

describe('validateCodeEntry', () => {
  const ctx = { subtotal: 3499, itemCount: 1, today }
  it('accepts lowercase and spaces around the code', () => {
    expect(validateCodeEntry('  firststep ', ctx, null)).toMatchObject({ ok: true, discount: 200 })
  })
  it('rejects empty, malformed, unknown, applied and expired codes with readable errors', () => {
    expect(validateCodeEntry('', ctx, null)).toMatchObject({ ok: false })
    expect(validateCodeEntry('SAVE 10', ctx, null)).toMatchObject({ ok: false, error: expect.stringContaining('letters and numbers') })
    expect(validateCodeEntry('FREESHOES', ctx, null)).toMatchObject({ ok: false, error: expect.stringContaining('couldn')})
    expect(validateCodeEntry('FIRSTSTEP', ctx, 'FIRSTSTEP')).toMatchObject({ ok: false, error: expect.stringContaining('already') })
    expect(validateCodeEntry('DIWALI500', ctx, null)).toMatchObject({ ok: false, error: expect.stringContaining('expired') })
  })
})
