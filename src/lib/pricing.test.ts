import { describe, expect, it } from 'vitest'
import { computeTotals, codAllowed } from './pricing'

// Fixed "today" so coupon expiry checks are deterministic.
const today = new Date(2026, 11, 17)

describe('computeTotals', () => {
  it('returns zeros for an empty bag, with no delivery fee', () => {
    const t = computeTotals([], null, today)
    expect(t).toMatchObject({ itemCount: 0, subtotal: 0, deliveryFee: 0, payable: 0, freeDeliveryShortfall: 0 })
  })

  it('charges ₹49 delivery below ₹999 and says how much more is needed', () => {
    // Everyday Plimsoll: ₹899 (MRP ₹1,299)
    const t = computeTotals([{ productId: 'paavla-plimsoll', qty: 1 }], null, today)
    expect(t.totalMrp).toBe(1299)
    expect(t.mrpDiscount).toBe(400)
    expect(t.subtotal).toBe(899)
    expect(t.deliveryFee).toBe(49)
    expect(t.freeDeliveryShortfall).toBe(100)
    expect(t.payable).toBe(948)
  })

  it('gives free delivery at ₹999 and above', () => {
    const t = computeTotals([{ productId: 'paavla-plimsoll', qty: 2 }], null, today)
    expect(t.subtotal).toBe(1798)
    expect(t.deliveryFee).toBe(0)
    expect(t.freeDeliveryShortfall).toBe(0)
  })

  it('applies a flat coupon and adds everything up', () => {
    // Sprint 01 ₹3,499 (MRP ₹4,999) + FIRSTSTEP ₹200
    const t = computeTotals([{ productId: 'gully-sprint-01', qty: 1 }], 'FIRSTSTEP', today)
    expect(t.couponDiscount).toBe(200)
    expect(t.payable).toBe(3299)
    expect(t.savings).toBe(1500 + 200)
    expect(t.totalMrp - t.mrpDiscount - t.couponDiscount + t.deliveryFee).toBe(t.payable)
  })

  it('caps percentage coupons', () => {
    // LACEUP15 on ₹3,499 = ₹524, capped at ₹300
    const t = computeTotals([{ productId: 'gully-sprint-01', qty: 1 }], 'LACEUP15', today)
    expect(t.couponDiscount).toBe(300)
  })

  it('floors percentage coupons below the cap', () => {
    // PAIRUP20 on 2 × ₹899 = ₹1,798 -> 20% = ₹359.60 -> ₹359
    const t = computeTotals([{ productId: 'paavla-plimsoll', qty: 2 }], 'PAIRUP20', today)
    expect(t.couponDiscount).toBe(359)
  })

  it('ignores a coupon the bag no longer qualifies for', () => {
    const t = computeTotals([{ productId: 'paavla-plimsoll', qty: 1 }], 'FIRSTSTEP', today)
    expect(t.couponCode).toBeNull()
    expect(t.couponDiscount).toBe(0)
  })

  it('ignores expired coupons', () => {
    const t = computeTotals([{ productId: 'gully-rebound', qty: 1 }], 'DIWALI500', today)
    expect(t.couponDiscount).toBe(0)
  })

  it('judges free delivery on the subtotal before the coupon', () => {
    // Lazy Sunday ₹1,499 − FIRSTSTEP ₹200 = ₹1,299; delivery stays free.
    const t = computeTotals([{ productId: 'kirana-lazy-sunday', qty: 1 }], 'FIRSTSTEP', today)
    expect(t.subtotal).toBe(1499)
    expect(t.payable).toBe(1299)
    expect(t.deliveryFee).toBe(0)
  })

  it('skips unknown products and zero quantities', () => {
    const t = computeTotals([{ productId: 'nope', qty: 3 }, { productId: 'gully-sprint-01', qty: 0 }], null, today)
    expect(t.itemCount).toBe(0)
  })
})

describe('codAllowed', () => {
  it('allows COD strictly under ₹5,000', () => {
    expect(codAllowed(4999)).toBe(true)
    expect(codAllowed(5000)).toBe(false)
  })
})
