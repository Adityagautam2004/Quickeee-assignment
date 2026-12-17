import axis from '../assets/payments/axis.svg'
import gpay from '../assets/payments/gpay.svg'
import hdfc from '../assets/payments/hdfc.svg'
import icici from '../assets/payments/icici.svg'
import kotak from '../assets/payments/kotak.svg'
import mastercard from '../assets/payments/mastercard.svg'
import paytm from '../assets/payments/paytm.svg'
import phonepe from '../assets/payments/phonepe.svg'
import rupay from '../assets/payments/rupay.svg'
import sbi from '../assets/payments/sbi.svg'
import upi from '../assets/payments/upi.svg'
import visa from '../assets/payments/visa.svg'
import yes from '../assets/payments/yes.svg'

/**
 * Official payment and bank marks, in their own colours. Rendered as <img>
 * (see components/checkout/PaymentLogo.tsx) so the SVG files stay sandboxed
 * and cacheable. Sources are listed in src/assets/payments/README.md.
 */
export interface PaymentLogoInfo {
  src: string
  name: string
  optical?: number
}

/**
 * `optical` evens out the built-in padding of each source file, so marks look
 * the same size side by side (PhonePe's file has a lot of air, Paytm's none).
 */
export const PAYMENT_LOGOS = {
  upi: { src: upi, name: 'UPI', optical: 1.15 },
  visa: { src: visa, name: 'Visa' },
  mastercard: { src: mastercard, name: 'Mastercard' },
  rupay: { src: rupay, name: 'RuPay' },
  gpay: { src: gpay, name: 'Google Pay' },
  phonepe: { src: phonepe, name: 'PhonePe', optical: 1.45 },
  paytm: { src: paytm, name: 'Paytm', optical: 0.85 },
  sbi: { src: sbi, name: 'State Bank of India' },
  hdfc: { src: hdfc, name: 'HDFC Bank' },
  icici: { src: icici, name: 'ICICI Bank' },
  axis: { src: axis, name: 'Axis Bank', optical: 1.15 },
  kotak: { src: kotak, name: 'Kotak Mahindra Bank' },
  yes: { src: yes, name: 'Yes Bank', optical: 1.25 },
} as const satisfies Record<string, PaymentLogoInfo>

export type PaymentBrand = keyof typeof PAYMENT_LOGOS

export function hasPaymentLogo(id: string): id is PaymentBrand {
  return id in PAYMENT_LOGOS
}

