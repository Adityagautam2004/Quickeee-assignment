import { FAILING_UPI_ID } from './payment'

export type GatewayResult = { ok: true } | { ok: false; message: string }

/**
 * A pretend payment gateway. It waits like a real one and fails on cue
 * (UPI ID fail@upi) so the failure + retry path can be shown.
 * Nothing leaves the browser.
 */
export async function mockCharge(opts: { upiId: string | null; amount: number }): Promise<GatewayResult> {
  await new Promise((r) => setTimeout(r, 2200))
  if (opts.upiId === FAILING_UPI_ID) {
    return {
      ok: false,
      message: `${FAILING_UPI_ID} declined the request. No money has left your account.`,
    }
  }
  return { ok: true }
}

/** e.g. KK261217-4821: date for humans, random tail so two orders on one day differ. */
export function makeOrderId(now: Date = new Date()): string {
  const yy = String(now.getFullYear()).slice(2)
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const tail = String(Math.floor(1000 + Math.random() * 9000))
  return `KK${yy}${mm}${dd}-${tail}`
}
