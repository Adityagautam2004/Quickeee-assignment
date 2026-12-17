const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
})

/**
 * Indian-format rupees with no decimals: 1299 -> "₹1,299", 1249900 -> "₹12,49,900".
 * All prices in the app are whole rupees, so rounding here is only a safety net.
 */
export function formatINR(amount: number): string {
  return inr.format(Math.round(amount))
}

/** Negative amounts in a bill read better with a real minus sign: "−₹200". */
export function formatINRDiscount(amount: number): string {
  return amount > 0 ? `−${formatINR(amount)}` : formatINR(0)
}
