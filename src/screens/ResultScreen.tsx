import { motion } from 'motion/react'
import { AlertCircle, Target } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { useT } from '../i18n/LocaleProvider'
import { getCleanPlayerName } from '../lib/playerProfiles'

type Props = {
  eliminatedName: string
  imposterNames: string[]
  wasImposter: boolean
  onContinue: () => void
}

export function ResultScreen({ eliminatedName, imposterNames, wasImposter, onContinue }: Props) {
  const t = useT()
  return (
    <Screen footer={<Button onClick={onContinue}>{t('result.continue')}</Button>}>
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 px-2">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          className={`h-20 w-20 rounded-3xl border flex items-center justify-center shadow-card ${
            wasImposter
              ? 'bg-success/15 border-success/40 text-success'
              : 'bg-danger/15 border-danger/40 text-danger'
          }`}
        >
          {wasImposter ? (
            <Target className="w-10 h-10" strokeWidth={2} aria-hidden="true" />
          ) : (
            <AlertCircle className="w-10 h-10" strokeWidth={2} aria-hidden="true" />
          )}
        </motion.div>

        <p className="text-muted uppercase tracking-[0.18em] text-[11px] font-bold">
          {t('result.mostVoted')}
        </p>

        <h1 className="font-display text-4xl font-bold tracking-tight break-words max-w-full text-fg">
          {getCleanPlayerName(eliminatedName)}
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.24 }}
          className={`mt-2 px-5 py-3 rounded-2xl border font-bold text-base shadow-sm ${
            wasImposter
              ? 'bg-success/15 border-success/35 text-success'
              : 'bg-danger/15 border-danger/35 text-danger'
          }`}
        >
          {wasImposter ? t('result.wasImposter') : t('result.wasInnocent')}
        </motion.div>

        {!wasImposter && imposterNames.length > 0 && (
          <p className="text-muted mt-1 max-w-xs text-sm">
            {t('result.imposterWere', {
              names: imposterNames.map((n) => getCleanPlayerName(n)).join(', '),
            })}
          </p>
        )}
      </div>
    </Screen>
  )
}
