/**
 * Mock-payment validators. Nothing here talks to a gateway and no card data
 * is stored: these only decide whether the Pay button can be enabled.
 */

export type CardBrand = 'visa' | 'mastercard' | 'rupay' | 'unknown'

export const digitsOnly = (s: string) => s.replace(/\D/g, '')

/**
 * Detect brand from the first digits (IIN).
 * Mastercard: 51–55 and 2221–2720. Visa: 4.
 * RuPay: 60, 65, 81, 82, 508, 353, 356. Some of those overlap Discover/JCB/Maestro
 * globally; this is an India-only store, so we read them as RuPay.
 */
export function detectCardBrand(input: string): CardBrand {
  const n = digitsOnly(input)
  if (!n) return 'unknown'
  if (/^4/.test(n)) return 'visa'
  const two = Number(n.slice(0, 2))
  const four = Number(n.slice(0, 4))
  if (two >= 51 && two <= 55) return 'mastercard'
  if (n.length >= 4 && four >= 2221 && four <= 2720) return 'mastercard'
  if (/^(60|65|81|82|508|353|356)/.test(n)) return 'rupay'
  return 'unknown'
}

/** "4111111111111111" -> "4111 1111 1111 1111" (max 16 digits). */
export function formatCardNumber(input: string): string {
  return digitsOnly(input).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function luhnValid(input: string): boolean {
  const n = digitsOnly(input)
  if (n.length < 12) return false
  let sum = 0
  let double = false
  for (let i = n.length - 1; i >= 0; i--) {
    let d = Number(n[i])
    if (double) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    double = !double
  }
  return sum % 10 === 0
}

export function cardNumberError(input: string): string | null {
  const n = digitsOnly(input)
  if (!n) return 'Enter your card number.'
  if (n.length < 16) return 'Card numbers have 16 digits.'
  if (detectCardBrand(n) === 'unknown') return 'We accept Visa, Mastercard and RuPay cards.'
  if (!luhnValid(n)) return 'This card number doesn’t look right. Check for a typo.'
  return null
}

/** Typing "0827" gives "08/27"; deleting works naturally because we only add the slash after 2 digits. */
export function formatExpiry(input: string): string {
  const n = digitsOnly(input).slice(0, 4)
  if (n.length <= 2) return n
  return `${n.slice(0, 2)}/${n.slice(2)}`
}

export function expiryError(input: string, today: Date = new Date()): string | null {
  const m = /^(\d{2})\/(\d{2})$/.exec(input)
  if (!input) return 'Enter the expiry date.'
  if (!m) return 'Use MM/YY, like 08/29.'
  const month = Number(m[1])
  const year = 2000 + Number(m[2])
  if (month < 1 || month > 12) return 'Month should be between 01 and 12.'
  const thisYear = today.getFullYear()
  const thisMonth = today.getMonth() + 1
  if (year < thisYear || (year === thisYear && month < thisMonth)) return 'This card has expired.'
  if (year > thisYear + 20) return 'That expiry year looks too far away.'
  return null
}

export function cvvError(input: string): string | null {
  if (!input) return 'Enter the CVV.'
  if (!/^\d{3}$/.test(input)) return 'CVV is the 3 digits on the back of your card.'
  return null
}

export function nameOnCardError(input: string): string | null {
  const v = input.trim()
  if (!v) return 'Enter the name as printed on the card.'
  if (!/^[a-zA-Z][a-zA-Z .'-]{1,49}$/.test(v)) return 'Use letters only, as printed on the card.'
  return null
}

/** handle@psp. Lowercased and trimmed before checking. */
const UPI_RE = /^[a-z0-9][a-z0-9._-]{1,49}@[a-z][a-z0-9]{1,30}$/

export function normaliseUpi(input: string): string {
  return input.trim().toLowerCase()
}

export function upiIdError(input: string): string | null {
  const v = normaliseUpi(input)
  if (!v) return 'Enter your UPI ID.'
  if (!v.includes('@')) return 'A UPI ID has an @ in it, like name@okaxis.'
  if (/\s/.test(v)) return 'UPI IDs don’t have spaces.'
  if (!UPI_RE.test(v)) return 'That doesn’t look like a UPI ID. It should look like name@okaxis.'
  return null
}

/** The mock gateway's one scripted failure, so the retry path can be demoed. */
export const FAILING_UPI_ID = 'fail@upi'
