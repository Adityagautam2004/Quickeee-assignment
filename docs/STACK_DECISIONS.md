c# Why this stack

The brief: five screens, no backend, web or mobile, 5 days, "clean, working code", and *I have to explain every line in the review call*. That last point drove most of these choices. I picked the smallest set of well-known tools that does the job properly, and I avoided anything I couldn't explain plainly.

For each decision: the need, the options I considered, what I picked and why.

---

## 1. Platform: responsive web app

**Need:** must work from a 360px phone to a 1440px desktop, be deployed to a live link, and be easy for a reviewer to open.

**Options:** a native app (React Native / Flutter), or a responsive web app.

**Picked: responsive web.** A link opens instantly on any device, with nothing to install. One codebase covers phone and desktop, and the brief's checkout asks for different layouts per size (sticky bar on mobile, side panel on desktop), which CSS handles well. A native app would have meant a screen recording instead of a live link.

## 2. React 19 + TypeScript

**Need:** a component model for five screens that share a lot of parts (bill, price, sheets, fields), and types to keep money and coupon logic honest.

**Options:** React, Vue, Svelte, plain HTML/JS.

**Picked: React + TypeScript.** It's the framework I know best and can defend line by line, and it's what most teams hire for. TypeScript catches real bugs here: a `Coupon` is either `flat` or `percent`, a payment method is one of four strings, a size is one of six numbers. Svelte would have been less code, but I'd be less fluent explaining it under questions.

## 3. Vite (not Next.js)

**Need:** a fast dev loop and a static build I can deploy anywhere.

**Options:** Vite, Next.js, Create React App (deprecated).

**Picked: Vite.** There's no server here. Everything is client state: the bag, coupons, the mock payment. Next.js shines with server rendering, data fetching and SEO, and none of that applies. It would add concepts (server vs client components, `"use client"`, hydration) that I'd have to explain without them earning their place. Vite gives a plain SPA with instant reloads and a static `dist/` folder.

## 4. React Router (data router, lazy routes)

**Need:** five screens with real URLs, so refresh and the back button work and every screen can be linked directly.

**Options:** React Router, TanStack Router, a hand-rolled `useState` screen switcher.

**Picked: React Router.** It's the standard and well understood. Real URLs matter here: refreshing on `/checkout` should keep you on checkout, and `/order/KK…` should show the receipt. I use:

- **Route `handle`s** for the page title and the calm checkout header.
- **Lazy routes** for coupons, checkout and success, so the first screen ships less JavaScript.
- **`useSearchParams`** for listing filters. Sort, category, size, price and search live in the URL, so they survive refresh and the back button undoes a filter.

## 5. Zustand (with `persist`) for state

**Need:** the bag, the coupon and the wishlist are shared by every screen, have to stay in sync, and must survive a refresh.

**Options:**

| Option | Verdict |
|---|---|
| React Context + `useReducer` | Workable, but every consumer re-renders on any change, and I'd hand-write the localStorage sync |
| Redux Toolkit | Solid, but a lot of ceremony (slices, store, provider, typed hooks) for two small stores |
| **Zustand** | A store is one function. Components subscribe to just the slice they need. `persist` handles localStorage in two lines |

**Picked: Zustand.** It's about 1 KB, has no provider, and reads like plain JavaScript, which makes it easy to explain. Two design rules:

1. **Store facts, derive numbers.** The bag stores `{ productId, size, qty }` and a coupon code. Totals are never stored. `useTotals()` recalculates them with the pure `computeTotals()`, so no screen can show a stale total.
2. **Rules live in the store actions.** When a line changes, the store re-checks the coupon and drops it (with a reason) if the bag no longer qualifies. So "coupon follows its rules" holds no matter which screen made the change.

A `storage` event listener also keeps two open tabs in sync.

## 6. Tailwind CSS v4 + design tokens

**Need:** a fully custom look (not a component library's look), consistent spacing and type, and fast iteration.

**Options:** plain CSS / CSS Modules, Tailwind, a component kit (MUI, Chakra, shadcn/ui).

**Picked: Tailwind v4 with my own tokens.** The brief explicitly doesn't want "a template with the logo swapped", so I didn't use a component kit. Tailwind v4's `@theme` lets me define the design system once (colours like `paper`, `ink`, `marigold`, the three font families, easing curves) and use it everywhere as utilities. The few things that are art rather than layout are written as plain CSS in `index.css`: the torn-edge bill, the punched coupon ticket, the price sticker, the bottom sheet. That's where CSS reads better than utilities.

## 7. Native `<dialog>` instead of a modal library

**Need:** the size picker, filters, address picker and bill all open as sheets that must be accessible.

**Options:** Radix Dialog, Headless UI, or native `<dialog>`.

**Picked: native `<dialog>` with `showModal()`.** Browsers now give you a focus trap, Esc to close, an inert page behind and focus returned to the trigger, all for free. One small `Sheet` component wraps it. It's a bottom sheet on phones and a centred panel from tablet up, animated with CSS `@starting-style`. No dependency, and it's easy to explain.

## 8. Motion (formerly Framer Motion)

**Need:** a few meaningful animations: the bag count ticking, items sliding out of the bag, the free-delivery bar filling, and the receipt printing then getting stamped on success.

**Options:** CSS only, Motion, GSAP.

**Picked: Motion, used sparingly.** CSS handles the simple things (hover, sheets, shimmer). Motion is used where CSS struggles: animating items *out* when removed (`AnimatePresence`), layout shifts when the list reflows, and spring physics on the stamp. `MotionConfig reducedMotion="user"` respects the OS setting everywhere. GSAP is more powerful but overkill here.

## 9. Small supporting choices

| Need | Choice | Why |
|---|---|---|
| Toasts with an Undo button | **Sonner** | Accessible (live region), tiny API, supports action buttons. Styled to match |
| Icons | **Phosphor** | More character than the default Lucide set every AI-generated UI uses. Consistent weights, tree-shakeable |
| Fonts | **Fontsource** (self-hosted) | No request to Google at runtime, works offline, `font-display: swap` |
| Tests | **Vitest** | Same config as Vite, Jest-compatible API, runs the pure `lib/` logic in about a second |
| Lint | **oxlint** | Came with the Vite template, very fast, includes React hooks rules |
| Images | **Unsplash** URLs with size params | Free licence, resized by Unsplash's CDN. Product photos at 900px; brand photos get a `srcset` (480–1600px) so phones download less. Hero is eager with `fetchpriority="high"`, everything else lazy |
| Logo and seal | **Hand-written SVG components** | No logo generator or icon pack. Inline SVG uses the same colour tokens, stays sharp at any size and adds no request. PNG icons and the link-preview image were rendered from the same SVG |

## 10. What I deliberately didn't add

- **A form library (React Hook Form, Formik) or a schema library (Zod).** The forms are small, and the validation rules are specific (Luhn, UPI handle, Indian pincode and mobile number). Plain functions in `lib/payment.ts` are easier to test and explain.
- **A data-fetching library (TanStack Query).** There's one mock fetch. A 30-line `useCatalog` hook with loading, error and retry is enough.
- **A UI kit.** It would fight the custom visual identity.

## Plugins and tools used while building

- **21st.dev**: browsed product-card, checkout and number-input components for patterns. The "receipt checkout" idea there nudged the bill and receipt concept. Nothing was copied; everything was rebuilt in this design system.
- **Baymard Institute research**: checkout guidance (inline validation timing, card auto-formatting, order summary placement, coupon field pitfalls).
- **Real stores** (VegNonVeg, Superkicks, Crepdog Crew, END., Kith; Myntra-style coupon lists) for category conventions to keep and clichés to avoid.
