import { motion } from 'motion/react'
import { MessageCircle, RefreshCw } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ExitRoundButton } from '../components/ExitRoundButton'
import { ScrollArea } from '../components/ScrollArea'
import { useLocale } from '../i18n/LocaleProvider'
import { getPlayerColor } from '../lib/playerColors'
import { getCleanPlayerName } from '../lib/playerProfiles'

type Props = {
  categoryId: string
  categoryName?: string
  categoryEmoji?: string
  starterName: string
  starterColor?: string
  onFinish: () => void
  onAbort: () => void
}

export function PlayScreen({
  categoryId,
  categoryName,
  categoryEmoji,
  starterName,
  starterColor,
  onFinish,
  onAbort,
}: Props) {
  const { bundle } = useLocale()
  const meta = bundle?.categories[categoryId]
  const color = getPlayerColor(starterColor)
  const cleanStarterName = getCleanPlayerName(starterName)

  return (
    <Screen
      footer={
        <Button onClick={onFinish}>
          Proceed to Vote
        </Button>
      }
    >
      <ExitRoundButton onConfirm={onAbort} />

      {/* Category Pill */}
      <div className="text-center pt-2 pb-1 relative shrink-0">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card border border-line text-xs font-bold text-fg shadow-sm">
          <span className="text-base select-none" aria-hidden="true">
            {categoryEmoji ?? meta?.emoji ?? '❓'}
          </span>
          <span>{categoryName ?? meta?.name ?? categoryId}</span>
        </div>
      </div>

      <ScrollArea className="flex-1 min-h-0" contentClassName="space-y-3.5 py-2 pr-2">
        {/* Hero Card: First Speaker */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="relative rounded-3xl bg-card border border-line p-5 text-center shadow-card overflow-hidden"
        >
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-44 h-44 rounded-full blur-[70px] pointer-events-none opacity-20 -z-0"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-accent/12 border border-accent/30 text-accent">
              <MessageCircle className="w-3 h-3" aria-hidden="true" />
              First Speaker
            </span>

            <div className="flex justify-center py-1">
              <div
                className="w-16 h-16 rounded-full border-2 flex items-center justify-center shadow-md font-display text-2xl font-bold"
                style={{
                  borderColor: color,
                  backgroundColor: `${color}22`,
                  color,
                }}
              >
                {cleanStarterName.charAt(0).toUpperCase()}
              </div>
            </div>

            <h1
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight"
              style={{ color }}
            >
              {cleanStarterName}
            </h1>

            <p className="text-sm font-semibold text-muted">
              Starts the round!
            </p>
          </div>
        </motion.div>

        {/* Turn Order Instructions Card */}
        <div className="rounded-3xl bg-card border border-line p-4 space-y-3 shadow-card">
          <div className="flex items-center gap-2 pb-2 border-b border-line">
            <RefreshCw className="w-4 h-4 text-accent" aria-hidden="true" />
            <h2 className="font-display text-xs font-bold text-fg tracking-wider uppercase">
              Turn Order &amp; Rules
            </h2>
          </div>

          <div className="space-y-3 text-xs text-muted leading-relaxed">
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-accent/15 border border-accent/35 text-accent font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px]">
                1
              </span>
              <p>
                Begin with <strong className="font-bold" style={{ color }}>{cleanStarterName}</strong>, then proceed <strong className="text-fg">clockwise</strong> around the circle.
              </p>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-accent/15 border border-accent/35 text-accent font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px]">
                2
              </span>
              <p>
                Each player says <strong className="text-fg">one single word</strong> describing their secret word. The undercover imposter must bluff along!
              </p>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-accent/15 border border-accent/35 text-accent font-bold flex items-center justify-center shrink-0 mt-0.5 text-[11px]">
                3
              </span>
              <p>
                Discuss and interrogate freely without timers. When your group has found their suspects, tap below to start voting.
              </p>
            </div>
          </div>
        </div>
      </ScrollArea>
    </Screen>
  )
}
