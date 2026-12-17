import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { COUPONS_BY_CODE } from '../data/coupons'
import { PRODUCTS_BY_ID, stockFor } from '../data/products'
import type { UkSize } from '../data/types'
import { checkCoupon } from '../lib/coupons'
import { computeTotals } from '../lib/pricing'

/** Per-line cap so a typo can't put 40 pairs in the bag. Stock may lower it further. */
export const MAX_QTY_PER_LINE = 5

export interface BagLine {
  /** productId + size, so the same shoe in two sizes is two lines. */
  id: string
  productId: string
  size: UkSize
  qty: number
}

interface BagState {
  lines: BagLine[]
  couponCode: string | null
  wishlist: string[]
  /** Set when a coupon is dropped because the bag changed. Not persisted. */
  couponNotice: string | null

  add: (productId: string, size: UkSize) => void
  setQty: (lineId: string, qty: number) => void
  changeSize: (lineId: string, size: UkSize) => void
  remove: (lineId: string) => { line: BagLine; index: number } | null
  restore: (line: BagLine, index: number) => void
  moveToWishlist: (lineId: string) => void
  toggleWishlist: (productId: string) => void
  applyCoupon: (code: string) => void
  removeCoupon: () => void
  dismissCouponNotice: () => void
  clear: () => void
}

export const lineIdFor = (productId: string, size: UkSize) => `${productId}__${size}`

export function maxQtyFor(productId: string, size: UkSize): number {
  const p = PRODUCTS_BY_ID[productId]
  return p ? Math.min(MAX_QTY_PER_LINE, stockFor(p, size)) : 0
}

/**
 * After any bag change, re-check the coupon. If the bag no longer qualifies
 * (say a pair was removed and it fell below the minimum), drop the coupon and
 * leave a notice so the shopper knows why their total went up.
 */
function reconcileCoupon(lines: BagLine[], couponCode: string | null): Partial<BagState> {
  if (!couponCode) return {}
  const coupon = COUPONS_BY_CODE[couponCode]
  if (!coupon) return { couponCode: null }
  const t = computeTotals(lines, null)
  const res = checkCoupon(coupon, { subtotal: t.subtotal, itemCount: t.itemCount, today: new Date() })
  if (res.ok) return {}
  return {
    couponCode: null,
    couponNotice:
      t.itemCount === 0 ? null : `${coupon.code} was removed because your bag changed. ${res.reason} again.`,
  }
}

export const useBag = create<BagState>()(
  persist(
    (set, get) => ({
      lines: [],
      couponCode: null,
      wishlist: [],
      couponNotice: null,

      add: (productId, size) =>
        set((s) => {
          const id = lineIdFor(productId, size)
          const max = maxQtyFor(productId, size)
          if (max === 0) return s
          const existing = s.lines.find((l) => l.id === id)
          const lines = existing
            ? s.lines.map((l) => (l.id === id ? { ...l, qty: Math.min(l.qty + 1, max) } : l))
            : [...s.lines, { id, productId, size, qty: 1 }]
          return { lines, ...reconcileCoupon(lines, s.couponCode) }
        }),

      setQty: (lineId, qty) =>
        set((s) => {
          const lines = s.lines.map((l) =>
            l.id === lineId ? { ...l, qty: Math.max(1, Math.min(qty, maxQtyFor(l.productId, l.size))) } : l,
          )
          return { lines, ...reconcileCoupon(lines, s.couponCode) }
        }),

      changeSize: (lineId, size) =>
        set((s) => {
          const line = s.lines.find((l) => l.id === lineId)
          if (!line || line.size === size) return s
          const newId = lineIdFor(line.productId, size)
          const max = maxQtyFor(line.productId, size)
          if (max === 0) return s
          const clash = s.lines.find((l) => l.id === newId)
          let lines: BagLine[]
          if (clash) {
            // Same shoe already in the bag in that size: merge the two lines.
            lines = s.lines
              .filter((l) => l.id !== lineId)
              .map((l) => (l.id === newId ? { ...l, qty: Math.min(l.qty + line.qty, max) } : l))
          } else {
            lines = s.lines.map((l) =>
              l.id === lineId ? { ...l, id: newId, size, qty: Math.min(l.qty, max) } : l,
            )
          }
          return { lines, ...reconcileCoupon(lines, s.couponCode) }
        }),

      remove: (lineId) => {
        const s = get()
        const index = s.lines.findIndex((l) => l.id === lineId)
        if (index === -1) return null
        const line = s.lines[index]
        const lines = s.lines.filter((l) => l.id !== lineId)
        set({ lines, ...reconcileCoupon(lines, s.couponCode) })
        return { line, index }
      },

      restore: (line, index) =>
        set((s) => {
          if (s.lines.some((l) => l.id === line.id)) return s
          const lines = [...s.lines]
          lines.splice(Math.min(index, lines.length), 0, line)
          return { lines }
        }),

      moveToWishlist: (lineId) =>
        set((s) => {
          const line = s.lines.find((l) => l.id === lineId)
          if (!line) return s
          const lines = s.lines.filter((l) => l.id !== lineId)
          const wishlist = s.wishlist.includes(line.productId) ? s.wishlist : [...s.wishlist, line.productId]
          return { lines, wishlist, ...reconcileCoupon(lines, s.couponCode) }
        }),

      toggleWishlist: (productId) =>
        set((s) => ({
          wishlist: s.wishlist.includes(productId)
            ? s.wishlist.filter((id) => id !== productId)
            : [...s.wishlist, productId],
        })),

      applyCoupon: (code) => set({ couponCode: code, couponNotice: null }),
      removeCoupon: () => set({ couponCode: null }),
      dismissCouponNotice: () => set({ couponNotice: null }),
      clear: () => set({ lines: [], couponCode: null, couponNotice: null }),
    }),
    {
      name: 'kk-bag',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines, couponCode: s.couponCode, wishlist: s.wishlist }),
    },
  ),
)

/** Totals for the current bag. Every screen uses this, so numbers always match. */
export function useTotals() {
  const lines = useBag((s) => s.lines)
  const couponCode = useBag((s) => s.couponCode)
  return computeTotals(lines, couponCode)
}

export function useItemCount() {
  return useBag((s) => s.lines.reduce((n, l) => n + l.qty, 0))
}
