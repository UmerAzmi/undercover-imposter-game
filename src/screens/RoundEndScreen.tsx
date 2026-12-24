import { motion } from 'motion/react'
import { Home, RotateCcw, Trophy, VenetianMask } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { useT } from '../i18n/LocaleProvider'
import { getCleanPlayerName } from '../lib/playerProfiles'
import type { SessionScore, Winner } from '../game/types'

type Props = {
  winner: Winner
  word: string
  imposterNames: string[]
  sessionScore?: SessionScore
  onPlayAgain: () => void
  onHome: () => void
}

export function RoundEndScreen({
  winner,
  word,
  imposterNames,
  sessionScore,
  onPlayAgain,
  onHome,
}: Props) {
  const t = useT()
  const crewWon = winner === 'crew'

  return (
    <Screen
      footer={
        <div className="space-y-2.5">
          <Button onClick={onPlayAgain}>
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t('roundEnd.playAgain')}</span>
          </Button>
          <Button variant="ghost" onClick={onHome}>
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>{t('roundEnd.home')}</span>
          </Button>
        </div>
      }
    >
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 px-2">
        <motion.div
          initial={{ scale: 0.72, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          className={`h-20 w-20 rounded-3xl border flex items-center justify-center shadow-card ${
            crewWon
              ? 'bg-success/15 border-success/40 text-success'
              : 'bg-accent/15 border-accent/40 text-accent'
          }`}
        >
          {crewWon ? (
            <Trophy className="w-10 h-10" strokeWidth={2} aria-hidden="true" />
          ) : (
            <VenetianMask className="w-10 h-10" strokeWidth={2} aria-hidden="true" />
          )}
        </motion.div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-fg">
          {crewWon ? t('roundEnd.crewWins') : t('roundEnd.imposterWins')}
        </h1>

        <div className="bg-card border border-line rounded-3xl p-4 max-w-xs w-full shadow-card">
          <p className="text-muted text-[11px] uppercase tracking-[0.18em] font-bold">
            {t('roundEnd.theWord')}
          </p>
          <p className="font-display text-2xl sm:text-3xl font-bold mt-1 break-words text-fg">
            {word}
          </p>
        </div>

        {imposterNames.length > 0 && (
          <p className="text-muted max-w-xs text-sm font-medium">
            {t('roundEnd.imposterWas', {
              names: imposterNames.map((n) => getCleanPlayerName(n)).join(', '),
            })}
          </p>
        )}

        {sessionScore && sessionScore.roundsPlayed > 0 && (
          <div className="w-full max-w-xs bg-card border border-line rounded-2xl p-3.5 flex items-center justify-around text-xs mt-1 shadow-sm">
            <div className="text-center">
              <div className="text-muted text-[10px] uppercase font-bold tracking-wider">
                {t('scoreboard.crew')}
              </div>
              <div className="font-display text-xl font-bold text-success tabular-nums">
                {sessionScore.crewWins}
              </div>
            </div>
            <div className="h-8 w-px bg-line" aria-hidden="true" />
            <div className="text-center">
              <div className="text-muted text-[10px] uppercase font-bold tracking-wider">
                {t('scoreboard.rounds')}
              </div>
              <div className="font-display text-xl font-bold text-fg tabular-nums">
                {sessionScore.roundsPlayed}
              </div>
            </div>
            <div className="h-8 w-px bg-line" aria-hidden="true" />
            <div className="text-center">
              <div className="text-muted text-[10px] uppercase font-bold tracking-wider">
                {t('scoreboard.imposter')}
              </div>
              <div className="font-display text-xl font-bold text-accent tabular-nums">
                {sessionScore.imposterWins}
              </div>
            </div>
          </div>
        )}
      </div>
    </Screen>
  )
}
