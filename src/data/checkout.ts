import type { Address, Bank } from './types'

export const SAVED_ADDRESSES: Address[] = [
  {
    id: 'addr-home',
    label: 'Home',
    name: 'Aditya Gautam',
    phone: '9876543210',
    line1: 'Flat 4B, Lakeview Apartments, 12th Main Road',
    line2: 'Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
  },
  {
    id: 'addr-work',
    label: 'Work',
    name: 'Aditya Gautam',
    phone: '9876543210',
    line1: '3rd Floor, Brigade Tech Park, Whitefield Main Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560066',
  },
]

/** Masked, mock-only saved cards. No real card data exists anywhere in this app. */
export const SAVED_CARDS = [
  { id: 'card-hdfc', brand: 'visa', bank: 'HDFC Bank', last4: '4242', expiry: '08/29' },
  { id: 'card-sbi', brand: 'rupay', bank: 'State Bank of India', last4: '1117', expiry: '02/28' },
] as const

export const POPULAR_BANKS: Bank[] = [
  { id: 'sbi', name: 'State Bank of India', short: 'SBI' },
  { id: 'hdfc', name: 'HDFC Bank', short: 'HDFC' },
  { id: 'icici', name: 'ICICI Bank', short: 'ICICI' },
  { id: 'axis', name: 'Axis Bank', short: 'Axis' },
  { id: 'kotak', name: 'Kotak Mahindra Bank', short: 'Kotak' },
  { id: 'yes', name: 'Yes Bank', short: 'Yes' },
]

export const ALL_BANKS: Bank[] = [
  ...POPULAR_BANKS,
  { id: 'au', name: 'AU Small Finance Bank', short: 'AU' },
  { id: 'bob', name: 'Bank of Baroda', short: 'BoB' },
  { id: 'boi', name: 'Bank of India', short: 'BoI' },
  { id: 'canara', name: 'Canara Bank', short: 'Canara' },
  { id: 'federal', name: 'Federal Bank', short: 'Federal' },
  { id: 'idfc', name: 'IDFC FIRST Bank', short: 'IDFC' },
  { id: 'indian', name: 'Indian Bank', short: 'Indian' },
  { id: 'indusind', name: 'IndusInd Bank', short: 'IndusInd' },
  { id: 'pnb', name: 'Punjab National Bank', short: 'PNB' },
  { id: 'rbl', name: 'RBL Bank', short: 'RBL' },
  { id: 'union', name: 'Union Bank of India', short: 'Union' },
].sort((a, b) => a.name.localeCompare(b.name))

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]
