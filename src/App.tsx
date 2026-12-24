import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { useInstallPrompt } from './lib/useInstallPrompt'
import { LocaleProvider, useLocale } from './i18n/LocaleProvider'
import { arePlayersStale, initialState, reducer } from './game/machine'
import type { Action } from './game/machine'
import {
  loadCustomCategories,
  loadPlayerColors,
  loadSessionScore,
  recordRoundWin,
  resetSessionScore,
  saveCategories,
  saveCustomCategories,
  savePlayerColors,
  savePlayers,
  saveSettings,
} from './game/persistence'
import type { CategoryWord, CustomCategory, SessionScore } from './game/types'
import { withTransition } from './lib/navigate'
import { applyTheme } from './lib/theme'
import { useColorMode } from './lib/useColorMode'
import { Button } from './components/Button'
import { InstallToast } from './components/InstallToast'
import { HomeScreen } from './screens/HomeScreen'
import { PlayersScreen } from './screens/PlayersScreen'
import { CategoriesScreen } from './screens/CategoriesScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { HandoffScreen } from './screens/HandoffScreen'
import { RevealScreen } from './screens/RevealScreen'
import { PlayScreen } from './screens/PlayScreen'
import { VoteScreen } from './screens/VoteScreen'
import { GroupVoteScreen } from './screens/GroupVoteScreen'
import { ResultScreen } from './screens/ResultScreen'
import { ImposterGuessScreen } from './screens/ImposterGuessScreen'
import { RoundEndScreen } from './screens/RoundEndScreen'

