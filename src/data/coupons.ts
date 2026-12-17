import type { Coupon } from './types'

export const COUPONS: Coupon[] = [
  {
    code: 'FIRSTSTEP',
    title: '₹200 off your first pair',
    description: 'A small welcome from the shop counter.',
    kind: 'flat',
    value: 200,
    minOrder: 1499,
    expiresOn: '2027-06-30',
    terms: [
      'Valid on bags worth ₹1,499 or more after product discounts.',
      'One coupon per order.',
      'Not valid on gift cards.',
    ],
  },
  {
    code: 'LACEUP15',
    title: '15% off, up to ₹300',
    description: 'For when one pair turns into a habit.',
    kind: 'percent',
    value: 15,
    maxDiscount: 300,
    minOrder: 2499,
    expiresOn: '2027-03-31',
    terms: [
      'Valid on bags worth ₹2,499 or more.',
      'Maximum discount ₹300.',
      'One coupon per order.',
    ],
  },
  {
    code: 'PAIRUP20',
    title: '20% off when you buy 2 pairs',
    description: 'Bring a friend, or just a second pair.',
    kind: 'percent',
    value: 20,
    maxDiscount: 1200,
    minOrder: 0,
    minItems: 2,
    expiresOn: '2027-01-31',
    terms: [
      'Needs at least 2 pairs in the bag (any sizes, any styles).',
      'Maximum discount ₹1,200.',
      'One coupon per order.',
    ],
  },
  {
    code: 'BIGBOX750',
    title: '₹750 off big bags',
    description: 'For the full-rotation shoppers.',
    kind: 'flat',
    value: 750,
    minOrder: 7999,
    expiresOn: '2027-12-31',
    terms: ['Valid on bags worth ₹7,999 or more.', 'One coupon per order.'],
  },
  {
    code: 'SOLE10',
    title: '10% off, up to ₹1,000',
    description: 'Our biggest cap, for our biggest bags.',
    kind: 'percent',
    value: 10,
    maxDiscount: 1000,
    minOrder: 4999,
    expiresOn: '2027-09-30',
    terms: ['Valid on bags worth ₹4,999 or more.', 'Maximum discount ₹1,000.', 'One coupon per order.'],
  },
  {
    code: 'DIWALI500',
    title: '₹500 off, festive edition',
    description: 'Our Diwali counter offer.',
    kind: 'flat',
    value: 500,
    minOrder: 2999,
    expiresOn: '2026-11-15',
    terms: ['Valid on bags worth ₹2,999 or more.', 'One coupon per order.'],
  },
]

export const COUPONS_BY_CODE: Record<string, Coupon> = Object.fromEntries(
  COUPONS.map((c) => [c.code, c]),
)
