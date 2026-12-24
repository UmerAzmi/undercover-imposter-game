import { motion } from 'motion/react'
import { Smartphone } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ExitRoundButton } from '../components/ExitRoundButton'
import { useT } from '../i18n/LocaleProvider'
import { getPlayerColor } from '../lib/playerColors'
import { getCleanPlayerName } from '../lib/playerProfiles'

type Props = {
  name: string
  index: number
  total: number
  variant: 'reveal' | 'vote'
  playerColor?: string
  onContinue: () => void
  onAbort: () => void
}

export function HandoffScreen({
  name,
  index,
  total,
  variant,
  playerColor,
  onContinue,
  onAbort,
}: Props) {
  const t = useT()
  const subtitle = variant === 'reveal' ? t('handoff.reveal.subtitle') : t('handoff.vote.subtitle')
  const tap = variant === 'reveal' ? t('handoff.reveal.tap') : t('handoff.vote.tap')
  const color = getPlayerColor(playerColor, index)

  return (
    <Screen footer={<Button onClick={onContinue}>{tap}</Button>}>
      <ExitRoundButton onConfirm={onAbort} />

      <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 px-4 relative">
        {/* Ambient backlight glow matching player's chosen color */}
        <div
          className="absolute w-56 h-56 rounded-full blur-[95px] pointer-events-none opacity-25 -z-0"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 space-y-5 max-w-sm flex flex-col items-center"
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="h-20 w-20 rounded-3xl bg-card border border-line shadow-card flex items-center justify-center"
            style={{ boxShadow: `0 12px 32px -10px ${color}45` }}
          >
            <Smartphone className="w-9 h-9" style={{ color }} strokeWidth={1.8} aria-hidden="true" />
          </motion.div>

          <div className="space-y-2.5">
            <p className="text-muted uppercase tracking-[0.18em] text-[11px] font-bold">
              {t('handoff.passTo')}
            </p>

            {/* Player Identity Tag */}
            <div
              className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full border shadow-card bg-card"
              style={{ borderColor: `${color}60` }}
            >
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: color }}
              />
              <span className="font-display text-2xl font-bold tracking-tight text-fg">
                {getCleanPlayerName(name)}
              </span>
            </div>
          </div>

          <p className="text-muted text-sm leading-relaxed max-w-xs mx-auto">
            {subtitle}
          </p>

          <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface border border-line text-muted text-xs font-bold uppercase tracking-wider">
            {t('handoff.progress', { current: index + 1, total })}
          </span>
        </motion.div>
      </div>
    </Screen>
  )
}
