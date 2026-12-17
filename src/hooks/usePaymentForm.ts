import { useMemo, useState } from 'react'
import { ALL_BANKS, SAVED_CARDS } from '../data/checkout'
import {
  cardNumberError,
  cvvError,
  detectCardBrand,
  expiryError,
  nameOnCardError,
  normaliseUpi,
  upiIdError,
} from '../lib/payment'
import { codAllowed } from '../lib/pricing'
import { useCheckout, type PaymentMethod } from '../store/checkout'

export type UpiApp = 'gpay' | 'phonepe' | 'paytm'

export const UPI_APPS: { id: UpiApp; name: string }[] = [
  { id: 'gpay', name: 'Google Pay' },
  { id: 'phonepe', name: 'PhonePe' },
  { id: 'paytm', name: 'Paytm' },
]

export const BRAND_LABEL = { visa: 'Visa', mastercard: 'Mastercard', rupay: 'RuPay', unknown: 'Card' } as const

type CardField = 'number' | 'expiry' | 'cvv' | 'name' | 'savedCvv'

/**
 * All payment form state in one place, plus the rules that decide whether
 * Pay can be pressed. Errors only show for fields the shopper has left
 * (touched) or after they try to pay, so nobody gets shouted at mid-typing.
 */
export function usePaymentForm(payable: number) {
  const lastMethod = useCheckout((s) => s.lastMethod)
  const codOk = codAllowed(payable)

  const [method, setMethodRaw] = useState<PaymentMethod>(() =>
    lastMethod && (lastMethod !== 'cod' || codOk) ? lastMethod : 'upi',
  )
  // If the total moves over ₹5,000 while COD is selected, COD stops being an option.
  const effectiveMethod: PaymentMethod = method === 'cod' && !codOk ? 'upi' : method

  const [upiMode, setUpiMode] = useState<'app' | 'id'>('app')
  const [upiApp, setUpiApp] = useState<UpiApp | null>(null)
  const [upiId, setUpiId] = useState('')

  const [cardChoice, setCardChoice] = useState<string>(SAVED_CARDS[0].id) // saved card id or 'new'
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '', savedCvv: '' })

  const [bankId, setBankId] = useState<string | null>(null)

  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [showAll, setShowAll] = useState(false)

  const errors = useMemo(
    () => ({
      upiId: upiIdError(upiId),
      number: cardNumberError(card.number),
      expiry: expiryError(card.expiry),
      cvv: cvvError(card.cvv),
      name: nameOnCardError(card.name),
      savedCvv: cvvError(card.savedCvv),
    }),
    [upiId, card],
  )

  const visibleError = (field: keyof typeof errors) => (touched[field] || showAll ? errors[field] : null)

  const savedCard = SAVED_CARDS.find((c) => c.id === cardChoice) ?? null
  const bank = ALL_BANKS.find((b) => b.id === bankId) ?? null

  /** Why Pay is disabled, in words, or null when it's good to go. */
  const blocker: string | null = (() => {
    switch (effectiveMethod) {
      case 'upi':
        if (upiMode === 'app') return upiApp ? null : 'Pick a UPI app to continue.'
        return errors.upiId ? 'Enter a valid UPI ID to continue.' : null
      case 'card':
        if (savedCard) return errors.savedCvv ? 'Enter the CVV for your saved card.' : null
        return errors.number || errors.expiry || errors.cvv || errors.name ? 'Finish your card details to continue.' : null
      case 'netbanking':
        return bank ? null : 'Pick your bank to continue.'
      case 'cod':
        return codOk ? null : 'Cash on delivery is only for orders under ₹5,000.'
    }
  })()

  const label: string = (() => {
    switch (effectiveMethod) {
      case 'upi':
        return upiMode === 'app'
          ? `UPI · ${UPI_APPS.find((a) => a.id === upiApp)?.name ?? ''}`
          : `UPI · ${normaliseUpi(upiId)}`
      case 'card': {
        if (savedCard) return `${BRAND_LABEL[savedCard.brand]} •••• ${savedCard.last4}`
        const digits = card.number.replace(/\D/g, '')
        return `${BRAND_LABEL[detectCardBrand(digits)]} •••• ${digits.slice(-4)}`
      }
      case 'netbanking':
        return `Net banking · ${bank?.name ?? ''}`
      case 'cod':
        return 'Cash on delivery'
    }
  })()

  return {
    method: effectiveMethod,
    setMethod: setMethodRaw,
    codOk,
    upi: { mode: upiMode, setMode: setUpiMode, app: upiApp, setApp: setUpiApp, id: upiId, setId: setUpiId },
    card: {
      choice: cardChoice,
      setChoice: setCardChoice,
      values: card,
      set: (field: CardField, value: string) => setCard((c) => ({ ...c, [field]: value })),
      brand: detectCardBrand(card.number),
    },
    netbanking: { bankId, setBankId },
    touch: (field: string) => setTouched((t) => (t[field] ? t : { ...t, [field]: true })),
    visibleError,
    revealErrors: () => setShowAll(true),
    blocker,
    label,
    upiIdForGateway: effectiveMethod === 'upi' && upiMode === 'id' ? normaliseUpi(upiId) : null,
  }
}

export type PaymentForm = ReturnType<typeof usePaymentForm>
