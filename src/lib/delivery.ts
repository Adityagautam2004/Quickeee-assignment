import { addDays } from './dates'

export const DELIVERY_WINDOWS = ['9 am – 1 pm', '1 pm – 5 pm', '5 pm – 9 pm'] as const

/** Delivery days start two days out: we pack and dispatch tomorrow. */
export function deliveryDays(today: Date = new Date()): Date[] {
  return Array.from({ length: 5 }, (_, i) => addDays(today, i + 2))
}
