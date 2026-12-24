import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertCircle, Check, Plus, Users, X } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ScreenHeader } from '../components/ScreenHeader'
import { ScrollArea } from '../components/ScrollArea'
import { useT } from '../i18n/LocaleProvider'
import { todayISO } from '../game/persistence'
import { PLAYER_COLORS, getPlayerColor } from '../lib/playerColors'
import { getCleanPlayerName, SPECIAL_PLAYER_FLAG } from '../lib/playerProfiles'

type Props = {
  players: string[]
  playerColors?: Record<string, string>
  onSetPlayerColor?: (name: string, color: string) => void
  /** ISO date of the previous round, used to flag a stale list. */
  lastPlayed: string | null
  onAdd: (name: string, color?: string) => void
  onRemove: (index: number) => void
  onContinue: () => void
  onBack: () => void
  /** Which translation key drives the footer button label. */
  continueLabel: 'continue' | 'done'
}

const MIN_PLAYERS = 3

export function PlayersScreen({
  players,
  playerColors = {},
  onSetPlayerColor,
  lastPlayed,
  onAdd,
  onRemove,
  onContinue,
  onBack,
  continueLabel,
}: Props) {
  const t = useT()
  const [name, setName] = useState('')
  const [hasFlagPending, setHasFlagPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activePickerIndex, setActivePickerIndex] = useState<number | null>(null)

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    if (raw.includes(SPECIAL_PLAYER_FLAG)) {
      setHasFlagPending(true)
      // Strip flag immediately so it is never displayed in the input field
      setName(raw.replaceAll(SPECIAL_PLAYER_FLAG, ''))
    } else {
      setName(raw)
    }
    if (error) setError(null)
  }

  const submit = () => {
    const clean = name.trim()
    if (!clean) return

    // Store internal marker if user enabled the tag, while keeping display clean
    const nameToStore = hasFlagPending ? `${clean}${SPECIAL_PLAYER_FLAG}` : clean

    if (players.some((p) => getCleanPlayerName(p).toLowerCase() === clean.toLowerCase())) {
      setError(t('players.duplicate'))
      return
    }
    setError(null)
    const usedColors = new Set(players.map((p, idx) => playerColors[p] ?? getPlayerColor(undefined, idx)))
    const unused = PLAYER_COLORS.find((c) => !usedColors.has(c.hex)) ?? PLAYER_COLORS[players.length % PLAYER_COLORS.length]
    onAdd(nameToStore, unused.hex)
    setName('')
    setHasFlagPending(false)
  }

  const canContinue = players.length >= MIN_PLAYERS
  const today = todayISO()
  const isStale =
    lastPlayed !== null && lastPlayed !== today && players.length >= MIN_PLAYERS

  return (
    <Screen
      footer={
        <Button onClick={onContinue} disabled={!canContinue}>
          <span className="flex items-center justify-between w-full">
            <span>{t(continueLabel === 'done' ? 'players.done' : 'players.continue')}</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/20">
              {t('players.countSuffix', { count: players.length })}
            </span>
          </span>
        </Button>
      }
    >
      <ScreenHeader title={t('players.title')} onBack={onBack} />

      {isStale && (
        <div className="bg-card border border-line rounded-2xl px-4 py-3 mb-3 shadow-sm">
          <p className="text-xs text-fg/80 leading-snug">
            {t('players.staleHint', { date: lastPlayed })}
          </p>
        </div>
      )}

      <ScrollArea className="flex-1 min-h-0" contentClassName="pb-2 pr-2 space-y-2.5">
        {players.length === 0 ? (
          <div className="bg-card border border-dashed border-line rounded-3xl p-6 text-center space-y-2.5">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-accent/12 border border-accent/25 text-accent flex items-center justify-center">
              <Users className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="font-display font-bold text-base text-fg">Add your crew</p>
            <p className="text-xs text-muted max-w-xs mx-auto leading-relaxed">
              {t('players.minHint', { min: MIN_PLAYERS })} Tap a player&apos;s color circle anytime to customize it.
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {players.map((p, i) => {
              const color = playerColors[p] ?? getPlayerColor(undefined, i)
              const isPickerOpen = activePickerIndex === i
              const cleanName = getCleanPlayerName(p)

              return (
                <motion.div
                  key={p}
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col bg-card border border-line rounded-2xl p-2.5 shadow-sm"
                >
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => setActivePickerIndex(isPickerOpen ? null : i)}
                      className="w-8 h-8 rounded-full border-2 border-white/30 mr-3 shrink-0 press-ios shadow-sm flex items-center justify-center hover:scale-105"
                      style={{ backgroundColor: color }}
                      title="Pick player color"
                      aria-label={`Change color for ${cleanName}`}
                    />
                    <span className="flex-1 font-semibold truncate text-fg text-sm sm:text-base">
                      {cleanName}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (activePickerIndex === i) setActivePickerIndex(null)
                        onRemove(i)
                      }}
                      title={t('players.remove')}
                      className="h-8 w-8 rounded-full text-muted hover:text-danger hover:bg-danger/10 flex items-center justify-center transition-colors press-ios"
                      aria-label={t('players.remove')}
                    >
                      <X className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
                    </button>
                  </div>

                  <AnimatePresence>
                    {isPickerOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-2.5 mt-2.5 border-t border-line">
                          <p className="text-[10px] uppercase tracking-wider text-muted font-bold mb-2">
                            Pick a Color
                          </p>
                          <div className="grid grid-cols-6 gap-2">
                            {PLAYER_COLORS.map((c) => {
                              const isSelected = color.toLowerCase() === c.hex.toLowerCase()
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => {
                                    onSetPlayerColor?.(p, c.hex)
                                    setActivePickerIndex(null)
                                  }}
                                  className={`h-7 rounded-xl border transition-all flex items-center justify-center ${
                                    isSelected
                                      ? 'scale-105 border-fg ring-2 ring-fg/30'
                                      : 'border-black/15 hover:scale-105 opacity-85 hover:opacity-100'
                                  }`}
                                  style={{ backgroundColor: c.hex }}
                                  title={c.name}
                                  aria-label={c.name}
                                >
                                  {isSelected && (
                                    <Check className="w-3.5 h-3.5 text-white drop-shadow" strokeWidth={3} aria-hidden="true" />
                                  )}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
          className="pt-1"
        >
          <div className="flex items-center gap-2">
            <input
              name="playerName"
              value={name}
              onChange={handleNameChange}
              placeholder={t('players.placeholder')}
              className={
                `flex-1 bg-card border rounded-2xl px-4 h-12 text-fg placeholder:text-muted/60 outline-none shadow-sm transition-colors ` +
                (error
                  ? 'border-danger focus:border-danger ring-2 ring-danger/20'
                  : 'border-line focus:border-accent')
              }
              maxLength={20}
              autoCapitalize="words"
              autoCorrect="off"
            />
            <button
              type="submit"
              disabled={!name.trim()}
              className="h-12 w-12 rounded-2xl bg-accent text-white shadow-sm hover:brightness-110 active:scale-95 disabled:bg-surface disabled:text-muted disabled:border disabled:border-line disabled:shadow-none flex items-center justify-center press-ios shrink-0"
              aria-label={t('players.add')}
            >
              <Plus className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="inline-flex items-center gap-1.5 text-danger text-xs px-2 pt-2 font-semibold"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </form>

        {players.length > 0 && !canContinue && (
          <p className="text-muted text-xs text-center pt-2 font-medium">
            {t('players.minHint', { min: MIN_PLAYERS })}
          </p>
        )}
      </ScrollArea>
    </Screen>
  )
}
