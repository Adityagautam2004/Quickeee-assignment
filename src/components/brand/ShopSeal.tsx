import { useId } from 'react'
import { LogoMark } from './LogoMark'

const RING = 'Kicks Kirana ✱ Indie sneaker store ✱ Indiranagar, Bengaluru ✱ '
const R = 45
const CIRCUMFERENCE = 2 * Math.PI * R

/**
 * Round shop seal, the kind stamped on carry bags and bill books.
 * Decorative: the name is always written out in text next to it.
 */
export function ShopSeal({ className = '' }: { className?: string }) {
  const pathId = useId()
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden focusable="false">
      <circle cx="60" cy="60" r="58" fill="var(--color-marigold)" stroke="var(--color-ink)" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="35" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" />
      <path id={pathId} d={`M60 ${60 - R}a${R} ${R} 0 1 1 0 ${2 * R}a${R} ${R} 0 1 1 0 ${-2 * R}`} fill="none" />
      <text
        fill="var(--color-ink)"
        fontFamily="var(--font-display)"
        fontWeight="800"
        fontSize="11.5"
        style={{ textTransform: 'uppercase' }}
      >
        <textPath href={`#${pathId}`} textLength={CIRCUMFERENCE - 2} lengthAdjust="spacing">
          {RING}
        </textPath>
      </text>
      <LogoMark x="38" y="38" width="44" height="44" />
    </svg>
  )
}
