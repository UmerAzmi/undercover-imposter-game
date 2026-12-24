import type { MouseEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Moon, Sun } from 'lucide-react'
import type { ColorMode } from '../lib/useColorMode'
import { Tooltip } from './Tooltip'

type Props = {
  colorMode: ColorMode
  onToggle: (next: ColorMode, coords: { x: number; y: number }) => void
  className?: string
  tooltipAlign?: 'center' | 'end' | 'start'
}

export function ThemeToggle({
  colorMode,
  onToggle,
  className = '',
  tooltipAlign = 'end',
}: Props) {
  const nextMode: ColorMode = colorMode === 'dark' ? 'light' : 'dark'
  const label = colorMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX || rect.left + rect.width / 2
    const y = e.clientY || rect.top + rect.height / 2
    onToggle(nextMode, { x, y })
  }

  return (
    <Tooltip content={label} position="bottom" align={tooltipAlign}>
      <motion.button
        type="button"
        onClick={handleClick}
        aria-label={label}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        className={`relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-line bg-card/90 text-muted shadow-sm backdrop-blur transition-colors hover:border-accent/50 hover:bg-accent/10 hover:text-fg ${className}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {colorMode === 'dark' ? (
            <motion.span
              key="sun"
              initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center text-amber-400"
            >
              <Sun className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="moon"
              initial={{ rotate: 90, scale: 0.5, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: -90, scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center text-indigo-600"
            >
              <Moon className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </Tooltip>
  )
}
