import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'

type TooltipProps = {
  content: string
  children: ReactNode
  position?: 'top' | 'bottom'
  align?: 'center' | 'end' | 'start'
}

export function Tooltip({
  content,
  children,
  position = 'bottom',
  align = 'center',
}: TooltipProps) {
  const [open, setOpen] = useState(false)

  const posCls = position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
  const alignCls =
    align === 'end'
      ? 'right-0'
      : align === 'start'
        ? 'left-0'
        : 'left-1/2 -translate-x-1/2'

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      <AnimatePresence>
        {open && content && (
          <motion.div
            role="tooltip"
            initial={{ opacity: 0, y: position === 'top' ? 4 : -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: position === 'top' ? 4 : -4, scale: 0.96 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className={`hidden sm:block pointer-events-none absolute z-50 whitespace-nowrap rounded-xl bg-elevated border border-line px-2.5 py-1 text-[11px] font-semibold text-fg shadow-card ${posCls} ${alignCls}`}
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
