import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { SAVED_ADDRESSES } from '../data/checkout'
import type { Address, UkSize } from '../data/types'

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'

export interface OrderItem {
  productId: string
  brand: string
  name: string
  size: UkSize
  qty: number
  price: number
  image: string
}

export interface Order {
  id: string
  placedAt: string
  items: OrderItem[]
  totalMrp: number
  mrpDiscount: number
  couponCode: string | null
  couponDiscount: number
  deliveryFee: number
  payable: number
  method: PaymentMethod
  /** Human description, e.g. "UPI · aditya@okaxis" or "Visa •••• 4242". */
  methodLabel: string
  address: Address
  deliveryDate: string
  deliveryWindow: string
}

interface CheckoutState {
  addedAddresses: Address[]
  selectedAddressId: string
  lastMethod: PaymentMethod | null
  lastOrder: Order | null

  addAddress: (a: Address) => void
  selectAddress: (id: string) => void
  rememberMethod: (m: PaymentMethod) => void
  setLastOrder: (o: Order) => void
}

export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      addedAddresses: [],
      selectedAddressId: SAVED_ADDRESSES[0].id,
      lastMethod: null,
      lastOrder: null,

      addAddress: (a) => set((s) => ({ addedAddresses: [...s.addedAddresses, a], selectedAddressId: a.id })),
      selectAddress: (id) => set({ selectedAddressId: id }),
      rememberMethod: (m) => set({ lastMethod: m }),
      setLastOrder: (o) => set({ lastOrder: o }),
    }),
    { name: 'kk-checkout', version: 1, storage: createJSONStorage(() => localStorage) },
  ),
)

export function useAddresses(): Address[] {
  const added = useCheckout((s) => s.addedAddresses)
  return [...SAVED_ADDRESSES, ...added]
}
