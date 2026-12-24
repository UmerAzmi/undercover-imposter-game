import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: 'md' | 'lg'
  loading?: boolean
  children: ReactNode
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-gradient-to-b from-accent to-accent/90 text-white font-bold tracking-tight shadow-[0_8px_24px_-4px_rgba(var(--color-accent-rgb),0.45)] border border-white/20 hover:brightness-110 active:scale-[0.98] disabled:opacity-40 disabled:shadow-none disabled:hover:brightness-100 disabled:cursor-not-allowed',
  secondary:
    'bg-card text-fg border border-line hover:border-muted/50 hover:bg-elevated shadow-card active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed',
  ghost:
    'bg-surface/70 text-fg/85 hover:text-fg hover:bg-surface border border-line/80 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed',
  danger:
    'bg-gradient-to-b from-danger to-danger/90 text-white font-bold tracking-tight shadow-[0_8px_24px_-4px_rgba(var(--color-danger-rgb),0.4)] border border-white/20 hover:brightness-110 active:scale-[0.98] disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed',
}

export function Button({
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled,
  className = '',
  children,
  ...rest
}: Props) {
  const sizeCls = size === 'lg' ? 'h-14 text-base sm:text-lg' : 'h-11 text-sm sm:text-base'
  return (
    <button
      type={rest.type ?? 'button'}
      disabled={disabled || loading}
      className={
        `relative inline-flex items-center justify-center gap-2 ${sizeCls} ${VARIANTS[variant]} px-5 rounded-2xl font-semibold tracking-tight w-full press-ios ${className}`
      }
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  )
}
