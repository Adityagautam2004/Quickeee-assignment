# Thought process

## The idea

Most sneaker stores online look like one of two things: a hype-drop site (black background, countdowns, raffles) or a marketplace (carousels, badges everywhere). I wanted something that felt **Indian, local and a bit funny**, so I built the store around a **kirana**: the neighbourhood shop where the owner knows you, prices are on stickers, and you leave with a hand-torn bill.

**Kicks Kirana** sells pairs from small Indian labels (all made up: Gully Labs, Paavla, Dhool, Monsoon Runners…). Everything in the visual language comes from the counter of that shop:

| Kirana thing | Where it shows up |
|---|---|
| Painted shop-sign lettering | Condensed, all-caps display type (Big Shoulders Display) for headlines and product names |
| Marigold price stickers | The round, tilted discount sticker on every product card |
| Shelf numbers | "No. 07" on each card; the listing is called *The shelf* |
| The noticeboard | A slow ticker of shop rules ("Free delivery on bags of ₹999 and above") |
| The paper bill | The price breakdown is a strip of paper with a torn zig-zag edge |
| Tear-off coupons | Coupons are tickets with punched notches and a dashed perforation |
| The rubber stamp | On success, the receipt prints out of a slot and gets stamped PAID |
| The shop board and awning | The logo: a dark signboard with a striped kirana awning over a sneaker on the counter |
| The stamp on the carry bag | A round shop seal ("Kicks Kirana ✱ Indie sneaker store ✱ Indiranagar, Bengaluru") on the hero and empty bag |

## Brand assets

- **Logo.** Drawn by hand as SVG on a 48-unit grid (`src/components/brand/LogoMark.tsx`). I checked it at 240px, 32px and 16px: the awning stripes still read at favicon size, which a plain "KK" monogram never did. The same artwork is `public/favicon.svg`.
- **Seal.** `ShopSeal.tsx` sets the shop line on a circular path around the mark. It is decorative and hidden from screen readers, since the name is always written out next to it.
- **Photography.** Editorial photos (the hero, empty bag, no results, the error state and the 404) are real street photos from India and of sneakers on the street, not illustrations. They live in one file, `src/data/photos.ts`, each with alt text, a caption and a focus point so crops keep the shoes in frame.
- **Payment logos.** Checkout shows the real UPI, Visa, Mastercard, RuPay, Google Pay, PhonePe, Paytm and bank marks in their own colours, like the payment pages people already trust. They're official SVGs (sources in `src/assets/payments/README.md`), shown as `<img>` and only loaded on the checkout page. The card number field swaps to the detected brand's logo as you type.
- **Icons and sharing.** `apple-touch-icon.png`, 192/512 icons with a web manifest, and a 1200×630 `og-image.png` for link previews, rendered from the same logo, fonts and hero photo.

## Loud shop, calm counter

The brief asks for a bold UI, but also says checkout "has to earn trust. It should feel calm, secure and professional." So the design changes mood on purpose:

- **Listing, bag, coupons:** loud. Huge condensed type, marigold stickers, the ticker, playful copy.
- **Checkout:** quiet. The header drops the bag icon and shows "Secure checkout", headings switch to the regular sans, no stickers, lots of space, numbered steps, and the order summary is always in view (side panel on desktop, sticky bar on mobile).
- **Success:** loud again, but earned. "ORDER PLACED." in display type, with the receipt printing and getting stamped.

## Colour and type

- **Paper** `#F0EFE9` background, **ink** `#141413` text, and one accent, **marigold** `#FFB81C`, used for stickers, highlights and the 3px "underline" under primary buttons. Green is only for savings, red only for errors. All text pairs pass WCAG AA.
- **Big Shoulders Display** (signage) + **Bricolage Grotesque** (warm, readable body text with optical sizing) + **IBM Plex Mono** for coupon codes and order IDs (things people read out or type).
- Prices use tabular figures so columns line up like a bill. I first set prices in the mono font, but Plex Mono's slashed zero made "₹300" look struck through at small sizes, which is a terrible thing to happen next to an MRP. Prices moved to the sans.

## Key decisions

1. **One pricing function.** `computeTotals()` in `lib/pricing.ts` is the only code that does money maths. The bag, coupon list, checkout and receipt all use it, so totals can't disagree. It has unit tests for delivery thresholds, flat and percentage coupons, caps, rounding and expired codes.
2. **Free delivery is judged before the coupon.** The brief says "free delivery above ₹999" without saying before or after the coupon. If it were after, applying a coupon could *add* ₹49 delivery, which feels like a trick. So it's based on the bag value after product discounts, before the coupon. I read "above ₹999" as ₹999 and up, and the copy says "₹999 and above" so there's no ambiguity for the shopper.
3. **Coupons explain themselves.** Each coupon shows what it saves *on this bag*, in rupees. Unavailable ones say exactly what's missing ("Add ₹240 more to unlock", "Add 1 more pair to unlock", "Expired on 15 Nov 2026"). The best one is marked. If removing a pair knocks the coupon off, a note explains it, and **Undo** restores both the pair and the coupon.
4. **Errors are written for people.** "We couldn't find 'FREESHOES'. Check the spelling and try again." rather than "Invalid code". Fields only show errors after you leave them or try to submit, not while you type.
5. **The Pay button tells you why it's disabled.** Under it: "Pick a UPI app to continue", "Finish your card details to continue", and so on. When it's ready it says "Paying with Mastercard •••• 4444".
6. **Double-pay protection** uses a ref flag as well as state, because two taps in the same frame both see the old state. The processing dialog can't be dismissed with Esc.
7. **Persistence.** Bag, coupon, wishlist, saved addresses, last payment method and the last receipt are in localStorage, so refreshing on any screen (including the receipt) works. Two open tabs stay in sync.
8. **Filters live in the URL**, so refresh and the back button work as you'd expect.
9. **No component kit.** Everything is built on the design tokens. Sheets use the native `<dialog>` element, which gives focus trapping and Esc handling without a library.

## Trade-offs

- **Bundle size.** The main chunk is about 177 KB gzipped, mostly React DOM, React Router and Motion. I lazy-load coupons, checkout and success. With more time I'd use Motion's `LazyMotion` to cut its share.
- **Catalogue lookups are synchronous.** The listing "fetches" products through a mock API with latency (to show loading and error states), but the bag looks products up directly from the data module. With a real backend, the bag would store a price snapshot and re-validate on checkout.
- **Mock payment is very simple.** `fail@upi` is the only scripted failure. Card numbers are validated (length, brand, Luhn, expiry) but never "charged".
- **Stock isn't reserved.** Quantity steppers respect stock, but two tabs could both take the last pair. A real backend would reserve stock at checkout.
- **Images are Unsplash photos.** I picked the brand photos (hero, empty states, 404) to avoid big-brand logos, but some product photos still show them. Fine for a demo; a real store would shoot its own products.
- **Screenshot-level visual tests** aren't automated. Logic is unit-tested; the UI was checked by hand at 360, 375, 800 and 1440px.

## What I'd do with more time

- Component tests (Testing Library) for the bag and checkout flows, plus one Playwright run of the full happy path and the failure path.
- A product detail page with a size guide, and "notify me" for sold-out sizes.
- Pincode lookup to auto-fill city and state, and delivery dates that depend on the pincode.
- A real receipt PDF instead of the browser's print-to-PDF.
- A dark "night shift" theme.
- Analytics on where people drop off between bag and payment.
