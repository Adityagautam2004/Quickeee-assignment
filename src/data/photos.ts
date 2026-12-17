/**
 * Editorial photography for the shop's brand moments (hero, empty states,
 * 404). Product photos live with the products. All from Unsplash; swap the
 * ids here and every screen picks it up.
 */
export interface BrandPhoto {
  id: string
  alt: string
  caption: string
  /** Where the subject sits, so crops keep it in frame. */
  focus?: string
}

export const PHOTOS = {
  hero: {
    id: '1627654770079-c38cc50e3c38',
    alt: 'A young man in a black jacket, red shorts and black sneakers standing on the ghats in Varanasi',
    caption: 'Off-duty on the ghats, Varanasi',
    focus: '60% 92%',
  },
  emptyBag: {
    id: '1765710307817-db7fd96602d4',
    alt: 'Looking down at two pairs of white canvas sneakers on asphalt',
    caption: 'Two pairs, zero in your bag',
    focus: '50% 45%',
  },
  noResults: {
    id: '1543869154-ac6484186131',
    alt: 'A person in black trousers and orange low-top sneakers standing on a cobbled square',
    caption: 'Still looking',
    focus: '55% 70%',
  },
  shutter: {
    id: '1756781354393-b27a749aeed0',
    alt: 'A closed metal shop shutter under a weathered orange wall with vines',
    caption: 'Back in a minute',
  },
  wrongAisle: {
    id: '1636011203281-a76ae5a437dd',
    alt: 'A busy Indian market street lined with shops and parked scooters',
    caption: 'Somewhere off the main road',
  },
} satisfies Record<string, BrandPhoto>

export function photoUrl(id: string, width: number) {
  return `https://images.unsplash.com/photo-${id}?w=${width}&q=72&auto=format&fit=crop`
}
