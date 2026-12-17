import { ArrowLeft, ShieldCheck, WarningOctagon } from '@phosphor-icons/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { Bill } from '../components/bag/Bill'
import { AddressSection } from '../components/checkout/AddressSection'
import { PaymentSection } from '../components/checkout/PaymentSection'
import { ProcessingDialog } from '../components/checkout/ProcessingDialog'
import { SlotPicker } from '../components/checkout/SlotPicker'
import { Sheet } from '../components/ui/Sheet'
import { PRODUCTS_BY_ID } from '../data/products'
import { usePaymentForm, type PaymentForm } from '../hooks/usePaymentForm'
import { useStickyBar } from '../hooks/useStickyBar'
import { useToday } from '../hooks/useToday'
import { toISODate } from '../lib/dates'
import { DELIVERY_WINDOWS, deliveryDays } from '../lib/delivery'
import { makeOrderId, mockCharge } from '../lib/gateway'
import { formatINR } from '../lib/money'
import type { Totals } from '../lib/pricing'
import { useBag, useTotals } from '../store/bag'
import { useAddresses, useCheckout, type Order } from '../store/checkout'

type Phase = { kind: 'idle' } | { kind: 'processing' } | { kind: 'failed'; message: string }

export function CheckoutScreen() {
  const lines = useBag((s) => s.lines)
  const totals = useTotals()
  const form = usePaymentForm(totals.payable)
  const addresses = useAddresses()
  const selectedAddressId = useCheckout((s) => s.selectedAddressId)
  const navigate = useNavigate()

  const today = useToday()
  const days = useMemo(() => deliveryDays(today), [today])
  const [slotDate, setSlotDate] = useState(() => toISODate(days[0]))
  const [slotWindow, setSlotWindow] = useState<string>(DELIVERY_WINDOWS[0])
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' })
  const [placed, setPlaced] = useState(false)
  // A ref, not just state: two taps in the same frame both see stale state,
  // but they can't both get past this flag.
  const inFlight = useRef(false)
  const failureRef = useRef<HTMLDivElement>(null)

  // When a payment fails, move focus to the message so it's read out and
  // the Retry button is one Tab away.
  useEffect(() => {
    if (phase.kind === 'failed') {
      failureRef.current?.focus()
      failureRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
  }, [phase])

  // Nothing to pay for. (Skip this right after placing the order, when the
  // bag has just been cleared and we're on our way to the receipt.)
  if (lines.length === 0 && !placed) return <Navigate to="/bag" replace />

  const pay = async () => {
    if (inFlight.current) return
    if (form.blocker) {
      form.revealErrors()
      return
    }
    inFlight.current = true
    setPhase({ kind: 'processing' })

    const result = await mockCharge({ upiId: form.upiIdForGateway, amount: totals.payable })

    if (!result.ok) {
      inFlight.current = false
      setPhase({ kind: 'failed', message: result.message })
      return
    }

    const address = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0]
    const order: Order = {
      id: makeOrderId(),
      placedAt: new Date().toISOString(),
      items: lines.map((l) => {
        const p = PRODUCTS_BY_ID[l.productId]
        return { productId: p.id, brand: p.brand, name: p.name, size: l.size, qty: l.qty, price: p.price, image: p.images[0].src }
      }),
      totalMrp: totals.totalMrp,
      mrpDiscount: totals.mrpDiscount,
      couponCode: totals.couponCode,
      couponDiscount: totals.couponDiscount,
      deliveryFee: totals.deliveryFee,
      payable: totals.payable,
      method: form.method,
      methodLabel: form.label,
      address,
      deliveryDate: slotDate,
      deliveryWindow: slotWindow,
    }

    setPlaced(true)
    const checkout = useCheckout.getState()
    checkout.setLastOrder(order)
    checkout.rememberMethod(form.method)
    // The order is placed, so the bag is done. (Continue shopping on the
    // success screen also clears it, in case the shopper comes back.)
    useBag.getState().clear()
    navigate(`/order/${order.id}`, { replace: true })
  }

  const processing = phase.kind === 'processing'

  const failure =
    phase.kind === 'failed' ? (
      <div
        ref={failureRef}
        tabIndex={-1}
        role="alert"
        className="mb-4 rounded-xs border-[1.5px] border-stop bg-stop-soft px-4 py-4 outline-none"
      >
        <p className="flex items-center gap-2 font-bold text-stop">
          <WarningOctagon size={20} weight="fill" aria-hidden /> Payment didn’t go through
        </p>
        <p className="mt-1 text-sm text-ink">{phase.message}</p>
        <p className="mt-1 text-sm text-ink-2">Try again, or switch to another UPI ID or payment method.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn btn-ink btn-sm" onClick={pay}>
            Retry {formatINR(totals.payable)}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPhase({ kind: 'idle' })}>
            Use another method
          </button>
        </div>
      </div>
    ) : null

  return (
    <div className="mx-auto max-w-[76rem] px-4 pt-6 pb-[calc(var(--sticky-bar-h,0px)+2rem)] sm:px-6 lg:pb-16">
      <Link to="/bag" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline">
        <ArrowLeft size={18} weight="bold" aria-hidden /> Back to bag
      </Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Checkout</h1>
      <p className="mt-1 text-ink-2">Three quick steps. You can review everything before you pay.</p>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8">
          {/* The address sheet has its own <form>, so it sits outside the payment form. */}
          <AddressSection />
          <SlotPicker days={days} date={slotDate} window={slotWindow} onDate={setSlotDate} onWindow={setSlotWindow} />
          <form
            noValidate
            aria-label="Payment"
            onSubmit={(e) => {
              e.preventDefault()
              void pay()
            }}
          >
            <PaymentSection form={form} payable={totals.payable} failure={failure} />
            {/* Lets Enter pay from any payment field; the visible Pay buttons live in the summary. */}
            <button type="submit" hidden tabIndex={-1} aria-hidden disabled={processing} />
          </form>
        </div>

        <aside className="hidden lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:block lg:self-start" aria-label="Order summary">
          <Bill totals={totals} title="Order summary" before={<ItemList totals={totals} />} />
          <PayButton form={form} totals={totals} processing={processing} onPay={pay} className="mt-5" />
        </aside>
      </div>

      <MobilePayBar form={form} totals={totals} processing={processing} onPay={pay} />
      <ProcessingDialog open={processing} amount={totals.payable} line={processingLine(form)} />
    </div>
  )
}

