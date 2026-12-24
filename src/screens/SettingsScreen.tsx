import { motion } from 'motion/react'
import { Check, CheckCircle2, ChevronRight, Download, Globe, RefreshCw, Users, Vibrate, Volume2 } from 'lucide-react'
import type { UseInstallPromptResult } from '../lib/useInstallPrompt'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { ScreenHeader } from '../components/ScreenHeader'
import { Stepper } from '../components/Stepper'
import { Switch } from '../components/Switch'
import { Dropdown } from '../components/Dropdown'
import { ThemeToggle } from '../components/ThemeToggle'
import { ScrollArea } from '../components/ScrollArea'
import { useT } from '../i18n/LocaleProvider'
import { AVAILABLE_LOCALES } from '../i18n/locales'
import type { Settings } from '../game/types'
import { forceRefresh } from '../lib/force-refresh'
import { THEMES } from '../lib/theme'
import { getPlayerColor } from '../lib/playerColors'
import { getCleanPlayerName } from '../lib/playerProfiles'
import type { ColorMode } from '../lib/useColorMode'

type Props = {
  settings: Settings
  players: string[]
  playerColors?: Record<string, string>
  categoryCount: number
  install: UseInstallPromptResult
  colorMode: ColorMode
  onToggleColorMode: (next: ColorMode, coords: { x: number; y: number }) => void
  /**
   * 'categories' = setup flow (Home → categories → round setup) → shows pre-round controls and Start button.
   * 'home' = menu settings → shows app prefs (theme, sound, install, credits) and Done button.
   */
  origin: 'home' | 'categories'
  onChange: (s: Settings) => void
  onEditPlayers: () => void
  onStart: () => void
  onBack: () => void
}

const MIN_PLAYERS = 3

