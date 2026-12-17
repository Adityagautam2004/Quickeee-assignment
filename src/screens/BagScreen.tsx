import { ArrowRight, Info, X } from '@phosphor-icons/react'
import { AnimatePresence } from 'motion/react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { BagLineItem } from '../components/bag/BagLineItem'
import { Bill } from '../components/bag/Bill'
import { CouponRow } from '../components/bag/CouponRow'
import { FreeDeliveryMeter } from '../components/bag/FreeDeliveryMeter'
import { ShopSeal } from '../components/brand/ShopSeal'
import { Photo } from '../components/ui/Photo'
import { PHOTOS } from '../data/photos'
import { PRODUCTS_BY_ID } from '../data/products'
import { useStickyBar } from '../hooks/useStickyBar'
import { formatINR } from '../lib/money'
import { useBag, useTotals, type BagLine } from '../store/bag'

export function BagScreen() {
  const lines = useBag((s) => s.lines)
  const couponNotice = useBag((s) => s.couponNotice)
  const dismissNotice = useBag((s) => s.dismissCouponNotice)
  const totals = useTotals()
  const navigate = useNavigate()

  if (lines.length === 0) return <EmptyBag />

  const handleRemove = (line: BagLine) => {
    const { couponCode } = useBag.getState()
    const removed = useBag.getState().remove(line.id)
    if (!removed) return
    const name = PRODUCTS_BY_ID[line.productId]?.name ?? 'Pair'
    toast(`${name} removed`, {
      description: `UK ${line.size} · qty ${line.qty}`,
      duration: 7000, // long enough to notice and undo
      action: {
        label: 'Undo',
        onClick: () => {
          const s = useBag.getState()
          s.restore(removed.line, removed.index)
          // If removing it had knocked the coupon off, put the coupon back too.
          if (couponCode && !s.couponCode) s.applyCoupon(couponCode)
        },
      },
    })
  }

  const handleMoveToWishlist = (line: BagLine) => {
    useBag.getState().moveToWishlist(line.id)
    toast(`${PRODUCTS_BY_ID[line.productId]?.name ?? 'Pair'} saved for later`, {
      description: 'Find it under Saved on the shelf.',
    })
  }

  return (
    <div className="mx-auto max-w-[90rem] px-4 pt-8 pb-[calc(var(--sticky-bar-h,0px)+2rem)] sm:px-6 lg:px-10 lg:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-5">
        <h1 className="display text-[clamp(3.5rem,11vw,7.5rem)] leading-[0.82]">Your bag</h1>
        <p className="num text-sm text-ink-2">
          {totals.itemCount} {totals.itemCount === 1 ? 'pair' : 'pairs'} · {formatINR(totals.payable)}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <FreeDeliveryMeter totals={totals} />

          {couponNotice && (
            <div role="status" className="mt-4 flex items-start gap-3 rounded-xs bg-marigold-soft px-4 py-3 text-sm">
              <Info size={20} weight="fill" className="mt-px shrink-0" aria-hidden />
              <p className="flex-1">{couponNotice}</p>
              <button type="button" onClick={dismissNotice} aria-label="Dismiss" className="-m-2 grid h-9 w-9 place-items-center">
                <X size={16} weight="bold" aria-hidden />
              </button>
            </div>
          )}

          <ul className="mt-2" aria-label="Items in your bag">
            <AnimatePresence initial={false}>
              {lines.map((line) => (
                <BagLineItem key={line.id} line={line} onRemove={handleRemove} onMoveToWishlist={handleMoveToWishlist} />
              ))}
            </AnimatePresence>
          </ul>

          <Link to="/" className="link mt-6 inline-block text-sm">
            ← Keep shopping
          </Link>
        </div>

        <aside className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
          <CouponRow totals={totals} />
          <Bill totals={totals} className="mt-5" />
          <button type="button" className="btn btn-ink mt-5 hidden w-full lg:flex" onClick={() => navigate('/checkout')}>
            Continue to checkout <ArrowRight size={18} weight="bold" aria-hidden />
          </button>
        </aside>
      </div>

      <MobileCheckoutBar payable={totals.payable} onContinue={() => navigate('/checkout')} />
    </div>
  )
}

function MobileCheckoutBar({ payable, onContinue }: { payable: number; onContinue: () => void }) {
  const ref = useStickyBar<HTMLDivElement>()
  return (
    <div
      ref={ref}
      className="fixed inset-x-0 z-30 flex items-center gap-4 border-t-2 border-ink bg-paper px-4 py-3 lg:hidden"
      style={{ bottom: 'var(--footer-h)' }}
    >
      <div className="min-w-0">
        <p className="text-xs text-ink-2">To pay</p>
        <p className="num text-lg font-semibold">{formatINR(payable)}</p>
      </div>
      <button type="button" className="btn btn-ink flex-1" onClick={onContinue}>
        Checkout <ArrowRight size={18} weight="bold" aria-hidden />
      </button>
    </div>
  )
}

function EmptyBag() {
  const savedCount = useBag((s) => s.wishlist.length)
  return (
    <div className="mx-auto grid max-w-[90rem] items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:px-10 lg:py-24">
      <div>
        <h1 className="display text-[clamp(3.5rem,11vw,7rem)] leading-[0.82]">
          <span className="block">Your bag</span>{' '}
          <span className="block">is empty</span>
        </h1>
        <p className="mt-5 max-w-md text-lg text-ink-2">
          The shelf isn’t, though. Fourteen pairs from independent Indian labels, most of them under ₹5,000.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link to="/" className="btn btn-ink">
            Back to the shelf <ArrowRight size={18} weight="bold" aria-hidden />
          </Link>
          {savedCount > 0 && (
            <Link to="/?saved=1" className="link">
              See your {savedCount} saved {savedCount === 1 ? 'pair' : 'pairs'}
            </Link>
          )}
        </div>
      </div>
      <div className="relative mx-auto w-full max-w-md">
        <Photo
          photo={PHOTOS.emptyBag}
          priority
          sizes="(min-width: 48rem) 28rem, 100vw"
          frameClassName="aspect-[4/3] md:aspect-[4/5]"
        />
        <ShopSeal className="absolute -top-6 -right-2 w-20 rotate-[12deg] drop-shadow-[3px_3px_0_var(--color-ink)] sm:w-28 md:-right-8" />
      </div>
    </div>
  )
}