function processingLine(form: PaymentForm): string {
  switch (form.method) {
    case 'upi':
      return form.upi.mode === 'app' ? `Open ${form.label.replace('UPI · ', '')} and approve the request.` : `Waiting for you to approve the request on ${form.upiIdForGateway}.`
    case 'card':
      return `Talking to your bank about ${form.label}.`
    case 'netbanking':
      return `Handing you over to ${form.label.replace('Net banking · ', '')}.`
    case 'cod':
      return 'Placing your cash on delivery order.'
  }
}

function ItemList({ totals }: { totals: Totals }) {
  const lines = useBag((s) => s.lines)
  return (
    <>
      <ul className="grid gap-3" aria-label={`${totals.itemCount} items`}>
        {lines.map((l) => {
          const p = PRODUCTS_BY_ID[l.productId]
          return (
            <li key={l.id} className="flex items-center gap-3 text-sm">
              <img src={p.images[0].src} alt="" className="h-12 w-10 shrink-0 rounded-xs bg-sunk object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{p.name}</span>
                <span className="block text-ink-3">
                  UK {l.size} · Qty {l.qty}
                </span>
              </span>
              <span className="num">{formatINR(p.price * l.qty)}</span>
            </li>
          )
        })}
      </ul>
      <hr className="dotted-rule my-3" />
    </>
  )
}

interface PayProps {
  form: PaymentForm
  totals: Totals
  processing: boolean
  onPay: () => void
  className?: string
}

function PayButton({ form, totals, processing, onPay, className = '' }: PayProps) {
  const cod = form.method === 'cod'
  const hintId = useId()
  return (
    <div className={className}>
      <button
        type="button"
        className="btn btn-ink w-full text-base"
        onClick={onPay}
        disabled={!!form.blocker || processing}
        aria-describedby={hintId}
      >
        <ShieldCheck size={20} weight="bold" aria-hidden />
        {processing ? 'Processing…' : cod ? `Place order · ${formatINR(totals.payable)}` : `Pay ${formatINR(totals.payable)}`}
      </button>
      <p id={hintId} className="mt-2 min-h-5 text-center text-xs text-ink-2" aria-live="polite">
        {form.blocker ?? (cod ? 'You’ll pay when your pairs arrive.' : `Paying with ${form.label}`)}
      </p>
    </div>
  )
}

function MobilePayBar(props: PayProps) {
  const ref = useStickyBar<HTMLDivElement>()
  const [billOpen, setBillOpen] = useState(false)
  return (
    <>
      <div
        ref={ref}
        className="fixed inset-x-0 z-30 border-t-2 border-ink bg-paper px-4 pt-3 lg:hidden"
        style={{ bottom: 'var(--footer-h)' }}
      >
        <div className="mb-2 flex items-baseline justify-between">
          <p className="text-sm text-ink-2">
            Total{' '}
            <span className="num text-lg font-semibold text-ink">{formatINR(props.totals.payable)}</span>
          </p>
          <button type="button" className="link text-sm" onClick={() => setBillOpen(true)}>
            View bill
          </button>
        </div>
        <PayButton {...props} />
      </div>
      <Sheet open={billOpen} onClose={() => setBillOpen(false)} title="Order summary">
        <Bill totals={props.totals} title="Bill" before={<ItemList totals={props.totals} />} />
      </Sheet>
    </>
  )
}
