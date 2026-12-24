import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { Play, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ThemeToggle } from '../components/ThemeToggle'
import { Tooltip } from '../components/Tooltip'
import { useT } from '../i18n/LocaleProvider'
import type { SessionScore } from '../game/types'
import type { ColorMode } from '../lib/useColorMode'

type Props = {
  onStart: () => void
  onOpenSettings: () => void
  colorMode: ColorMode
  onToggleColorMode: (next: ColorMode, coords: { x: number; y: number }) => void
  /** Optional banner rendered above the Play button (e.g. install prompt). */
  banner?: ReactNode
  sessionScore?: SessionScore
  onResetScore?: () => void
}

export function HomeScreen({
  onStart,
  onOpenSettings,
  colorMode,
  onToggleColorMode,
  banner,
  sessionScore,
  onResetScore,
}: Props) {
  const t = useT()
  const hasScores = Boolean(sessionScore && sessionScore.roundsPlayed > 0)
  const totalWins = sessionScore ? Math.max(1, sessionScore.crewWins + sessionScore.imposterWins) : 1
  const crewPct = sessionScore ? Math.round((sessionScore.crewWins / totalWins) * 100) : 50

  return (
    <Screen>
      {/* Top utility bar */}
      <div className="flex items-center justify-between pt-1 pb-2 shrink-0">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card/90 border border-line text-[11px] font-semibold text-muted shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          <span>Pass &amp; Play</span>
        </div>

        <ThemeToggle colorMode={colorMode} onToggle={onToggleColorMode} />
      </div>

      {/* Hero Center */}
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 sm:gap-5 py-2">
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative group"
        >
          <div
            className="absolute -inset-3 rounded-[2rem] bg-accent/25 blur-2xl opacity-75 group-hover:opacity-100 transition duration-500"
            aria-hidden="true"
          />
          <img
            src={`${import.meta.env.BASE_URL}icon-192.png`}
            alt="Undercover: The Imposter Game Logo"
            className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl shadow-card border border-line object-cover"
          />
        </motion.div>

        <div className="space-y-1.5">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-fg">
            {t('home.title')}
          </h1>
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent font-bold">
            The Imposter Game
          </p>
        </div>

        <p className="text-muted max-w-xs text-sm sm:text-base leading-relaxed">
          {t('home.subtitle')}
        </p>

        {hasScores && sessionScore && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-1 w-full max-w-xs bg-card border border-line rounded-2xl p-3.5 shadow-card space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-muted uppercase tracking-wider font-bold text-[10px]">
                {t('scoreboard.title')} · {sessionScore.roundsPlayed} {sessionScore.roundsPlayed === 1 ? 'round' : 'rounds'}
              </span>
              {onResetScore && (
                <Tooltip content={t('scoreboard.reset')} position="top" align="end">
                  <button
                    type="button"
                    onClick={onResetScore}
                    aria-label={t('scoreboard.reset')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-danger transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>{t('scoreboard.reset')}</span>
                  </button>
                </Tooltip>
              )}
            </div>

            <div className="flex items-center justify-between text-sm font-bold">
              <span className="text-success tabular-nums">
                {t('scoreboard.crew')}: {sessionScore.crewWins}
              </span>
              <span className="text-accent tabular-nums">
                {t('scoreboard.imposter')}: {sessionScore.imposterWins}
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-accent/25 overflow-hidden flex">
              <div
                className="h-full bg-success transition-all duration-500"
                style={{ width: `${crewPct}%` }}
              />
            </div>
          </motion.div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col gap-2.5 pb-safe">
        {banner}
        <Button onClick={onStart}>
          <Play className="w-4.5 h-4.5 w-[18px] h-[18px] fill-current" aria-hidden="true" />
          <span>{t('home.start')}</span>
        </Button>
        <Button variant="ghost" onClick={onOpenSettings}>
          <SlidersHorizontal className="w-4.5 h-4.5 w-[18px] h-[18px]" aria-hidden="true" />
          <span>{t('home.settingsLink')}</span>
        </Button>
      </div>
    </Screen>
  )
}
