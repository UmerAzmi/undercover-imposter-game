import { useState } from 'react'
import { Check } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ScrollArea } from '../components/ScrollArea'
import { useT } from '../i18n/LocaleProvider'
import { getPlayerColor } from '../lib/playerColors'
import { getCleanPlayerName } from '../lib/playerProfiles'

type Props = {
  voterName: string
  voterIndex: number
  players: string[]
  playerColors?: Record<string, string>
  candidateIndices: number[]
  onConfirm: (target: number) => void
}

export function VoteScreen({
  voterName,
  voterIndex,
  players,
  playerColors = {},
  candidateIndices,
  onConfirm,
}: Props) {
  const t = useT()
  const [selected, setSelected] = useState<number | null>(null)

  return (
    <Screen
      footer={
        <Button
          disabled={selected === null}
          onClick={() => selected !== null && onConfirm(selected)}
        >
          {t('vote.confirm')}
        </Button>
      }
    >
      <div className="text-center pt-4 pb-3 shrink-0">
        <p className="text-muted text-[11px] uppercase tracking-[0.18em] font-bold">
          {t('vote.youAre')}
        </p>
        <h2 className="font-display text-2xl font-bold mt-1 text-fg">
          {getCleanPlayerName(voterName)}
        </h2>
        <p className="text-muted text-sm mt-2">{t('vote.prompt')}</p>
      </div>

      <ScrollArea
        role="group"
        aria-label={t('vote.prompt')}
        className="flex-1 min-h-0"
        contentClassName="space-y-2 pb-2 pr-2"
      >
        {candidateIndices.map((i) => {
          if (i === voterIndex) return null
          const isSel = selected === i
          const rawName = players[i]
          const cleanName = getCleanPlayerName(rawName)
          const color = getPlayerColor(playerColors[rawName], i)

          return (
            <button
              key={i}
              type="button"
              aria-pressed={isSel}
              onClick={() => setSelected(i)}
              className={
                `w-full text-left rounded-2xl px-4 py-3.5 border font-semibold press-ios-soft flex items-center gap-3 shadow-sm transition-all ` +
                (isSel
                  ? 'bg-accent/15 border-accent ring-2 ring-accent/25 text-fg'
                  : 'bg-card text-fg border-line hover:border-muted/40')
              }
            >
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm"
                style={{ backgroundColor: color }}
              >
                {cleanName.charAt(0).toUpperCase()}
              </span>
              <span className="flex-1 truncate text-base">{cleanName}</span>
              <span
                className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  isSel ? 'bg-accent text-white' : 'bg-surface border border-line text-transparent'
                }`}
                aria-hidden="true"
              >
                <Check className="w-3.5 h-3.5" strokeWidth={3} />
              </span>
            </button>
          )
        })}
      </ScrollArea>
    </Screen>
  )
}
