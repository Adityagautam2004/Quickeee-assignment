import { MapPin, Plus } from '@phosphor-icons/react'
import { useState, type FormEvent } from 'react'
import { INDIAN_STATES } from '../../data/checkout'
import type { Address } from '../../data/types'
import { useAddresses, useCheckout } from '../../store/checkout'
import { Field } from '../ui/Field'
import { Sheet } from '../ui/Sheet'
import { Section } from './Section'

export function AddressSection() {
  const addresses = useAddresses()
  const selectedId = useCheckout((s) => s.selectedAddressId)
  const selectAddress = useCheckout((s) => s.selectAddress)
  const [open, setOpen] = useState(false)
  const [adding, setAdding] = useState(false)

  const selected = addresses.find((a) => a.id === selectedId) ?? addresses[0]

  return (
    <Section step={1} title="Deliver to">
      <div className="flex items-start gap-4 rounded-xs border-[1.5px] border-line-strong bg-card p-4">
        <MapPin size={22} weight="bold" className="mt-0.5 shrink-0" aria-hidden />
        <AddressLines address={selected} />
        <button
          type="button"
          className="btn btn-ghost btn-sm ml-auto shrink-0"
          onClick={() => {
            setAdding(false)
            setOpen(true)
          }}
        >
          Change<span className="sr-only"> delivery address</span>
        </button>
      </div>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={adding ? 'Add a new address' : 'Choose an address'}
        subtitle={adding ? 'We’ll save it for next time.' : undefined}
      >
        {adding ? (
          <AddressForm
            onCancel={() => setAdding(false)}
            onSave={(a) => {
              useCheckout.getState().addAddress(a)
              setOpen(false)
              setAdding(false)
            }}
          />
        ) : (
          <fieldset>
            <legend className="sr-only">Saved addresses</legend>
            <div className="grid gap-3">
              {addresses.map((a) => (
                <label
                  key={a.id}
                  className="flex gap-3 rounded-xs border-[1.5px] border-line-strong bg-card p-4 has-checked:border-ink has-checked:bg-marigold-soft has-focus-visible:outline-3 has-focus-visible:outline-ink"
                >
                  <input
                    type="radio"
                    name="address"
                    checked={a.id === selected.id}
                    onChange={() => {
                      selectAddress(a.id)
                      setOpen(false)
                    }}
                    className="mt-1 h-4 w-4 shrink-0 accent-ink"
                  />
                  <AddressLines address={a} />
                </label>
              ))}
            </div>
            <button type="button" className="btn btn-ghost mt-4 w-full" onClick={() => setAdding(true)}>
              <Plus size={18} weight="bold" aria-hidden /> Add a new address
            </button>
          </fieldset>
        )}
      </Sheet>
    </Section>
  )
}

function AddressLines({ address: a }: { address: Address }) {
  return (
    <div className="min-w-0 text-sm">
      <p className="flex items-center gap-2 font-semibold">
        {a.name}
        <span className="label-mono rounded-xs bg-sunk px-1.5 py-0.5 text-[0.625rem]">{a.label}</span>
      </p>
      <p className="mt-1 text-ink-2">
        {a.line1}
        {a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} <span className="num">{a.pincode}</span>
      </p>
      <p className="num mt-1 text-ink-2">+91 {a.phone.replace(/(\d{5})(\d{5})/, '$1 $2')}</p>
    </div>
  )
}

type FormValues = Omit<Address, 'id'>

const RULES: Record<keyof FormValues, (v: string) => string | null> = {
  label: () => null,
  name: (v) => (v.trim().length >= 2 ? null : 'Enter the full name of whoever will receive it.'),
  phone: (v) => (/^[6-9]\d{9}$/.test(v) ? null : 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.'),
  line1: (v) => (v.trim().length >= 5 ? null : 'Add your house number, building and street.'),
  line2: () => null,
  city: (v) => (v.trim().length >= 2 ? null : 'Enter your town or city.'),
  state: (v) => (v ? null : 'Pick your state.'),
  pincode: (v) => (/^[1-9]\d{5}$/.test(v) ? null : 'Pincodes have 6 digits and don’t start with 0.'),
}

function AddressForm({ onSave, onCancel }: { onSave: (a: Address) => void; onCancel: () => void }) {
  const [v, setV] = useState<FormValues>({
    label: 'Home',
    name: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
  })
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)

  const err = (k: keyof FormValues) => (touched[k] || submitted ? RULES[k](v[k] ?? '') : null)
  const set = (k: keyof FormValues) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }))
  const blur = (k: keyof FormValues) => () => setTouched((t) => ({ ...t, [k]: true }))

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitted(true)
    const firstBad = (Object.keys(RULES) as (keyof FormValues)[]).find((k) => RULES[k](v[k] ?? ''))
    if (firstBad) {
      // Take the shopper straight to the first thing to fix.
      e.currentTarget.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus()
      return
    }
    onSave({ ...v, id: `addr-${Date.now()}`, name: v.name.trim(), line1: v.line1.trim(), city: v.city.trim() })
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <fieldset>
        <legend className="field-label">Save as</legend>
        <div className="flex gap-2">
          {(['Home', 'Work', 'Other'] as const).map((l) => (
            <label key={l} className="chip">
              <input type="radio" name="label" className="sr-only" checked={v.label === l} onChange={() => setV((s) => ({ ...s, label: l }))} />
              {l}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Full name" name="name" autoComplete="name" value={v.name} onChange={set('name')} onBlur={blur('name')} error={err('name')} />
      <Field
        label="Mobile number"
        name="phone"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={10}
        value={v.phone}
        onChange={(e) => setV((s) => ({ ...s, phone: e.target.value.replace(/\D/g, '') }))}
        onBlur={blur('phone')}
        error={err('phone')}
        hint="For delivery updates only."
      />
      <Field label="House, building, street" name="line1" autoComplete="address-line1" value={v.line1} onChange={set('line1')} onBlur={blur('line1')} error={err('line1')} />
      <Field label="Area or landmark (optional)" name="line2" autoComplete="address-line2" value={v.line2} onChange={set('line2')} />
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Pincode"
          name="pincode"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          value={v.pincode}
          onChange={(e) => setV((s) => ({ ...s, pincode: e.target.value.replace(/\D/g, '') }))}
          onBlur={blur('pincode')}
          error={err('pincode')}
        />
        <Field label="City" name="city" autoComplete="address-level2" value={v.city} onChange={set('city')} onBlur={blur('city')} error={err('city')} />
      </div>
      <div>
        <label htmlFor="state" className="field-label">
          State
        </label>
        <select
          id="state"
          name="state"
          autoComplete="address-level1"
          value={v.state}
          onChange={set('state')}
          onBlur={blur('state')}
          className="field-input"
          aria-invalid={err('state') ? true : undefined}
          aria-describedby={err('state') ? 'state-err' : undefined}
        >
          <option value="">Select state</option>
          {INDIAN_STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {err('state') && (
          <p id="state-err" className="field-error">
            {err('state')}
          </p>
        )}
      </div>
      <div className="mt-2 flex gap-3">
        <button type="button" className="btn btn-ghost flex-1" onClick={onCancel}>
          Back
        </button>
        <button type="submit" className="btn btn-ink flex-[2]">
          Save and deliver here
        </button>
      </div>
    </form>
  )
}
