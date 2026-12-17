import { useState } from 'react'

/**
 * "Today", captured once when the screen mounts. Coupon expiry and delivery
 * dates read from this, so a re-render can't flip a coupon mid-interaction.
 */
export function useToday(): Date {
  const [today] = useState(() => new Date())
  return today
}