export function SettingsScreen({
  settings,
  players,
  playerColors = {},
  categoryCount,
  install,
  colorMode,
  onToggleColorMode,
  origin,
  onChange,
  onEditPlayers,
  onStart,
  onBack,
}: Props) {
  const t = useT()
  const playerCount = players.length
  const maxImposters = Math.max(1, playerCount - 1)
  const canStart = playerCount >= MIN_PLAYERS && categoryCount >= 1
  const isPreRound = origin === 'categories'

  const footer = isPreRound ? (
    <Button onClick={onStart} disabled={!canStart}>
      {t('settings.start')}
    </Button>
  ) : (
    <Button variant="secondary" onClick={onBack}>
      {t('settings.done')}
    </Button>
  )

  return (
    <Screen footer={footer}>
      <ScreenHeader
        title={isPreRound ? 'Round Setup' : t('settings.title')}
        onBack={onBack}
        rightSlot={<ThemeToggle colorMode={colorMode} onToggle={onToggleColorMode} />}
      />

      <ScrollArea
        className="flex-1 min-h-0"
        contentClassName={`pr-2 pb-2 ${isPreRound ? 'space-y-3' : 'space-y-3.5'}`}
      >
        {/* Players Card */}
        <Card title={t('settings.players.title')} subtitle={t('settings.players.subtitle')}>
          <button
            type="button"
            onClick={onEditPlayers}
            className="w-full flex items-center justify-between gap-3 text-left bg-surface hover:bg-elevated rounded-2xl p-3 border border-line hover:border-accent/40 press-ios-soft"
          >
            <div className="flex-1 min-w-0">
              {playerCount === 0 ? (
                <span className="inline-flex items-center gap-2 text-sm text-muted">
                  <Users className="w-4 h-4" aria-hidden="true" />
                  {t('settings.players.empty')}
                </span>
              ) : (
                <div className="flex flex-wrap gap-1.5 py-0.5">
                  {players.map((p, i) => {
                    const col = playerColors[p] ?? getPlayerColor(undefined, i)
                    return (
                      <span
                        key={p}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-card border border-line text-fg shadow-sm"
                      >
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: col }} />
                        <span className="truncate max-w-[110px]">{getCleanPlayerName(p)}</span>
                      </span>
                    )
                  })}
                </div>
              )}
            </div>
            <span className="inline-flex items-center gap-0.5 text-accent text-xs font-bold shrink-0 pl-1">
              <span>{t('settings.players.edit')}</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>
        </Card>

        {isPreRound ? (
          <>
            <Card title={t('settings.imposters.title')} subtitle={t('settings.imposters.subtitle')}>
              <Stepper
                value={settings.imposterCount}
                min={1}
                max={maxImposters}
                decreaseLabel={t('settings.imposters.decrease')}
                increaseLabel={t('settings.imposters.increase')}
                onChange={(n) => onChange({ ...settings, imposterCount: n })}
              />
            </Card>

            <div className="bg-card border border-line rounded-3xl p-4 shadow-card flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-display font-bold text-base leading-tight text-fg">
                  {t('settings.hints.title')}
                </h3>
                <p className="text-xs text-muted mt-0.5 leading-snug">
                  {t('settings.hints.subtitle')}
                </p>
              </div>
              <Switch
                label={t('settings.hints.title')}
                checked={settings.hintsEnabled}
                onChange={(v) => onChange({ ...settings, hintsEnabled: v })}
              />
            </div>

            <Card title={t('settings.voteMode.title')} subtitle={t('settings.voteMode.subtitle')}>
              <Segmented
                layoutId="preround-vote-mode"
                label={t('settings.voteMode.title')}
                value={settings.voteMode}
                options={[
                  { value: 'individual', label: t('settings.voteMode.individual') },
                  { value: 'group', label: t('settings.voteMode.group') },
                ]}
                onChange={(v) => onChange({ ...settings, voteMode: v })}
              />
            </Card>
          </>
        ) : (
          <>
            {/* Appearance Card: Light/Dark + Accent Color */}
            <Card title={t('settings.theme.title')} subtitle="Switch between light or dark mode and pick your accent.">
              <div className="space-y-3.5">
                <div className="flex items-center justify-between rounded-2xl bg-surface border border-line px-3.5 py-2.5">
                  <div>
                    <div className="text-sm font-semibold text-fg">
                      {colorMode === 'dark' ? 'Dark Mode' : 'Light Mode'}
                    </div>
                    <div className="text-[11px] text-muted">
                      Tap to switch theme appearance
                    </div>
                  </div>
                  <ThemeToggle colorMode={colorMode} onToggle={onToggleColorMode} />
                </div>

                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {THEMES.map((theme) => {
                    const isSelected = settings.theme === theme.id
                    const swatchHex = colorMode === 'light' && theme.lightHex ? theme.lightHex : theme.hex
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onChange({ ...settings, theme: theme.id })}
                        className={
                          `flex flex-col items-center gap-1.5 px-1 py-2 sm:p-2 rounded-2xl border press-ios-soft transition-all ` +
                          (isSelected
                            ? 'bg-surface border-accent ring-2 ring-accent/25'
                            : 'bg-surface/60 border-line hover:border-muted/40')
                        }
                      >
                        <span
                          className={`w-7 h-7 rounded-full border flex items-center justify-center shadow-sm transition-transform ${
                            isSelected ? 'scale-110 border-white/80' : 'border-black/15'
                          }`}
                          style={{ backgroundColor: swatchHex }}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} aria-hidden="true" />}
                        </span>
                        <span className="text-[10px] sm:text-[11px] font-semibold text-fg/85 tracking-tight w-full text-center">
                          {theme.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </Card>

            {/* Sound & Haptics */}
            <Card title={t('settings.sound.title')} subtitle={t('settings.sound.subtitle')}>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface border border-line px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-fg">
                    <Volume2 className="w-4 h-4 text-accent" aria-hidden="true" />
                    {t('settings.sound.effects')}
                  </span>
                  <Switch
                    label={t('settings.sound.effects')}
                    checked={settings.soundEnabled}
                    onChange={(v) => onChange({ ...settings, soundEnabled: v })}
                  />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface border border-line px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-fg">
                    <Vibrate className="w-4 h-4 text-accent" aria-hidden="true" />
                    {t('settings.sound.haptics')}
                  </span>
                  <Switch
                    label={t('settings.sound.haptics')}
                    checked={settings.hapticsEnabled}
                    onChange={(v) => onChange({ ...settings, hapticsEnabled: v })}
                  />
                </div>
              </div>
            </Card>

            <Card title={t('settings.voteMode.title')} subtitle={t('settings.voteMode.subtitle')}>
              <Segmented
                layoutId="menu-vote-mode"
                label={t('settings.voteMode.title')}
                value={settings.voteMode}
                options={[
                  { value: 'individual', label: t('settings.voteMode.individual') },
                  { value: 'group', label: t('settings.voteMode.group') },
                ]}
                onChange={(v) => onChange({ ...settings, voteMode: v })}
              />
            </Card>

            <Card title={t('settings.language.title')} subtitle={t('settings.language.subtitle')}>
              <Dropdown
                value="en"
                ariaLabel={t('settings.language.title')}
                options={AVAILABLE_LOCALES.map((loc) => ({
                  value: loc.code,
                  label: loc.label,
                  icon: <Globe className="w-3.5 h-3.5 text-accent" aria-hidden="true" />,
                }))}
                onChange={() => {}}
              />
            </Card>

            <Card title={t('settings.install.title')} subtitle={t('settings.install.subtitle')}>
              <InstallSection install={install} />
            </Card>

            <Credits installed={install.installed} />
          </>
        )}
      </ScrollArea>
    </Screen>
  )
}

