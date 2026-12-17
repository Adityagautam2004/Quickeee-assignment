import { Bank, CreditCard, LockSimple, Money, QrCode } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { ALL_BANKS, POPULAR_BANKS, SAVED_CARDS } from '../../data/checkout'
import { UPI_APPS, type PaymentForm } from '../../hooks/usePaymentForm'
import { formatCardNumber, formatExpiry, type CardBrand } from '../../lib/payment'
import { formatINR } from '../../lib/money'
import { COD_LIMIT } from '../../lib/pricing'
import type { PaymentMethod } from '../../store/checkout'
import { Field } from '../ui/Field'
import { hasPaymentLogo, type PaymentBrand } from '../../data/paymentLogos'
import { LogoChip, PaymentLogo } from './PaymentLogo'
import { Section } from './Section'

interface PaymentSectionProps {
  form: PaymentForm
  payable: number
  failure: ReactNode
}

const METHODS: { id: PaymentMethod; title: string; sub: string; icon: ReactNode; marks?: PaymentBrand[] }[] = [
  { id: 'upi', title: 'UPI', sub: 'Google Pay, PhonePe, Paytm or any UPI ID', icon: <QrCode size={22} weight="bold" aria-hidden />, marks: ['upi'] },
  { id: 'card', title: 'Credit or debit card', sub: 'Visa, Mastercard, RuPay', icon: <CreditCard size={22} weight="bold" aria-hidden />, marks: ['visa', 'mastercard', 'rupay'] },
  { id: 'netbanking', title: 'Net banking', sub: 'All major Indian banks', icon: <Bank size={22} weight="bold" aria-hidden /> },
  { id: 'cod', title: 'Cash on delivery', sub: `For orders under ${formatINR(COD_LIMIT)}`, icon: <Money size={22} weight="bold" aria-hidden /> },
]

