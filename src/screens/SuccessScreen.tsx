import { ArrowRight, DownloadSimple, ShareNetwork, Truck } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { Wordmark } from '../components/layout/Wordmark'
import { formatDate, formatDateTime, formatWeekday, parseISODate } from '../lib/dates'
import { formatINR, formatINRDiscount } from '../lib/money'
import { useBag } from '../store/bag'
import { useCheckout, type Order } from '../store/checkout'

export function SuccessScreen() {
  const { orderId } = useParams()
  const order = useCheckout((s) => s.lastOrder)
  const navigate = useNavigate()

  if (!order || order.id !== orderId) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="display text-5xl">Receipt not found</h1>
        <p className="mt-4 text-ink-2">
          We only keep the receipt for your latest order on this device. If you just paid, your order is safe.
        </p>
        <Link to="/" className="btn btn-ink mt-8">
          Back to the shelf
        </Link>
      </div>
    )
  }

  const continueShopping = () => {
    useBag.getState().clear()
    navigate('/')
  }

  const share = async () => {
    const text = `Kicks Kirana order ${order.id}: ${order.items.length} ${order.items.length === 1 ? 'item' : 'items'}, ${formatINR(order.payable)}. Arriving ${formatWeekday(parseISODate(order.deliveryDate))}.`
    try {
      if (navigator.share) {
        await navigator.share({ title: `Order ${order.id}`, text })
      } else {
        await navigator.clipboard.writeText(text)
        toast('Order summary copied', { description: 'Paste it anywhere to share.' })
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return // shopper closed the share sheet
      toast('Couldn’t share right now.')
    }
  }

  const firstName = order.address.name.split(' ')[0]
  const isCod = order.method === 'cod'

  return (
    <div className="mx-auto max-w-[68rem] px-4 pt-8 pb-16 sm:px-6 lg:pt-14">
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_27rem] lg:gap-16">
        <div className="no-print lg:sticky lg:top-[calc(var(--header-h)+3.5rem)]">
          <motion.h1
            className="display text-[clamp(4rem,13vw,9rem)] leading-[0.8]"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <span className="block">Order</span>{' '}
            <span className="block">placed.</span>
          </motion.h1>
          <p className="mt-6 max-w-md text-lg text-ink-2">
            Thanks, {firstName}. {isCod ? 'Keep ' + formatINR(order.payable) + ' ready for the delivery partner.' : 'Your payment went through.'}{' '}
            We’ll pack your {order.items.length === 1 ? 'pair' : 'pairs'} tomorrow morning.
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-xs border-[1.5px] border-ink bg-card px-4 py-3">
            <Truck size={24} weight="bold" className="mt-0.5 shrink-0" aria-hidden />
            <div>
              <p className="font-semibold">
                Arriving {formatWeekday(parseISODate(order.deliveryDate))}, {order.deliveryWindow}
              </p>
              <p className="text-sm text-ink-2">
                {order.address.line1}, {order.address.city} {order.address.pincode}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className="btn btn-ink" onClick={continueShopping}>
              Continue shopping <ArrowRight size={18} weight="bold" aria-hidden />
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
              <DownloadSimple size={18} weight="bold" aria-hidden /> Save receipt
            </button>
            <button type="button" className="btn btn-ghost" onClick={share}>
              <ShareNetwork size={18} weight="bold" aria-hidden /> Share
            </button>
          </div>
        </div>

        <Receipt order={order} />
      </div>
    </div>
  )
}

