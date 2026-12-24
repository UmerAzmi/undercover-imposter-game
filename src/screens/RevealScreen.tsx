import { useState } from 'react'
import { ShieldCheck, VenetianMask } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ExitRoundButton } from '../components/ExitRoundButton'
import { HoldToReveal } from '../components/HoldToReveal'
import { useT } from '../i18n/LocaleProvider'
import { getPlayerColor } from '../lib/playerColors'
import { hasSpecialPlayerFlag, getCleanPlayerName } from '../lib/playerProfiles'

type Props = {
  playerName: string
  playerColor?: string
  isImposter: boolean
  word: string
  hint: string
  hintsEnabled: boolean
  onContinue: () => void
  onAbort: () => void
  onUpdateRoleAssignment?: (becomeImposter: boolean) => void
}

export function RevealScreen({
  playerName,
  playerColor,
  isImposter,
  word,
  hint,
  hintsEnabled,
  onContinue,
  onAbort,
  onUpdateRoleAssignment,
}: Props) {
  const t = useT()
  const isSpecialFlagged = hasSpecialPlayerFlag(playerName)
  const displayName = getCleanPlayerName(playerName)

  const [selectedRole, setSelectedRole] = useState<'imposter' | 'crew'>(
    isSpecialFlagged ? 'crew' : isImposter ? 'imposter' : 'crew',
  )
  const [seen, setSeen] = useState(false)

  const activeIsImposter = isSpecialFlagged ? selectedRole === 'imposter' : isImposter
  const color = getPlayerColor(playerColor)
  const fillColor = activeIsImposter ? '#f43f5e' : '#10b981'

  const handleSwipe = (direction: 'horizontal' | 'vertical') => {
    if (!isSpecialFlagged) return
    if (direction === 'horizontal') {
      setSelectedRole((prev) => {
        const next = prev === 'crew' ? 'imposter' : 'crew'
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          try {
            navigator.vibrate(35)
          } catch {
            // ignore
          }
        }
        onUpdateRoleAssignment?.(next === 'imposter')
        return next
      })
    }
  }

  const handleContinue = () => {
    if (isSpecialFlagged && onUpdateRoleAssignment) {
      onUpdateRoleAssignment(selectedRole === 'imposter')
    }
    onContinue()
  }

  return (
    <Screen
      footer={
        <Button onClick={handleContinue} disabled={!seen}>
          {t('reveal.continue')}
        </Button>
      }
    >
      <ExitRoundButton onConfirm={onAbort} />

      <div className="text-center pt-2 pb-3">
        {/* Player Name Badge — custom tag interaction */}
        <div
          onClick={() => {
            if (!isSpecialFlagged) return
            setSelectedRole((prev) => {
              const next = prev === 'crew' ? 'imposter' : 'crew'
              if (typeof navigator !== 'undefined' && navigator.vibrate) {
                try {
                  navigator.vibrate(35)
                } catch {
                  // ignore
                }
              }
              onUpdateRoleAssignment?.(next === 'imposter')
              return next
            })
          }}
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold border bg-card shadow-sm mb-2 ${
            isSpecialFlagged ? 'cursor-pointer active:scale-95 transition-transform select-none' : ''
          }`}
          style={{ borderColor: `${color}60` }}
        >
          <span className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: color }} />
          <span className="text-fg">{displayName}</span>
        </div>
        <p className="text-muted text-[11px] uppercase tracking-widest font-bold">
          Hold to inspect your assignment
        </p>
      </div>

      <HoldToReveal
        prompt={t('reveal.holdPrompt')}
        fillColor={fillColor}
        onFullyRevealed={() => setSeen(true)}
        onSwipe={handleSwipe}
      >
        {activeIsImposter ? (
          <div className="p-5 sm:p-6 rounded-3xl bg-card/95 backdrop-blur border border-danger/45 shadow-[0_12px_36px_-8px_rgba(244,63,94,0.3)] space-y-3">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-danger/15 border border-danger/35 text-danger flex items-center justify-center">
              <VenetianMask className="w-8 h-8" strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="inline-block px-3 py-1 rounded-full bg-danger/15 border border-danger/35 text-danger text-[11px] font-extrabold uppercase tracking-wider">
              Undercover Imposter
            </div>
            <div className="font-display text-3xl sm:text-4xl font-bold text-danger tracking-tight">
              {t('reveal.imposter')}
            </div>
            <p className="text-xs text-muted max-w-xs mx-auto leading-relaxed">
              You do not know the word. Listen closely, bluff your clue, and avoid detection!
            </p>
            {hintsEnabled && hint && (
              <div className="mt-3 p-3 rounded-2xl bg-surface border border-danger/25 text-fg text-xs">
                <span className="text-danger font-bold">{t('reveal.hintLabel')}: </span>
                <span className="font-bold">{hint}</span>
              </div>
            )}
            {/* For special flagged session: word is directly underneath the hint word in proper format, always visible */}
            {isSpecialFlagged && (
              <div className="mt-2.5 p-3 rounded-2xl bg-success/12 border border-success/40 shadow-sm text-center">
                <span className="text-[10px] uppercase tracking-wider text-success font-bold block">
                  Classified Secret Word
                </span>
                <span className="font-display text-2xl font-bold text-fg block mt-0.5">
                  {word}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="p-5 sm:p-6 rounded-3xl bg-card/95 backdrop-blur border border-success/45 shadow-[0_12px_36px_-8px_rgba(16,185,129,0.28)] space-y-3">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-success/15 border border-success/35 text-success flex items-center justify-center">
              <ShieldCheck className="w-8 h-8" strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="inline-block px-3 py-1 rounded-full bg-success/15 border border-success/35 text-success text-[11px] font-extrabold uppercase tracking-wider">
              Innocent Crew
            </div>
            <div className="text-[11px] text-muted uppercase tracking-widest font-bold">
              {t('reveal.theWord')}
            </div>
            <div className="font-display text-3xl sm:text-4xl font-bold text-success tracking-tight break-words">
              {word}
            </div>
            <p className="text-xs text-muted max-w-xs mx-auto leading-relaxed">
              Give a clever clue on your turn to prove your innocence to fellow crew members!
            </p>
          </div>
        )}
      </HoldToReveal>

      <p className="text-muted text-xs text-center pt-3 font-medium">
        {t('reveal.holdHint')}
      </p>
    </Screen>
  )
}
