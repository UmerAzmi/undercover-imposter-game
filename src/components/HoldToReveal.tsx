import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { Fingerprint } from 'lucide-react'
import { WaveFill } from './WaveFill'

const HOLD_MS = 800
const RELEASE_MS = 120

type Props = {
  prompt: string
  children: ReactNode
  onFullyRevealed?: () => void
  /** Custom wave fill color during the hold */
  fillColor?: string
  /** Callback fired when a swipe gesture is detected while holding and revealed */
  onSwipe?: (direction: 'horizontal' | 'vertical', subDir: 'left' | 'right' | 'up' | 'down') => void
}

export function HoldToReveal({ prompt, children, onFullyRevealed, fillColor, onSwipe }: Props) {
  const [revealed, setRevealed] = useState(false)
  const [holding, setHolding] = useState(false)
  const timeoutRef = useRef<number | null>(null)
  const revealedRef = useRef(false)
  const startXRef = useRef<number>(0)
  const startYRef = useRef<number>(0)
  const hasSwipedInHoldRef = useRef(false)

  const clearPending = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  const cancel = () => {
    clearPending()
    revealedRef.current = false
    setHolding(false)
    setRevealed(false)
    hasSwipedInHoldRef.current = false
  }

  useEffect(() => () => clearPending(), [])

  const onDown = (e: React.PointerEvent) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    startXRef.current = e.clientX
    startYRef.current = e.clientY
    hasSwipedInHoldRef.current = false
    clearPending()
    setHolding(true)
    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null
      if (!revealedRef.current) {
        revealedRef.current = true
        setRevealed(true)
        onFullyRevealed?.()
      }
    }, HOLD_MS)
  }

  const onMove = (e: React.PointerEvent) => {
    if (!holding || !revealed || hasSwipedInHoldRef.current) return
    const deltaX = e.clientX - startXRef.current

    // Deliberate threshold (55px) and latched so a single swipe only fires once
    if (Math.abs(deltaX) > 55) {
      hasSwipedInHoldRef.current = true
      onSwipe?.('horizontal', deltaX > 0 ? 'right' : 'left')
    }
  }

  const onUp = () => cancel()

  return (
    <div
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onUp}
      className={
        `relative flex-1 rounded-3xl bg-card border overflow-hidden flex items-center justify-center select-none touch-none shadow-card transition-all duration-200 cursor-pointer ` +
        (holding ? 'border-accent/50 scale-[0.992]' : 'border-line hover:border-muted/40')
      }
    >
      <WaveFill
        percent={holding ? 100 : 0}
        transitionMs={holding ? HOLD_MS : RELEASE_MS}
        fillColor={fillColor}
      />

      {revealed ? (
        <motion.div
          initial={{ opacity: 0.85, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full px-5 text-center"
        >
          {children}
        </motion.div>
      ) : (
        <div className="relative z-10 px-8 text-center flex flex-col items-center gap-4">
          <motion.div
            animate={holding ? { scale: 1.12 } : { scale: [1, 1.05, 1] }}
            transition={
              holding
                ? { duration: 0.2 }
                : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
            }
            className={
              `h-20 w-20 rounded-3xl border flex items-center justify-center transition-colors duration-200 ` +
              (holding
                ? 'bg-accent/20 border-accent/50 text-accent shadow-[0_0_28px_rgba(var(--color-accent-rgb),0.3)]'
                : 'bg-surface/90 border-line text-fg/80 shadow-sm')
            }
          >
            <Fingerprint className="w-10 h-10" strokeWidth={1.75} aria-hidden="true" />
          </motion.div>
          <p className="font-display text-lg font-semibold text-fg/85 leading-snug">
            {prompt}
          </p>
        </div>
      )}
    </div>
  )
}
