import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-3xl border border-line bg-surface shadow-[0_1px_2px_rgb(31_29_26/0.04),0_10px_28px_-18px_rgb(31_29_26/0.2)]', className)} {...props} />
}

const badgeTones = {
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  brand: 'bg-brand-soft text-brand',
  gas: 'bg-gas-soft text-[#7a5a00]',
  dark: 'bg-grafito text-white',
  neutral: 'bg-surface-2 text-muted',
}
export type BadgeTone = keyof typeof badgeTones

export function Badge({ tone = 'neutral', className, children }: { tone?: BadgeTone; className?: string; children: ReactNode }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold tracking-wide whitespace-nowrap', badgeTones[tone], className)}>
      {children}
    </span>
  )
}

export function Switch({ checked, onChange, label, className }: { checked: boolean; onChange: (v: boolean) => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn('group relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200', checked ? 'bg-grafito' : 'bg-line', className)}
    >
      <span
        className={cn(
          'inline-block h-5 w-5 rounded-full shadow transition-[transform,width,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-active:w-6',
          checked ? 'translate-x-6 bg-gas group-active:translate-x-5' : 'translate-x-1 bg-white',
        )}
      />
    </button>
  )
}

export function SectionTitle({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('mb-2.5 flex items-end justify-between gap-3 px-1', className)}>
      <h2 className="text-[13px] font-extrabold tracking-[0.08em] text-muted uppercase">{children}</h2>
      {action}
    </div>
  )
}

export function DemoTag({ className, children = 'DEMO' }: { className?: string; children?: ReactNode }) {
  return <span className={cn('rounded-md bg-warn-soft px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-warn', className)}>{children}</span>
}

/** Isotipo provisorio (v05, "V romana"): un caño amarillo que entra, baja en V y sale, sobre grafito. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('size-9 shrink-0', className)} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#1f1d1a" />
      <path d="M11.5 22L16.57 22A3.5 3.5 0 0 1 19.85 24.3L24.97 38.1A7.5 7.5 0 0 0 39.03 38.1L44.15 24.3A3.5 3.5 0 0 1 47.43 22L52.5 22" fill="none" stroke="#f2b705" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Wordmark({ className, white, compact }: { className?: string; white?: boolean; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)} aria-label="Vitruvio">
      <Logo className={compact ? 'size-8' : 'size-10'} />
      <span className={cn('flex flex-col leading-none', white ? 'text-white' : 'text-grafito')}>
        <span className={cn('font-display', compact ? 'text-[20px]' : 'text-[24px]')}>Vitruvio</span>
        <span className={cn('mt-1 font-semibold tracking-[0.2em] whitespace-nowrap uppercase', compact ? 'text-[8.5px]' : 'text-[9.5px]', white ? 'text-white/70' : 'text-muted')}>Gas · vivienda por vivienda</span>
      </span>
    </span>
  )
}

/** Avatar con iniciales. */
export function Avatar({ name, className, tone = 'neutral' }: { name: string; className?: string; tone?: 'neutral' | 'gas' | 'dark' }) {
  const letters = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-extrabold',
        tone === 'gas' ? 'bg-gas text-grafito' : tone === 'dark' ? 'bg-grafito text-gas' : 'bg-surface-2 text-grafito-3',
        className,
      )}
    >
      {letters}
    </span>
  )
}

/** Fila de opciones tipo chip (una sola elegida). */
export function Chips<T extends string>({ options, value, onChange, label, className }: { options: readonly T[]; value?: T; onChange: (v: T) => void; label: string; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('flex flex-wrap gap-1.5', className)}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          onClick={() => onChange(o)}
          className={cn(
            'h-10 cursor-pointer rounded-xl border px-3 text-[14px] font-semibold transition-colors duration-150',
            value === o ? 'border-grafito bg-grafito text-white' : 'border-line bg-surface text-fg hover:border-grafito-3',
          )}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-bold text-grafito-3">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[12px] text-muted">{hint}</span>}
    </label>
  )
}

export const inputClass =
  'h-12 w-full rounded-2xl border border-line bg-surface px-3.5 text-[16px] text-fg outline-none transition-colors placeholder:text-muted/70 focus:border-grafito'
