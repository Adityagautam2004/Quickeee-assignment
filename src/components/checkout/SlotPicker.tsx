import { formatWeekday, toISODate } from '../../lib/dates'
import { DELIVERY_WINDOWS as WINDOWS } from '../../lib/delivery'
import { Section } from './Section'

interface SlotPickerProps {
  days: Date[]
  date: string
  window: string
  onDate: (iso: string) => void
  onWindow: (w: string) => void
}

export function SlotPicker({ days, date, window: win, onDate, onWindow }: SlotPickerProps) {
  return (
    <Section step={2} title="Delivery slot">
      <fieldset>
        <legend className="sr-only">Delivery day</legend>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {days.map((d) => {
            const iso = toISODate(d)
            const [wd, ...rest] = formatWeekday(d).split(' ')
            return (
              <label
                key={iso}
                className="flex min-w-[4.75rem] shrink-0 flex-col items-center rounded-xs border-[1.5px] border-line-strong bg-card px-3 py-2.5 has-checked:border-ink has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
              >
                <input type="radio" name="slot-day" className="sr-only" checked={date === iso} onChange={() => onDate(iso)} />
                <span className="label-mono">{wd.replace(',', '')}</span>
                <span className="mt-0.5 text-sm font-semibold">{rest.join(' ')}</span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <fieldset className="mt-3">
        <legend className="sr-only">Time window</legend>
        <div className="flex flex-wrap gap-2">
          {WINDOWS.map((w) => (
            <label key={w} className="chip">
              <input type="radio" name="slot-window" className="sr-only" checked={win === w} onChange={() => onWindow(w)} />
              {w}
            </label>
          ))}
        </div>
      </fieldset>
    </Section>
  )
}
