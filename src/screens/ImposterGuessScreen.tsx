import { useState } from 'react'
import { Check } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ScrollArea } from '../components/ScrollArea'
import { useT } from '../i18n/LocaleProvider'
import { getCleanPlayerName } from '../lib/playerProfiles'
import type { CategoryWord } from '../game/types'

type Props = {
  imposterName: string
  words: CategoryWord[]
  onGuess: (word: string) => void
}

export function ImposterGuessScreen({ imposterName, words, onGuess }: Props) {
  const t = useT()
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <Screen
      footer={
        <Button onClick={() => selected && onGuess(selected)} disabled={!selected}>
          {t('guess.confirm')}
        </Button>
      }
    >
      <div className="text-center pt-3 pb-3 shrink-0">
        <p className="text-danger text-[11px] uppercase tracking-[0.18em] font-bold">
          {t('guess.youAre')}
        </p>
        <h2 className="font-display text-2xl font-bold mt-1 text-fg">
          {getCleanPlayerName(imposterName)}
        </h2>
        <p className="text-muted text-sm mt-2 leading-snug max-w-xs mx-auto">
          {t('guess.prompt')}
        </p>
      </div>

      <ScrollArea className="flex-1 min-h-0" contentClassName="pb-2 pr-2">
        <div role="group" aria-label={t('guess.prompt')} className="grid grid-cols-2 gap-2">
          {words.map(({ word }) => {
            const isSel = selected === word
            return (
              <button
                key={word}
                type="button"
                aria-pressed={isSel}
                onClick={() => setSelected(word)}
                className={
                  `rounded-2xl py-2.5 px-3 min-h-[3rem] text-xs sm:text-sm font-semibold leading-tight border press-ios flex items-center justify-between gap-2 text-left shadow-sm transition-all ` +
                  (isSel
                    ? 'bg-accent text-white border-accent shadow-md'
                    : 'bg-card text-fg border-line hover:border-muted/40')
                }
              >
                <span className="break-words">{word}</span>
                {isSel && <Check className="w-4 h-4 shrink-0" strokeWidth={3} aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      </ScrollArea>
    </Screen>
  )
}
