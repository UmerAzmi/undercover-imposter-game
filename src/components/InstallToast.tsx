import { useEffect } from 'react'
import { motion } from 'motion/react'
import { Download, Smartphone, X } from 'lucide-react'
import { useT } from '../i18n/LocaleProvider'

type Props = {
  isIOS: boolean
  onInstall: () => void
  onDismiss: () => void
  /** Auto-dismiss after this many ms; pass 0 to disable. */
  autoHideMs?: number
}

export function InstallToast({ isIOS, onInstall, onDismiss, autoHideMs = 10000 }: Props) {
  const t = useT()

  useEffect(() => {
    if (!autoHideMs) return
    const id = window.setTimeout(onDismiss, autoHideMs)
    return () => clearTimeout(id)
  }, [autoHideMs, onDismiss])

  const title = isIOS ? t('install.toast.iosTitle') : t('install.toast.title')
  const subtitle = isIOS ? t('install.toast.iosSubtitle') : t('install.toast.subtitle')

  return (
    <motion.div
      initial={{ y: 24, opacity: 0, scale: 0.97 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: 24, opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="bg-card/95 backdrop-blur border border-line rounded-2xl px-3.5 py-2.5 flex items-center gap-3 shadow-card"
      role="status"
      aria-live="polite"
    >
      <div className="h-9 w-9 rounded-xl bg-accent/15 border border-accent/25 text-accent flex items-center justify-center shrink-0">
        <Smartphone className="w-4.5 h-4.5 w-[18px] h-[18px]" aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm leading-tight truncate text-fg">{title}</p>
        <p className="text-xs text-muted leading-snug mt-0.5">{subtitle}</p>
      </div>
      {!isIOS && (
        <button
          type="button"
          onClick={onInstall}
          className="press-ios shrink-0 h-8 px-3 rounded-xl bg-accent text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t('install.toast.cta')}</span>
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label={t('install.toast.dismiss')}
        className="press-ios shrink-0 h-8 w-8 -mr-1 rounded-full flex items-center justify-center text-muted hover:text-fg hover:bg-surface"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </motion.div>
  )
}
