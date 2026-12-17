import { Heart } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { discountPercent, isSoldOut } from '../../data/products'
import type { Product } from '../../data/types'
import { useBag } from '../../store/bag'
import { Price } from '../ui/Price'

interface ProductCardProps {
  product: Product
  onAdd: (p: Product) => void
  feature?: boolean
  index: number
}

export function ProductCard({ product: p, onAdd, feature = false, index }: ProductCardProps) {
  const saved = useBag((s) => s.wishlist.includes(p.id))
  const toggleWishlist = useBag((s) => s.toggleWishlist)
  const off = discountPercent(p)
  const soldOut = isSoldOut(p)
  const lowStock = p.sizes.reduce((n, s) => n + s.stock, 0) <= 8 && !soldOut

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.03, ease: [0.2, 0.8, 0.2, 1] }}
      className={`group relative flex flex-col ${feature ? 'sm:col-span-2 sm:grid sm:grid-cols-[1.15fr_1fr] sm:gap-6' : ''}`}
      aria-labelledby={`p-${p.id}`}
    >
      <div className="relative">
        <Gallery product={p} feature={feature} />

        <span className="label-mono pointer-events-none absolute top-3 left-3 rounded-xs bg-paper/90 px-1.5 py-0.5 text-ink">
          No.&nbsp;{String(p.shelfNo).padStart(2, '0')}
        </span>

        <button
          type="button"
          onClick={() => toggleWishlist(p.id)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${p.name} from saved` : `Save ${p.name} for later`}
          className="absolute top-2 right-2 grid h-11 w-11 place-items-center rounded-full bg-paper/90 transition-transform hover:scale-105 active:scale-95"
        >
          <motion.span key={String(saved)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="grid">
            <Heart size={22} weight={saved ? 'fill' : 'regular'} className={saved ? 'text-stop' : ''} aria-hidden />
          </motion.span>
        </button>

        {off > 0 && !soldOut && (
          <span
            aria-hidden
            className={`sticker absolute -bottom-4 left-3 rotate-[-8deg] ${feature ? 'h-20 w-20 text-[1.6rem]' : 'h-14 w-14 text-[1.1rem]'}`}
          >
            <span>
              {off}%
              <br />
              <span className="text-[0.6em]">off</span>
            </span>
          </span>
        )}
      </div>

      <div className={`flex flex-1 flex-col ${feature ? 'pt-8 sm:justify-end sm:pt-0 sm:pb-2' : 'pt-7'}`}>
        {feature && <p className="label-mono mb-3 text-ink-2">The shop’s pick this week</p>}
        <p className="label-mono text-ink-2">
          {p.brand}
          <span aria-hidden> · </span>
          <span className="sr-only">, colourway </span>
          {p.colorway}
        </p>
        <h3
          id={`p-${p.id}`}
          className={`display mt-1.5 ${feature ? 'text-[clamp(2.75rem,5vw,4.5rem)]' : 'text-[1.9rem]'}`}
        >
          {p.name}
        </h3>
        <Price price={p.price} mrp={p.mrp} className="mt-2" size={feature ? 'lg' : 'md'} />
        <p className="mt-1 min-h-5 text-[0.8125rem] text-ink-3">
          {soldOut ? 'Sold out in every size' : p.note ?? (lowStock ? 'Last few pairs' : p.isNew ? 'New on the shelf' : '')}
        </p>
        <div className="mt-auto pt-3">
          <button
            type="button"
            className={`btn ${feature ? 'btn-ink' : 'btn-ghost'} btn-sm w-full`}
            onClick={() => onAdd(p)}
            disabled={soldOut}
            aria-label={soldOut ? `${p.name} is sold out` : `Add ${p.name} to bag, choose size`}
          >
            {soldOut ? 'Sold out' : 'Add to bag'}
          </button>
        </div>
      </div>
    </motion.article>
  )
}

/**
 * Two photos per pair. On a mouse, hovering swaps to the second one.
 * On touch, the photos sit in a scroll-snap strip you can swipe, with dots.
 */
function Gallery({ product: p, feature }: { product: Product; feature: boolean }) {
  const [active, setActive] = useState(0)
  const ratio = feature ? 'aspect-[4/5] sm:aspect-auto sm:h-full sm:min-h-[26rem]' : 'aspect-[4/5]'

  return (
    <div className={`relative overflow-hidden rounded-xs bg-sunk ${ratio}`}>
      {/* Touch: swipeable strip. */}
      <div
        className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto [@media(hover:hover)]:hidden"
        onScroll={(e) => {
          const el = e.currentTarget
          setActive(Math.round(el.scrollLeft / el.clientWidth))
        }}
        aria-label={`${p.name} photos, swipe to see more`}
        role="group"
      >
        {p.images.map((im, i) => (
          <img
            key={im.src}
            src={im.src}
            alt={i === 0 ? im.alt : ''}
            loading="lazy"
            decoding="async"
            className="h-full w-full shrink-0 snap-center object-cover"
          />
        ))}
      </div>
      {p.images.length > 1 && (
        <div className="pointer-events-none absolute right-3 bottom-3 flex gap-1 [@media(hover:hover)]:hidden" aria-hidden>
          {p.images.map((im, i) => (
            <span key={im.src} className={`h-1.5 rounded-full bg-ink transition-all ${i === active ? 'w-4' : 'w-1.5 opacity-40'}`} />
          ))}
        </div>
      )}

      {/* Mouse: hover swap. */}
      <div className="hidden h-full [@media(hover:hover)]:block">
        <img
          src={p.images[0].src}
          alt={p.images[0].alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        {p.images[1] && (
          <img
            src={p.images[1].src}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
      </div>
    </div>
  )
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden className="flex flex-col">
      <div className="skeleton aspect-[4/5] rounded-xs" />
      <div className="skeleton mt-7 h-3 w-2/3 rounded-xs" />
      <div className="skeleton mt-3 h-7 w-3/4 rounded-xs" />
      <div className="skeleton mt-3 h-4 w-1/2 rounded-xs" />
      <div className="skeleton mt-6 h-10 w-full rounded-xs" />
    </div>
  )
}