export function PaymentSection({ form, payable, failure }: PaymentSectionProps) {
  return (
    <Section
      step={3}
      title="Payment"
      aside={
        <p className="flex items-center gap-1.5 text-xs text-ink-3">
          <LockSimple size={14} weight="bold" aria-hidden /> Demo checkout, nothing is charged
        </p>
      }
    >
      {failure}
      <fieldset>
        <legend className="sr-only">Payment method</legend>
        <div className="grid gap-3">
          {METHODS.map((m) => {
            const disabled = m.id === 'cod' && !form.codOk
            const selected = form.method === m.id
            return (
              <div
                key={m.id}
                className={`rounded-xs border-[1.5px] bg-card transition-colors ${
                  selected ? 'border-ink' : 'border-line-strong'
                } ${disabled ? 'opacity-70' : ''}`}
              >
                <label
                  className={`flex min-h-16 items-center gap-3 px-4 py-3 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${
                    disabled ? 'cursor-not-allowed' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="pay-method"
                    value={m.id}
                    checked={selected}
                    disabled={disabled}
                    onChange={() => form.setMethod(m.id)}
                    className="h-4 w-4 shrink-0 accent-ink"
                    aria-describedby={`pm-${m.id}-sub`}
                  />
                  <span className="shrink-0">{m.icon}</span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{m.title}</span>
                    <span id={`pm-${m.id}-sub`} className="block text-sm text-ink-2">
                      {disabled
                        ? `Not available: your order is ${formatINR(payable)}. Cash on delivery is for orders under ${formatINR(COD_LIMIT)}.`
                        : m.sub}
                    </span>
                    {m.marks && <Marks brands={m.marks} className="mt-2 flex sm:hidden" />}
                  </span>
                  {m.marks && <Marks brands={m.marks} className="ml-auto hidden shrink-0 sm:flex" />}
                </label>
                {selected && <div className="border-t border-line px-4 pt-4 pb-5">{renderMethod(m.id, form, payable)}</div>}
              </div>
            )
          })}
        </div>
      </fieldset>
    </Section>
  )
}

/** Acceptance marks for a method row. Decorative: the row's text already names them. */
function Marks({ brands, className }: { brands: PaymentBrand[]; className: string }) {
  return (
    <span className={`gap-1 ${className}`} aria-hidden>
      {brands.map((b) => (
        <LogoChip key={b} brand={b} />
      ))}
    </span>
  )
}

function renderMethod(id: PaymentMethod, form: PaymentForm, payable: number) {
  switch (id) {
    case 'upi':
      return <UpiPanel form={form} />
    case 'card':
      return <CardPanel form={form} />
    case 'netbanking':
      return <NetBankingPanel form={form} />
    case 'cod':
      return (
        <p className="text-sm text-ink-2">
          Pay <span className="num font-semibold text-ink">{formatINR(payable)}</span> in cash or by UPI to the
          delivery partner. Keep exact change handy if you can.
        </p>
      )
  }
}

function UpiPanel({ form }: { form: PaymentForm }) {
  const { upi } = form
  return (
    <div>
      <fieldset>
        <legend className="field-label">Pay with an app</legend>
        <div className="grid grid-cols-3 gap-2">
          {UPI_APPS.map((app) => (
            <label
              key={app.id}
              className="flex min-h-14 items-center justify-center rounded-xs border-[1.5px] border-line-strong bg-white px-2.5 py-2 has-checked:border-ink has-checked:shadow-[inset_0_0_0_1.5px_var(--color-ink),0_3px_0_var(--color-marigold)] has-focus-visible:outline-3 has-focus-visible:outline-ink"
            >
              <input
                type="radio"
                name="upi-choice"
                className="sr-only"
                checked={upi.mode === 'app' && upi.app === app.id}
                onChange={() => {
                  upi.setMode('app')
                  upi.setApp(app.id)
                }}
              />
              <PaymentLogo brand={app.id} decorative className="h-5 max-w-full sm:h-6" />
              <span className="sr-only">{app.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="my-4 flex items-center gap-3 text-xs text-ink-3">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold">
        <input
          type="radio"
          name="upi-choice"
          checked={upi.mode === 'id'}
          onChange={() => upi.setMode('id')}
          className="h-4 w-4 accent-ink"
        />
        Pay with a UPI ID
      </label>
      {upi.mode === 'id' && (
        <Field
          className="mt-3"
          label="UPI ID"
          placeholder="yourname@okaxis"
          value={upi.id}
          onChange={(e) => upi.setId(e.target.value)}
          onBlur={() => form.touch('upiId')}
          error={form.visibleError('upiId')}
          hint="Tip: fail@upi shows what a failed payment looks like."
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          inputMode="email"
          autoFocus
        />
      )}
    </div>
  )
}

function BrandBadge({ brand }: { brand: CardBrand | 'visa' | 'rupay' | 'mastercard' }) {
  if (brand === 'unknown') return null
  return <LogoChip brand={brand} decorative={false} />
}

function CardPanel({ form }: { form: PaymentForm }) {
  const { card } = form
  const isNew = card.choice === 'new'
  return (
    <fieldset>
      <legend className="field-label">Saved cards</legend>
      <div className="grid gap-2">
        {SAVED_CARDS.map((c) => (
          <div key={c.id}>
            <label className="flex min-h-14 items-center gap-3 rounded-xs border-[1.5px] border-line-strong bg-paper px-3 py-2 has-checked:border-ink has-focus-visible:outline-3 has-focus-visible:outline-ink">
              <input
                type="radio"
                name="card-choice"
                checked={card.choice === c.id}
                onChange={() => card.setChoice(c.id)}
                className="h-4 w-4 accent-ink"
              />
              <BrandBadge brand={c.brand} />
              <span className="min-w-0 flex-1">
                <span className="num block text-sm font-semibold">•••• •••• •••• {c.last4}</span>
                <span className="block text-xs text-ink-3">
                  {c.bank} · expires {c.expiry}
                </span>
              </span>
            </label>
            {card.choice === c.id && (
              <Field
                className="mt-2 ml-7 max-w-[10rem]"
                label="CVV"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={3}
                value={card.values.savedCvv}
                onChange={(e) => card.set('savedCvv', e.target.value.replace(/\D/g, ''))}
                onBlur={() => form.touch('savedCvv')}
                error={form.visibleError('savedCvv')}
              />
            )}
          </div>
        ))}
        <label className="flex min-h-12 items-center gap-3 rounded-xs border-[1.5px] border-line-strong bg-paper px-3 has-checked:border-ink has-focus-visible:outline-3 has-focus-visible:outline-ink">
          <input type="radio" name="card-choice" checked={isNew} onChange={() => card.setChoice('new')} className="h-4 w-4 accent-ink" />
          <span className="text-sm font-semibold">Use a new card</span>
        </label>
      </div>

      {isNew && (
        <div className="mt-4 grid gap-4">
          <Field
            label="Card number"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 5678 9012 3456"
            value={card.values.number}
            onChange={(e) => card.set('number', formatCardNumber(e.target.value))}
            onBlur={() => form.touch('number')}
            error={form.visibleError('number')}
            adornment={<BrandBadge brand={card.brand} />}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Expiry (MM/YY)"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              value={card.values.expiry}
              onChange={(e) => card.set('expiry', formatExpiry(e.target.value))}
              onBlur={() => form.touch('expiry')}
              error={form.visibleError('expiry')}
            />
            <Field
              label="CVV"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={3}
              value={card.values.cvv}
              onChange={(e) => card.set('cvv', e.target.value.replace(/\D/g, ''))}
              onBlur={() => form.touch('cvv')}
              error={form.visibleError('cvv')}
            />
          </div>
          <Field
            label="Name on card"
            autoComplete="cc-name"
            value={card.values.name}
            onChange={(e) => card.set('name', e.target.value)}
            onBlur={() => form.touch('name')}
            error={form.visibleError('name')}
          />
          <p className="text-xs text-ink-3">
            This is a demo store: card details stay in this page and are never saved or sent anywhere. Try 4111 1111 1111 1111.
          </p>
        </div>
      )}
    </fieldset>
  )
}

function NetBankingPanel({ form }: { form: PaymentForm }) {
  const { bankId, setBankId } = form.netbanking
  return (
    <div>
      <fieldset>
        <legend className="field-label">Popular banks</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {POPULAR_BANKS.map((b) => (
            <label
              key={b.id}
              className="flex min-h-14 items-center justify-center rounded-xs border-[1.5px] border-line-strong bg-white px-3 py-2 text-sm font-semibold has-checked:border-ink has-checked:shadow-[inset_0_0_0_1.5px_var(--color-ink),0_3px_0_var(--color-marigold)] has-focus-visible:outline-3 has-focus-visible:outline-ink"
            >
              <input type="radio" name="bank" className="sr-only" checked={bankId === b.id} onChange={() => setBankId(b.id)} />
              {hasPaymentLogo(b.id) ? (
                <>
                  <PaymentLogo brand={b.id} decorative className="h-5 max-w-full sm:h-6" />
                  <span className="sr-only">{b.name}</span>
                </>
              ) : (
                <span className="leading-tight">{b.name}</span>
              )}
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="all-banks" className="field-label mt-4">
        Or choose from all banks
      </label>
      <select
        id="all-banks"
        className="field-input"
        value={bankId ?? ''}
        onChange={(e) => setBankId(e.target.value || null)}
      >
        <option value="">Select your bank</option>
        {ALL_BANKS.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
    </div>
  )
}
