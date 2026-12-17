/** Local calendar date as YYYY-MM-DD (not UTC, so it matches what the shopper sees). */
export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(d: Date, days: number): Date {
  const next = new Date(d)
  next.setDate(next.getDate() + days)
  return next
}

const dayMonth = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const weekdayDayMonth = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
const dateTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

/** "15 Nov 2026" */
export function formatDate(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? parseISODate(isoOrDate) : isoOrDate
  return dayMonth.format(d)
}

/** "Fri, 19 Dec" */
export function formatWeekday(d: Date): string {
  return weekdayDayMonth.format(d)
}

/** "17 Dec 2026, 6:42 pm" */
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso))
}

/** Parse YYYY-MM-DD as a local date (new Date('2026-11-15') would be UTC midnight). */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
