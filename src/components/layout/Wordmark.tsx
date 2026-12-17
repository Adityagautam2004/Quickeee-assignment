import { LogoMark } from '../brand/LogoMark'

/**
 * Logo lockup: the awning mark beside the name, set like a painted shop
 * board. Two stacked condensed words keep it compact in a 4rem header.
 */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-10 w-10 shrink-0" />
      <span className="display flex flex-col text-[1.4rem] leading-[0.8]">
        <span>Kicks</span>
        <span className="tracking-[0.02em]">Kirana</span>
      </span>
    </span>
  )
}