function Game() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const { bundle, loadError } = useLocale()
  const install = useInstallPrompt()
  const { colorMode, toggleColorMode } = useColorMode()
  const [showInstallToast, setShowInstallToast] = useState(true)

  const [customCategories, setCustomCategories] = useState<CustomCategory[]>(() => loadCustomCategories())
  const [sessionScore, setSessionScore] = useState<SessionScore>(() => loadSessionScore())
  const [playerColors, setPlayerColors] = useState<Record<string, string>>(() => loadPlayerColors())
  const recordedRoundRef = useRef<unknown>(null)

  useEffect(() => savePlayers(state.players), [state.players])
  useEffect(() => saveCategories(state.selectedCategoryIds), [state.selectedCategoryIds])
  useEffect(() => saveSettings(state.settings), [state.settings])
  useEffect(() => applyTheme(state.settings.theme, colorMode), [state.settings.theme, colorMode])
  useEffect(() => saveCustomCategories(customCategories), [customCategories])
  useEffect(() => savePlayerColors(playerColors), [playerColors])

  // Temporarily illuminate accent scrollbars during scrolling activity
  useEffect(() => {
    let timer: number | null = null
    const handleScroll = (e: Event) => {
      const el = e.target as HTMLElement | null
      if (el?.classList?.contains('scroll-smooth-y')) {
        el.classList.add('is-scrolling')
        if (timer) window.clearTimeout(timer)
        timer = window.setTimeout(() => {
          el.classList.remove('is-scrolling')
        }, 800)
      }
    }
    window.addEventListener('scroll', handleScroll, { capture: true, passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true })
      if (timer) window.clearTimeout(timer)
    }
  }, [])

  const handleSetPlayerColor = useCallback((name: string, color: string) => {
    setPlayerColors((prev) => ({ ...prev, [name]: color }))
  }, [])

  // Track session score wins
  useEffect(() => {
    if (state.phase === 'roundEnd' && state.winner && state.round && recordedRoundRef.current !== state.round) {
      recordedRoundRef.current = state.round
      const updated = recordRoundWin(state.winner)
      setSessionScore(updated)
    }
  }, [state.phase, state.winner, state.round])

  const handleResetScore = useCallback(() => {
    const reset = resetSessionScore()
    setSessionScore(reset)
  }, [])

  const handleAddCustomCategory = useCallback((cat: CustomCategory) => {
    setCustomCategories((prev) => [...prev, cat])
    dispatch({ type: 'toggleCategory', id: cat.id })
  }, [])

  const handleDeleteCustomCategory = useCallback((id: string) => {
    setCustomCategories((prev) => prev.filter((c) => c.id !== id))
    dispatch({ type: 'toggleCategory', id })
  }, [])

  const allWords = useMemo(() => {
    const dict: Record<string, CategoryWord[]> = { ...(bundle?.words ?? {}) }
    for (const cat of customCategories) {
      dict[cat.id] = cat.words
    }
    return dict
  }, [bundle?.words, customCategories])

  const navigate = useCallback(
    (action: Action, direction: 'forward' | 'back' = 'forward') => {
      withTransition(direction, () => dispatch(action))
    },
    [],
  )

  if (loadError) {
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-center gap-4 bg-ink text-fg px-6 text-center">
        <div className="h-16 w-16 rounded-3xl bg-danger/15 border border-danger/35 text-danger flex items-center justify-center">
          <AlertTriangle className="w-8 h-8" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="font-display text-lg font-bold">Could not load language pack</p>
          <p className="text-xs text-muted">Check your connection and try reloading.</p>
        </div>
        <div className="mt-2 w-full max-w-xs">
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    )
  }

  if (!bundle) {
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-center gap-4 bg-ink px-6">
        <div className="w-20 h-20 rounded-3xl bg-card border border-line animate-pulse shadow-card" />
        <div className="space-y-2 w-40">
          <div className="h-4 rounded-full bg-card animate-pulse" />
          <div className="h-3 w-28 mx-auto rounded-full bg-surface animate-pulse" />
        </div>
      </div>
    )
  }

  switch (state.phase) {
    case 'home':
      return (
        <HomeScreen
          colorMode={colorMode}
          onToggleColorMode={toggleColorMode}
          onStart={() => {
            if (arePlayersStale(state)) {
              navigate({ type: 'openPlayers', origin: 'home' })
            } else {
              navigate({ type: 'goto', phase: 'categories' })
            }
          }}
          onOpenSettings={() => navigate({ type: 'openSettings', origin: 'home' })}
          sessionScore={sessionScore}
          onResetScore={handleResetScore}
          banner={
            install.canInstall && showInstallToast ? (
              <InstallToast
                isIOS={install.isIOS}
                onInstall={async () => {
                  const outcome = await install.promptInstall()
                  if (outcome !== 'unavailable') setShowInstallToast(false)
                }}
                onDismiss={() => setShowInstallToast(false)}
              />
            ) : undefined
          }
        />
      )

    case 'players': {
      const fromSettings = state.playersOrigin === 'settings'
      return (
        <PlayersScreen
          players={state.players}
          playerColors={playerColors}
          onSetPlayerColor={handleSetPlayerColor}
          lastPlayed={state.lastPlayed}
          onAdd={(name, color) => {
            dispatch({ type: 'addPlayer', name })
            if (color) handleSetPlayerColor(name, color)
          }}
          onRemove={(i) => dispatch({ type: 'removePlayer', index: i })}
          onContinue={() =>
            navigate({ type: 'goto', phase: fromSettings ? 'settings' : 'categories' }, fromSettings ? 'back' : 'forward')
          }
          onBack={() =>
            navigate({ type: 'goto', phase: fromSettings ? 'settings' : 'home' }, 'back')
          }
          continueLabel={fromSettings ? 'done' : 'continue'}
        />
      )
    }

    case 'categories':
      return (
        <CategoriesScreen
          selected={state.selectedCategoryIds}
          customCategories={customCategories}
          onToggle={(id) => dispatch({ type: 'toggleCategory', id })}
          onAddCustomCategory={handleAddCustomCategory}
          onDeleteCustomCategory={handleDeleteCustomCategory}
          onContinue={() => navigate({ type: 'openSettings', origin: 'categories' })}
          onBack={() => navigate({ type: 'goto', phase: 'home' }, 'back')}
        />
      )

    case 'settings': {
      const fromHome = state.settingsOrigin === 'home'
      return (
        <SettingsScreen
          settings={state.settings}
          players={state.players}
          playerColors={playerColors}
          categoryCount={state.selectedCategoryIds.length}
          install={install}
          colorMode={colorMode}
          onToggleColorMode={toggleColorMode}
          origin={state.settingsOrigin}
          onChange={(s) => dispatch({ type: 'setSettings', settings: s })}
          onEditPlayers={() => navigate({ type: 'openPlayers', origin: 'settings' })}
          onBack={() => navigate({ type: 'goto', phase: fromHome ? 'home' : 'categories' }, 'back')}
          onStart={() => navigate({ type: 'startRound', words: allWords })}
        />
      )
    }

    case 'handoff': {
      if (!state.round) return null
      const revealOrder = state.round.revealOrder ?? state.players.map((_, idx) => idx)
      const playerIndex = revealOrder[state.cursor]
      const rawName = state.players[playerIndex]
      return (
        <HandoffScreen
          name={rawName}
          playerColor={playerColors[rawName]}
          index={state.cursor}
          total={state.players.length}
          variant="reveal"
          onContinue={() => navigate({ type: 'goto', phase: 'reveal' })}
          onAbort={() => navigate({ type: 'abortRound' }, 'back')}
        />
      )
    }

    case 'reveal': {
      if (!state.round) return null
      const revealOrder = state.round.revealOrder ?? state.players.map((_, idx) => idx)
      const playerIndex = revealOrder[state.cursor]
      const rawName = state.players[playerIndex]
      const isImposter = state.round.imposterIndices.includes(playerIndex)
      return (
        <RevealScreen
          playerName={rawName}
          playerColor={playerColors[rawName]}
          isImposter={isImposter}
          word={state.round.word}
          hint={state.round.hint}
          hintsEnabled={state.settings.hintsEnabled}
          onContinue={() => navigate({ type: 'advanceReveal' })}
          onAbort={() => navigate({ type: 'abortRound' }, 'back')}
          onUpdateRoleAssignment={(becomeImposter) =>
            dispatch({ type: 'updateRoleAssignment', playerIndex, becomeImposter })
          }
        />
      )
    }

    case 'play': {
      if (!state.round) return null
      const activeCustom = customCategories.find((c) => c.id === state.round?.categoryId)
      const starterName = state.players[state.round.starterIndex]
      return (
        <PlayScreen
          categoryId={state.round.categoryId}
          categoryName={activeCustom?.name}
          categoryEmoji={activeCustom?.emoji}
          starterName={starterName}
          starterColor={playerColors[starterName]}
          onFinish={() => navigate({ type: 'finishPlay' })}
          onAbort={() => navigate({ type: 'abortRound' }, 'back')}
        />
      )
    }

    case 'voteHandoff': {
      if (!state.round) return null
      const i = state.cursor
      return (
        <HandoffScreen
          name={state.players[i]}
          playerColor={playerColors[state.players[i]]}
          index={i}
          total={state.players.length}
          variant="vote"
          onContinue={() => navigate({ type: 'goto', phase: 'vote' })}
          onAbort={() => navigate({ type: 'abortRound' }, 'back')}
        />
      )
    }

    case 'vote': {
      if (!state.round) return null
      if (state.settings.voteMode === 'group') {
        return (
          <GroupVoteScreen
            players={state.players}
            playerColors={playerColors}
            onConfirm={(target) => navigate({ type: 'castGroupVote', target })}
          />
        )
      }
      const i = state.cursor
      const candidates = state.round.tieRevoteAmong ?? state.players.map((_, idx) => idx)
      return (
        <VoteScreen
          voterName={state.players[i]}
          voterIndex={i}
          players={state.players}
          playerColors={playerColors}
          candidateIndices={candidates}
          onConfirm={(target) => navigate({ type: 'castVote', voter: i, target })}
        />
      )
    }

    case 'result': {
      if (!state.round || !state.resultMostVoted || state.resultMostVoted.length === 0) {
        if (state.round) {
          const imposterNames = state.round.imposterIndices.map((idx) => state.players[idx])
          return (
            <RoundEndScreen
              winner={state.winner ?? 'imposter'}
              word={state.round.word}
              imposterNames={imposterNames}
              sessionScore={sessionScore}
              onPlayAgain={() => navigate({ type: 'startRound', words: allWords })}
              onHome={() => navigate({ type: 'reset' }, 'back')}
            />
          )
        }
        return null
      }
      const eliminated = state.resultMostVoted[0]
      const wasImposter = state.round.imposterIndices.includes(eliminated)
      const imposterNames = state.round.imposterIndices.map((idx) => state.players[idx])
      return (
        <ResultScreen
          eliminatedName={state.players[eliminated]}
          imposterNames={imposterNames}
          wasImposter={wasImposter}
          onContinue={() => {
            if (wasImposter) {
              navigate({ type: 'goto', phase: 'imposterGuess' })
            } else {
              navigate({ type: 'goto', phase: 'roundEnd' })
            }
          }}
        />
      )
    }

    case 'imposterGuess': {
      if (!state.round || !state.resultMostVoted || state.resultMostVoted.length === 0) return null
      const eliminated = state.resultMostVoted[0]
      return (
        <ImposterGuessScreen
          imposterName={state.players[eliminated]}
          words={state.round.categoryWords}
          onGuess={(word) => navigate({ type: 'imposterGuess', word })}
        />
      )
    }

    case 'roundEnd': {
      if (!state.round || !state.winner) return null
      const imposterNames = state.round.imposterIndices.map((idx) => state.players[idx])
      return (
        <RoundEndScreen
          winner={state.winner}
          word={state.round.word}
          imposterNames={imposterNames}
          sessionScore={sessionScore}
          onPlayAgain={() => navigate({ type: 'startRound', words: allWords })}
          onHome={() => navigate({ type: 'reset' }, 'back')}
        />
      )
    }

    default:
      return <div className="p-6">Unknown phase: {state.phase}</div>
  }
}

