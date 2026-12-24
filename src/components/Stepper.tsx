import { Minus, Plus } from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'

type Props = {
  value: number
  min: number
  max: number
  step?: number
  decreaseLabel: string
  increaseLabel: string
  onChange: (n: number) => void
  format?: (n: number) => string
}

export function Stepper({ value, min, max, step = 1, decreaseLabel, increaseLabel, onChange, format }: Props) {
  const dec = () => onChange(Math.max(min, value - step))
  const inc = () => onChange(Math.min(max, value + step))
  const display = format ? format(value) : String(value)

  const stepBtn =
    'h-11 w-11 rounded-full bg-surface border border-line text-fg flex items-center justify-center press-ios ' +
    'hover:border-accent/50 hover:bg-accent/10 hover:text-accent active:scale-95 disabled:opacity-35 disabled:pointer-events-none'

  return (
    <div className="flex items-center justify-center gap-5 select-none py-1">
      <button
        type="button"
        onClick={dec}
        disabled={value <= min}
        className={stepBtn}
        aria-label={decreaseLabel}
      >
        <Minus className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
      </button>

      <div
        role="spinbutton"
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={display}
        className="font-display text-3xl font-bold tabular-nums min-w-[4.5ch] text-center text-fg overflow-hidden"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={display}
            initial={{ y: 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block"
          >
            {display}
          </motion.span>
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={inc}
        disabled={value >= max}
        className={stepBtn}
        aria-label={increaseLabel}
      >
        <Plus className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  )
}
