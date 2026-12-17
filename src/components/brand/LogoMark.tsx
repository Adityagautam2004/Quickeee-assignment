import type { SVGProps } from 'react'

/**
 * The Kicks Kirana mark: a shop signboard with a striped kirana awning
 * and a low-top sneaker on the counter. Drawn on a 48-unit grid so it stays
 * crisp from favicon size (16px) up to the shop seal. The same artwork lives
 * in public/favicon.svg; keep the two in step.
 */
export function LogoMark({ title, ...svg }: { title?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      {...svg}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <rect width="48" height="48" rx="11" fill="var(--color-ink)" />
      <rect x="5" y="6" width="38" height="3" rx="1.5" fill="var(--color-paper)" />
      {AWNING.map((x, i) => (
        <path
          key={x}
          d={`M${x} 9h6.8v7a3.4 3.4 0 0 1-6.8 0z`}
          fill={i % 2 ? 'var(--color-paper)' : 'var(--color-marigold)'}
        />
      ))}
      <g transform="translate(7 24.5) scale(.34)">
        <path d={SNEAKER_UPPER} fill="var(--color-marigold)" />
        <path d={SNEAKER_SOLE} fill="var(--color-paper)" />
        <g stroke="var(--color-ink)" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M41 17l5-3M45 22l5-3M50 24l5-3" />
          <path d="M16 38Q17 28 13 21M78 38Q80 31 89 31" strokeWidth="3" />
        </g>
      </g>
    </svg>
  )
}

const AWNING = [7, 13.8, 20.6, 27.4, 34.2]

const SNEAKER_UPPER =
  'M6 38C4 30 5 22 8 17Q10 13 14 14Q20 17 26 20Q30 15 33 10Q35 6 38 9L45 20C58 24 74 27 86 30Q97 33 96 38Z'
const SNEAKER_SOLE = 'M4 38H93Q99 38 98 43Q97 47 92 47H9Q4 47 4 43Z'
