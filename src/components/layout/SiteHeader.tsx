import { HandbagSimple, Heart, LockSimple } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, NavLink } from 'react-router'
import { useBag, useItemCount } from '../../store/bag'
import { Wordmark } from './Wordmark'

export function SiteHeader({ calm }: { calm: boolean }) {
  return (
    <header
      className="no-print sticky top-0 z-30 border-b-2 border-ink bg-paper/95 backdrop-blur-sm"
      style={{ height: 'var(--header-h)' }}
    >
      <div className="mx-auto flex h-full max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Link to="/" className="-ml-1 rounded-xs px-1" aria-label="Kicks Kirana, back to the shelf">
          <Wordmark />
        </Link>
        {calm ? <CalmNav /> : <ShopNav />}
      </div>
    </header>
  )
}

function ShopNav() {
  const wishCount = useBag((s) => s.wishlist.length)
  return (
    <nav aria-label="Shop" className="flex items-center gap-1 sm:gap-2">
      <Link
        to="/?saved=1"
        className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-sunk"
        aria-label={`Saved pairs, ${wishCount} ${wishCount === 1 ? 'pair' : 'pairs'}`}
      >
        <Heart size={24} weight={wishCount ? 'fill' : 'regular'} aria-hidden />
        {wishCount > 0 && (
          <span className="num absolute top-1 right-0.5 min-w-4 text-center text-[0.625rem] font-semibold">
            {wishCount}
          </span>
        )}
      </Link>
      <BagLink />
    </nav>
  )
}

function BagLink() {
  const count = useItemCount()
  return (
    <NavLink
      to="/bag"
      className="relative flex h-11 items-center gap-2 rounded-full pr-1 pl-3 hover:bg-sunk aria-[current=page]:bg-sunk"
      aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}
    >
      <HandbagSimple size={24} aria-hidden />
      <span className="hidden text-sm font-semibold sm:inline">Bag</span>
      <span className="relative grid h-8 min-w-8 place-items-center overflow-hidden rounded-full bg-marigold px-1.5">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={count}
            className="num text-sm font-semibold"
            initial={{ y: -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 14, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="sr-only" aria-live="polite">
        {count} in bag
      </span>
    </NavLink>
  )
}

function CalmNav() {
  return (
    <p className="flex items-center gap-2 text-sm font-medium text-ink-2">
      <LockSimple size={18} weight="bold" aria-hidden />
      <span>Secure checkout</span>
    </p>
  )
}
