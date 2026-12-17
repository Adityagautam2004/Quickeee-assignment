import { describe, expect, it } from 'vitest'
import {
  cardNumberError,
  cvvError,
  detectCardBrand,
  expiryError,
  formatCardNumber,
  formatExpiry,
  luhnValid,
  upiIdError,
} from './payment'
import { formatINR } from './money'

describe('formatINR', () => {
  it('uses Indian digit grouping with no decimals', () => {
    expect(formatINR(1299)).toBe('₹1,299')
    expect(formatINR(12499)).toBe('₹12,499')
    expect(formatINR(1249900)).toBe('₹12,49,900')
  })
})

describe('card helpers', () => {
  it('detects brands', () => {
    expect(detectCardBrand('4111 1111')).toBe('visa')
    expect(detectCardBrand('5500')).toBe('mastercard')
    expect(detectCardBrand('2221 00')).toBe('mastercard')
    expect(detectCardBrand('6521 1234')).toBe('rupay')
    expect(detectCardBrand('508')).toBe('rupay')
    expect(detectCardBrand('3782')).toBe('unknown')
  })

  it('groups numbers in fours and strips junk', () => {
    expect(formatCardNumber('4111-1111 1111x1111999')).toBe('4111 1111 1111 1111')
  })

  it('runs the Luhn check', () => {
    expect(luhnValid('4111 1111 1111 1111')).toBe(true)
    expect(luhnValid('4111 1111 1111 1112')).toBe(false)
  })

  it('gives specific card number errors', () => {
    expect(cardNumberError('4111 1111')).toMatch(/16 digits/)
    expect(cardNumberError('3782 8224 6310 0050')).toMatch(/Visa, Mastercard and RuPay/)
    expect(cardNumberError('4111 1111 1111 1112')).toMatch(/typo/)
    expect(cardNumberError('5555 5555 5555 4444')).toBeNull()
  })

  it('formats and validates expiry', () => {
    const today = new Date(2026, 11, 17)
    expect(formatExpiry('0829')).toBe('08/29')
    expect(formatExpiry('1')).toBe('1')
    expect(expiryError('13/29', today)).toMatch(/Month/)
    expect(expiryError('11/26', today)).toMatch(/expired/)
    expect(expiryError('12/26', today)).toBeNull()
  })

  it('validates CVV', () => {
    expect(cvvError('12')).not.toBeNull()
    expect(cvvError('123')).toBeNull()
  })
})

describe('upiIdError', () => {
  it('accepts common UPI IDs', () => {
    expect(upiIdError('aditya.g@okaxis')).toBeNull()
    expect(upiIdError(' 9876543210@ybl ')).toBeNull()
    expect(upiIdError('fail@upi')).toBeNull()
  })
  it('explains what is wrong', () => {
    expect(upiIdError('')).toMatch(/Enter/)
    expect(upiIdError('aditya')).toMatch(/@/)
    expect(upiIdError('a@1bank')).not.toBeNull()
  })
})
