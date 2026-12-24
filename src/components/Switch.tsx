import { motion } from 'motion/react'

type SwitchProps = {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  disabled?: boolean
}

export function Switch({ checked, onChange, label, disabled = false }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={
        `relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 disabled:cursor-not-allowed disabled:opacity-45 ` +
        (checked
          ? 'border-accent/60 bg-accent shadow-[0_0_14px_rgba(var(--color-accent-rgb),0.32)]'
          : 'border-line bg-surface hover:border-muted/40')
      }
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 520, damping: 34 }}
        className={`pointer-events-none block h-5.5 w-5.5 h-[22px] w-[22px] rounded-full shadow-sm ${
          checked ? 'ml-auto bg-white' : 'mr-auto bg-fg/70'
        }`}
      />
    </button>
  )
}