/** The receipt "prints" out of a slot, then gets stamped. */
function Receipt({ order }: { order: Order }) {
  const isCod = order.method === 'cod'
  return (
    <div className="relative">
      <div aria-hidden className="no-print relative z-10 mx-auto h-4 w-[calc(100%+1rem)] -translate-x-2 rounded-full bg-ink shadow-[0_6px_0_-2px_rgb(0_0_0/0.15)]" />
      <div className="-mt-2 overflow-hidden px-2 pb-6">
        <motion.section
          className="bill relative px-6 pt-7 print:!transform-none"
          aria-label="Receipt"
          initial={{ y: '-100%' }}
          animate={{ y: 0 }}
          transition={{ duration: 1.1, ease: [0.3, 0.7, 0.2, 1] }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <Wordmark />
              <p className="label-mono mt-3 text-ink-2">Tax invoice · Bengaluru</p>
            </div>
            {/* Rubber stamp lands once the receipt has finished printing. */}
            <motion.div
              aria-hidden
              className={`mt-1 shrink-0 rotate-[-9deg] rounded-sm border-[3px] px-2.5 py-1 text-center font-display font-extrabold tracking-wider uppercase leading-[0.9] ${
                isCod ? 'border-ink text-[1.15rem] text-ink' : 'border-go text-[1.9rem] text-go'
              }`}
              initial={{ scale: 2.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.88 }}
              transition={{ delay: 1.15, type: 'spring', stiffness: 520, damping: 22 }}
            >
              {isCod ? (
                <>
                  Pay on
                  <br />
                  delivery
                </>
              ) : (
                'Paid'
              )}
            </motion.div>
          </div>

          <hr className="dotted-rule my-5" />
          <dl className="grid gap-2 text-sm">
            <Row label="Order ID" value={<span className="code font-semibold">{order.id}</span>} />
            <Row label={isCod ? 'Ordered on' : 'Paid on'} value={formatDateTime(order.placedAt)} />
            <Row label="Payment" value={order.methodLabel} />
            <Row label={isCod ? 'To pay on delivery' : 'Amount paid'} value={<span className="num text-base font-semibold">{formatINR(order.payable)}</span>} />
          </dl>

          <hr className="dotted-rule my-5" />
          <ul className="grid gap-3 text-sm" aria-label="Items">
            {order.items.map((it) => (
              <li key={`${it.productId}-${it.size}`} className="flex items-center gap-3">
                <img src={it.image} alt="" className="h-12 w-10 shrink-0 rounded-xs bg-sunk object-cover print:hidden" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{it.name}</span>
                  <span className="block text-ink-3">
                    {it.brand} · UK {it.size} · × {it.qty}
                  </span>
                </span>
                <span className="num">{formatINR(it.price * it.qty)}</span>
              </li>
            ))}
          </ul>

          <hr className="dotted-rule my-5" />
          <dl className="grid gap-1.5 text-sm">
            <Row label="Total MRP" value={<span className="num">{formatINR(order.totalMrp)}</span>} />
            <Row label="Discount on MRP" value={<span className="num text-go">{formatINRDiscount(order.mrpDiscount)}</span>} />
            {order.couponCode && (
              <Row
                label={`Coupon (${order.couponCode})`}
                value={<span className="num text-go">{formatINRDiscount(order.couponDiscount)}</span>}
              />
            )}
            <Row label="Delivery" value={<span className="num">{order.deliveryFee ? formatINR(order.deliveryFee) : 'FREE'}</span>} />
          </dl>
          <hr className="dotted-rule my-4" />
          <div className="flex items-baseline justify-between">
            <span className="font-bold">Total</span>
            <span className="num text-xl font-semibold">{formatINR(order.payable)}</span>
          </div>

          <p className="mt-6 text-center text-xs text-ink-3">
            Estimated delivery {formatDate(order.deliveryDate)} · Returns within 7 days
            <br />
            Thank you for shopping local.
          </p>
          {/* A little barcode, because every kirana bill has one. */}
          <div aria-hidden className="mx-auto mt-4 mb-2 flex h-10 w-48 items-stretch justify-center gap-[2px]">
            {order.id.split('').flatMap((ch, i) => {
              const w = (ch.charCodeAt(0) % 3) + 1
              return [<span key={`b${i}`} className="bg-ink" style={{ width: w }} />, <span key={`g${i}`} style={{ width: ((i * 7) % 3) + 1 }} />]
            })}
          </div>
        </motion.section>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ink-2">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  )
}