function Credits({ installed }: { installed: boolean }) {
  const t = useT()
  return (
    <div className="text-center pt-2 pb-4 space-y-2 text-xs text-muted">
      <p className="font-semibold text-fg/75">{t('settings.credits.builtBy')}</p>
      {installed && (
        <button
          type="button"
          onClick={() => forceRefresh()}
          className="inline-flex items-center gap-1.5 text-muted hover:text-fg underline underline-offset-2 transition-colors"
        >
          <RefreshCw className="w-3 h-3" aria-hidden="true" />
          <span>{t('settings.credits.forceRefresh')}</span>
        </button>
      )}
    </div>
  )
}

function InstallSection({ install }: { install: UseInstallPromptResult }) {
  const t = useT()

  if (install.installed) {
    return (
      <div className="inline-flex items-center gap-2 text-sm text-success font-semibold bg-success/10 border border-success/25 px-3 py-2 rounded-xl">
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{t('settings.install.alreadyInstalled')}</span>
      </div>
    )
  }
  if (install.isIOS) {
    return <p className="text-sm text-fg/80 leading-snug">{t('settings.install.iosInstructions')}</p>
  }
  if (install.hasPromptEvent) {
    return (
      <Button size="md" onClick={() => install.promptInstall()}>
        <Download className="w-4 h-4" aria-hidden="true" />
        <span>{t('settings.install.button')}</span>
      </Button>
    )
  }
  return <p className="text-sm text-muted leading-snug">{t('settings.install.unavailable')}</p>
}

function Card({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-line rounded-3xl p-4 shadow-card">
      <h3 className="font-display font-bold text-base leading-tight text-fg">{title}</h3>
      <p className="text-xs text-muted mt-0.5 mb-3">{subtitle}</p>
      {children}
    </div>
  )
}

type SegmentedProps<T> = {
  layoutId: string
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}

function Segmented<T extends string | number | boolean>({
  layoutId,
  label,
  value,
  options,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="grid grid-flow-col auto-cols-fr gap-1 p-1 rounded-2xl bg-surface border border-line"
    >
      {options.map((opt) => {
        const selected = opt.value === value
        return (
          <button
            key={String(opt.value)}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(opt.value)}
            className={
              `relative h-9 rounded-xl font-semibold text-xs transition-colors z-10 ` +
              (selected ? 'text-white' : 'text-muted hover:text-fg')
            }
          >
            {selected && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                className="absolute inset-0 rounded-xl bg-accent shadow-sm -z-10"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        )
      })}
    </div>
  )
}
