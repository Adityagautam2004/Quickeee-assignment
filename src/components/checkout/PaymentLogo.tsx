import { PAYMENT_LOGOS, type PaymentBrand, type PaymentLogoInfo } from '../../data/paymentLogos'

export function PaymentLogo({
  brand,
  className = 'h-5',
  decorative = false,
}: {
  brand: PaymentBrand
  className?: string
  /** True when the brand name is already written out next to the logo. */
  decorative?: boolean
}) {
  const logo: PaymentLogoInfo = PAYMENT_LOGOS[brand]
  return (
    <img
      src={logo.src}
      alt={decorative ? '' : logo.name}
      className={`w-auto object-contain ${className}`}
      draggable={false}
      loading="eager"
      decoding="async"
      // Scale up for optical balance, but cap the width so the scaled logo never spills out of its tile.
      style={logo.optical ? { scale: logo.optical, maxWidth: `${100 / logo.optical}%` } : undefined}
    />
  )
}

/** A small white tile around a logo, like the acceptance marks on a card terminal. */
export function LogoChip({ brand, decorative = true }: { brand: PaymentBrand; decorative?: boolean }) {
  return (
    <span className="grid h-6 w-10 shrink-0 place-items-center rounded-[3px] border border-line bg-white px-1">
      <PaymentLogo brand={brand} className="max-h-3.5 max-w-full" decorative={decorative} />
    </span>
  )
}
