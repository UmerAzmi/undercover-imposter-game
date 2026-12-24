import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, X } from 'lucide-react'
import { Button } from './Button'
import { Tooltip } from './Tooltip'
import { useT } from '../i18n/LocaleProvider'

type Props = {
  onConfirm: () => void
}

export function ExitRoundButton({ onConfirm }: Props) {
  const t = useT()
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    if (!confirming) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirming(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [confirming])

  return (
    <>
      <div className="absolute top-0 right-0 z-20 pt-safe pr-safe sm:pt-3 sm:pr-3">
        <Tooltip content={t('play.exit')} position="bottom" align="end">
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={t('play.exit')}
            className="h-10 w-10 rounded-full bg-card/85 backdrop-blur border border-line text-muted hover:text-danger hover:border-danger/40 active:scale-95 press-ios flex items-center justify-center shadow-card"
          >
            <X className="w-4.5 h-4.5 w-[18px] h-[18px]" strokeWidth={2.4} aria-hidden="true" />
          </button>
        </Tooltip>
      </div>

      <AnimatePresence>
        {confirming && (
          <ExitConfirmation
            onCancel={() => setConfirming(false)}
            onConfirm={onConfirm}
          />
        )}
      </AnimatePresence>
    </>
  )
}

function ExitConfirmation({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  const t = useT()
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={t('play.exitConfirm.title')}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        className="w-full max-w-sm bg-card border border-line rounded-3xl p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-2xl bg-danger/15 border border-danger/30 text-danger flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold leading-tight text-fg">
              {t('play.exitConfirm.title')}
            </h2>
            <p className="text-sm text-muted leading-snug mt-1">
              {t('play.exitConfirm.body')}
            </p>
          </div>
        </div>
        <div className="flex gap-2.5 pt-1">
          <div className="flex-1">
            <Button size="md" variant="secondary" onClick={onCancel}>
              {t('play.exitConfirm.keep')}
            </Button>
          </div>
          <div className="flex-1">
            <Button size="md" variant="danger" onClick={onConfirm}>
              {t('play.exitConfirm.quit')}
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