export default function App() {
  return (
    <LocaleProvider>
      <div className="min-h-dvh sm:h-dvh w-full flex items-center justify-center bg-backdrop p-0 sm:p-4 md:p-6 overflow-hidden relative select-none transition-colors duration-300">
        {/* Ambient desktop glow */}
        <div
          className="hidden sm:block absolute w-[560px] h-[560px] rounded-full blur-[145px] pointer-events-none opacity-20 -z-0"
          style={{ background: 'radial-gradient(circle, var(--color-accent) 0%, transparent 70%)' }}
          aria-hidden="true"
        />

        {/* Responsive app frame: edge-to-edge on mobile, sleek card frame on tablet/desktop */}
        <div
          className="w-full h-dvh sm:h-[850px] sm:max-h-[92dvh] sm:max-w-[440px] md:max-w-[470px] bg-ink text-fg sm:rounded-[38px] sm:border sm:border-line sm:overflow-hidden relative flex flex-col z-10 transition-colors duration-200"
          style={{ boxShadow: 'var(--frame-shadow)' }}
        >
          {/* Subtle top pill on tablet/desktop */}
          <div className="hidden sm:flex items-center justify-center pt-2.5 pb-1 select-none pointer-events-none shrink-0" aria-hidden="true">
            <div className="w-12 h-1 rounded-full bg-line" />
          </div>

          <div className="flex-1 flex flex-col overflow-hidden relative app-viewport">
            <Game />
          </div>
        </div>
      </div>
    </LocaleProvider>
  )
}
