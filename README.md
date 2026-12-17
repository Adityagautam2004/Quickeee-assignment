# Kicks Kirana

A neighbourhood sneaker shop for independent Indian labels: the last five screens before “order placed”.

**Listing → Bag → Coupons → Checkout → Success.** Web, responsive from 360px phones to 1440px+ desktops. No backend: products, coupons and payments are mocked in the browser.

- **Live:** https://kicks-kirana.vercel.app/
- **Video walkthrough (listing to success):** [Google Drive](https://drive.google.com/file/d/1gOgpDKZ5kpVbh-2LzTRKoTxF-V306d7T/view?usp=sharing)
- **Screenshots:** [below](#screenshots), in [`Screenshots/`](Screenshots/), and on [Google Drive](https://drive.google.com/drive/folders/1qJ-2WPKOMZdIPFAo0ExAQZS0ANlm6DGd?usp=sharing)
- **Design thinking and trade-offs:** [docs/THOUGHT_PROCESS.md](docs/THOUGHT_PROCESS.md)
- **Why this stack:** [docs/STACK_DECISIONS.md](docs/STACK_DECISIONS.md)

---

## Screenshots

Desktop (1440px) and mobile (375px) for all five screens. Full set in [`Screenshots/`](Screenshots/).

| Screen | Desktop | Mobile |
|---|---|---|
| 1. Listing | <img src="Screenshots/L-Listing-1.png" width="420" alt="Listing on desktop"> | <img src="Screenshots/M-Listing-1.png" width="180" alt="Listing on mobile"> |
| 2. Bag | <img src="Screenshots/L-Bag.png" width="420" alt="Bag on desktop"> | <img src="Screenshots/M-Bag-1.png" width="180" alt="Bag on mobile"> |
| 3. Coupons | <img src="Screenshots/L-Coupons-1.png" width="420" alt="Coupons on desktop"> | <img src="Screenshots/M-Coupons-1.png" width="180" alt="Coupons on mobile"> |
| 4. Checkout | <img src="Screenshots/L-Checkout-1.png" width="420" alt="Checkout on desktop"> | <img src="Screenshots/M-Checkout-1.png" width="180" alt="Checkout on mobile"> |
| 5. Success | <img src="Screenshots/L-Success.png" width="420" alt="Order success receipt on desktop"> | <img src="Screenshots/M-Success-1.png" width="180" alt="Order success receipt on mobile"> |

Also in the folder: filters (`L-Filter`, `M-Filter`), a second listing view, coupon applied in the bag, the second checkout step and the full mobile receipt.

---

## Run it

Needs Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Unit tests for pricing, coupons, payment validation and catalogue filters |
| `npm run lint` | Lint with oxlint |

> If your machine has `NODE_ENV=development` set globally, `npm run build` will bundle React's development build. Unset it (or run `NODE_ENV=production npm run build`). Vercel sets this correctly on its own.

### Deploy

It's a static single-page app. On Vercel: import the repo, framework preset **Vite**, no environment variables. `vercel.json` rewrites every path to `index.html` so deep links like `/bag/coupons` work on refresh.

---

## Stack

| Need | Choice |
|---|---|
| UI | React 19 + TypeScript |
| Build | Vite |
| Routing | React Router (data router, lazy routes) |
| Shared state + persistence | Zustand with `persist` (localStorage) |
| Styling | Tailwind CSS v4 + CSS custom-property design tokens |
| Motion | Motion (formerly Framer Motion) |
| Toasts | Sonner |
| Icons | Phosphor |
| Fonts | Big Shoulders Display, Bricolage Grotesque, IBM Plex Mono (self-hosted via Fontsource) |
| Tests | Vitest |

The reasoning for each, and what I compared it against, is in [docs/STACK_DECISIONS.md](docs/STACK_DECISIONS.md).

---

## Things to try

| Try this | What you'll see |
|---|---|
| Add a ₹899 Everyday Plimsoll only | ₹49 delivery and “Add ₹100 more for free delivery” |
| Apply `LACEUP15`, then remove pairs until the bag is under ₹2,499 | The coupon drops off, with a note explaining why. **Undo** brings the pair and the coupon back |
| Type `diwali500`, `SAVE 10` or `FREESHOES` in the coupon box | Three different, specific error messages |
| Put two pairs in the bag and open Coupons | `PAIRUP20` unlocks and is marked best for the bag |
| Get the total over ₹5,000 at checkout | Cash on delivery is disabled, with the reason |
| UPI ID `fail@upi` | Mock payment failure, then Retry |
| Card `4111 1111 1111 1111` / `5555 5555 5555 4444`, any future expiry, any 3-digit CVV | Brand detection, grouping, Luhn check |
| Double-click **Pay** | Only one payment goes through |
| Refresh on any screen | Bag, coupon, wishlist and the last receipt all survive |
| Add `?catalog=fail` to the listing URL | The listing's error state with retry |
| Search `zzzz`, or open `/nowhere` | The designed empty-results and 404 states |

Everything is mocked. No real gateway is connected and no card details are stored or sent anywhere.

---

## Project structure

```
src/
  data/          Static data: products, coupons, banks, saved addresses, shared types
  lib/           Pure logic, no React: pricing, coupon rules, payment validators,
                 catalogue filtering, dates, money formatting, mock gateway (+ tests)
  store/         Zustand stores: bag (lines, coupon, wishlist) and checkout (addresses,
                 last method, last order). Both persist to localStorage
  hooks/         React glue: catalogue fetching, URL-synced filters, payment form state
  api/           Mock catalogue “API” with latency and a failure switch
  components/    UI by area: brand (logo, seal), layout, product, bag, checkout, ui (primitives)
  screens/       One file per route
  router.tsx     Routes; coupons, checkout and success are lazy-loaded
  index.css      Design tokens and the few hand-written component styles
public/          Favicon, app icons, web manifest and the link-preview image
```

Brand photography is from [Unsplash](https://unsplash.com) and listed in `src/data/photos.ts`; the logo and seal are hand-drawn SVG.

Data, state and components are kept apart:

- **`lib/pricing.ts` is the only place money is calculated.** The bag, coupons page, checkout summary and receipt all read the same `computeTotals()` result, so the numbers can't drift between screens. It's covered by unit tests.
- **Stores hold facts, not derived numbers.** The bag stores `{ productId, size, qty }` lines and a coupon code. Totals are always recalculated, never saved.
- **Screens compose, components render, `lib/` decides.** Coupon eligibility, card validation and filtering are plain functions you can test without a browser.

---

## Rules I implemented (and the calls I made where the brief was open)

- **Money** is whole rupees, formatted with `Intl.NumberFormat('en-IN')`: ₹1,299, ₹12,499, ₹12,49,900.
- **Discount %** on cards is `(MRP − price) / MRP`, rounded to the nearest whole number.
- **Free delivery** applies when the bag (after product discounts, *before* the coupon) is **₹999 or more**. Below that, delivery is ₹49. I judge it before the coupon so applying a coupon can never suddenly add a delivery fee.
- **Coupons:** one at a time. Minimum order is checked against the same pre-coupon value. Percentage coupons are floored to whole rupees and capped. A coupon can never discount more than the bag. If the bag changes and the coupon no longer qualifies, it's removed and the shopper is told why.
- **Cash on delivery** only when the amount payable is **under ₹5,000** (₹5,000 exactly is not allowed).
- **After payment** the bag is cleared as the order is placed, so going back can't pay twice. “Continue shopping” also clears it, as the brief asks.

---

## Accessibility

- Semantic landmarks, one `h1` per screen, and focus moves to the new heading on navigation.
- Every input has a visible label. Errors are linked with `aria-describedby` and only appear after a field is left or submitted.
- Visible focus rings everywhere. Native `<dialog>` for sheets (focus trap, Esc, focus return).
- Live regions for the bag count, free-delivery progress and toasts.
- Touch targets of at least 40×40px, most 44px+. Text contrast checked to WCAG AA.
- `prefers-reduced-motion` turns off the ticker, shimmer and entrance animations.

---

Made with ❤️ by Aditya Gautam
